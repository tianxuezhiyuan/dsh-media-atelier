# dsh-media-atelier（媒体工坊）

给 DeepSeek Harness 加上 **生图 / 生视频** 能力，并把产物统一管理起来。插件本身不属于任何一家 API：设置页里自由添加、编辑、切换多个提供商（Agnes / OpenAI / 任意 OpenAI 兼容网关 / 完全自定义），面板选项与工具描述都跟着**当前接入的提供商**走。

**Media Atelier** for DeepSeek Harness — image and video generation against any provider, with a single local media library.

GitHub：[tianxuezhiyuan/dsh-media-atelier](https://github.com/tianxuezhiyuan/dsh-media-atelier)

面板入口：左侧栏的「媒体工坊」图标直接打开，无需安装 `dsh-plugin-launcher`。若当前 DSH 版本没有 `sidebar.panellist` 槽位，则仍可通过旧版「插件入口」→「我的插件」→「媒体工坊」兼容入口打开。

## 能力

| 位置 | 内容 |
| --- | --- |
| 工具 `media_image_generate` | 文生图 / 图生图（`images` 传参考图 URL），返回本地路径并附带图片块 |
| 工具 `media_video_generate` | 文生视频，提交后等待完成（通常 1–4 分钟） |
| 工具 `media_list` | 列出最近的图片 / 视频产物（含提供商名） |
| 面板「媒体工坊」 | 提示词、尺寸/比例/时长、提供商下拉切换、设置页（提供商增删改/测试/设默认、保存位置、导出安装包）、产物网格（预览/下载/复制路径/复制提示词/删除） |

## 提供商（Provider）

每个提供商是一份纯数据：图片接口与视频接口各一组 `baseUrl / path / model`，外加响应形状字段。插件代码里没有某家的分支，换数据就换家。

内置预设（设置页「新建」时可选，选完自动带出地址与模型，可再手改）：

| 预设 | 图片 | 视频 | 说明 |
| --- | --- | --- | --- |
| `Agnes Studio` | `agnes-image-2.5-flash` | `agnes-video-2.5-flash` | `POST /v1/images/generations`，视频 `POST /v1/videos` + 轮询 `/agnesapi?video_id=` |
| `OpenAI` | `gpt-image-1` | `sora-2` | `POST /v1/images/generations`，视频 `POST /v1/videos` + 轮询 `/v1/videos/{id}` |
| `OpenAI 兼容端点` | 自填 | 自填 | 任何兼容中转，例如本地 `http://127.0.0.1:11434/v1` |
| `自定义` | 自填 | 自填 | 图片/视频路径、状态 URL、响应取值路径全部可手填 |

可以同时存在多个提供商：

- 每个提供商可单独设为「用于生图」「用于生视频」，两者可以不同；
- 面板顶部的提供商下拉可随时人工切换当前生效的提供商；
- 密钥只在宿主进程里使用，返回给浏览器的一律是掩码（`sk-u…PJlE`）。

设置的存放位置：`%DSH_HOME%/media-atelier/config.json` 的 `providers[]`。

### 选项如何跟随接入方式

面板里的尺寸、比例、时长下拉不是写死的常量，每次切换提供商都会向宿主重新读取：

1. 提供商自己声明了 `sizes / ratios / seconds` 就用它自己的；
2. 否则用同类型预设的声明；
3. 都没有才退回通用值。

例如 `OpenAI` 预设给出 `1024x1024 / 1536x1024`，`Agnes` 给出 `1K / 2K / 3K / 4K`，`OpenAI 兼容端点` 什么都不预填，用你填的地址与模型。“自定义”里还能决定尺寸落在哪个请求字段（`size` / 完全不传），以及视频请求体的格式。

工具描述里的模型名同样来自当前生效的提供商，切换后约 5 秒内生效。设置页里正在编辑的表单还会实时预览这个接入方式会给出的选项。

## 密钥

按以下顺序解析：

1. `config.json` 中对应提供商的 `apiKey`（在设置页填写）
2. 环境变量 `MEDIA_API_KEY`（对所有提供商生效，不想在页面里填密钥时用）
3. 环境变量 `AGNES_API_KEY`（仅 `Agnes Studio` 预设，保留给旧安装）

## 产物存放

默认 `%DSH_HOME%/media-atelier/media/`，可在设置页「保存位置」改成任意绝对路径。

```
media-atelier/
  config.json     # providers[] + defaultProvider + kinds + outputDir
  library.json    # 产物元数据（最多 500 条，含 providerId / providerLabel / 绝对 filePath）
  media/          # 默认图片/视频实体目录
  dist/           # 设置页导出的 .tgz 安装包
```

媒体文件：`/media-atelier/file/<id>`（支持 Range、`?download=1`）；JSON API：`/media-atelier/api/<endpoint>`。

## 打包

从 GitHub 安装时，可使用仓库地址：

```shell
dsh plugin --profile desktop add github:tianxuezhiyuan/dsh-media-atelier#main
```

需要固定版本时，使用对应的 release tag：

```shell
dsh plugin --profile desktop add github:tianxuezhiyuan/dsh-media-atelier#v0.3.1
```

也可以把插件带到另一台机器时，在插件目录执行：

```shell
npm pack --ignore-scripts --pack-destination dist
```

或者打开面板的设置页，点「导出安装包」，生成的文件会出现在 `%DSH_HOME%/media-atelier/dist/`。

生成的 `.tgz` 只包含代码、locale、图标与文档，不含密钥与产物。带到另一台机器后，用插件管理器安装该文件即可（`plugin_manager action=install_bundle target=<路径>/dsh-media-atelier-0.3.1.tgz`），或者直接执行：

```shell
dsh plugin install <路径>/dsh-media-atelier-0.3.1.tgz
```

## 已知限制

- 视频队列繁忙时返回 `video queue is full`，插件自动退避重试 3 次，仍失败需稍后再试。
- 生图超时 300s、生视频 540s；生视频工具会阻塞等待渲染完成。
- 产物库是本机文件，不随会话同步。
- 不依赖任何第三方 npm 包（纯 Node 内置模块 + 全局 `fetch`）。

## 结构

| 文件 | 作用 |
| --- | --- |
| `index.js` | 宿主半：提供商配置、预设、工具注册、`/media-atelier` 路由、生图/生视频调用、打包 |
| `client.js` | 客户端半：`main` 面板、`sidebar.panellist` 独立入口、设置页、locale、样式，并兼容向旧版「插件入口」注册 |
| `cordis.patch.yml` | 向 profile 插入 `media-atelier` 行 |
| `locale/*.json` | 插件标题与描述 |
| `icon.svg` | 插件图标 |

## 开发

```shell
node --check index.js
node --check client.js
```

需要重载时（ESM 有模块缓存，先移除再安装最可靠）：

```shell
plugin_manager action=remove_bundle target=dsh-media-atelier
plugin_manager action=install_bundle target=<插件目录绝对路径>
```

自检：`POST /media-atelier/api/ping`、`POST /media-atelier/api/health-check`（返回当前 build 与生效的图片/视频提供商）。

> 注意：宿主在插件重载后可能仍保留上一版注册的 HTTP 路由（路由注册按 `(kind, path)` 去重，重复会抛错并被吞掉）。若改完后端路由行为却发现旧逻辑仍生效，重启一次 DSH 即可彻底刷新。
