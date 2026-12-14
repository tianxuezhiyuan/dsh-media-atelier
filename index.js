import { mkdir, readFile, writeFile, stat, unlink, cp } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

export const name = 'media_atelier';

const PREFIX = '/media-atelier';
const SLOT = '__DSH_MEDIA_ATELIER_ROUTE__';
const HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
const ROOT = path.join(HOME, 'media-atelier');
// Earlier releases of this plugin were branded after one provider; a data
// folder left over from them still holds real keys and media.
const LEGACY_ROOTS = [path.join(HOME, 'agnes-media'), path.join(HOME, 'media-studio')];
const DEFAULT_OUTPUT_DIR = path.join(ROOT, 'media');
const CONFIG_FILE = path.join(ROOT, 'config.json');
const LIBRARY_FILE = path.join(ROOT, 'library.json');
const renderedAttachments = new Map();

// Neutral fallbacks: used only when neither the provider nor its preset declares
// a list, so an unknown endpoint never inherits one vendor's tier names.
const IMAGE_SIZES = ['1024x1024', '1536x1024', '1024x1536'];
const IMAGE_RATIOS = ['1:1', '16:9', '9:16', '4:3', '3:4'];
const VIDEO_SIZES = ['1280x720', '720x1280', '1920x1080'];
const VIDEO_RATIOS = ['16:9', '9:16', '1:1', '4:3', '3:4'];
const VIDEO_SECONDS = ['4', '5', '6', '8', '10', '12'];
// The Agnes preset names its own tier-based sizes; they are not a global default.
const AGNES_IMAGE_SIZES = ['1K', '2K', '3K', '4K'];
const AGNES_VIDEO_SIZES = ['720P', '1080P', '1K', '2K'];

/**
 * How a video job is driven. The id is also the value stored in a provider's
 * `video.mode`, so it doubles as the registry key the settings page lists.
 *   submit  request that starts a render (POST, upload, ...)
 *   status  request that reads a running job back
 *   read    where the finished video URL sits in that answer
 *   done    job states that mean finished; an empty list means "no state, read the URL"
 */
const VIDEO_FLOWS = {
  'agnes-poll': {
    submit: 'job-then-poll',
    status: 'status-url',
    read: 'url',
    done: ['completed', 'succeeded', 'success', 'done', 'ready'],
  },
  'openai-poll': {
    submit: 'job-then-poll',
    status: 'status-url',
    read: 'content.video_url',
    done: ['completed', 'succeeded', 'success', 'done', 'ready'],
  },
  'openai-sync': {
    submit: 'sync',
    status: '',
    read: 'url',
    done: [],
  },
};

/** How an image answer is read. */
const IMAGE_MODES = {
  openai: 'data[0].url / data[0].b64_json',
  raw: 'the response body itself is the image bytes',
};

/** Where a provider accepts a convenience size / ratio, as a dotted request path. */
const IMAGE_SIZES_FIELDS = { size: 'size', 'size-1024x1024': 'size', '1024x1024': 'size', none: '' };
const VIDEO_SIZES_FIELDS = { size: 'size', 'size-720p': 'size', '720x1280': 'size', '1280x720': 'size', none: '' };

/**
 * Built-in provider presets. Every field is data, not code: a preset only
 * describes where to send a request and how to read the answer back, so a
 * provider can be added from the settings page without touching the plugin.
 *
 * No preset is "the" provider: an install picks whichever one the user
 * configures, and the agent-facing tool descriptions are generated from the
 * provider that is active at call time.
 */
const PROVIDER_PRESETS = [
  {
    id: 'agnes',
    label: 'Agnes Studio',
    hint: 'agnes-image-2.5-flash / agnes-video-2.5-flash',
    image: {
      baseUrl: 'https://apihub.agnes-ai.com/v1',
      path: '/images/generations',
      model: 'agnes-image-2.5-flash',
      mode: 'openai',
      auth: { style: 'bearer', header: 'Authorization', scheme: 'Bearer' },
      request: {
        sizeField: 'size',
        ratioField: 'ratio',
        sizeValue: 'size',
        sizes: AGNES_IMAGE_SIZES,
        ratios: IMAGE_RATIOS,
        responseFormatPath: 'extra_body.response_format',
      },
    },
    video: {
      baseUrl: 'https://apihub.agnes-ai.com/v1',
      path: '/videos',
      method: 'POST',
      statusUrl: 'https://apihub.agnes-ai.com/agnesapi?video_id={remoteId}&model_name={model}',
      model: 'agnes-video-2.5-flash',
      mode: 'agnes-poll',
      body: {
        modelField: 'model',
        promptField: 'prompt',
        secondsField: 'seconds',
        sizeField: 'size',
        ratioField: 'aspect_ratio',
        modeField: 'mode',
        modeValue: 'text',
      },
      jobIdPath: 'video_id',
      statusPath: 'status',
      progressPath: 'progress',
      urlPath: 'url',
      sizes: AGNES_VIDEO_SIZES,
      ratios: VIDEO_RATIOS,
      seconds: VIDEO_SECONDS,
    },
  },
  {
    id: 'openai',
    label: 'OpenAI',
    hint: 'gpt-image-1 / sora-2',
    image: {
      baseUrl: 'https://api.openai.com/v1',
      path: '/images/generations',
      model: 'gpt-image-1',
      mode: 'openai',
      auth: { style: 'bearer', header: 'Authorization', scheme: 'Bearer' },
      request: {
        sizeField: 'size',
        sizeValue: '1024x1024',
        sizes: ['1024x1024', '1536x1024', '1024x1536', 'auto'],
        ratioField: 'ratio',
        ratios: IMAGE_RATIOS,
        responseFormatPath: 'extra_body.response_format',
      },
    },
    video: {
      baseUrl: 'https://api.openai.com/v1',
      path: '/videos',
      method: 'POST',
      statusUrl: '{baseUrl}/videos/{remoteId}',
      model: 'sora-2',
      mode: 'openai-poll',
      body: {
        modelField: 'model',
        promptField: 'prompt',
        secondsField: 'seconds',
        sizeField: 'size',
        ratioField: 'aspect_ratio',
      },
      jobIdPath: 'id',
      statusPath: 'status',
      progressPath: 'progress',
      urlPath: 'content.video_url',
      sizes: ['720x1280', '1280x720', '1024x1792', '1792x1024'],
      ratios: VIDEO_RATIOS,
      seconds: ['4', '8', '12'],
    },
  },
  {
    id: 'openai-compat',
    label: 'OpenAI-compatible endpoint',
    hint: 'Any OpenAI-compatible gateway, for example http://127.0.0.1:11434/v1',
    // Nothing here is filed in by the preset: a relay states its own models and
    // sizes, so the form opens empty and the panel offers whatever is typed in.
    image: {
      baseUrl: '',
      path: '/images/generations',
      model: '',
      mode: 'openai',
      auth: { style: 'bearer', header: 'Authorization', scheme: 'Bearer' },
      request: { sizeField: 'size', ratioField: 'ratio', ratioValue: 'aspect_ratio', responseFormatPath: 'extra_body.response_format' },
    },
    video: {
      baseUrl: '',
      path: '/videos',
      method: 'POST',
      statusUrl: '{baseUrl}/videos/{remoteId}',
      model: '',
      mode: 'openai-poll',
      body: { modelField: 'model', promptField: 'prompt', secondsField: 'seconds', sizeField: 'size', ratioField: 'aspect_ratio' },
      jobIdPath: 'id',
      statusPath: 'status',
      progressPath: 'progress',
      urlPath: 'content.video_url',
    },
  },
  {
    id: 'custom',
    label: 'Custom',
    hint: 'Bring any HTTP endpoint and set its paths, status URL and modes yourself',
    image: {
      baseUrl: '',
      path: '/images/generations',
      model: '',
      mode: 'openai',
      auth: { style: 'bearer', header: 'Authorization', scheme: 'Bearer' },
      request: { sizeField: 'size', ratioField: 'ratio', ratioValue: 'aspect_ratio', responseFormatPath: 'extra_body.response_format' },
    },
    video: {
      baseUrl: '',
      path: '/videos',
      method: 'POST',
      statusUrl: '',
      model: '',
      mode: 'agnes-poll',
      body: {
        modelField: 'model',
        promptField: 'prompt',
        secondsField: 'seconds',
        sizeField: 'size',
        ratioField: 'aspect_ratio',
        modeField: '',
        modeValue: '',
      },
      jobIdPath: 'id',
      statusPath: 'status',
      progressPath: 'progress',
      urlPath: 'url',
    },
  },
];

