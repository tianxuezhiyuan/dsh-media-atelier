window.__ModuleLoader__.load({
  id: 'dsh-media-atelier',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'dsh-media-atelier.ui';
    const MAIN_KEY = 'media-atelier';
    const REGISTRY = '__DSH_PLUGIN_ENTRIES__';
    const API = '/media-atelier/api';

    const DICT = {
      zh: {
        title: '媒体工坊',
        subtitle: '多提供商 · 生图 · 生视频 · 统一产物库',
        refresh: '刷新',
        settings: '设置',
        providers: '提供商',
        providerSwitch: '提供商',
        providerMissing: '还没有可用的提供商，请先在设置中添加。',
        image: '图片',
        video: '视频',
        size: '尺寸',
        ratio: '比例',
        seconds: '时长',
        generate: '开始生成',
        generating: '生成中…',
        generatingImage: '正在生成图片，通常 10–60 秒…',
        generatingVideo: '视频任务已提交，正在渲染，通常 1–4 分钟…',
        promptPlaceholder: '描述你想生成的画面，例如：黄昏海边的灯塔，电影感，暖色调',
        composerTitle: '新建生成',
        all: '全部',
        images: '图片',
        videos: '视频',
        empty: '还没有生成产物。写下提示词，生成第一张图片或第一段视频。',
        emptyFiltered: '该分类下还没有产物。',
        loading: '加载中…',
        ready: '已完成',
        pending: '渲染中',
        failed: '失败',
        delete: '删除',
        download: '下载',
        copyPrompt: '复制提示词',
        copied: '已复制',
        copyPath: '复制路径',
        count: '件产物',
        deleteConfirm: '确定删除这件产物？本地文件也会被移除。',
        failedGeneric: '操作失败',
        videoQuota: '该提供商额度不足：视频可能不在限免范围，或账户余额为 0。可切换提供商或稍后重试。',
        localOnly: '产物保存在本机。可在设置中把输出目录改到其他磁盘，也能在这里浏览、下载、删除。',
        previewHint: '点击图片可查看原图',
        stTitle: '设置',
        stSubtitle: '配置任意数量的提供商，随时手动切换；密钥只保存在本机用户目录。',
        stProviderList: '提供商列表',
        stAdd: '添加提供商',
        stEdit: '编辑',
        stSave: '保存',
        stCancel: '取消',
        stDelete: '删除',
        stDeleteConfirm: '删除这个提供商？',
        stTest: '测试连接',
        stTesting: '测试中…',
        stTestOk: '连接正常',
        stKey: 'API Key',
        stKeyKeep: '留空表示保持原密钥',
        stKeyClear: '清除密钥',
        stLabel: '名称',
        stPreset: '接入方式',
        stImageBase: '图片 Base URL',
        stImageModel: '图片模型',
        stVideoBase: '视频 Base URL',
        stVideoModel: '视频模型',
        stImagePath: '图片接口路径',
        stVideoPath: '视频接口路径',
        stStatusUrl: '视频状态地址（{remoteId} 为任务 id，{baseUrl} 为 Base URL）',
        stImageMode: '图片响应解析',
        stVideoMode: '视频流程',
        stImageSizeValue: '图片尺寸字段取值',
        stVideoSizeValue: '视频尺寸字段取值',
        stVideoForm: '视频请求体格式',
        stCustomHint: '只有自定义接入才需要填写接口路径、状态地址与解析方式；内置接入会自动沿用对应规则，尺寸与比例的选项也随接入方式变化。',
        stDetected: '当前选项',
        stDetectFail: '读取选项失败',
        stOptionSizes: '尺寸',
        stOptionRatios: '比例',
        stOptionSeconds: '时长',
        stDefault: '默认提供商',
        stUseForImage: '用于生图',
        stUseForVideo: '用于生视频',
        stActiveImage: '生图使用',
        stActiveVideo: '生视频使用',
        stDir: '产物保存位置',
        stDirHint: '新生成的图片和视频写入这个文件夹；已有产物不会移动。',
        stDirSave: '保存位置',
        stDirSaved: '保存位置已更新',
        stDirInvalid: '请填写绝对路径',
        stSaved: '已保存',
        stNoKey: '未配置密钥',
        stNeedKey: '这个提供商还没有配置 API Key',
        back: '返回',
        pkgHint: '本插件可以直接分享给其他设备：在设置页里点“导出安装包”生成 .tgz，别人导入即可；密钥与产物路径都属于本机，不随包传递。',
        exportPkg: '导出安装包',
        exporting: '打包中…',
        exportDone: '安装包已生成',
        exportHint: '在另一台设备执行：dsh plugin install <文件路径>',
      },
      en: {
        title: 'Media Atelier',
        subtitle: 'Providers · Images · Videos · One media library',
        refresh: 'Refresh',
        settings: 'Settings',
        providers: 'Providers',
        providerSwitch: 'Provider',
        providerMissing: 'No provider available yet. Add one in Settings.',
        image: 'Image',
        video: 'Video',
        size: 'Size',
        ratio: 'Ratio',
        seconds: 'Duration',
        generate: 'Generate',
        generating: 'Generating…',
        generatingImage: 'Generating image, usually 10–60s…',
        generatingVideo: 'Video submitted and rendering, usually 1–4 min…',
        promptPlaceholder: 'Describe the shot, e.g. a lighthouse on a sunset coast, cinematic, warm tones',
        composerTitle: 'New generation',
        all: 'All',
        images: 'Images',
        videos: 'Videos',
        empty: 'No media yet. Write a prompt and generate your first image or video.',
        emptyFiltered: 'Nothing in this category yet.',
        loading: 'Loading…',
        ready: 'Ready',
        pending: 'Rendering',
        failed: 'Failed',
        delete: 'Delete',
        download: 'Download',
        copyPrompt: 'Copy prompt',
        copied: 'Copied',
        copyPath: 'Copy path',
        count: 'items',
        deleteConfirm: 'Delete this item? The local file will be removed too.',
        failedGeneric: 'Request failed',
        videoQuota: 'This provider has no quota: video may not be in the free tier, or the balance is zero. Switch provider or retry later.',
        localOnly: 'Media is stored locally. Point the output folder at another disk in Settings; browse, download and delete here.',
        previewHint: 'Click an image to open the original',
        stTitle: 'Settings',
        stSubtitle: 'Configure any number of providers and switch between them by hand. Keys stay in your local user folder.',
        stProviderList: 'Providers',
        stAdd: 'Add provider',
        stEdit: 'Edit',
        stSave: 'Save',
        stCancel: 'Cancel',
        stDelete: 'Delete',
        stDeleteConfirm: 'Delete this provider?',
        stTest: 'Test',
        stTesting: 'Testing…',
        stTestOk: 'Connection OK',
        stKey: 'API key',
        stKeyKeep: 'Leave empty to keep the stored key',
        stKeyClear: 'Clear key',
        stLabel: 'Name',
        stPreset: 'Integration',
        stImageBase: 'Image base URL',
        stImageModel: 'Image model',
        stVideoBase: 'Video base URL',
        stVideoModel: 'Video model',
        stImagePath: 'Image endpoint path',
        stVideoPath: 'Video endpoint path',
        stStatusUrl: 'Video status URL ({remoteId} is the job id, {baseUrl} the base URL)',
        stImageMode: 'Image response shape',
        stVideoMode: 'Video flow',
        stImageSizeValue: 'Image size field value',
        stVideoSizeValue: 'Video size field value',
        stVideoForm: 'Video body format',
        stCustomHint: 'Paths, status URL and response shapes are only asked for a custom integration. A built-in integration carries its own rules, and the size and ratio choices follow the integration you pick.',
        stDetected: 'Current options',
        stDetectFail: 'Could not read the options',
        stOptionSizes: 'Sizes',
        stOptionRatios: 'Ratios',
        stOptionSeconds: 'Durations',
        stDefault: 'Default provider',
        stUseForImage: 'Use for images',
        stUseForVideo: 'Use for video',
        stActiveImage: 'Images via',
        stActiveVideo: 'Video via',
        stDir: 'Output folder',
        stDirHint: 'New images and videos are written here. Existing media is not moved.',
        stDirSave: 'Save folder',
        stDirSaved: 'Output folder updated',
        stDirInvalid: 'Enter an absolute folder path',
        stSaved: 'Saved',
        stNoKey: 'No key',
        stNeedKey: 'This provider has no API key yet',
        back: 'Back',
        pkgHint: 'This plugin can be shared with other machines: export a .tgz here and import it there. Keys and paths belong to this machine and are never packed.',
        exportPkg: 'Export bundle',
        exporting: 'Packing…',
        exportDone: 'Bundle written',
        exportHint: 'On the other machine run: dsh plugin install <path-to-tgz>',
      },
    };

    // Fallbacks only: every list the panel renders comes from the backend, which
    // derives it from the provider actually in use. Keep them neutral so a failed
    // probe never shows one vendor's tier names.
    const FALLBACK = {
      imageSizes: ['1024x1024', '1536x1024', '1024x1536'],
      imageRatios: ['1:1', '16:9', '9:16'],
      videoSizes: ['1280x720', '720x1280'],
      videoRatios: ['16:9', '9:16', '1:1'],
      videoSeconds: ['4', '8', '12'],
      imageLabels: {},
      videoLabels: {},
      imageSizesFields: ['size'],
      videoSizesFields: ['size'],
    };

    const CSS = `
.ms-root { display: flex; flex-direction: column; gap: 14px; padding: 22px 26px 40px; height: 100%; overflow: auto; }
.ms-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.ms-title { font-size: 20px; font-weight: 650; color: var(--dsw-alias-label-primary); letter-spacing: .2px; }
.ms-sub { margin-top: 4px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.ms-headactions { display: flex; gap: 8px; align-items: center; }
.ms-btn { border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); border-radius: 8px; padding: 6px 12px; font-size: 12px; cursor: pointer; transition: background .15s ease, border-color .15s ease; }
.ms-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.ms-btn:disabled { opacity: .5; cursor: default; }
.ms-btn.primary { background: var(--dsw-alias-brand-primary); border-color: transparent; color: #fff; font-weight: 600; }
.ms-btn.primary:hover:not(:disabled) { filter: brightness(1.06); background: var(--dsw-alias-brand-primary); }
.ms-btn.ghost { background: transparent; }
.ms-btn.danger { color: var(--dsw-alias-state-error-primary); }
.ms-banner { display: flex; gap: 8px; align-items: center; padding: 10px 12px; border: 1px solid var(--dsw-alias-state-warn-primary); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); font-size: 12px; color: var(--dsw-alias-label-secondary); }
.ms-banner input { flex: 1; min-width: 160px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); border-radius: 7px; padding: 6px 9px; font-size: 12px; outline: none; }
.ms-composer { border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.ms-composer-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.ms-composer-title { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); letter-spacing: .3px; text-transform: uppercase; }
.ms-seg { display: inline-flex; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; overflow: hidden; }
.ms-seg button { border: 0; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 12px; padding: 5px 12px; cursor: pointer; }
.ms-seg button.on { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }
.ms-prompt { width: 100%; box-sizing: border-box; resize: vertical; min-height: 64px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); border-radius: 9px; padding: 10px 12px; font-size: 13px; line-height: 1.5; outline: none; font-family: inherit; }
.ms-prompt:focus { border-color: var(--dsw-alias-brand-primary); }
.ms-controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.ms-field { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.ms-field select, .ms-input { border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); border-radius: 7px; padding: 5px 7px; font-size: 12px; outline: none; }
.ms-input { width: 100%; box-sizing: border-box; padding: 6px 9px; }
.ms-input:focus { border-color: var(--dsw-alias-brand-primary); }
.ms-spacer { flex: 1; }
.ms-hint { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.ms-hint.warn { color: var(--dsw-alias-state-warn-primary); }
.ms-hint.ok { color: var(--dsw-alias-state-success-primary); }
.ms-path { font-size: 11px; color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: copy; opacity: .8; }
.ms-path:hover { opacity: 1; text-decoration: underline; }
.ms-tabs { display: flex; gap: 6px; align-items: center; }
.ms-tab { border: 0; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 12px; padding: 5px 10px; border-radius: 7px; cursor: pointer; }
.ms-tab.on { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }
.ms-count { margin-left: auto; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.ms-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.ms-card { border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; min-width: 0; }
.ms-media { position: relative; aspect-ratio: 4 / 3; background: var(--dsw-alias-bg-layer-2); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.ms-media img { width: 100%; height: 100%; object-fit: cover; display: block; cursor: zoom-in; }
.ms-media video { width: 100%; height: 100%; object-fit: contain; background: #000; display: block; }
.ms-pending, .ms-failed { display: flex; flex-direction: column; gap: 6px; align-items: center; justify-content: center; color: var(--dsw-alias-label-secondary); font-size: 12px; padding: 16px; text-align: center; }
.ms-pending .dot { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); animation: ms-spin 1s linear infinite; }
@keyframes ms-spin { to { transform: rotate(360deg); } }
.ms-progress { width: 70%; height: 4px; background: var(--dsw-alias-border-l1); border-radius: 2px; overflow: hidden; }
.ms-progress i { display: block; height: 100%; background: var(--dsw-alias-brand-primary); transition: width .4s ease; }
.ms-cardbody { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 8px; }
.ms-prompttext { font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-primary); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.ms-meta { display: flex; flex-wrap: wrap; gap: 5px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.ms-chip { border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; padding: 1px 7px; }
.ms-chip.ok { color: var(--dsw-alias-state-success-primary); border-color: var(--dsw-alias-state-success-primary); }
.ms-chip.bad { color: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); }
.ms-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.ms-actions .ms-btn { padding: 4px 9px; font-size: 11px; }
.ms-empty { border: 1px dashed var(--dsw-alias-border-l2); border-radius: 12px; padding: 40px 20px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.ms-foot { font-size: 11px; color: var(--dsw-alias-label-secondary); line-height: 1.6; }
.ms-panel { border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
.ms-section-title { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); letter-spacing: .3px; text-transform: uppercase; }
.ms-plist { display: flex; flex-direction: column; gap: 8px; }
.ms-prow { display: flex; align-items: center; gap: 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; padding: 10px 12px; background: var(--dsw-alias-bg-base); flex-wrap: wrap; }
.ms-prow-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }
.ms-prow-name { font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); display: flex; align-items: center; gap: 6px; }
.ms-prow-meta { font-size: 11px; color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ms-prow-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.ms-badge { font-size: 10px; border-radius: 999px; padding: 1px 7px; border: 1px solid var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); font-weight: 600; }
.ms-badge.muted { border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); font-weight: 500; }
.ms-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px 14px; }
.ms-formlabel { display: flex; flex-direction: column; gap: 4px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.ms-formfoot { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ms-note { font-size: 11px; color: var(--dsw-alias-label-secondary); line-height: 1.6; }
.ms-detect { display: flex; flex-direction: column; gap: 4px; padding: 10px 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 10px; font-size: 11px; color: var(--dsw-alias-label-secondary); line-height: 1.6; word-break: break-word; }
`;

    function pickLocale(locale) {
      const value = typeof locale === 'string'
        ? locale
        : typeof locale?.locale === 'string'
          ? locale.locale
          : typeof locale?.id === 'string'
            ? locale.id
            : typeof locale?.language === 'string'
              ? locale.language
              : '';
      if (value) return value.toLowerCase().startsWith('zh') ? 'zh' : 'en';
      const navigatorTag = Array.isArray(navigator.languages) && navigator.languages.length
        ? navigator.languages[0]
        : navigator.language;
      return typeof navigatorTag === 'string' && navigatorTag.toLowerCase().startsWith('zh') ? 'zh' : 'en';
    }

    function makeT(locale) {
      const lang = pickLocale(locale);
      return (key) => DICT[lang][key] || DICT.en[key] || key;
    }

    function SidebarIcon() {
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: 20,
          height: 20,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('rect', { x: 3, y: 3, width: 18, height: 18, rx: 3 }),
        h('circle', { cx: 8.5, cy: 8.5, r: 1.5 }),
        h('path', { d: 'M21 15l-5-5L5 21' }),
      );
    }

    function useLocale(ctx) {
      const service = ctx.get('locale');
      const [locale, setLocale] = React.useState(() => {
        try {
          return service?.getLocale?.() || navigator.language || 'zh';
        } catch {
          return 'zh';
        }
      });
      React.useEffect(() => {
        if (!service?.subscribe) return undefined;
        return service.subscribe(() => {
          try {
            setLocale(service.getLocale());
          } catch {
            /* ignore */
          }
        });
      }, [service]);
      return locale;
    }

    async function callApi(endpoint, payload) {
      const response = await fetch(`${API}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload || {}),
      });
      let body;
      try {
        body = await response.json();
      } catch {
        throw new Error(`Media backend returned a non-JSON response (HTTP ${response.status})`);
      }
      if (!body || body.ok !== true) {
        const info = body?.error || {};
        const failure = new Error(info.message || `Request failed (HTTP ${response.status})`);
        failure.code = info.code;
        throw failure;
      }
      return body.value;
    }

    function formatDate(iso) {
      try {
        const date = new Date(iso);
        return date.toLocaleString(undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
      } catch {
        return '';
      }
    }

    function normalizeOptions(value) {
      const merged = { ...FALLBACK, ...(value || {}) };
      for (const key of ['imageSizes', 'imageRatios', 'videoSizes', 'videoRatios', 'videoSeconds']) {
        if (!Array.isArray(merged[key]) || merged[key].length === 0) merged[key] = FALLBACK[key];
      }
      return merged;
    }

    function joinList(list) {
      return (list || []).join(' / ');
    }

    function Select(props) {
      return h(
        'select',
        { value: props.value, onChange: (event) => props.onChange(event.target.value), disabled: props.disabled },
        (props.options || []).map((option) => {
          const value = typeof option === 'string' ? option : option.value;
          const label = typeof option === 'string' ? option : option.label;
          return h('option', { key: value, value }, label);
        }),
      );
    }

    function Field(props) {
      return h(
        'label',
        { className: 'ms-formlabel' },
        props.label,
        props.children,
      );
    }

    function Card({ item, t, onDelete, onCopy }) {
      const [copied, setCopied] = React.useState(false);
      const isImage = item.kind === 'image';
      const pending = item.status === 'pending';
      const failed = item.status === 'failed';
      let media;
      if (pending) {
        media = h(
          'div',
          { className: 'ms-pending' },
          h('div', { className: 'dot' }),
          h('div', null, t('pending')),
          h('div', { className: 'ms-progress' }, h('i', { style: { width: `${Math.min(95, Number(item.progress) || 8)}%` } })),
        );
      } else if (failed) {
        media = h(
          'div',
          { className: 'ms-failed' },
          h('div', null, t('failed')),
          h('div', null, String(item.error || '').slice(0, 160)),
        );
      } else if (isImage) {
        media = h('img', {
          src: item.url,
          alt: item.prompt,
          loading: 'lazy',
          title: t('previewHint'),
          onClick: () => window.open(item.url, '_blank', 'noopener'),
        });
      } else {
        media = h('video', { src: item.url, controls: true, preload: 'metadata', playsInline: true });
      }

      return h(
        'article',
        { className: 'ms-card' },
        h('div', { className: 'ms-media' }, media),
        h(
          'div',
          { className: 'ms-cardbody' },
          h('div', { className: 'ms-prompttext', title: item.prompt }, item.prompt),
          item.filePath
            ? h(
                'div',
                { className: 'ms-path', title: `${item.filePath} · ${t('copyPath')}`, onClick: () => onCopy(item.filePath) },
                item.filePath,
              )
            : null,
          h(
            'div',
            { className: 'ms-meta' },
            h('span', { className: `ms-chip ${item.status === 'ready' ? 'ok' : item.status === 'failed' ? 'bad' : ''}` }, item.kind === 'video' ? t('videos') : t('images')),
            item.providerLabel ? h('span', { className: 'ms-chip' }, item.providerLabel) : null,
            item.size ? h('span', { className: 'ms-chip' }, item.size) : null,
            item.ratio ? h('span', { className: 'ms-chip' }, item.ratio) : null,
            item.kind === 'video' && item.seconds ? h('span', { className: 'ms-chip' }, `${item.seconds}s`) : null,
            h('span', { className: 'ms-chip' }, formatDate(item.createdAt)),
          ),
          h(
            'div',
            { className: 'ms-actions' },
            item.status === 'ready'
              ? h(
                  'a',
                  { className: 'ms-btn ghost', href: item.downloadUrl, download: true, style: { textDecoration: 'none' } },
                  t('download'),
                )
              : null,
            h(
              'button',
              {
                className: 'ms-btn ghost',
                onClick: async () => {
                  await onCopy(item.prompt);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1200);
                },
              },
              copied ? t('copied') : t('copyPrompt'),
            ),
            h('button', { className: 'ms-btn ghost danger', onClick: () => onDelete(item) }, t('delete')),
          ),
        ),
      );
    }

    /** A new provider follows whichever integration is first in the list. */
    function blankForm(presets) {
      const preset = presets && presets[0];
      return {
        id: '',
        kind: preset?.id || 'openai',
        label: '',
        apiKey: '',
        imageBaseUrl: preset?.image?.baseUrl || '',
        imageModel: preset?.image?.model || '',
        videoBaseUrl: preset?.video?.baseUrl || '',
        videoModel: preset?.video?.model || '',
        imagePath: '',
        videoPath: '',
        videoStatusUrl: '',
        imageMode: '',
        videoMode: '',
        imageSizeValue: '',
        videoSizeValue: '',
        videoForm: '',
      };
    }

    function formFromProvider(provider) {
      return {
        id: provider.id,
        kind: provider.kind || '',
        label: provider.label || '',
        apiKey: '',
        imageBaseUrl: provider.imageBaseUrl || '',
        imageModel: provider.imageModel || '',
        videoBaseUrl: provider.videoBaseUrl || '',
        videoModel: provider.videoModel || '',
        imagePath: provider.imagePath || '',
        videoPath: provider.videoPath || '',
        videoStatusUrl: provider.videoStatusUrl || '',
        imageMode: provider.imageMode || '',
        videoMode: provider.videoMode || '',
        videoSizeValue: provider.videoSizeValue || '',
        imageSizeValue: provider.imageSizeValue || '',
        videoForm: provider.videoForm || '',
      };
    }

    /** Read the choice lists a provider would produce, without saving it. */
    function useDetected(form) {
      const [state, setState] = React.useState({ loading: false, options: null, error: '' });
      const signature = JSON.stringify([form.kind, form.imageBaseUrl, form.imageModel, form.videoBaseUrl, form.videoModel, form.imagePath, form.videoPath, form.imageSizeValue, form.videoSizeValue]);
      React.useEffect(() => {
        if (!form.kind) return undefined;
        let cancelled = false;
        setState((prev) => ({ ...prev, loading: true, error: '' }));
        callApi('draftOptions', { ...form, id: form.id || 'draft' })
          .then((value) => {
            if (!cancelled) setState({ loading: false, options: normalizeOptions(value), error: '' });
          })
          .catch((cause) => {
            if (!cancelled) setState({ loading: false, options: null, error: cause.message || '' });
          });
        return () => {
          cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [signature]);
      return state;
    }

    function Settings({ ctx, t, config, onChanged, onBack }) {
      const [form, setForm] = React.useState(() => blankForm(config?.presets));
      const [busy, setBusy] = React.useState(false);
      const [note, setNote] = React.useState('');
      const [error, setError] = React.useState('');
      const [dirDraft, setDirDraft] = React.useState(config?.outputDir || '');
      const detected = useDetected(form);

      React.useEffect(() => {
        setDirDraft(config?.outputDir || '');
      }, [config?.outputDir]);

      const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

      function reset() {
        setForm(blankForm(config?.presets));
        setError('');
      }

      function edit(provider) {
        setForm(formFromProvider(provider));
        setError('');
      }

      async function save() {
        setBusy(true);
        setError('');
        try {
          const result = await callApi('saveProvider', form);
          setNote(t('stSaved'));
          setTimeout(() => setNote(''), 1600);
          setForm(blankForm(config?.presets));
          onChanged(result.config);
        } catch (cause) {
          setError(cause.message || t('failedGeneric'));
        } finally {
          setBusy(false);
        }
      }

      async function remove(provider) {
        if (!window.confirm(`${t('stDeleteConfirm')} ${provider.label}`)) return;
        try {
          const result = await callApi('deleteProvider', { id: provider.id });
          onChanged(result.config);
          if (form.id === provider.id) reset();
        } catch (cause) {
          setError(cause.message || t('failedGeneric'));
        }
      }

      async function useFor(provider, kind) {
        try {
          const result = await callApi('setDefault', { id: provider.id, kind });
          onChanged(result.config);
        } catch (cause) {
          setError(cause.message || t('failedGeneric'));
        }
      }

      async function test(provider) {
        setBusy(true);
        setError('');
        setNote(t('stTesting'));
        try {
          const result = await callApi('testProvider', { id: provider.id });
          setNote(`${t('stTestOk')} · ${result.ms}ms`);
        } catch (cause) {
          setNote('');
          setError(cause.message || t('failedGeneric'));
        } finally {
          setBusy(false);
        }
      }

      async function saveDir() {
        try {
          const result = await callApi('setOutputDir', { outputDir: dirDraft });
          setNote(t('stDirSaved'));
          setTimeout(() => setNote(''), 1600);
          onChanged({ ...config, outputDir: result.outputDir });
        } catch (cause) {
          setError(cause.message || t('stDirInvalid'));
        }
      }

      async function exportBundle() {
        setBusy(true);
        setError('');
        try {
          const result = await callApi('exportBundle', {});
          setNote(`${t('exportDone')}：${result.file}`);
        } catch (cause) {
          setError(cause.message || t('failedGeneric'));
        } finally {
          setBusy(false);
        }
      }

      const providers = config?.providers || [];
      const kinds = config?.kinds || {};
      const modes = config?.modes || {};
      const presets = config?.presets || [];
      const presetOptions = presets.map((preset) => ({ value: preset.id, label: `${preset.label} · ${preset.hint}` }));
      const isCustom = form.kind === 'custom';
      const imageLabel = (value) => (modes.imageLabels || {})[value] || value;
      const videoLabel = (value) => (modes.videoLabels || {})[value] || (modes.videoLabels || {})[value?.mode] || value;

      const detectedBlock = detected.error
        ? h('div', { className: 'ms-detect' }, `${t('stDetectFail')}：${detected.error}`)
        : detected.options
          ? h(
              'div',
              { className: 'ms-detect' },
              h('div', null, `${t('stDetected')} · ${t('stOptionSizes')}：${joinList(detected.options.imageSizes)}`),
              h('div', null, `${t('stOptionRatios')}：${joinList(detected.options.imageRatios) || '—'}`),
              h('div', null, `${t('stOptionSizes')}（视频）：${joinList(detected.options.videoSizes)}`),
              h('div', null, `${t('stOptionRatios')}（视频）：${joinList(detected.options.videoRatios)} · ${t('stOptionSeconds')}：${joinList(detected.options.videoSeconds)}`),
            )
          : detected.loading
            ? h('div', { className: 'ms-detect' }, t('loading'))
            : null;

      return h(
        'div',
        { className: 'ms-root' },
        h(
          'header',
          { className: 'ms-head' },
          h(
            'div',
            null,
            h('div', { className: 'ms-title' }, t('stTitle')),
            h('div', { className: 'ms-sub' }, t('stSubtitle')),
          ),
          h('div', { className: 'ms-headactions' }, h('button', { className: 'ms-btn ghost', onClick: onBack }, t('back'))),
        ),
        note ? h('div', { className: 'ms-hint ok' }, note) : null,
        error ? h('div', { className: 'ms-hint warn' }, error) : null,
        h(
          'section',
          { className: 'ms-panel' },
          h('div', { className: 'ms-section-title' }, t('stProviderList')),
          h(
            'div',
            { className: 'ms-plist' },
            providers.length === 0 ? h('div', { className: 'ms-hint' }, t('providerMissing')) : null,
            providers.map((provider) =>
              h(
                'div',
                { className: 'ms-prow', key: provider.id },
                h(
                  'div',
                  { className: 'ms-prow-main' },
                  h(
                    'div',
                    { className: 'ms-prow-name' },
                    provider.label,
                    kinds.image === provider.id ? h('span', { className: 'ms-badge' }, t('stActiveImage')) : null,
                    kinds.video === provider.id ? h('span', { className: 'ms-badge' }, t('stActiveVideo')) : null,
                    provider.keySet
                      ? h('span', { className: 'ms-badge muted' }, provider.keyHint)
                      : h('span', { className: 'ms-badge muted' }, t('stNoKey')),
                  ),
                  h('div', { className: 'ms-prow-meta' }, `${provider.imageModel || '-'} · ${provider.videoModel || '-'} · ${videoLabel(provider.videoMode) || '-'}`),
                  h('div', { className: 'ms-prow-meta' }, provider.imageBaseUrl || '-'),
                ),
                h(
                  'div',
                  { className: 'ms-prow-actions' },
                  h('button', { className: 'ms-btn ghost', onClick: () => useFor(provider, 'image') }, t('stUseForImage')),
                  h('button', { className: 'ms-btn ghost', onClick: () => useFor(provider, 'video') }, t('stUseForVideo')),
                  h('button', { className: 'ms-btn ghost', disabled: busy, onClick: () => test(provider) }, t('stTest')),
                  h('button', { className: 'ms-btn ghost', onClick: () => edit(provider) }, t('stEdit')),
                  h('button', { className: 'ms-btn ghost danger', onClick: () => remove(provider) }, t('stDelete')),
                ),
              ),
            ),
          ),
        ),
        h(
          'section',
          { className: 'ms-panel' },
          h('div', { className: 'ms-section-title' }, form.id ? `${t('stEdit')} · ${form.label || form.id}` : t('stAdd')),
          h(
            'div',
            { className: 'ms-form' },
            h(
              Field,
              { label: t('stPreset') },
              h(Select, {
                value: form.kind,
                options: presetOptions,
                onChange: (value) => {
                  const preset = presets.find((item) => item.id === value);
                  setForm((prev) => ({
                    ...prev,
                    kind: value,
                    imageBaseUrl: preset?.image?.baseUrl || '',
                    imageModel: preset?.image?.model || '',
                    videoBaseUrl: preset?.video?.baseUrl || '',
                    videoModel: preset?.video?.model || '',
                  }));
                },
              }),
            ),
            h(Field, { label: t('stLabel') }, h('input', { className: 'ms-input', value: form.label, onChange: (event) => set('label', event.target.value), placeholder: form.kind })),
            h(
              Field,
              { label: t('stKey') },
              h('input', {
                className: 'ms-input',
                type: 'password',
                value: form.apiKey,
                placeholder: form.id ? t('stKeyKeep') : 'sk-...',
                onChange: (event) => set('apiKey', event.target.value),
              }),
            ),
            h(Field, { label: t('stImageBase') }, h('input', { className: 'ms-input', value: form.imageBaseUrl, onChange: (event) => set('imageBaseUrl', event.target.value) })),
            h(Field, { label: t('stImageModel') }, h('input', { className: 'ms-input', value: form.imageModel, onChange: (event) => set('imageModel', event.target.value) })),
            h(Field, { label: t('stVideoBase') }, h('input', { className: 'ms-input', value: form.videoBaseUrl, onChange: (event) => set('videoBaseUrl', event.target.value) })),
            h(Field, { label: t('stVideoModel') }, h('input', { className: 'ms-input', value: form.videoModel, onChange: (event) => set('videoModel', event.target.value) })),
            isCustom
              ? h(
                  React.Fragment,
                  null,
                  h(Field, { label: t('stImagePath') }, h('input', { className: 'ms-input', value: form.imagePath, onChange: (event) => set('imagePath', event.target.value) })),
                  h(Field, { label: t('stVideoPath') }, h('input', { className: 'ms-input', value: form.videoPath, onChange: (event) => set('videoPath', event.target.value) })),
                  h(Field, { label: t('stStatusUrl') }, h('input', { className: 'ms-input', value: form.videoStatusUrl, onChange: (event) => set('videoStatusUrl', event.target.value) })),
                  h(
                    Field,
                    { label: t('stImageMode') },
                    h(Select, {
                      value: form.imageMode,
                      options: (modes.image || []).map((value) => ({ value, label: imageLabel(value) })),
                      onChange: (value) => set('imageMode', value),
                    }),
                  ),
                  h(
                    Field,
                    { label: t('stVideoMode') },
                    h(Select, {
                      value: form.videoMode,
                      options: (modes.video || []).map((value) => ({ value, label: videoLabel(value) })),
                      onChange: (value) => set('videoMode', value),
                    }),
                  ),
                  h(
                    Field,
                    { label: t('stImageSizeValue') },
                    h(Select, { value: form.imageSizeValue, options: modes.imageSizesFields || [], onChange: (value) => set('imageSizeValue', value) }),
                  ),
                  h(
                    Field,
                    { label: t('stVideoSizeValue') },
                    h(Select, { value: form.videoSizeValue, options: modes.videoSizesFields || [], onChange: (value) => set('videoSizeValue', value) }),
                  ),
                )
              : null,
          ),
          h('div', { className: 'ms-note' }, t('stCustomHint')),
          detectedBlock,
          h(
            'div',
            { className: 'ms-formfoot' },
            h('button', { className: 'ms-btn primary', disabled: busy, onClick: save }, t('stSave')),
            h('button', { className: 'ms-btn ghost', onClick: reset }, t('stCancel')),
          ),
        ),
        h(
          'section',
          { className: 'ms-panel' },
          h('div', { className: 'ms-section-title' }, t('stDir')),
          h('div', { className: 'ms-note' }, t('stDirHint')),
          h(
            'div',
            { className: 'ms-controls' },
            h('input', { className: 'ms-input', style: { flex: 1, minWidth: 260 }, value: dirDraft, onChange: (event) => setDirDraft(event.target.value) }),
            h('button', { className: 'ms-btn primary', onClick: saveDir }, t('stDirSave')),
          ),
        ),
        h(
          'section',
          { className: 'ms-panel' },
          h('div', { className: 'ms-section-title' }, t('exportPkg')),
          h('div', { className: 'ms-note' }, t('pkgHint')),
          h(
            'div',
            { className: 'ms-formfoot' },
            h('button', { className: 'ms-btn', disabled: busy, onClick: exportBundle }, busy ? t('exporting') : t('exportPkg')),
            h('span', { className: 'ms-note' }, t('exportHint')),
          ),
        ),
      );
    }

    function Panel({ ctx }) {
      const locale = useLocale(ctx);
      const t = makeT(locale);
      const [items, setItems] = React.useState([]);
      const [loading, setLoading] = React.useState(true);
      const [filter, setFilter] = React.useState('all');
      const [kind, setKind] = React.useState('image');
      const [prompt, setPrompt] = React.useState('');
      const [size, setSize] = React.useState('');
      const [ratio, setRatio] = React.useState('');
      const [videoSize, setVideoSize] = React.useState('');
      const [videoRatio, setVideoRatio] = React.useState('');
      const [seconds, setSeconds] = React.useState('');
      const [busy, setBusy] = React.useState(false);
      const [note, setNote] = React.useState('');
      const [error, setError] = React.useState('');
      const [cfg, setCfg] = React.useState(null);
      const [showSettings, setShowSettings] = React.useState(false);
      const [pollId, setPollId] = React.useState(null);

      const loadConfig = React.useCallback(async () => {
        const config = await callApi('config');
        setCfg(config);
        return config;
      }, []);

      const loadOptions = React.useCallback(async (config, forKind) => {
        const byKind = config?.optionsByKind || {};
        try {
          const value = await callApi('options', { kind: forKind, id: config?.kinds?.[forKind] });
          return normalizeOptions(value?.options);
        } catch {
          return normalizeOptions(byKind[forKind] || config?.options);
        }
      }, []);

      const load = React.useCallback(async () => {
        setLoading(true);
        try {
          const [library] = await Promise.all([callApi('library'), loadConfig()]);
          setItems(library.items || []);
        } catch (cause) {
          setError(cause.message || t('failedGeneric'));
        } finally {
          setLoading(false);
        }
      }, [loadConfig]);

      React.useEffect(() => {
        load();
      }, [load]);

      React.useEffect(() => {
        if (!pollId) return undefined;
        let cancelled = false;
        const timer = setInterval(async () => {
          try {
            const result = await callApi('videoStatus', { id: pollId });
            if (cancelled) return;
            setItems((prev) => prev.map((item) => (item.id === result.item.id ? result.item : item)));
            if (result.item.status !== 'pending') {
              setPollId(null);
              setBusy(false);
              setNote(result.item.status === 'ready' ? '' : result.item.error || t('failed'));
              load();
            }
          } catch (cause) {
            if (cancelled) return;
            setPollId(null);
            setBusy(false);
            setError(cause.message || t('failedGeneric'));
          }
        }, 3000);
        return () => {
          cancelled = true;
          clearInterval(timer);
        };
      }, [pollId, load]);

      const visible = items.filter((item) => filter === 'all' || item.kind === filter);
      const providers = cfg?.providers || [];
      const [options, setOptions] = React.useState(() => normalizeOptions(cfg?.options));
      const imageProviderId = cfg?.kinds?.image;
      const videoProviderId = cfg?.kinds?.video;
      const activeId = kind === 'image' ? imageProviderId : videoProviderId;
      const activeProvider = providers.find((provider) => provider.id === activeId) || providers[0] || null;

      // Selecting the active provider re-reads the lists it serves, so the
      // controls always show what this provider accepts instead of a fixed set.
      React.useEffect(() => {
        if (!cfg) return undefined;
        let cancelled = false;
        loadOptions(cfg, kind).then((next) => {
          if (cancelled) return;
          setOptions(next);
          setSize((prev) => (next.imageSizes.includes(prev) ? prev : next.imageSizes[0]));
          setRatio((prev) => (next.imageRatios.includes(prev) ? prev : next.imageRatios[0] || ''));
          setVideoSize((prev) => (next.videoSizes.includes(prev) ? prev : next.videoSizes[0]));
          setVideoRatio((prev) => (next.videoRatios.includes(prev) ? prev : next.videoRatios[0] || ''));
          setSeconds((prev) => (next.videoSeconds.includes(prev) ? prev : next.videoSeconds[0] || ''));
        });
        return () => {
          cancelled = true;
        };
      }, [cfg?.kinds?.image, cfg?.kinds?.video, kind, loadOptions]);

      async function switchProvider(id) {
        try {
          const result = await callApi('setDefault', { id, kind });
          setCfg(result.config);
        } catch (cause) {
          setError(cause.message || t('failedGeneric'));
        }
      }

      async function generate() {
        if (!prompt.trim() || busy) return;
        setError('');
        setNote('');
        setBusy(true);
        try {
          if (kind === 'image') {
            setNote(t('generatingImage'));
            const result = await callApi('image', { prompt, size, ratio });
            setItems((prev) => [result.item, ...prev.filter((item) => item.id !== result.item.id)]);
            setNote('');
          } else {
            const result = await callApi('videoStart', { prompt, seconds, size: videoSize, aspectRatio: videoRatio });
            setItems((prev) => [result.item, ...prev.filter((item) => item.id !== result.item.id)]);
            setNote(t('generatingVideo'));
            setPollId(result.item.id);
            return;
          }
        } catch (cause) {
          setError(cause.message || t('failedGeneric'));
          if (cause.code === 'media-atelier/quota') setNote(t('videoQuota'));
        } finally {
          setBusy(false);
        }
      }

      async function remove(item) {
        if (!window.confirm(t('deleteConfirm'))) return;
        try {
          await callApi('delete', { id: item.id });
          setItems((prev) => prev.filter((entry) => entry.id !== item.id));
        } catch (cause) {
          setError(cause.message || t('failedGeneric'));
        }
      }

      async function copy(text) {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          /* clipboard unavailable */
        }
      }

      if (showSettings) {
        return h(Settings, {
          ctx,
          t,
          config: cfg,
          onChanged: (next) => setCfg(next),
          onBack: () => {
            setShowSettings(false);
            load();
          },
        });
      }

      const image = kind === 'image';
      const providerOptions = providers.map((provider) => ({ value: provider.id, label: provider.label }));
      const sizeOptions = image ? options.imageSizes : options.videoSizes;
      const ratioOptions = image ? options.imageRatios : options.videoRatios;
      const sizeValue = image ? size : videoSize;
      const ratioValue = image ? ratio : videoRatio;
      return h(
        'div',
        { className: 'ms-root' },
        h(
          'header',
          { className: 'ms-head' },
          h(
            'div',
            null,
            h('div', { className: 'ms-title' }, t('title')),
            h('div', { className: 'ms-sub' }, t('subtitle')),
          ),
          h(
            'div',
            { className: 'ms-headactions' },
            h('button', { className: 'ms-btn ghost', onClick: load, disabled: loading }, t('refresh')),
            h('button', { className: 'ms-btn ghost', onClick: () => setShowSettings(true) }, t('settings')),
          ),
        ),
        providers.length === 0 ? h('div', { className: 'ms-banner' }, h('span', null, t('providerMissing'))) : null,
        h(
          'section',
          { className: 'ms-composer' },
          h(
            'div',
            { className: 'ms-composer-head' },
            h('div', { className: 'ms-composer-title' }, t('composerTitle')),
            h(
              'div',
              { className: 'ms-controls' },
              h(
                'label',
                { className: 'ms-field' },
                t('providerSwitch'),
                h(Select, { value: activeProvider?.id || '', options: providerOptions, onChange: switchProvider }),
              ),
              h(
                'div',
                { className: 'ms-seg' },
                h('button', { className: image ? 'on' : '', onClick: () => setKind('image') }, t('image')),
                h('button', { className: image ? '' : 'on', onClick: () => setKind('video') }, t('video')),
              ),
            ),
          ),
          h('textarea', {
            className: 'ms-prompt',
            value: prompt,
            placeholder: t('promptPlaceholder'),
            onChange: (event) => setPrompt(event.target.value),
          }),
          h(
            'div',
            { className: 'ms-controls' },
            image ? null : h('label', { className: 'ms-field' }, t('seconds'), h(Select, { value: seconds, options: options.videoSeconds, onChange: setSeconds })),
            h('label', { className: 'ms-field' }, t('size'), h(Select, { value: sizeValue, options: sizeOptions, onChange: image ? setSize : setVideoSize })),
            ratioOptions.length
              ? h('label', { className: 'ms-field' }, t('ratio'), h(Select, { value: ratioValue, options: ratioOptions, onChange: image ? setRatio : setVideoRatio }))
              : null,
            activeProvider
              ? h('span', { className: 'ms-hint' }, `${activeProvider.label} · ${image ? activeProvider.imageModel : activeProvider.videoModel}`)
              : null,
            h('div', { className: 'ms-spacer' }),
            h(
              'button',
              { className: 'ms-btn primary', onClick: generate, disabled: busy || !prompt.trim() || !activeProvider },
              busy ? t('generating') : t('generate'),
            ),
          ),
          note ? h('div', { className: 'ms-hint warn' }, note) : null,
          error ? h('div', { className: 'ms-hint warn' }, error) : null,
        ),
        h(
          'div',
          { className: 'ms-tabs' },
          ['all', 'image', 'video'].map((value) =>
            h(
              'button',
              { key: value, className: `ms-tab ${filter === value ? 'on' : ''}`, onClick: () => setFilter(value) },
              value === 'all' ? t('all') : value === 'image' ? t('images') : t('videos'),
            ),
          ),
          h('span', { className: 'ms-count' }, `${visible.length} ${t('count')}`),
        ),
        loading
          ? h('div', { className: 'ms-empty' }, t('loading'))
          : visible.length === 0
            ? h('div', { className: 'ms-empty' }, items.length === 0 ? t('empty') : t('emptyFiltered'))
            : h(
                'div',
                { className: 'ms-grid' },
                visible.map((item) => h(Card, { key: item.id, item, t, onDelete: remove, onCopy: copy })),
              ),
        h('div', { className: 'ms-foot' }, t('localOnly')),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        try {
          ctx.effect(() => {
            try {
              return require('styles').insert(CSS);
            } catch {
              const element = document.createElement('style');
              element.dataset.dshPlugin = MAIN_KEY;
              element.textContent = CSS;
              document.head.appendChild(element);
              return () => element.remove();
            }
          }, `${MAIN_KEY} styles`);
        } catch {
          /* styling is best-effort */
        }

        const locale = ctx.get('locale');
        try {
          locale?.register?.(NS, 'zh', DICT.zh);
          locale?.register?.(NS, 'en', DICT.en);
          locale?.bind?.(NS);
        } catch {
          /* locale is best-effort */
        }

        const sidebarLabel = () => {
          try {
            const current = ctx.get('locale')?.getLocale?.();
            return makeT(current)('title');
          } catch {
            return makeT(undefined)('title');
          }
        };

        try {
          ctx.slots.inject('sidebar.panellist', () =>
            ctx.slots.register(
              { name: 'sidebar.panellist', id: MAIN_KEY, order: 0, label: sidebarLabel },
              SidebarIcon,
            ),
          );
        } catch {
          /* older hosts can still use the legacy launcher registry */
        }

        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: MAIN_KEY }, () => h(Panel, { ctx })),
        );

        try {
          const list = (globalThis[REGISTRY] ||= []);
          if (!list.some((entry) => entry?.id === MAIN_KEY)) {
            list.push({
              id: MAIN_KEY,
              title: '媒体工坊',
              description: '多提供商生图 / 生视频 / 产物库',
              icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
              open(api) {
                api?.layout?.selectPanel?.(MAIN_KEY);
              },
            });
          }
        } catch {
          /* registry is best-effort */
        }
      },
    };
  },
});