const JSON_HEADERS = { Accept: 'application/json', 'Content-Type': 'application/json' };
const FORM_HEADERS = { Accept: 'application/json' };
const HEADERS_BY_FORM = { json: JSON_HEADERS, 'multipart/form-data': FORM_HEADERS };

/** How each request body form carries its fields. */
const BODY_FORMS = {
  json: (fields) => {
    const body = {};
    for (const [key, value] of fields) if (key) body[key] = value;
    return JSON.stringify(body);
  },
  'multipart/form-data': (fields) => {
    const form = new FormData();
    for (const [key, value] of fields) if (key) form.append(key, String(value));
    return form;
  },
};

class MediaError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

let libraryLock = Promise.resolve();
let configCache = null;

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

/** Copy a previous data folder forward once; never delete the original. */
async function adoptLegacyRoot() {
  if (await exists(CONFIG_FILE)) return;
  for (const legacy of LEGACY_ROOTS) {
    if (!(await exists(legacy))) continue;
    try {
      await mkdir(ROOT, { recursive: true });
      await cp(legacy, ROOT, { recursive: true, force: false, errorOnExist: false });
      return;
    } catch {
      /* a failed copy leaves the old folder untouched and the next start retries */
    }
  }
}

async function loadConfig() {
  // Always read from disk: provider settings change from the settings page and
  // must take effect on the very next request, not on the next process start.
  const fresh = (await readJson(CONFIG_FILE, {})) || {};
  configCache = migrateConfig(fresh);
  return configCache;
}

async function saveConfig() {
  await mkdir(ROOT, { recursive: true });
  await writeFile(CONFIG_FILE, JSON.stringify(configCache, null, 2), 'utf8');
}

function newProviderId() {
  return `p_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
}

function presetFor(kind) {
  // An unknown kind must not inherit the first preset's vendor quirks: fall back
  // to the custom preset, whose fields are all blank or generic.
  const preset = PROVIDER_PRESETS.find((item) => item.id === kind)
    || PROVIDER_PRESETS.find((item) => item.id === 'custom');
  return JSON.parse(JSON.stringify(preset));
}

/** Bring an older config ({apiKey, outputDir}) forward without losing the key. */
function migrateConfig(config) {
  const next = config && typeof config === 'object' ? config : {};
  next.providers = Array.isArray(next.providers) ? next.providers : [];
  if (next.providers.length === 0) {
    const preset = presetFor('agnes');
    if (typeof next.apiKey === 'string' && next.apiKey.trim()) preset.apiKey = next.apiKey.trim();
    next.providers.push(preset);
  }
  next.defaultProvider = typeof next.defaultProvider === 'string' && next.defaultProvider ? next.defaultProvider : next.providers[0].id;
  if (!next.providers.some((provider) => provider.id === next.defaultProvider)) next.defaultProvider = next.providers[0].id;
  next.kinds = next.kinds && typeof next.kinds === 'object' ? next.kinds : {};
  // The old default location lived under a different plugin name; repoint it
  // at the new default so copied media lands where this release looks for it.
  const legacyDir = (root) => String(next.outputDir || '') === root || String(next.outputDir || '').startsWith(`${root}${path.sep}`);
  if (LEGACY_ROOTS.some(legacyDir) || legacyDir(path.join(HOME, 'media-studio', 'media'))) next.outputDir = DEFAULT_OUTPUT_DIR;
  delete next.apiKey;
  return next;
}

/**
 * A provider as the settings page sees it: the stored data, with the key
 * masked. The browser never receives a full credential it did not type.
 */
function publicProvider(provider) {
  const key = typeof provider.apiKey === 'string' ? provider.apiKey : '';
  return {
    id: provider.id,
    kind: provider.kind || 'agnes',
    label: provider.label || provider.id,
    imageBaseUrl: provider.image?.baseUrl || '',
    imageModel: provider.image?.model || '',
    imagePath: provider.image?.path || '',
    imageSizeValue: provider.image?.request?.sizeField ?? 'size',
    videoBaseUrl: provider.video?.baseUrl || '',
    videoModel: provider.video?.model || '',
    videoPath: provider.video?.path || '',
    videoStatusUrl: provider.video?.statusUrl || '',
    videoSizeValue: provider.video?.body?.sizeField ?? 'size',
    imageMode: provider.image?.mode || 'openai',
    videoMode: provider.video?.mode || 'agnes-poll',
    keySet: Boolean(key),
    keyHint: key ? `${key.slice(0, 4)}…${key.slice(-4)}` : '',
    updatedAt: provider.updatedAt || null,
  };
}

/**
 * The choice lists the panel shows for a provider. They come from the provider
 * itself when it declares them, otherwise from its preset, otherwise from the
 * generic defaults: a relay that serves different sizes can say so in its
 * preset and the panel follows without any UI change.
 */
function optionsOf(provider) {
  const imagePreset = presetFor(provider.kind).image.request;
  const videoPreset = presetFor(provider.kind).video;
  const image = provider.image || {};
  const video = provider.video || {};
  const request = image.request || {};
  return {
    imageSizes: Array.isArray(request.sizes) && request.sizes.length ? request.sizes : imagePreset.sizes || IMAGE_SIZES,
    imageRatios: request.ratioField ? (Array.isArray(request.ratios) && request.ratios.length ? request.ratios : imagePreset.ratios || IMAGE_RATIOS) : [],
    videoSizes: Array.isArray(video.sizes) && video.sizes.length ? video.sizes : videoPreset.sizes || VIDEO_SIZES,
    videoRatios: Array.isArray(video.ratios) && video.ratios.length ? video.ratios : videoPreset.ratios || VIDEO_RATIOS,
    videoSeconds: Array.isArray(video.seconds) && video.seconds.length ? video.seconds : videoPreset.seconds || VIDEO_SECONDS,
  };
}

/** A one-line summary of how a provider is wired, used in errors and tool text. */
function flowSummary(provider) {
  const image = provider.image || {};
  const video = provider.video || {};
  const flow = VIDEO_FLOWS[video.mode] || VIDEO_FLOWS['agnes-poll'];
  return {
    image: `${image.model || '?'} · ${image.baseUrl || '?'}${image.path || ''} · ${image.mode || 'openai'}`,
    video: `${video.model || '?'} · ${video.baseUrl || image.baseUrl || '?'}${video.path || ''} · ${video.mode || 'agnes-poll'} (${flow.submit})`,
  };
}

function publicConfig(config) {
  const kinds = { image: config.kinds.image || config.defaultProvider, video: config.kinds.video || config.defaultProvider };
  const byKind = (kind) => config.providers.find((provider) => provider.id === kinds[kind]) || config.providers[0] || {};
  return {
    providers: config.providers.map(publicProvider),
    defaultProvider: config.defaultProvider,
    kinds,
    outputDir: config.outputDir || DEFAULT_OUTPUT_DIR,
    defaultOutputDir: DEFAULT_OUTPUT_DIR,
    root: ROOT,
    libraryFile: LIBRARY_FILE,
    presets: PROVIDER_PRESETS.map((preset) => ({
      id: preset.id,
      key: preset.id,
      label: preset.label,
      hint: preset.hint,
      image: { baseUrl: preset.image.baseUrl, model: preset.image.model },
      video: { baseUrl: preset.video.baseUrl, model: preset.video.model },
    })),
    modes: {
      image: Object.keys(IMAGE_MODES),
      imageLabels: IMAGE_MODES,
      imageSizesFields: Object.keys(IMAGE_SIZES_FIELDS),
      video: Object.keys(VIDEO_FLOWS),
      videoLabels: VIDEO_FLOWS,
      videoSizesFields: Object.keys(VIDEO_SIZES_FIELDS),
    },
    // Both sets up front, so the composer has real choices before its first
    // per-kind request comes back.
    options: optionsOf(byKind('image')),
    optionsByKind: { image: optionsOf(byKind('image')), video: optionsOf(byKind('video')) },
    sizes: { image: IMAGE_SIZES, imageRatios: IMAGE_RATIOS, video: VIDEO_SIZES, videoRatios: VIDEO_RATIOS, seconds: VIDEO_SECONDS },
  };
}

function upsertProvider(config, input) {
  const id = typeof input.id === 'string' && input.id ? input.id : newProviderId();
  const existing = config.providers.find((provider) => provider.id === id);
  const kind = typeof input.kind === 'string' && PROVIDER_PRESETS.some((preset) => preset.id === input.kind) ? input.kind : existing?.kind || 'agnes';
  const base = existing ? JSON.parse(JSON.stringify(existing)) : presetFor(kind);
  base.id = id;
  base.kind = kind;
  if (typeof input.label === 'string' && input.label.trim()) base.label = input.label.trim();
  if (!existing) base.label = input.label?.trim?.() || base.label || id;

  const assign = (target, key, value) => {
    if (typeof value === 'string' && value.trim()) target[key] = value.trim();
  };
  base.image = base.image || {};
  base.video = base.video || {};
  base.image.request = base.image.request || {};
  base.video.body = base.video.body || {};
  assign(base.image, 'baseUrl', input.imageBaseUrl);
  assign(base.image, 'model', input.imageModel);
  assign(base.video, 'baseUrl', input.videoBaseUrl);
  assign(base.video, 'model', input.videoModel);
  if (kind === 'custom') {
    assign(base.image, 'path', input.imagePath);
    assign(base.video, 'path', input.videoPath);
    assign(base.video, 'statusUrl', input.videoStatusUrl);
    if (typeof input.imageMode === 'string' && Object.hasOwn(IMAGE_MODES, input.imageMode)) base.image.mode = input.imageMode;
    if (typeof input.videoMode === 'string' && Object.hasOwn(VIDEO_FLOWS, input.videoMode)) base.video.mode = input.videoMode;
    // An empty choice clears the field: the body then omits it entirely.
    if (typeof input.imageSizeValue === 'string') base.image.request.sizeValue = IMAGE_SIZES_FIELDS[input.imageSizeValue] ?? 'size';
    if (typeof input.videoSizeValue === 'string') base.video.body.sizeField = VIDEO_SIZES_FIELDS[input.videoSizeValue] ?? 'size';
    if (typeof input.videoForm === 'string' && Object.hasOwn(BODY_FORMS, input.videoForm)) base.video.form = input.videoForm;
  }
  // An empty key field means "keep the stored key"; an explicit null clears it.
  if (input.apiKey === null) base.apiKey = '';
  else if (typeof input.apiKey === 'string' && input.apiKey.trim()) base.apiKey = input.apiKey.trim();
  base.updatedAt = new Date().toISOString();

  const index = config.providers.findIndex((provider) => provider.id === id);
  if (index >= 0) config.providers[index] = base;
  else config.providers.push(base);
  if (!config.providers.some((provider) => provider.id === config.defaultProvider)) config.defaultProvider = id;
  return base;
}

async function activeProvider(kind) {
  const config = await loadConfig();
  const preferred = kind ? config.kinds[kind] : undefined;
  const id = preferred || config.defaultProvider;
  const provider = config.providers.find((item) => item.id === id) || config.providers[0];
  if (!provider) throw new MediaError('media-atelier/no-provider', 'No provider configured');
  return provider;
}

/**
 * The key a request signs with. A provider stores its own; the environment is
 * the fallback so a key never has to be typed into the page. MEDIA_API_KEY is
 * provider-neutral and wins; AGNES_API_KEY stays readable for the Agnes preset
 * so an install that predates the rename keeps working.
 */
function keyOf(provider) {
  if (typeof provider.apiKey === 'string' && provider.apiKey.trim()) return provider.apiKey.trim();
  if (process.env.MEDIA_API_KEY && String(process.env.MEDIA_API_KEY).trim()) return String(process.env.MEDIA_API_KEY).trim();
  if (provider.kind === 'agnes' && process.env.AGNES_API_KEY) return String(process.env.AGNES_API_KEY).trim();
  return '';
}

async function outputDir() {
  const config = await loadConfig();
  return typeof config.outputDir === 'string' && config.outputDir.trim() ? config.outputDir : DEFAULT_OUTPUT_DIR;
}

async function ensureDirs() {
  await mkdir(await outputDir(), { recursive: true });
}

async function setOutputDir(dir) {
  const trimmed = String(dir || '').trim();
  if (!trimmed || !path.isAbsolute(trimmed)) {
    throw new MediaError('media-atelier/bad-path', `Output directory must be an absolute path (received: ${trimmed || 'empty'})`);
  }
  await mkdir(trimmed, { recursive: true });
  const config = await loadConfig();
  config.outputDir = trimmed;
  await saveConfig();
  return trimmed;
}

/** Read `a.b.c` from a JSON object; used by the data-driven response shapes. */
function pick(root, dotted) {
  if (!dotted) return undefined;
  let node = root;
  for (const part of String(dotted).split('.')) {
    if (node === null || node === undefined) return undefined;
    node = node[part];
  }
  return node;
}

function setPath(root, dotted, value) {
  const parts = String(dotted || '').split('.').filter(Boolean);
  if (parts.length === 0 || value === undefined) return;
  let node = root;
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (node[parts[index]] === null || typeof node[parts[index]] !== 'object') node[parts[index]] = {};
    node = node[parts[index]];
  }
  node[parts[parts.length - 1]] = value;
}

function baseOf(baseUrl) {
  return String(baseUrl || '').replace(/\/+$/, '');
}

function endpointOf(baseUrl, apiPath) {
  const base = baseOf(baseUrl);
  if (!base) throw new MediaError('media-atelier/bad-provider', 'Base URL is empty: set it in the provider settings');
  if (!apiPath) return base;
  if (/^https:\/\//i.test(apiPath)) return apiPath;
  return `${base}${apiPath.startsWith('/') ? '' : '/'}${apiPath}`;
}

function providerError(provider, status, payload) {
  const errorCode = payload.code || payload.error?.code || `http-${status}`;
  const message = payload.message || payload.error?.message || `${provider.label} request failed (HTTP ${status})`;
  if (String(errorCode).includes('insufficient_user_quota') || /quota|insufficient_quota|billing/i.test(String(message))) {
    return new MediaError('media-atelier/quota', `${provider.label}: ${message}`);
  }
  if (status === 401 || status === 403) {
    return new MediaError('media-atelier/unauthorized', `${provider.label} rejected the API key: ${message}`);
  }
  if (status === 429 || /queue is full|try again later|rate limit/i.test(String(message))) {
    return new MediaError('media-atelier/busy', `${provider.label} is busy, retry later: ${message}`);
  }
  return new MediaError(`media-atelier/${errorCode}`, `${provider.label}: ${message}`);
}

async function providerFetch(provider, url, init, signal, attempt = 0) {
  const apiKey = keyOf(provider);
  if (!apiKey) {
    throw new MediaError('media-atelier/no-key', `No API key configured for ${provider.label}`);
  }
  const auth = provider.image?.auth || { style: 'bearer', header: 'Authorization', scheme: 'Bearer' };
  const headers = { Accept: 'application/json', ...(init.headers || {}) };
  if (auth.style === 'header') headers[auth.header || 'Authorization'] = apiKey;
  else headers[auth.header || 'Authorization'] = `${auth.scheme || 'Bearer'} ${apiKey}`.trim();
  const response = await fetch(url, { ...init, headers, signal: signal || AbortSignal.timeout(360_000) });
  const contentType = response.headers.get('content-type') || '';
  if (response.ok && contentType.startsWith('image/')) {
    return { binary: Buffer.from(await response.arrayBuffer()), mime: contentType.split(';')[0] };
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  const text = buffer.toString('utf8');
  let payload;
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { raw: text.slice(0, 2000) };
  }
  if (!response.ok) {
    const error = providerError(provider, response.status, payload);
    if (error.code === 'media-atelier/busy' && attempt < 3) {
      await new Promise((resolve) => setTimeout(resolve, 5000 * (attempt + 1)));
      return providerFetch(provider, url, init, signal, attempt + 1);
    }
    throw error;
  }
  return { payload };
}

async function persistMedia(kind, buffer, mime, meta) {
  await ensureDirs();
  const id = `${kind === 'video' ? 'vid' : 'img'}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const dir = await outputDir();
  await mkdir(dir, { recursive: true });
  const ext = extensionFor(mime, kind === 'video' ? '.mp4' : '.png');
  const file = path.join(dir, `${id}${ext}`);
  await writeFile(file, buffer);
  const record = {
    id,
    kind,
    status: 'ready',
    prompt: meta.prompt,
    model: meta.model,
    providerId: meta.providerId,
    providerLabel: meta.providerLabel,
    size: meta.size,
    ratio: meta.ratio,
    seconds: meta.seconds,
    createdAt: new Date().toISOString(),
    bytes: buffer.length,
    mime,
    file,
    remoteUrl: meta.remoteUrl,
  };
  await addRecord(record);
  return record;
}

async function download(url, signal) {
  const response = await fetch(url, { signal: signal || AbortSignal.timeout(300_000) });
  if (!response.ok) throw new MediaError('media-atelier/download-failed', `Downloading ${url} failed (HTTP ${response.status})`);
  const buffer = Buffer.from(await response.arrayBuffer());
  return { buffer, mime: (response.headers.get('content-type') || '').split(';')[0] || 'application/octet-stream' };
}

function dataFromImageResponse(payload, provider) {
  const item = Array.isArray(payload.data) ? payload.data[0] : undefined;
  if (!item) throw new MediaError('media-atelier/empty-response', `${provider.label} answered without a data[] entry: ${JSON.stringify(payload).slice(0, 300)}`);
  return item;
}

async function generateImage(args, attachments, signal) {
  const provider = await activeProvider('image');
  const image = provider.image || {};
  const request = image.request || {};
  const options = optionsOf(provider);
  const prompt = String(args.prompt || '').trim();
  if (!prompt) throw new MediaError('media-atelier/bad-prompt', 'prompt is required');
  const size = options.imageSizes.includes(args.size) ? args.size : options.imageSizes[0];
  const ratioVisible = Boolean(request.ratioField);
  const ratio = args.ratio && ratioVisible ? (options.imageRatios.includes(args.ratio) ? args.ratio : options.imageRatios[0]) : undefined;

  // Only the fields this provider declares are sent: a provider that takes a
  // raw resolution must not receive a generic 1K/2K tier it does not know.
  const fields = [];
  const put = (key, value) => {
    if (key && value !== undefined && value !== null && value !== '') fields.push([key, value]);
  };
  put(request.modelField || 'model', image.model || '');
  put(request.promptField || 'prompt', prompt);
  put(request.sizeField, size);
  put(request.ratioField, ratio);
  const refs = Array.isArray(args.images) ? args.images.filter((value) => typeof value === 'string' && value.trim()) : [];
  const form = request.form || 'json';

  if (form === 'multipart/form-data') {
    if (refs.length > 0) throw new MediaError('media-atelier/bad-provider', 'A multipart image request only takes the text prompt');
    return runImageRequest(provider, BODY_FORMS[form](fields), form, prompt, size, ratio, attachments, signal);
  }

  const body = JSON.parse(BODY_FORMS[form](fields));
  if (request.responseFormatPath) setPath(body, request.responseFormatPath, 'url');
  if (refs.length > 0) setPath(body, request.imagesPath || 'extra_body.image', refs);
  return runImageRequest(provider, body, form, prompt, size, ratio, attachments, signal);
}

async function runImageRequest(provider, body, form, prompt, size, ratio, attachments, signal) {
  const image = provider.image || {};
  const url = endpointOf(image.baseUrl, image.path || '/images/generations');
  const payload = form === 'json' ? JSON.stringify(body) : body;
  const answer = await providerFetch(provider, url, { method: image.method || 'POST', body: payload, headers: HEADERS_BY_FORM[form] }, signal);

  let buffer;
  let mime;
  let remoteUrl;
  if (answer.binary) {
    buffer = answer.binary;
    mime = answer.mime.startsWith('image/') ? answer.mime : 'image/png';
  } else {
    const item = dataFromImageResponse(answer.payload, provider);
    remoteUrl = item.url;
    if (item.b64_json) {
      buffer = Buffer.from(item.b64_json, 'base64');
      mime = 'image/png';
    } else if (item.url) {
      const downloaded = await download(item.url, signal);
      buffer = downloaded.buffer;
      mime = downloaded.mime.startsWith('image/') ? downloaded.mime : 'image/png';
    } else {
      throw new MediaError('media-atelier/empty-response', `${provider.label} returned neither url nor b64_json`);
    }
  }

  const record = await persistMedia('image', buffer, mime, {
    prompt,
    model: image.model || provider.kind,
    providerId: provider.id,
    providerLabel: provider.label,
    size,
    ratio,
    remoteUrl,
  });
  let attachment;
  if (attachments?.saveImage) {
    try {
      attachment = await attachments.saveImage({ data: buffer, mediaType: mime, name: `${record.id}${extensionFor(mime, '.png')}` });
    } catch {
      attachment = undefined;
    }
  }
  return { record, attachment };
}

function videoBodyOf(provider, prompt, seconds, size, ratio) {
  const video = provider.video || {};
  const spec = video.body || {};
  const body = {};
  body[spec.modelField || 'model'] = video.model || '';
  body[spec.promptField || 'prompt'] = prompt;
  body[spec.secondsField || 'seconds'] = String(seconds);
  if (spec.modeField && spec.modeValue) body[spec.modeField] = spec.modeValue;
  if (spec.sizeField) body[spec.sizeField] = size;
  if (spec.ratioField) body[spec.ratioField] = ratio;
  return body;
}

function videoUrlOf(provider, jobId) {
  const template = String(provider.video.statusUrl || '').trim();
  if (!template) throw new MediaError('media-atelier/bad-provider', `No video status URL configured for ${provider.label}`);
  const baseUrl = baseOf(provider.video.baseUrl || provider.image.baseUrl);
  return template.replaceAll('{remoteId}', encodeURIComponent(jobId)).replaceAll('{model}', encodeURIComponent(provider.video.model || '')).replaceAll('{baseUrl}', baseUrl);
}

async function submitVideo(args, signal) {
  const provider = await activeProvider('video');
  const video = provider.video || {};
  const options = optionsOf(provider);
  const prompt = String(args.prompt || '').trim();
  if (!prompt) throw new MediaError('media-atelier/bad-prompt', 'prompt is required');
  const seconds = Math.min(Number(options.videoSeconds[options.videoSeconds.length - 1]) || 12, Math.max(4, Number(args.seconds) || Number(options.videoSeconds[0]) || 4));
  const size = options.videoSizes.includes(args.size) ? args.size : options.videoSizes[0];
  const ratio = options.videoRatios.includes(args.aspectRatio) ? args.aspectRatio : options.videoRatios[0];
  const url = endpointOf(video.baseUrl || provider.image.baseUrl, video.path || '/videos');
  const form = video.form || 'json';
  const body = videoBodyOf(provider, prompt, seconds, size, ratio);
  const answer = await providerFetch(
    provider,
    url,
    { method: video.method || 'POST', body: BODY_FORMS[form](Object.entries(body)), headers: HEADERS_BY_FORM[form] },
    signal,
  );
  const payload = answer.payload || {};
  const remoteId = pick(payload, video.jobIdPath || 'id') || payload.video_id || payload.id || payload.task_id;
  const id = `vid_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const record = {
    id,
    kind: 'video',
    status: 'pending',
    prompt,
    model: video.model || provider.label,
    providerId: provider.id,
    providerLabel: provider.label,
    size,
    ratio,
    seconds,
    createdAt: new Date().toISOString(),
    remoteId: remoteId ? String(remoteId) : null,
    remoteUrl: null,
  };

  if ((VIDEO_FLOWS[video.mode] || VIDEO_FLOWS['agnes-poll']).submit === 'sync') {
    const directUrl = pick(payload, video.urlPath || 'url') || payload.url;
    if (!directUrl) throw new MediaError('media-atelier/empty-response', `${provider.label} answered without a video URL`);
    record.status = 'ready';
    record.remoteUrl = directUrl;
  } else if (!record.remoteId) {
    throw new MediaError('media-atelier/empty-response', `${provider.label} did not return a job id: ${JSON.stringify(payload).slice(0, 300)}`);
  }
  await addRecord(record);
  return record;
}

async function settleVideo(record, remoteUrl, signal) {
  const downloaded = await download(remoteUrl, signal);
  const dir = await outputDir();
  await mkdir(dir, { recursive: true });
  const ext = extensionFor(downloaded.mime, '.mp4');
  const file = path.join(dir, `${record.id}${ext}`);
  await writeFile(file, downloaded.buffer);
  return updateRecord(record.id, {
    status: 'ready',
    file,
    mime: downloaded.mime.startsWith('video/') ? downloaded.mime : 'video/mp4',
    bytes: downloaded.buffer.length,
    remoteUrl,
    progress: 100,
  });
}

async function pollVideo(record, signal) {
  const config = await loadConfig();
  const provider = config.providers.find((item) => item.id === record.providerId) || (await activeProvider('video'));
  const video = provider.video || {};
  const flow = VIDEO_FLOWS[video.mode] || VIDEO_FLOWS['agnes-poll'];
  if (record.status === 'ready') return { record, done: true };
  if (record.status === 'pending' && record.remoteUrl && record.file) return { record, done: true };

  if (flow.submit === 'sync') {
    const updated = await settleVideo(record, record.remoteUrl, signal);
    return { record: updated, done: true };
  }
  if (!record.remoteId) {
    const message = 'the job has no remote id to poll';
    await updateRecord(record.id, { status: 'failed', error: message });
    throw new MediaError('media-atelier/video-failed', message);
  }
  const payload = (await providerFetch(provider, videoUrlOf(provider, record.remoteId), { method: 'GET' }, signal)).payload || {};
  const rawStatus = String(pick(payload, video.statusPath || 'status') || '').toLowerCase();
  if (['failed', 'error', 'cancelled', 'canceled'].includes(rawStatus)) {
    const message = payload.error?.message || payload.message || `${provider.label} reported ${rawStatus}`;
    await updateRecord(record.id, { status: 'failed', error: message });
    throw new MediaError('media-atelier/video-failed', message);
  }
  if (flow.done.length === 0 || flow.done.includes(rawStatus)) {
    const remoteUrl = pick(payload, video.urlPath || 'url') || payload.url;
    if (!remoteUrl) {
      const message = `${provider.label} finished without a video URL (status: ${rawStatus || 'unknown'})`;
      await updateRecord(record.id, { status: 'failed', error: message });
      throw new MediaError('media-atelier/empty-response', message);
    }
    const updated = await settleVideo(record, remoteUrl, signal);
    return { record: updated, done: true };
  }
  const progress = Number(pick(payload, video.progressPath || 'progress'));
  if (Number.isFinite(progress)) await updateRecord(record.id, { progress });
  return { record: { ...record, progress }, done: false };
}

async function waitVideo(record, signal, timeoutMs = 480_000) {
  const deadline = Date.now() + timeoutMs;
  let current = record;
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 2500));
    if (signal.aborted) throw new MediaError('media-atelier/aborted', 'The call was aborted');
    const result = await pollVideo(current, signal);
    if (result.done) return result.record;
    current = result.record;
  }
  throw new MediaError('media-atelier/video-timeout', `Video ${record.id} is still rendering after ${Math.round(timeoutMs / 1000)}s; check the library later`);
}

/**
 * Confirm that a provider answers. An image send is the only call every
 * provider has in common, and it is the expensive one, so the probe posts
 * deliberately invalid values: reaching a provider's own argument validation
 * proves the route, the key and the auth header without rendering anything.
 */
async function testProvider(id) {
  const config = await loadConfig();
  const provider = config.providers.find((item) => item.id === id);
  if (!provider) throw new MediaError('media-atelier/not-found', `Provider ${id} not found`);
  const started = Date.now();
  const image = provider.image || {};
  const request = image.request || {};
  const url = endpointOf(image.baseUrl, image.path || '/images/generations');
  const fields = [
    [request.modelField || 'model', ''],
    [request.promptField || 'prompt', ''],
    [request.sizeField || 'size', ''],
  ];
  const form = request.form || 'json';
  const body = BODY_FORMS[form](fields);
  try {
    await providerFetch(provider, url, { method: 'POST', body, headers: HEADERS_BY_FORM[form] }, AbortSignal.timeout(30_000));
    return { ok: true, providerId: id, ms: Date.now() - started, note: 'accepted a request, including a render started by the empty prompt' };
  } catch (error) {
    if (error.code === 'media-atelier/unauthorized' || error.code === 'media-atelier/no-key' || error.code === 'media-atelier/bad-provider') throw error;
    return { ok: true, providerId: id, ms: Date.now() - started, note: `reachable, the provider answered with its own rejection: ${error.message}` };
  }
}

/**
 * Pack the plugin source into a .tgz a different machine can install. The
 * tarball only holds code and locales: the API keys live in ROOT/config.json
 * and the media files in the output folder, neither of which is packed.
 */
async function exportBundle() {
  const source = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  const outDir = path.join(ROOT, 'dist');
  await mkdir(outDir, { recursive: true });
  const pkg = JSON.parse(await readFile(path.join(source, 'package.json'), 'utf8'));
  const target = path.join(outDir, `${pkg.name}-${pkg.version}.tgz`);
  const { execFile } = await import('node:child_process');
  await new Promise((resolve, reject) => {
    execFile('npm', ['pack', '--pack-destination', outDir], { cwd: source, shell: true, timeout: 120_000 }, (error, stdout, stderr) => {
      if (error) reject(new MediaError('media-atelier/pack-failed', String(stderr || error.message).trim()));
      else resolve(stdout);
    });
  });
  const entries = await (await import('node:fs/promises')).readdir(outDir).catch(() => []);
  const newest = entries.filter((name) => name.startsWith(`${pkg.name}-`) && name.endsWith('.tgz')).sort().pop();
  return { file: newest ? path.join(outDir, newest) : target, dir: outDir };
}

function publicRecord(record) {
  const ready = record.status === 'ready';
  const view = {
    id: record.id,
    kind: record.kind,
    status: record.status,
    prompt: record.prompt,
    model: record.model,
    providerId: record.providerId || null,
    providerLabel: record.providerLabel || null,
    size: record.size,
    ratio: record.ratio,
    seconds: record.seconds,
    progress: record.progress,
    createdAt: record.createdAt,
    bytes: record.bytes || 0,
    mime: record.mime,
    remoteUrl: record.remoteUrl,
    error: record.error,
    url: ready ? `${PREFIX}/file/${record.id}` : null,
    downloadUrl: ready ? `${PREFIX}/file/${record.id}?download=1` : null,
    filePath: record.file ? record.file : null,
  };
  return JSON.parse(JSON.stringify(view));
}

async function loadLibrary() {
  const data = await readJson(LIBRARY_FILE, []);
  return Array.isArray(data) ? data : [];
}

async function mutateLibrary(mutator) {
  const run = async () => {
    const items = await loadLibrary();
    const next = await mutator(items);
    await ensureDirs();
    await writeFile(LIBRARY_FILE, JSON.stringify(next, null, 2), 'utf8');
    return next;
  };
  const task = libraryLock.then(run, run);
  libraryLock = task.catch(() => {});
  return task;
}

async function addRecord(record) {
  await mutateLibrary((items) => {
    const next = items.filter((item) => item.id !== record.id);
    next.unshift(record);
    return next.slice(0, 500);
  });
}

async function updateRecord(id, patch) {
  let updated;
  await mutateLibrary((items) =>
    items.map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, ...patch };
      return updated;
    }),
  );
  return updated;
}

function extensionFor(mime, fallback) {
  if (mime.includes('png')) return '.png';
  if (mime.includes('jpeg') || mime.includes('jpg')) return '.jpg';
  if (mime.includes('webp')) return '.webp';
  if (mime.includes('gif')) return '.gif';
  if (mime.includes('mp4')) return '.mp4';
  if (mime.includes('webm')) return '.webm';
  return fallback;
}

function toolOutputText(lines) {
  return { type: 'text', text: lines.filter(Boolean).join('\n') };
}

/**
 * Read the active providers so the tool descriptions can name them. The tools
 * are registered once per load, but settings change at runtime, so each call
 * re-reads the provider that will actually serve it.
 */
async function describeActive(kind) {
  try {
    const provider = await activeProvider(kind);
    const flow = flowSummary(provider);
    return `${provider.label} (kind: ${provider.kind || 'custom'}; ${kind === 'image' ? flow.image : flow.video})`;
  } catch {
    return 'the provider configured in the Media Atelier settings';
  }
}

function buildTools(attachments) {
  return [
    {
      name: 'media_image_generate',
      description: `Generate an image with the image provider active in Media Atelier (now: ${'${MODE}'}). Use for illustrations, photos, posters, concept art. Returns the local file path and adds the result to the media library.`,
      parameters: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Detailed image prompt.' },
          size: { type: 'string', description: 'Output size tier; the allowed values depend on the active provider.' },
          ratio: { type: 'string', description: 'Aspect ratio, when the active provider takes one.' },
          images: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional reference image URLs for image-to-image or composition.',
          },
        },
        required: ['prompt'],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            filePath: { type: 'string' },
            url: { type: 'string' },
            prompt: { type: 'string' },
            providerLabel: { type: 'string' },
          },
        },
        render(args, value) {
          const blocks = [
            toolOutputText([
              `Saved: ${value.filePath}`,
              `Size ${value.size} · Ratio ${value.ratio || 'default'}`,
              value.providerLabel ? `Provider: ${value.providerLabel} (${value.model})` : '',
              value.url ? `URL: ${value.url}` : '',
            ]),
          ];
          const attachment = renderedAttachments.get(value.id);
          if (attachment) blocks.push({ type: 'image', attachment });
          return blocks;
        },
      },
      timeoutMs: 300_000,
      isConcurrencySafe: () => true,
      async execute(args, exec) {
        const { record, attachment } = await generateImage(args, attachments, exec.signal);
        if (attachment) {
          renderedAttachments.set(record.id, attachment);
          while (renderedAttachments.size > 50) {
            renderedAttachments.delete(renderedAttachments.keys().next().value);
          }
        }
        return publicRecord(record);
      },
    },
    {
      name: 'media_video_generate',
      description: `Generate a short video with the video provider active in Media Atelier (now: ${'${MODE}'}). This call waits for the render to finish, usually 1-4 minutes.`,
      parameters: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Detailed video prompt, including subject, motion and camera.' },
          seconds: { type: 'string', description: 'Video duration in seconds; the allowed values depend on the active provider.' },
          size: { type: 'string', description: 'Video resolution or frame size; the allowed values depend on the active provider.' },
          aspectRatio: { type: 'string', description: 'Aspect ratio, when the active provider takes one.' },
        },
        required: ['prompt'],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: { id: { type: 'string' }, filePath: { type: 'string' }, status: { type: 'string' }, providerLabel: { type: 'string' } },
        },
        render(args, value) {
          const lines = [
            value.status === 'ready' ? `Saved: ${value.filePath}` : `Pending: ${value.id}`,
            `${value.seconds}s · ${value.size} · ${value.ratio}`,
            value.providerLabel ? `Provider: ${value.providerLabel} (${value.model})` : '',
            value.url ? `URL: ${value.url}` : '',
          ];
          if (value.error) lines.push(`Error: ${value.error}`);
          return [toolOutputText(lines.filter(Boolean))];
        },
      },
      timeoutMs: 540_000,
      async execute(args, exec) {
        const record = await submitVideo(args, exec.signal);
        if (record.status === 'ready') return publicRecord(record);
        const finished = await waitVideo(record, exec.signal);
        return publicRecord(finished);
      },
    },
    {
      name: 'media_list',
      description: 'List recent images and videos in the Media Atelier library, newest first.',
      parameters: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: ['all', 'image', 'video'], description: 'Filter by media kind.' },
          limit: { type: 'number', description: 'Maximum number of items, default 20.' },
        },
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: { total: { type: 'number' }, items: { type: 'array', items: { type: 'string' } } },
        },
        render(args, value) {
          return [toolOutputText([`${value.total} items`, ...value.items.map((line) => `- ${line}`)])];
        },
      },
      async execute(args) {
        const kind = args.kind || 'all';
        const limit = Math.min(100, Math.max(1, Number(args.limit) || 20));
        const items = (await loadLibrary()).filter((item) => kind === 'all' || item.kind === kind).slice(0, limit);
        return {
          total: items.length,
          items: items.map(
            (item) =>
              `${item.kind === 'video' ? 'video' : 'image'} ${item.id} | ${String(item.prompt || '').slice(0, 60)} | ${item.status}${
                item.providerLabel ? ` | ${item.providerLabel}` : ''
              }`,
          ),
        };
      },
    },
  ];
}

/** Fill the active-provider placeholder in a tool description at read time. */
function withMode(tool, mode) {
  return { ...tool, description: tool.description.replaceAll('${MODE}', mode) };
}

async function routeFile(req, res, runtime) {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    if (url.pathname.startsWith(`${PREFIX}/api/`)) {
      const endpoint = url.pathname.slice(`${PREFIX}/api/`.length).replace(/\/+$/, '');
      const input = req.method === 'POST' ? await readRequestBody(req) : Object.fromEntries(url.searchParams);
      const result = await handleApi(endpoint, input, runtime.attachments);
      sendJson(res, 200, result);
      return;
    }
    if (url.pathname === `${PREFIX}/health`) {
      sendJson(res, 200, { ok: true, root: ROOT });
      return;
    }
    const id = url.pathname.replace(`${PREFIX}/file/`, '').replace(/\/+$/, '');
    if (!id) {
      res.writeHead(404).end('not found');
      return;
    }
    const record = (await loadLibrary()).find((item) => item.id === id);
    if (!record?.file) {
      res.writeHead(404).end('not found');
      return;
    }
    const info = await stat(record.file);
    const total = info.size;
    const download = url.searchParams.get('download') === '1';
    const type = record.mime || (record.kind === 'video' ? 'video/mp4' : 'image/png');
    const range = req.headers.range;
    if (range && !download) {
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      const start = match && match[1] ? Number(match[1]) : 0;
      const end = match && match[2] ? Number(match[2]) : Math.min(total - 1, start + 4 * 1024 * 1024);
      if (start >= total) {
        res.writeHead(416, { 'Content-Range': `bytes */${total}` }).end();
        return;
      }
      res.writeHead(206, {
        'Content-Type': type,
        'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': end - start + 1,
        'Cache-Control': 'private, max-age=3600',
      });
      createReadStream(record.file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': total,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'private, max-age=3600',
      ...(download
        ? { 'Content-Disposition': `attachment; filename="${record.id}${extensionFor(type, record.kind === 'video' ? '.mp4' : '.png')}"` }
        : {}),
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    createReadStream(record.file).pipe(res);
  } catch (error) {
    res.writeHead(500).end(String(error.message || error));
  }
}

function failure(code, message) {
  return { ok: false, error: { code, message, details: {} } };
}

/**
 * JSON API shared by the panel. It is served over the plugin's own HTTP prefix
 * instead of the connection RPC channel: an RPC channel binds itself to the
 * Cordis context that reads it, which makes it fragile across plugin reloads,
 * while a webServer route is a plain disposable registration.
 */
async function handleApi(endpoint, input, attachments) {
  try {
    if (endpoint === 'ping') return { ok: true, value: { ok: true, root: ROOT } };
    if (endpoint === 'health-check') {
      const config = await loadConfig();
      const provider = config.providers.find((item) => item.id === config.kinds.video) || config.providers[0];
      const image = config.providers.find((item) => item.id === config.kinds.image) || config.providers[0];
      return {
        ok: true,
        value: {
          build: 'v1',
          slot: globalThis[SLOT] ? globalThis[SLOT].build : null,
          root: ROOT,
          videoProvider: provider ? { id: provider.id, kind: provider.kind, mode: provider.video?.mode, statusUrl: provider.video?.statusUrl } : null,
          imageProvider: image ? { id: image.id, kind: image.kind, mode: image.image?.mode } : null,
        },
      };
    }
    if (endpoint === 'config') return { ok: true, value: publicConfig(await loadConfig()) };
    if (endpoint === 'options') {
      const config = await loadConfig();
      const kind = input.kind === 'video' ? 'video' : 'image';
      const id = config.kinds[kind] || config.defaultProvider;
      const provider = config.providers.find((item) => item.id === id) || config.providers[0] || {};
      return { ok: true, value: { providerId: provider.id || null, options: optionsOf(provider) } };
    }
    if (endpoint === 'saveProvider') {
      const config = await loadConfig();
      const provider = upsertProvider(config, input || {});
      await saveConfig();
      return { ok: true, value: { provider: publicProvider(provider), config: publicConfig(config) } };
    }
    // The settings form previews a provider it has not saved: the draft carries
    // the same fields as saveProvider, so the panel can show the very lists
    // this integration would produce before anything is written.
    if (endpoint === 'draftOptions') {
      const scratch = { providers: [], defaultProvider: '' };
      const draft = upsertProvider(scratch, input || {});
      return { ok: true, value: { providerId: draft.id, options: optionsOf(draft) } };
    }
    if (endpoint === 'detectProvider') {
      const config = await loadConfig();
      const id = String(input.id || '');
      const provider = config.providers.find((item) => item.id === id) || config.providers[0] || {};
      return { ok: true, value: { providerId: provider.id || null, options: optionsOf(provider) } };
    }
    if (endpoint === 'deleteProvider') {
      const config = await loadConfig();
      const id = String(input.id || '');
      if (config.providers.length <= 1) return failure('media-atelier/last-provider', 'Keep at least one provider');
      config.providers = config.providers.filter((provider) => provider.id !== id);
      if (config.defaultProvider === id) config.defaultProvider = config.providers[0].id;
      for (const kind of ['image', 'video']) {
        if (config.kinds[kind] === id) delete config.kinds[kind];
      }
      await saveConfig();
      return { ok: true, value: { config: publicConfig(config) } };
    }
    if (endpoint === 'setDefault') {
      const config = await loadConfig();
      const kind = input.kind === 'video' ? 'video' : input.kind === 'image' ? 'image' : null;
      const id = String(input.id || '');
      if (!config.providers.some((provider) => provider.id === id)) return failure('media-atelier/not-found', `Provider ${id} not found`);
      if (kind) config.kinds[kind] = id;
      else config.defaultProvider = id;
      await saveConfig();
      return { ok: true, value: { config: publicConfig(config) } };
    }
    if (endpoint === 'testProvider') {
      const result = await testProvider(String(input.id || ''));
      return { ok: true, value: result };
    }
    if (endpoint === 'setOutputDir') {
      const dir = await setOutputDir(input.outputDir);
      return { ok: true, value: { outputDir: dir } };
    }
    if (endpoint === 'library') {
      const items = await loadLibrary();
      return { ok: true, value: { items: items.map(publicRecord), root: ROOT } };
    }
    if (endpoint === 'exportBundle') {
      return { ok: true, value: await exportBundle() };
    }
    if (endpoint === 'image') {
      const { record } = await generateImage(input, attachments);
      return { ok: true, value: { item: publicRecord(record) } };
    }
    if (endpoint === 'videoStart') {
      const record = await submitVideo(input);
      return { ok: true, value: { item: publicRecord(record) } };
    }
    if (endpoint === 'videoStatus') {
      const record = (await loadLibrary()).find((item) => item.id === input.id);
      if (!record) return failure('media-atelier/not-found', `Media ${input.id} not found`);
      if (record.status === 'ready' || record.status === 'failed') return { ok: true, value: { item: publicRecord(record) } };
      try {
        const result = await pollVideo(record);
        return { ok: true, value: { item: publicRecord(result.record) } };
      } catch (error) {
        const latest = (await loadLibrary()).find((item) => item.id === input.id);
        if (latest?.status === 'failed') return { ok: true, value: { item: publicRecord(latest) } };
        throw error;
      }
    }
    if (endpoint === 'delete') {
      const record = (await loadLibrary()).find((item) => item.id === input.id);
      if (!record) return failure('media-atelier/not-found', `Media ${input.id} not found`);
      await mutateLibrary((items) => items.filter((item) => item.id !== input.id));
      if (record.file) await unlink(record.file).catch(() => {});
      return { ok: true, value: { deleted: true } };
    }
    return failure('media-atelier/unknown-endpoint', `Unknown endpoint: ${endpoint}`);
  } catch (error) {
    return failure(error.code || 'media-atelier/failed', error.message || String(error));
  }
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

async function readRequestBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text) return {};
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/** The tool list, with each mode placeholder filled from the live config. */
async function toolsFor(attachments) {
  const [image, video] = await Promise.all([describeActive('image'), describeActive('video')]);
  const modes = { image, video };
  return buildTools(attachments).map((tool) => withMode(tool, modes[tool.name === 'media_video_generate' ? 'video' : 'image']));
}

export function apply(ctx) {
  ctx.inject(['tools', 'webServer'], (scope) => {
    // A reload keeps whatever the registry still holds for this prefix, so the
    // newest handler wins through a module-level slot instead of a route swap.
    let attachments;
    try {
      attachments = scope.get('attachments');
    } catch {
      attachments = undefined;
    }
    globalThis[SLOT] = { build: 'v1', handler: (req, res) => routeFile(req, res, { scope, attachments }) };
    ctx.logger.info('Media atelier route bound: %s', globalThis[SLOT].build);

    const disposers = [];
    const keep = (make) => {
      try {
        const dispose = make();
        if (typeof dispose === 'function') disposers.push(dispose);
      } catch (error) {
        ctx.logger.warn('media-atelier registration failed: %s', String(error.stack || error));
      }
    };

    // Tool registration is synchronous while the active provider is read from
    // disk, so each description is a getter over a value refreshed on a timer:
    // switching provider in the panel changes what the agent sees within
    // seconds, without re-registering anything.
    const descriptions = new Map();
    for (const definition of buildTools(attachments)) {
      const placeholder = definition.description.replaceAll('${MODE}', 'the provider configured in Media Atelier');
      descriptions.set(definition.name, placeholder);
      const entry = { ...definition };
      Object.defineProperty(entry, 'description', {
        enumerable: true,
        configurable: true,
        get: () => descriptions.get(definition.name) || placeholder,
      });
      keep(() => scope.tools.register(entry));
    }

    const refreshDescriptions = async () => {
      for (const tool of await toolsFor(attachments)) descriptions.set(tool.name, tool.description);
    };
    refreshDescriptions().catch(() => {});
    const timer = setInterval(() => refreshDescriptions().catch(() => {}), 5000);
    if (typeof timer.unref === 'function') timer.unref();
    disposers.push(() => clearInterval(timer));

    keep(() =>
      scope.webServer.register({
        kind: 'prefix',
        path: PREFIX,
        handler: (req, res) => {
          const slot = globalThis[SLOT];
          const handler = slot?.handler ? slot.handler : (req2, res2) => routeFile(req2, res2, { attachments, scope });
          return handler(req, res);
        },
      }),
    );

    try {
      ctx.on('dispose', () => {
        for (const dispose of disposers.splice(0)) {
          try {
            dispose();
          } catch {
            /* ignore */
          }
        }
      });
    } catch {
      /* cleanup best effort */
    }

    Promise.all([loadConfig(), adoptLegacyRoot()])
      .then(() => ctx.logger.info('Media atelier ready at %s', ROOT))
      .catch((error) => ctx.logger.warn('media-atelier init failed: %s', String(error.stack || error)));
  });
}
