/* ==========================================================================
   Cardify v1.3.0 — SillyTavern 原创高清长文制卡扩展
   - 全新浅色苹果极简玻璃风工作台 UI
   - 完整保留 WebFont 自定义字体导出（仅精准内联卡片实际用到的 @font-face，零栈溢出）
   - 支持直接查看与编辑【已有内置模板 + 自定义模板】的完整源码 CSS + 一键恢复默认
   - 支持「跟随酒馆字体」
   ========================================================================== */

import { BUILTIN_TEMPLATES, getTemplateDefaults, renderCustomTemplate, escapeHtml } from './templates.js?v=1.7.3';

const STORAGE_KEY = 'cardify:settings:v2';

const DEFAULT_SETTINGS = {
  template: 'xpost',
  theme: 'light',
  width: 420,
  fontSize: 16,
  lineHeight: 1.7,
  letterSpacing: 0.01,
  font: 'follow_theme',
  exportScale: 3,
  keepInline: true,
  showMesButton: true,
  watermark: '',
  hiddenTemplates: [],
  customCssByTpl: {},
  tplFields: {},
  customTemplates: [],
};

const FONT_MAP = {
  system: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", "Noto Sans SC", sans-serif',
  serif: '"Songti SC", "Noto Serif SC", "Source Han Serif CN", Georgia, serif',
  kaiti: '"Kaiti SC", "STKaiti", "LXGW WenKai", KaiTi, serif',
  mono: '"SF Mono", ui-monospace, Menlo, Consolas, "PingFang SC", monospace',
};

let settings = loadSettings();
let state = {
  quote: '',
  thought: '',
  customDate: '',
  customTime: '',
  avatar: '',
  userAvatar: '',
  avatarSource: 'char',
  customAvatarData: '',
  customCoverData: '',
};

let _msPromise = null;
let _fitRafId = 0;
let _imageCache = new Map();
let _fontUrlCache = new Map();
let _modalEl = null;
let _pillEl = null;
let _lightboxEl = null;
let _toastEl = null;
let _toastTimer = null;
let _selectedRangeText = '';

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, tplFields: {}, customCssByTpl: {} };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      hiddenTemplates: Array.isArray(parsed.hiddenTemplates) ? parsed.hiddenTemplates : [],
      tplFields: parsed.tplFields && typeof parsed.tplFields === 'object' ? parsed.tplFields : {},
      customCssByTpl: parsed.customCssByTpl && typeof parsed.customCssByTpl === 'object' ? parsed.customCssByTpl : {},
      customTemplates: Array.isArray(parsed.customTemplates) ? parsed.customTemplates : [],
    };
  } catch {
    return { ...DEFAULT_SETTINGS, tplFields: {}, customCssByTpl: {} };
  }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('[Cardify] 保存设置失败:', e);
  }
}

function nowDateTime() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

function showToast(msg) {
  if (!_toastEl) {
    _toastEl = document.createElement('div');
    _toastEl.id = 'cf-toast';
    document.body.appendChild(_toastEl);
  }
  _toastEl.textContent = msg;
  _toastEl.classList.add('cf-show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => _toastEl.classList.remove('cf-show'), 2200);
}

function readSTAvatars() {
  const ctx = window.SillyTavern?.getContext?.() || {};
  const charObj = Array.isArray(ctx.characters) && ctx.characterId !== undefined
    ? ctx.characters[ctx.characterId]
    : null;

  let charAvatar = '';
  if (charObj?.avatar) {
    charAvatar = `/characters/${encodeURIComponent(charObj.avatar)}`;
  } else {
    const img = document.querySelector('#chat .mes[is_user="false"] .avatar img');
    if (img?.src) charAvatar = img.src;
  }

  let userAvatar = '';
  const uImg = document.querySelector('#chat .mes[is_user="true"] .avatar img')
    || document.querySelector('#user_avatar_block .avatar.selected img');
  if (uImg?.src) userAvatar = uImg.src;

  return { charAvatar, userAvatar };
}

function resolveActiveFontFamily() {
  if (settings.font === 'follow_theme') {
    const candidates = [
      document.querySelector('#chat .mes .mes_text p'),
      document.querySelector('#chat .mes .mes_text'),
      document.querySelector('#chat'),
      document.body,
      document.documentElement,
    ].filter(Boolean);
    for (const el of candidates) {
      const fam = window.getComputedStyle(el)?.fontFamily;
      if (fam && fam.trim()) return fam;
    }
    return FONT_MAP.system;
  }
  return FONT_MAP[settings.font] || FONT_MAP.system;
}

async function toDataUrlSafe(url) {
  if (!url) return '';
  if (url.startsWith('data:')) return url;
  if (_imageCache.has(url)) return _imageCache.get(url);
  try {
    const resp = await fetch(url, { credentials: 'same-origin' });
    if (!resp.ok) throw new Error('fetch failed');
    const blob = await resp.blob();
    const dataUrl = await new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ''));
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
    _imageCache.set(url, dataUrl);
    return dataUrl;
  } catch {
    return url;
  }
}

/**
 * 精准提取卡片实际用到的 WebFont @font-face 并内联为 Base64
 * - 既保证导出保留酒馆/自定义字体（不再回退成系统默认字体）
 * - 又只处理命中的字体文件，彻底避免全站样式表扫描导致的栈溢出
 */
function parseUnicodeRangeMatches(rangeStr, codePoints) {
  if (!rangeStr || !codePoints.size) return true;
  const parts = rangeStr.split(',');
  for (const raw of parts) {
    const token = raw.trim().replace(/^u\+/i, '');
    if (!token) continue;
    let start = 0;
    let end = 0;
    if (token.includes('-')) {
      const [a, b] = token.split('-');
      start = parseInt(a, 16);
      end = parseInt(b, 16);
    } else if (token.includes('?')) {
      start = parseInt(token.replace(/\?/g, '0'), 16);
      end = parseInt(token.replace(/\?/g, 'f'), 16);
    } else {
      start = end = parseInt(token, 16);
    }
    if (Number.isNaN(start) || Number.isNaN(end)) continue;
    for (const cp of codePoints) {
      if (cp >= start && cp <= end) return true;
    }
  }
  return false;
}

async function fetchCssTextSafe(url) {
  try {
    const r = await fetch(url);
    if (r.ok) return await r.text();
  } catch {}
  return '';
}

function extractFontFaceBlocks(cssText) {
  const blocks = [];
  const re = /@font-face\s*\{[^}]*\}/gi;
  let m;
  while ((m = re.exec(cssText)) !== null) {
    blocks.push(m[0]);
  }
  return blocks;
}

/**
 * 兼容 Pie-FontManager (fm_zijing_v2)：
 * 提取其通过 new FontFace() 挂载在 IndexedDB (fm_zijing_fonts) 或 URL 中的自定义字体为标准 Base64 @font-face
 */
async function collectPieFontManagerFaces() {
  try {
    const raw = localStorage.getItem('fm_zijing_v2');
    if (!raw) return [];
    const state = JSON.parse(raw);
    const fonts = Array.isArray(state?.fonts) ? state.fonts : [];
    if (!fonts.length) return [];

    const openIdb = () => new Promise((res, rej) => {
      const req = indexedDB.open('fm_zijing_fonts', 1);
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
    const readIdbFont = async (id) => {
      const db = await openIdb();
      return new Promise((res, rej) => {
        const tx = db.transaction('f', 'readonly');
        const rq = tx.objectStore('f').get(id);
        tx.oncomplete = () => res(rq.result);
        tx.onerror = tx.onabort = () => rej(tx.error);
      });
    };
    const bufToDataUrl = async (val) => {
      const blob = val instanceof Blob ? val : new Blob([val]);
      return new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(String(fr.result || ''));
        fr.onerror = rej;
        fr.readAsDataURL(blob);
      });
    };

    const blocks = [];
    for (const f of fonts) {
      if (!f || !f.family) continue;
      const cacheKey = 'pie:' + f.id + ':' + f.family;
      if (_fontUrlCache.has(cacheKey)) {
        blocks.push({ fam: String(f.family).toLowerCase(), cssText: _fontUrlCache.get(cacheKey) });
        continue;
      }
      if (f.kind === 'file') {
        try {
          const data = await readIdbFont(f.id);
          if (data) {
            const durl = await bufToDataUrl(data);
            if (durl) {
              const rule = `@font-face { font-family: "${f.family}"; src: url("${durl}"); }`;
              _fontUrlCache.set(cacheKey, rule);
              blocks.push({ fam: String(f.family).toLowerCase(), cssText: rule });
            }
          }
        } catch {}
      } else if (f.kind === 'url' && f.url) {
        try {
          const r = await fetch(f.url);
          if (r.ok) {
            const durl = await bufToDataUrl(await r.blob());
            const rule = `@font-face { font-family: "${f.family}"; src: url("${durl}"); }`;
            _fontUrlCache.set(cacheKey, rule);
            blocks.push({ fam: String(f.family).toLowerCase(), cssText: rule });
          }
        } catch {}
      }
    }
    return blocks;
  } catch {
    return [];
  }
}

async function collectUsedFontCss(card) {
  try {
    const used = new Set();
    const addFamilies = (famStr) => {
      if (!famStr) return;
      famStr.split(',').forEach(part => {
        const clean = part.trim().replace(/^["']|["']$/g, '').toLowerCase();
        if (clean) used.add(clean);
      });
    };
    [
      card,
      document.querySelector('#chat .mes .mes_text p'),
      document.querySelector('#chat .mes .mes_text'),
      document.querySelector('#chat'),
      document.body,
      document.documentElement,
    ].filter(Boolean).forEach(el => addFamilies(window.getComputedStyle(el).fontFamily));
    card.querySelectorAll('*').forEach(el => {
      addFamilies(window.getComputedStyle(el).fontFamily);
    });

    const codePoints = new Set();
    const rawText = card.innerText || card.textContent || '';
    for (const ch of rawText) {
      const cp = ch.codePointAt(0);
      if (cp !== undefined) codePoints.add(cp);
    }

    const allBlocks = [];
    const seenKey = new Set();
    const addBlock = (cssText, base, famHint = '') => {
      if (!cssText) return;
      const famMatch = cssText.match(/font-family\s*:\s*([^;}]+)/i);
      const fam = (famHint || (famMatch ? famMatch[1] : '')).trim().replace(/^["']|["']$/g, '').toLowerCase();
      if (!fam) return;
      const urMatch = cssText.match(/unicode-range\s*:\s*([^;}]+)/i);
      const hasUr = !!(urMatch && urMatch[1]);
      if (hasUr && !parseUnicodeRangeMatches(urMatch[1], codePoints)) return;
      const key = fam + '|' + cssText.slice(0, 120);
      if (seenKey.has(key)) return;
      seenKey.add(key);
      allBlocks.push({ cssText, base: base || document.baseURI, fam, isUsed: used.has(fam), hasUr });
    };

    const externalQueue = [];
    const scanExternalCss = async (href, depth = 0) => {
      if (!href || depth > 2) return;
      const text = await fetchCssTextSafe(href);
      if (!text) return;
      for (const imp of text.matchAll(/@import\s+(?:url\()?['"]?([^)'"\s]+)['"]?\)?[^;]*;/gi)) {
        try {
          const abs = new URL(imp[1], href).href;
          await scanExternalCss(abs, depth + 1);
        } catch {}
      }
      extractFontFaceBlocks(text).forEach(b => addBlock(b, href));
    };

    const scanRules = (rules, baseHref, depth = 0) => {
      if (!rules || depth > 3) return;
      for (const r of rules) {
        if (r.type === 5) {
          const fam = String(r.style?.getPropertyValue('font-family') || '');
          addBlock(r.cssText, baseHref, fam);
        } else if (r.type === 3) {
          const impHref = r.href || r.styleSheet?.href;
          if (r.styleSheet) {
            try {
              scanRules(r.styleSheet.cssRules, impHref || baseHref, depth + 1);
            } catch {
              if (impHref) externalQueue.push( new URL(impHref, baseHref || document.baseURI).href );
            }
          } else if (impHref) {
            try { externalQueue.push(new URL(impHref, baseHref || document.baseURI).href); } catch {}
          }
        } else if (r.cssRules) {
          scanRules(r.cssRules, baseHref, depth + 1);
        }
      }
    };

    for (const sheet of Array.from(document.styleSheets)) {
      try {
        scanRules(sheet.cssRules, sheet.href || document.baseURI, 0);
      } catch {
        if (sheet.href) externalQueue.push(sheet.href);
      }
    }

    // 扫描所有内联 <style> 的原始文本（确保酒馆自定义 CSS 里的 @font-face 和 @import 100% 捕获）
    document.querySelectorAll('style').forEach(st => {
      const txt = st.textContent || '';
      extractFontFaceBlocks(txt).forEach(b => addBlock(b, document.baseURI));
      for (const imp of txt.matchAll(/@import\s+(?:url\()?['"]?([^)'"\s]+)['"]?\)?[^;]*;/gi)) {
        try { externalQueue.push(new URL(imp[1], document.baseURI).href); } catch {}
      }
    });

    await Promise.all([...new Set(externalQueue)].map(u => scanExternalCss(u, 0)));
    const pieBlocks = await collectPieFontManagerFaces();
    for (const pb of pieBlocks) {
      addBlock(pb.cssText, document.baseURI, pb.fam);
    }

    // 优先取 used 命中的字体；若用户自定义字体通过别名未直接命中，也将非分片自定义 @font-face 兜底纳入
    let candidates = allBlocks.filter(b => b.isUsed);
    if (!candidates.length) {
      candidates = allBlocks.filter(b => !b.hasUr).slice(0, 8);
    }
    if (!candidates.length) return '';

    const toDataUrlFont = async (absUrl) => {
      if (_fontUrlCache.has(absUrl)) return _fontUrlCache.get(absUrl);
      for (const cred of ['same-origin', 'omit']) {
        try {
          const resp = await fetch(absUrl, { credentials: cred });
          if (!resp.ok) continue;
          const blob = await resp.blob();
          const dataUrl = await new Promise((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(String(fr.result || ''));
            fr.onerror = reject;
            fr.readAsDataURL(blob);
          });
          if (dataUrl) {
            _fontUrlCache.set(absUrl, dataUrl);
            return dataUrl;
          }
        } catch {}
      }
      return '';
    };

    const limited = candidates.slice(0, 48);
    const out = await Promise.all(limited.map(async (item) => {
      let text = item.cssText;
      const matches = [...text.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)];
      for (const m of matches) {
        const rawUrl = m[2];
        if (!rawUrl || rawUrl.startsWith('data:')) continue;
        let absUrl = rawUrl;
        try { absUrl = new URL(rawUrl, item.base).href; } catch {}
        const dataUrl = await toDataUrlFont(absUrl);
        if (dataUrl) {
          text = text.replace(m[0], `url("${dataUrl}")`);
        }
      }
      return text;
    }));
    return out.join('\n');
  } catch {
    return '';
  }
}

function ensureModernScreenshot() {
  if (window.modernScreenshot?.domToCanvas) return Promise.resolve(window.modernScreenshot);
  if (_msPromise) return _msPromise;

  const localUrl = new URL('./lib/modern-screenshot.js', import.meta.url).href;
  const urls = [
    localUrl,
    'https://unpkg.com/modern-screenshot@4.6.0/dist/index.js',
    'https://cdn.jsdelivr.net/npm/modern-screenshot@4.6.0/dist/index.js',
  ];

  _msPromise = (async () => {
    for (const src of urls) {
      try {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = src;
          s.async = true;
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
        if (window.modernScreenshot?.domToCanvas) return window.modernScreenshot;
      } catch {}
    }
    _msPromise = null;
    throw new Error('截图引擎加载失败');
  })();
  return _msPromise;
}

function getSelectionWithParagraphs(sel) {
  if (!sel || sel.rangeCount === 0) return '';
  const raw = sel.toString();
  if (!raw.trim()) return '';
  try {
    const range = sel.getRangeAt(0);
    const frag = range.cloneContents();
    const box = document.createElement('div');
    box.appendChild(frag);
    const ps = box.querySelectorAll('p, div, li, blockquote');
    if (ps.length > 0) {
      const chunks = [];
      box.childNodes.forEach(node => {
        if (node.nodeType === 3) {
          const t = node.textContent.trim();
          if (t) chunks.push(t);
        } else if (node.nodeType === 1) {
          const t = node.innerText || node.textContent || '';
          if (t.trim()) chunks.push(t.trim());
        }
      });
      if (chunks.length) return chunks.join('\n\n');
    }
  } catch {}
  return raw.trim();
}

function extractMessageText(mesEl) {
  const textEl = mesEl?.querySelector('.mes_text');
  if (!textEl) return '';
  const ps = Array.from(textEl.querySelectorAll(':scope > p, :scope > blockquote'));
  if (ps.length) {
    return ps.map(p => (p.innerText || p.textContent || '').trim()).filter(Boolean).join('\n\n');
  }
  return (textEl.innerText || textEl.textContent || '').trim();
}

/* ==========================================================================
   模板配套字段与完整 CSS 源码管理
   ========================================================================== */
function getActiveTemplate() {
  const builtin = BUILTIN_TEMPLATES.find(t => t.id === settings.template);
  if (builtin) return { kind: 'builtin', tpl: builtin };
  const custom = settings.customTemplates.find(t => t.id === settings.template);
  if (custom) return { kind: 'custom', tpl: custom };
  settings.template = BUILTIN_TEMPLATES[0].id;
  return { kind: 'builtin', tpl: BUILTIN_TEMPLATES[0] };
}

function getEffectiveCssFor(kind, tpl) {
  const edited = settings.customCssByTpl[tpl.id];
  // 只有非空自定义 CSS 才覆盖，防止旧版空字符串把内置模板样式清空
  if (typeof edited === 'string' && edited.trim()) return edited;
  return kind === 'builtin' ? (tpl.defaultCss || '') : (tpl.css || '');
}

function getFieldsFor(tplId, tplObj) {
  const defaults = tplObj ? getTemplateDefaults(tplObj) : {};
  const saved = settings.tplFields[tplId] || {};
  return { ...defaults, ...saved };
}

function setFieldFor(tplId, key, val) {
  if (!settings.tplFields[tplId]) settings.tplFields[tplId] = {};
  settings.tplFields[tplId][key] = val;
  saveSettings();
}

function renderTemplateFieldsUI() {
  if (!_modalEl) return;
  const host = _modalEl.querySelector('#cf-tpl-specific-fields');
  const thoughtInput = _modalEl.querySelector('#cf-in-thought');
  const cssArea = _modalEl.querySelector('#cf-in-user-css');
  const cssTplName = _modalEl.querySelector('#cf-css-tpl-name');
  const { kind, tpl } = getActiveTemplate();

  if (thoughtInput) {
    thoughtInput.placeholder = tpl.thoughtHint || '可选副文 / 想法 / 回复…';
  }
  if (cssArea) {
    cssArea.value = getEffectiveCssFor(kind, tpl);
  }
  if (cssTplName) {
    cssTplName.textContent = tpl.name;
  }

  if (kind === 'custom' && !tpl.baseBuiltin && (!Array.isArray(tpl.fields) || !tpl.fields.length)) {
    const f = settings.tplFields[tpl.id] || {};
    host.innerHTML = `
      <div class="cf-group">
        <div class="cf-section-tag">✦ 当前模板配套字段：${escapeHtml(tpl.name)}</div>
        <div class="cf-field-row">
          <div><div class="cf-label"><span>作者 {{author}}</span></div><input class="cf-input" data-cf-field="author" value="${escapeHtml(f.author || '')}"></div>
          <div><div class="cf-label"><span>账号 {{handle}}</span></div><input class="cf-input" data-cf-field="handle" value="${escapeHtml(f.handle || '')}"></div>
        </div>
        <div class="cf-field-row">
          <div><div class="cf-label"><span>标题 {{title}}</span></div><input class="cf-input" data-cf-field="title" value="${escapeHtml(f.title || '')}"></div>
          <div><div class="cf-label"><span>用户 {{user}}</span></div><input class="cf-input" data-cf-field="user" value="${escapeHtml(f.user || '')}"></div>
        </div>
        ${renderAvatarPickerHtml()}
        <div class="cf-field" style="margin-top:8px;"><button class="cf-btn" id="cf-dyn-cover-btn" type="button" style="width:100%;">上传封面 / 剧照图</button></div>
      </div>
    `;
    bindDynamicFields(host, tpl.id);
    return;
  }

  const schemaTpl = (kind === 'custom' && tpl.baseBuiltin)
    ? (BUILTIN_TEMPLATES.find(b => b.id === tpl.baseBuiltin) || tpl)
    : tpl;
  if (thoughtInput) {
    thoughtInput.placeholder = schemaTpl.thoughtHint || '可选副文 / 想法 / 回复…';
  }
  const values = getFieldsFor(tpl.id, schemaTpl);
  const fieldsHtml = (schemaTpl.fields || []).map(field => {
    const val = values[field.key];
    if (field.type === 'toggle') {
      return `
        <label class="cf-switch-row">
          <span>${escapeHtml(field.label)}</span>
          <input type="checkbox" data-cf-field="${escapeHtml(field.key)}" ${val ? 'checked' : ''}>
        </label>`;
    }
    return `
      <div class="cf-field">
        <div class="cf-label"><span>${escapeHtml(field.label)}</span></div>
        <input class="cf-input" type="text" data-cf-field="${escapeHtml(field.key)}" value="${escapeHtml(val ?? '')}" placeholder="${escapeHtml(field.placeholder || '')}">
      </div>`;
  }).join('');

  host.innerHTML = `
    <div class="cf-group">
      <div class="cf-section-tag">✦ 当前模板配套编辑：${escapeHtml(tpl.name)}</div>
      ${fieldsHtml}
      ${schemaTpl.usesAvatar ? renderAvatarPickerHtml() : ''}
      ${schemaTpl.usesCover ? `<div class="cf-field" style="margin-top:8px;"><button class="cf-btn" id="cf-dyn-cover-btn" type="button" style="width:100%;">上传音乐封面图（开启音乐时生效）</button></div>` : ''}
    </div>
  `;
  bindDynamicFields(host, tpl.id);
}

function renderAvatarPickerHtml() {
  return `
    <div class="cf-field" style="margin-top:10px;">
      <div class="cf-label"><span>头像来源</span></div>
      <div class="cf-seg" id="cf-dyn-avatar-seg">
        <button type="button" data-av="char" class="${state.avatarSource === 'char' ? 'cf-active' : ''}">角色头像</button>
        <button type="button" data-av="user" class="${state.avatarSource === 'user' ? 'cf-active' : ''}">用户头像</button>
        <button type="button" data-av="custom" class="${state.avatarSource === 'custom' ? 'cf-active' : ''}">自定义上传</button>
      </div>
      ${state.avatarSource === 'custom' ? `<button class="cf-btn" id="cf-dyn-reupload-avatar" type="button" style="width:100%;margin-top:8px;height:34px;">${state.customAvatarData ? '更换自定义头像图片' : '选择头像图片'}</button>` : ''}
    </div>`;
}

function bindDynamicFields(host, tplId) {
  host.querySelectorAll('[data-cf-field]').forEach(el => {
    const key = el.dataset.cfField;
    if (el.type === 'checkbox') {
      el.addEventListener('change', () => {
        setFieldFor(tplId, key, el.checked);
        renderPreview();
      });
    } else {
      el.addEventListener('input', () => {
        setFieldFor(tplId, key, el.value);
        renderPreview();
      });
    }
  });

  host.querySelectorAll('#cf-dyn-avatar-seg button').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.av;
      const alreadyCustom = state.avatarSource === 'custom';
      state.avatarSource = next;
      if (next === 'custom' && (!state.customAvatarData || alreadyCustom)) {
        const up = _modalEl.querySelector('#cf-upload-avatar');
        if (up) { up.value = ''; up.click(); }
      }
      renderTemplateFieldsUI();
      renderPreview();
    });
  });

  host.querySelector('#cf-dyn-reupload-avatar')?.addEventListener('click', () => {
    const up = _modalEl.querySelector('#cf-upload-avatar');
    if (up) { up.value = ''; up.click(); }
  });

  host.querySelector('#cf-dyn-cover-btn')?.addEventListener('click', () => {
    const up = _modalEl.querySelector('#cf-upload-cover');
    if (up) { up.value = ''; up.click(); }
  });
}

/* ==========================================================================
   卡片渲染 + 模板完整 CSS 实时生效 + 预览框自适应
   ========================================================================== */
function renderPreview() {
  if (!_modalEl) return;
  const stage = _modalEl.querySelector('#cf-stage');
  const tplCssEl = _modalEl.querySelector('#cf-active-tpl-style');
  if (!stage) return;

  const dt = nowDateTime();
  const activeAvatar = state.avatarSource === 'custom'
    ? state.customAvatarData
    : (state.avatarSource === 'user' ? state.userAvatar : state.avatar);

  const data = {
    quote: state.quote,
    thought: state.thought,
    date: (state.customDate || '').trim() || dt.date,
    time: (state.customTime || '').trim() || dt.time,
    avatar: activeAvatar,
    userAvatar: state.userAvatar || activeAvatar,
    cover: state.customCoverData || activeAvatar,
    watermark: settings.watermark,
    theme: settings.theme,
    keepInline: settings.keepInline,
  };

  const { kind, tpl } = getActiveTemplate();
  if (kind === 'builtin') {
    const fields = getFieldsFor(tpl.id, tpl);
    stage.innerHTML = tpl.render(data, fields);
  } else if (tpl.baseBuiltin) {
    const base = BUILTIN_TEMPLATES.find(b => b.id === tpl.baseBuiltin) || BUILTIN_TEMPLATES[0];
    const fields = getFieldsFor(tpl.id, base);
    stage.innerHTML = base.render(data, fields);
  } else {
    const fields = getFieldsFor(tpl.id, tpl);
    const out = renderCustomTemplate(tpl, data, fields);
    stage.innerHTML = out.html;
  }

  // 直接渲染当前模板的完整 CSS（用户可自由修改任意内置/自定义模板源码！）
  tplCssEl.textContent = getEffectiveCssFor(kind, tpl);

  const card = stage.querySelector('.cf-card') || stage.firstElementChild;
  if (card) {
    card.style.setProperty('--cf-width', `${settings.width}px`);
    card.style.setProperty('--cf-size', `${settings.fontSize}px`);
    card.style.setProperty('--cf-lh', String(settings.lineHeight));
    card.style.setProperty('--cf-ls', `${settings.letterSpacing}em`);
    card.style.setProperty('--cf-font', resolveActiveFontFamily());
  }
  cancelAnimationFrame(_fitRafId);
  _fitRafId = requestAnimationFrame(fitPreviewScale);
}

function fitPreviewScale() {
  if (!_modalEl) return;
  const pane = _modalEl.querySelector('.cf-preview-pane');
  const scaler = _modalEl.querySelector('.cf-stage-scaler');
  const stage = _modalEl.querySelector('#cf-stage');
  const card = stage?.querySelector('.cf-card') || stage?.firstElementChild;
  if (!pane || !scaler || !stage || !card) return;

  stage.style.transform = 'none';
  const cardW = card.offsetWidth || settings.width || 420;
  const cardH = card.offsetHeight || 300;
  const availW = Math.max(220, pane.clientWidth - 28);
  const scale = Math.min(1, availW / cardW);

  stage.style.width = `${cardW}px`;
  stage.style.transform = scale < 1 ? `scale(${scale})` : 'none';
  scaler.style.width = `${Math.round(cardW * scale)}px`;
  scaler.style.height = `${Math.round(cardH * scale)}px`;
}

/* ==========================================================================
   视网膜级高清导出（离屏 1:1 零缩放沙盒 + 精准内联 WebFont，彻底根除缩放裁切与偏移！）
   ========================================================================== */
async function captureCardDataUrl() {
  renderPreview();
  cancelAnimationFrame(_fitRafId);
  const stage = _modalEl?.querySelector('#cf-stage');
  const card = stage?.querySelector('.cf-card') || stage?.firstElementChild;
  if (!card) throw new Error('未找到卡片节点');

  const ms = await ensureModernScreenshot();
  try { await document.fonts?.ready; } catch {}

  const fontCssText = await collectUsedFontCss(card);

  const prevTransform = stage.style.transform;
  stage.style.transform = 'none';
  await new Promise(r => requestAnimationFrame(r));

  try {
    const scale = Math.max(2, Math.min(4, Number(settings.exportScale) || 3));
    const w = Math.ceil(card.offsetWidth);
    const h = Math.ceil(card.offsetHeight);
    const canvas = await ms.domToCanvas(card, {
      scale,
      width: w,
      height: h,
      font: fontCssText ? { cssText: fontCssText } : false,
      onCloneNode: (cloned) => {
        if (!cloned?.querySelectorAll) return;
        // 仅解除多行气泡被冻结的小数宽高，绝不修改胶囊与徽章的 lineHeight 或高度
        cloned.querySelectorAll('.cf-im-bubble-left, .cf-im-bubble-right').forEach(el => {
          el.style.width = 'auto';
          el.style.height = 'auto';
        });
      },
      style: {
        transform: 'none',
        margin: '0',
      },
      fetch: {
        requestInit: { credentials: 'same-origin' },
      },
    });
    return canvas.toDataURL('image/png');
  } finally {
    stage.style.transform = prevTransform;
    fitPreviewScale();
  }
}

async function handleExport(mode = 'download') {
  const btns = _modalEl.querySelectorAll('[data-cf-export]');
  btns.forEach(b => (b.disabled = true));
  try {
    const dataUrl = await captureCardDataUrl();
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const filename = `Cardify_${settings.template}_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}.png`;

    if (mode === 'lightbox') {
      openLightbox(dataUrl);
      return;
    }
    if (mode === 'copy') {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('已复制高清图片到剪贴板');
        return;
      } catch {
        openLightbox(dataUrl);
        showToast('当前浏览器不支持直接复制，请长按图片保存');
        return;
      }
    }

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('高清卡片已保存');
  } catch (err) {
    console.error('[Cardify] 导出失败:', err);
    showToast('导出失败：' + (err?.message || '请重试'));
  } finally {
    btns.forEach(b => (b.disabled = false));
  }
}

function openLightbox(dataUrl) {
  if (!_lightboxEl) {
    _lightboxEl = document.createElement('div');
    _lightboxEl.id = 'cf-lightbox';
    _lightboxEl.innerHTML = `
      <img id="cf-lb-img" alt="Cardify Export">
      <div class="cf-lightbox-tip">长按图片即可保存到相册 · 点击空白处关闭</div>
    `;
    _lightboxEl.addEventListener('click', (e) => {
      if (e.target === _lightboxEl) _lightboxEl.classList.remove('cf-open');
    });
    document.body.appendChild(_lightboxEl);
  }
  _lightboxEl.querySelector('#cf-lb-img').src = dataUrl;
  _lightboxEl.classList.add('cf-open');
}

/* ==========================================================================
   主工作台 DOM 构建与交互
   ========================================================================== */
function buildModal() {
  if (_modalEl) return _modalEl;

  const wrap = document.createElement('div');
  wrap.id = 'cf-modal-backdrop';
  wrap.innerHTML = `
    <style id="cf-active-tpl-style"></style>
    <div class="cf-studio" role="dialog" aria-label="Cardify Studio">
      <div class="cf-topbar">
        <div class="cf-brand">
          <span class="cf-brand-badge">✦</span>
          <span>Cardify</span>
        </div>
        <div class="cf-topbar-actions">
          <button class="cf-icon-btn" id="cf-toggle-theme" type="button">浅色 / 暗黑</button>
          <button class="cf-icon-btn cf-primary" data-cf-export="download" type="button">保存 PNG</button>
          <button class="cf-icon-btn" id="cf-close" type="button">关闭</button>
        </div>
      </div>

      <div class="cf-workspace">
        <div class="cf-preview-pane">
          <div class="cf-stage-scaler" id="fm-wand">
            <div class="cf-stage" id="cf-stage"></div>
          </div>
        </div>

        <div class="cf-panel">
          <div class="cf-tabs">
            <button class="cf-tab cf-active" data-tab="content" type="button">内容</button>
            <button class="cf-tab" data-tab="templates" type="button">模板</button>
            <button class="cf-tab" data-tab="style" type="button">外观</button>
            <button class="cf-tab" data-tab="export" type="button">导出</button>
          </div>

          <div class="cf-tab-body">
            <!-- Tab 1: 内容 -->
            <div class="cf-tab-pane cf-active" data-pane="content">
              <div class="cf-group">
                <div class="cf-field">
                  <div class="cf-label"><span>正文摘录（空行分段 · iMessage 一段一条）</span></div>
                  <textarea class="cf-textarea" id="cf-in-quote" placeholder="粘贴或编辑你的摘录段落…"></textarea>
                </div>
                <div class="cf-field">
                  <div class="cf-label">
                    <span>想法 / 回复 / 译文（可选）</span>
                    <button type="button" class="cf-translate-btn" id="cf-auto-translate">🌐 自动翻译正文</button>
                  </div>
                  <textarea class="cf-textarea cf-small" id="cf-in-thought" placeholder="可选想法、回复或点右上角自动翻译…"></textarea>
                </div>
                <div class="cf-field-row" style="margin-bottom:0;">
                  <div>
                    <div class="cf-label"><span>自定义日期（可选）</span></div>
                    <input class="cf-input" id="cf-in-date" type="text" placeholder="留空默认当前日期">
                  </div>
                  <div>
                    <div class="cf-label"><span>自定义时间（可选）</span></div>
                    <input class="cf-input" id="cf-in-time" type="text" placeholder="留空默认当前时间">
                  </div>
                </div>
              </div>
              <div id="cf-tpl-specific-fields"></div>
              <input type="file" id="cf-upload-avatar" accept="image/*" style="display:none;">
              <input type="file" id="cf-upload-cover" accept="image/*" style="display:none;">
            </div>

            <!-- Tab 2: 模板 -->
            <div class="cf-tab-pane" data-pane="templates">
              <div class="cf-label"><span>内置模板（右上角可隐藏不需要的）</span></div>
              <div class="cf-tpl-grid" id="cf-builtin-grid"></div>
              <div id="cf-hidden-area"></div>
              <div class="cf-divider"></div>
              <div class="cf-label"><span>我的自定义模板（支持含 rules / script 规则的 JSON）</span></div>
              <div class="cf-tpl-grid" id="cf-custom-grid"></div>
              <div class="cf-btn-row">
                <button class="cf-btn" id="cf-imp-tpl" type="button">导入 JSON 文件</button>
                <button class="cf-btn" id="cf-paste-tpl" type="button">粘贴 JSON</button>
                <button class="cf-btn" id="cf-exp-tpl" type="button">导出当前 JSON</button>
                <button class="cf-btn" id="cf-new-tpl" type="button">+ 新建模板</button>
              </div>
              <input type="file" id="cf-imp-file" accept=".json,application/json" style="display:none;">
              <div id="cf-custom-editor" style="display:none;margin-top:12px;">
                <div class="cf-group">
                  <div class="cf-field">
                    <div class="cf-label"><span>模板名称</span></div>
                    <input class="cf-input" id="cf-ed-name" type="text" placeholder="例如：复古小票">
                  </div>
                  <div class="cf-field">
                    <div class="cf-label"><span>HTML（可用 {{quote}} {{thought}} {{author}} {{avatar}} 等）</span></div>
                    <textarea class="cf-textarea cf-code" id="cf-ed-html"></textarea>
                  </div>
                  <div class="cf-field">
                    <div class="cf-label"><span>CSS 样式</span></div>
                    <textarea class="cf-textarea cf-code" id="cf-ed-css"></textarea>
                  </div>
                  <div class="cf-btn-row">
                    <button class="cf-btn cf-primary" id="cf-ed-save" type="button">保存模板</button>
                    <button class="cf-btn" id="cf-ed-cancel" type="button">取消</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tab 3: 外观（纯白分组 + 直接编辑当前模板完整 CSS 源码） -->
            <div class="cf-tab-pane" data-pane="style">
              <div class="cf-group">
                <div class="cf-group-title"><span>主题与字体</span></div>
                <div class="cf-field">
                  <div class="cf-seg" id="cf-theme-seg">
                    <button type="button" data-theme="light">浅色卡片</button>
                    <button type="button" data-theme="dark">暗黑卡片</button>
                  </div>
                </div>
                <div class="cf-field">
                  <select class="cf-select" id="cf-in-font">
                    <option value="follow_theme">跟随酒馆当前字体（推荐）</option>
                    <option value="system">现代无衬线（苹果原生风）</option>
                    <option value="serif">文艺衬线（宋体 / 杂志风）</option>
                    <option value="kaiti">手写楷体（书信 / 日记风）</option>
                    <option value="mono">等宽打字机（Mono）</option>
                  </select>
                </div>
              </div>

              <div class="cf-group">
                <div class="cf-group-title">
                  <span>排版微调</span>
                  <div style="display:flex;gap:5px;">
                    <button type="button" class="cf-mini-link" data-cf-preset="compact">紧凑</button>
                    <button type="button" class="cf-mini-link" data-cf-preset="normal">标准</button>
                    <button type="button" class="cf-mini-link" data-cf-preset="loose">舒展</button>
                  </div>
                </div>
                <div class="cf-stepper-row">
                  <span class="cf-stepper-label">卡片宽度</span>
                  <div class="cf-stepper">
                    <button type="button" data-step="width" data-delta="-10">−</button>
                    <span id="cf-val-width">420px</span>
                    <button type="button" data-step="width" data-delta="10">+</button>
                  </div>
                </div>
                <div class="cf-stepper-row">
                  <span class="cf-stepper-label">正文字号</span>
                  <div class="cf-stepper">
                    <button type="button" data-step="fontSize" data-delta="-0.5">−</button>
                    <span id="cf-val-size">16px</span>
                    <button type="button" data-step="fontSize" data-delta="0.5">+</button>
                  </div>
                </div>
                <div class="cf-stepper-row">
                  <span class="cf-stepper-label">行距</span>
                  <div class="cf-stepper">
                    <button type="button" data-step="lineHeight" data-delta="-0.05">−</button>
                    <span id="cf-val-lh">1.7</span>
                    <button type="button" data-step="lineHeight" data-delta="0.05">+</button>
                  </div>
                </div>
                <div class="cf-stepper-row">
                  <span class="cf-stepper-label">字距</span>
                  <div class="cf-stepper">
                    <button type="button" data-step="letterSpacing" data-delta="-0.005">−</button>
                    <span id="cf-val-ls">0.01em</span>
                    <button type="button" data-step="letterSpacing" data-delta="0.005">+</button>
                  </div>
                </div>
              </div>

              <div class="cf-group">
                <div class="cf-group-title"><span>细节与入口</span></div>
                <div class="cf-field">
                  <div class="cf-label"><span>底部水印（留空即不显示）</span></div>
                  <input class="cf-input" id="cf-in-wm" type="text" placeholder="留空更纯净">
                </div>
                <label class="cf-switch-row">
                  <span>保留原文 *斜体* 与 ~~删除线~~</span>
                  <input type="checkbox" id="cf-chk-inline">
                </label>
                <label class="cf-switch-row">
                  <span>聊天消息栏显示「制卡」快捷按钮</span>
                  <input type="checkbox" id="cf-chk-mesbtn">
                </label>
              </div>

              <div class="cf-group">
                <div class="cf-group-title">
                  <span>编辑当前模板 CSS（<span id="cf-css-tpl-name">𝕏 帖子</span>）</span>
                  <button type="button" class="cf-mini-link" id="cf-css-reset">恢复默认</button>
                </div>
                <div class="cf-css-searchbar">
                  <input type="text" id="cf-css-search" placeholder="搜索类名或属性（如 avatar / color）…">
                  <span class="cf-css-search-count" id="cf-css-count">0/0</span>
                  <button type="button" id="cf-css-prev" title="上一个">↑</button>
                  <button type="button" id="cf-css-next" title="下一个">↓</button>
                </div>
                <textarea class="cf-textarea cf-code" id="cf-in-user-css" spellcheck="false"></textarea>
                <div class="cf-btn-row" style="margin-top:9px;">
                  <button type="button" class="cf-btn cf-primary" id="cf-css-overwrite" style="height:34px;font-size:12px;">覆盖当前模板</button>
                  <button type="button" class="cf-btn" id="cf-css-save-new" style="height:34px;font-size:12px;">另存为新模板</button>
                </div>
                <div class="cf-hint" style="margin-top:6px;">
                  输入即实时预览；可搜索定位任意样式，点「覆盖当前模板」保存，或「另存为新模板」克隆一份新样式。
                </div>
              </div>
            </div>

            <!-- Tab 4: 导出 -->
            <div class="cf-tab-pane" data-pane="export">
              <div class="cf-group">
                <div class="cf-group-title"><span>导出清晰度（视网膜级矢量直出）</span></div>
                <div class="cf-seg" id="cf-scale-seg">
                  <button type="button" data-scale="2">2x 高清</button>
                  <button type="button" data-scale="3">3x 视网膜</button>
                  <button type="button" data-scale="4">4x 超清</button>
                </div>
              </div>
              <div class="cf-btn-row" style="margin-bottom:10px;">
                <button class="cf-btn cf-primary" data-cf-export="download" type="button">下载 PNG 图片</button>
              </div>
              <div class="cf-btn-row" style="margin-bottom:14px;">
                <button class="cf-btn" data-cf-export="copy" type="button">复制图片</button>
                <button class="cf-btn" data-cf-export="lightbox" type="button">弹图长按保存</button>
              </div>
              <div class="cf-hint">
                已自动内联酒馆与卡片字体；手机内嵌浏览器若无法直接下载，请点「弹图长按保存」。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(wrap);
  _modalEl = wrap;
  bindModalEvents(wrap);
  return wrap;
}

function renderTemplateGrids() {
  if (!_modalEl) return;
  const bGrid = _modalEl.querySelector('#cf-builtin-grid');
  const hArea = _modalEl.querySelector('#cf-hidden-area');
  const cGrid = _modalEl.querySelector('#cf-custom-grid');
  const hiddenSet = new Set(settings.hiddenTemplates || []);

  const visibleBuiltins = BUILTIN_TEMPLATES.filter(t => !hiddenSet.has(t.id));
  const hiddenBuiltins = BUILTIN_TEMPLATES.filter(t => hiddenSet.has(t.id));

  bGrid.innerHTML = visibleBuiltins.map(t => `
    <div class="cf-tpl-card ${settings.template === t.id ? 'cf-active' : ''}" data-tpl="${t.id}">
      <button type="button" class="cf-tpl-hide" data-hide-tpl="${t.id}" title="隐藏此模板">隐藏</button>
      <div class="cf-tpl-title" style="padding-right:36px;"><span>${escapeHtml(t.name)}</span></div>
      <div class="cf-tpl-desc">${escapeHtml(t.desc)}</div>
    </div>
  `).join('');

  if (hArea) {
    if (!hiddenBuiltins.length) {
      hArea.innerHTML = '';
    } else {
      hArea.innerHTML = `
        <div class="cf-hidden-box">
          <div>已隐藏 ${hiddenBuiltins.length} 个内置模板（点名称立即恢复）：</div>
          <div class="cf-hidden-chips">
            ${hiddenBuiltins.map(t => `<button type="button" class="cf-hidden-chip" data-unhide-tpl="${t.id}">+ ${escapeHtml(t.name)}</button>`).join('')}
          </div>
        </div>`;
    }
  }

  if (!settings.customTemplates.length) {
    cGrid.innerHTML = `<div class="cf-hint" style="grid-column:1/-1;padding:6px 2px;">还没有自定义模板，可点击下方导入 JSON 或新建一个～</div>`;
  } else {
    cGrid.innerHTML = settings.customTemplates.map(t => `
      <div class="cf-tpl-card ${settings.template === t.id ? 'cf-active' : ''}" data-tpl="${escapeHtml(t.id)}">
        <button type="button" class="cf-tpl-del" data-del-tpl="${escapeHtml(t.id)}" title="删除">×</button>
        <div class="cf-tpl-title" style="padding-right:24px;"><span>${escapeHtml(t.name)}</span></div>
        <div class="cf-tpl-desc">${escapeHtml(t.desc || '自定义 JSON 模板')}</div>
      </div>
    `).join('');
  }
}

function syncControlsFromState() {
  if (!_modalEl) return;
  const $ = (s) => _modalEl.querySelector(s);
  $('#cf-in-quote').value = state.quote;
  $('#cf-in-thought').value = state.thought;
  $('#cf-in-date').value = state.customDate || '';
  $('#cf-in-time').value = state.customTime || '';

  $('#cf-in-font').value = settings.font;
  $('#cf-val-width').textContent = `${settings.width}px`;
  $('#cf-val-size').textContent = `${settings.fontSize}px`;
  $('#cf-val-lh').textContent = String(settings.lineHeight);
  $('#cf-val-ls').textContent = `${settings.letterSpacing}em`;
  $('#cf-in-wm').value = settings.watermark;
  $('#cf-chk-inline').checked = !!settings.keepInline;
  $('#cf-chk-mesbtn').checked = !!settings.showMesButton;

  _modalEl.querySelectorAll('#cf-theme-seg button').forEach(b => {
    b.classList.toggle('cf-active', b.dataset.theme === settings.theme);
  });
  _modalEl.querySelectorAll('#cf-scale-seg button').forEach(b => {
    b.classList.toggle('cf-active', Number(b.dataset.scale) === Number(settings.exportScale));
  });
  renderTemplateGrids();
  renderTemplateFieldsUI();
}

function bindModalEvents(wrap) {
  const $ = (s) => wrap.querySelector(s);

  $('#cf-close').addEventListener('click', closeStudio);
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) closeStudio();
  });

  wrap.querySelectorAll('.cf-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      wrap.querySelectorAll('.cf-tab').forEach(t => t.classList.toggle('cf-active', t === tab));
      wrap.querySelectorAll('.cf-tab-pane').forEach(p => p.classList.toggle('cf-active', p.dataset.pane === target));
    });
  });

  $('#cf-toggle-theme').addEventListener('click', () => {
    settings.theme = settings.theme === 'dark' ? 'light' : 'dark';
    saveSettings();
    syncControlsFromState();
    renderPreview();
  });

  wrap.querySelectorAll('[data-cf-export]').forEach(btn => {
    btn.addEventListener('click', () => handleExport(btn.dataset.cfExport));
  });

  $('#cf-in-quote').addEventListener('input', (e) => {
    state.quote = e.target.value;
    renderPreview();
  });
  $('#cf-in-thought').addEventListener('input', (e) => {
    state.thought = e.target.value;
    renderPreview();
  });
  $('#cf-in-date').addEventListener('input', (e) => {
    state.customDate = e.target.value;
    renderPreview();
  });
  $('#cf-in-time').addEventListener('input', (e) => {
    state.customTime = e.target.value;
    renderPreview();
  });

  // 🌐 一键自动翻译正文（中↔英自动识别，双免费公开源兜底）
  $('#cf-auto-translate').addEventListener('click', async () => {
    const src = (state.quote || '').trim();
    if (!src) return showToast('请先输入或选中要翻译的正文');
    const btn = $('#cf-auto-translate');
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '翻译中…';
    try {
      const hasCJK = /[\u4e00-\u9fff]/.test(src);
      const sl = hasCJK ? 'zh-CN' : 'en';
      const tl = hasCJK ? 'en' : 'zh-CN';
      let translated = '';

      // 源 1：Google Translate 公开接口（支持长文多段，质量高）
      try {
        const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(src)}`;
        const r = await fetch(gUrl);
        if (r.ok) {
          const j = await r.json();
          if (Array.isArray(j?.[0])) {
            translated = j[0].map(seg => seg?.[0] || '').join('');
          }
        }
      } catch {}

      // 源 2：MyMemory 公开接口兜底（国内直连也通常可用）
      if (!translated) {
        const pair = hasCJK ? 'zh-CN|en' : 'en|zh-CN';
        const mUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(src.slice(0, 500))}&langpair=${encodeURIComponent(pair)}`;
        const r = await fetch(mUrl);
        if (r.ok) {
          const j = await r.json();
          if (j?.responseData?.translatedText) {
            translated = String(j.responseData.translatedText);
          }
        }
      }

      if (!translated) throw new Error('翻译服务暂不可达，请检查网络或手动填写');
      state.thought = translated.trim();
      $('#cf-in-thought').value = state.thought;
      renderPreview();
      showToast('自动翻译完成 ✨');
    } catch (err) {
      showToast(err?.message || '自动翻译失败');
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
    }
  });

  $('#cf-upload-avatar').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fr = new FileReader();
    fr.onload = () => {
      state.customAvatarData = String(fr.result || '');
      state.avatarSource = 'custom';
      renderTemplateFieldsUI();
      renderPreview();
    };
    fr.readAsDataURL(file);
  });
  $('#cf-upload-cover').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fr = new FileReader();
    fr.onload = () => {
      state.customCoverData = String(fr.result || '');
      renderPreview();
      showToast('封面图已更新');
    };
    fr.readAsDataURL(file);
  });

  // 模板选择 & 删除
  wrap.querySelector('[data-pane="templates"]').addEventListener('click', (e) => {
    const hideBtn = e.target.closest('[data-hide-tpl]');
    if (hideBtn) {
      e.stopPropagation();
      const id = hideBtn.dataset.hideTpl;
      if (!settings.hiddenTemplates.includes(id)) settings.hiddenTemplates.push(id);
      if (settings.template === id) {
        const next = BUILTIN_TEMPLATES.find(t => !settings.hiddenTemplates.includes(t.id));
        if (next) settings.template = next.id;
      }
      saveSettings();
      renderTemplateGrids();
      renderTemplateFieldsUI();
      renderPreview();
      showToast('已隐藏，可随时在下方恢复');
      return;
    }
    const unhideBtn = e.target.closest('[data-unhide-tpl]');
    if (unhideBtn) {
      const id = unhideBtn.dataset.unhideTpl;
      settings.hiddenTemplates = settings.hiddenTemplates.filter(x => x !== id);
      saveSettings();
      renderTemplateGrids();
      showToast('已恢复显示');
      return;
    }
    const delBtn = e.target.closest('[data-del-tpl]');
    if (delBtn) {
      e.stopPropagation();
      const id = delBtn.dataset.delTpl;
      settings.customTemplates = settings.customTemplates.filter(t => t.id !== id);
      delete settings.customCssByTpl[id];
      if (settings.template === id) settings.template = BUILTIN_TEMPLATES[0].id;
      saveSettings();
      renderTemplateGrids();
      renderTemplateFieldsUI();
      renderPreview();
      showToast('已删除自定义模板');
      return;
    }
    const card = e.target.closest('[data-tpl]');
    if (card) {
      settings.template = card.dataset.tpl;
      saveSettings();
      renderTemplateGrids();
      renderTemplateFieldsUI();
      renderPreview();
    }
  });

  const importTemplateJsonText = (text) => {
    const cleaned = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const json = JSON.parse(cleaned);
    const list = Array.isArray(json) ? json : [json];
    let added = 0;
    for (const item of list) {
      if (item && (typeof item.html === 'string' || typeof item.css === 'string')) {
        settings.customTemplates.push({
          id: 'custom-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          name: String(item.name || '未命名模板'),
          desc: String(item.desc || '导入的自定义模板'),
          baseBuiltin: String(item.baseBuiltin || ''),
          usesAvatar: !!item.usesAvatar,
          usesCover: !!item.usesCover,
          thoughtHint: String(item.thoughtHint || ''),
          fields: Array.isArray(item.fields) ? item.fields : [],
          rules: (item.rules && typeof item.rules === 'object') ? item.rules : {},
          script: typeof item.script === 'string' ? item.script : '',
          html: String(item.html || `<div class="cf-card cf-custom {{themeClass}}"><div class="cf-custom-body">{{quote}}</div></div>`),
          css: String(item.css || ''),
        });
        added++;
      }
    }
    if (added) {
      settings.template = settings.customTemplates[settings.customTemplates.length - 1].id;
      saveSettings();
      renderTemplateGrids();
      renderTemplateFieldsUI();
      renderPreview();
      showToast(`成功导入 ${added} 个自定义模板`);
    } else {
      showToast('未识别到有效的模板 JSON');
    }
  };

  $('#cf-imp-tpl').addEventListener('click', () => $('#cf-imp-file').click());
  $('#cf-imp-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      importTemplateJsonText(await file.text());
    } catch {
      showToast('JSON 解析失败，请检查文件格式');
    } finally {
      e.target.value = '';
    }
  });

  $('#cf-paste-tpl').addEventListener('click', async () => {
    let raw = '';
    try {
      raw = await navigator.clipboard.readText();
    } catch {}
    if (!raw || !raw.trim().startsWith('{') && !raw.trim().startsWith('[')) {
      raw = window.prompt('请粘贴 AI 生成的模板 JSON 代码：', '') || '';
    }
    if (!raw.trim()) return;
    try {
      importTemplateJsonText(raw);
    } catch {
      const manual = window.prompt('剪贴板不是合法 JSON，请在此粘贴模板 JSON 代码：', '');
      if (!manual?.trim()) return;
      try {
        importTemplateJsonText(manual);
      } catch {
        showToast('JSON 解析失败，请检查格式');
      }
    }
  });

  $('#cf-exp-tpl').addEventListener('click', () => {
    const { kind, tpl } = getActiveTemplate();
    const exportObj = {
      name: tpl.name,
      desc: tpl.desc || '',
      usesAvatar: !!tpl.usesAvatar,
      usesCover: !!tpl.usesCover,
      thoughtHint: tpl.thoughtHint || '',
      fields: Array.isArray(tpl.fields) ? tpl.fields : [],
      rules: tpl.rules || {},
      script: tpl.script || '',
      html: tpl.html || `<div class="cf-card cf-custom {{themeClass}}"><div class="cf-custom-body">{{quote}}</div></div>`,
      css: getEffectiveCssFor(kind, tpl),
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Cardify_tpl_${tpl.id}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`已导出「${tpl.name}」JSON`);
  });

  $('#cf-new-tpl').addEventListener('click', () => {
    $('#cf-custom-editor').style.display = 'block';
    $('#cf-ed-name').value = '我的自定义模板';
    $('#cf-ed-html').value = `<div class="cf-card cf-my-card {{themeClass}}">\n  <div class="cf-my-author">{{author}}</div>\n  <div class="cf-my-body">{{quote}}</div>\n  <div class="cf-my-foot">{{date}} · {{time}}</div>\n</div>`;
    $('#cf-ed-css').value = `.cf-my-card { background:#fff; color:#18181b; padding:28px; border-radius:20px; }\n.cf-my-card.cf-dark { background:#18181b; color:#f4f4f5; }\n.cf-my-author { font-size:13px; font-weight:700; opacity:.6; margin-bottom:12px; white-space:nowrap; }\n.cf-my-body { font-size:var(--cf-size, 16px); line-height:var(--cf-lh, 1.75); }\n.cf-my-foot { margin-top:18px; font-size:12px; opacity:.5; text-align:right; white-space:nowrap; }`;
  });
  $('#cf-ed-cancel').addEventListener('click', () => {
    $('#cf-custom-editor').style.display = 'none';
  });
  $('#cf-ed-save').addEventListener('click', () => {
    const name = $('#cf-ed-name').value.trim() || '自定义模板';
    const html = $('#cf-ed-html').value.trim();
    const css = $('#cf-ed-css').value.trim();
    if (!html) return showToast('请填写 HTML 结构');
    const id = 'custom-' + Date.now();
    settings.customTemplates.push({ id, name, desc: '自定义 HTML/CSS 模板', html, css });
    settings.template = id;
    saveSettings();
    $('#cf-custom-editor').style.display = 'none';
    renderTemplateGrids();
    renderTemplateFieldsUI();
    renderPreview();
    showToast('自定义模板已保存');
  });

  // 外观设置 & 直接编辑已有模板完整 CSS
  wrap.querySelectorAll('#cf-theme-seg button').forEach(btn => {
    btn.addEventListener('click', () => {
      settings.theme = btn.dataset.theme;
      saveSettings();
      syncControlsFromState();
      renderPreview();
    });
  });
  wrap.querySelectorAll('#cf-scale-seg button').forEach(btn => {
    btn.addEventListener('click', () => {
      settings.exportScale = Number(btn.dataset.scale);
      saveSettings();
      syncControlsFromState();
    });
  });
  $('#cf-in-font').addEventListener('change', (e) => {
    settings.font = e.target.value;
    saveSettings();
    renderPreview();
  });
  const LIMITS = {
    width: [340, 540, 0],
    fontSize: [13, 24, 1],
    lineHeight: [1.3, 2.2, 2],
    letterSpacing: [-0.02, 0.12, 3],
  };
  wrap.querySelectorAll('[data-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.step;
      const delta = Number(btn.dataset.delta);
      const [min, max, prec] = LIMITS[key];
      const next = Math.min(max, Math.max(min, Number((Number(settings[key]) + delta).toFixed(prec))));
      settings[key] = next;
      saveSettings();
      syncControlsFromState();
      renderPreview();
    });
  });

  const PRESETS = {
    compact: { width: 390, fontSize: 15, lineHeight: 1.55, letterSpacing: 0 },
    normal: { width: 420, fontSize: 16, lineHeight: 1.7, letterSpacing: 0.01 },
    loose: { width: 450, fontSize: 17, lineHeight: 1.85, letterSpacing: 0.025 },
  };
  wrap.querySelectorAll('[data-cf-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      Object.assign(settings, PRESETS[btn.dataset.cfPreset]);
      saveSettings();
      syncControlsFromState();
      renderPreview();
      showToast(`已切换为「${btn.textContent}」排版`);
    });
  });

  $('#cf-in-wm').addEventListener('input', (e) => {
    settings.watermark = e.target.value;
    saveSettings();
    renderPreview();
  });
  $('#cf-chk-inline').addEventListener('change', (e) => {
    settings.keepInline = e.target.checked;
    saveSettings();
    renderPreview();
  });
  $('#cf-chk-mesbtn').addEventListener('change', (e) => {
    settings.showMesButton = e.target.checked;
    saveSettings();
    refreshMessageButtons();
  });

  // 实时编辑当前模板完整 CSS 源码 + 搜索定位跳转 + 覆盖当前 + 另存为新模板 + 恢复默认
  let _cssMatches = [];
  let _cssMatchIdx = -1;
  const cssArea = $('#cf-in-user-css');
  const cssSearchIn = $('#cf-css-search');
  const cssCountEl = $('#cf-css-count');

  const computeCssMatches = (jumpToFirst = false) => {
    const q = (cssSearchIn.value || '').trim().toLowerCase();
    const text = (cssArea.value || '').toLowerCase();
    _cssMatches = [];
    if (q) {
      let pos = 0;
      while (pos <= text.length) {
        const idx = text.indexOf(q, pos);
        if (idx === -1) break;
        _cssMatches.push({ start: idx, end: idx + q.length });
        pos = idx + Math.max(1, q.length);
      }
    }
    if (!_cssMatches.length) {
      _cssMatchIdx = -1;
      cssCountEl.textContent = '0/0';
      return;
    }
    if (jumpToFirst || _cssMatchIdx < 0 || _cssMatchIdx >= _cssMatches.length) {
      _cssMatchIdx = 0;
    }
    cssCountEl.textContent = `${_cssMatchIdx + 1}/${_cssMatches.length}`;
    if (jumpToFirst) jumpToCssMatch(_cssMatchIdx);
  };

  const jumpToCssMatch = (idx) => {
    if (!_cssMatches.length) return;
    _cssMatchIdx = (idx + _cssMatches.length) % _cssMatches.length;
    const m = _cssMatches[_cssMatchIdx];
    cssCountEl.textContent = `${_cssMatchIdx + 1}/${_cssMatches.length}`;
    // 选中并平滑滚动到命中行
    const before = cssArea.value.slice(0, m.start);
    const lineNum = before.split('\n').length - 1;
    const lineHeight = parseFloat(window.getComputedStyle(cssArea).lineHeight) || 18.5;
    cssArea.focus();
    cssArea.setSelectionRange(m.start, m.end);
    cssArea.scrollTop = Math.max(0, lineNum * lineHeight - cssArea.clientHeight * 0.35);
  };

  cssSearchIn.addEventListener('input', () => computeCssMatches(true));
  cssSearchIn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!_cssMatches.length) computeCssMatches(true);
      else jumpToCssMatch(_cssMatchIdx + (e.shiftKey ? -1 : 1));
    }
  });
  $('#cf-css-prev').addEventListener('click', () => {
    if (!_cssMatches.length) computeCssMatches(true);
    else jumpToCssMatch(_cssMatchIdx - 1);
  });
  $('#cf-css-next').addEventListener('click', () => {
    if (!_cssMatches.length) computeCssMatches(true);
    else jumpToCssMatch(_cssMatchIdx + 1);
  });

  cssArea.addEventListener('input', (e) => {
    const { tpl } = getActiveTemplate();
    settings.customCssByTpl[tpl.id] = e.target.value;
    saveSettings();
    renderPreview();
    if (cssSearchIn.value.trim()) computeCssMatches(false);
  });
  $('#cf-css-overwrite').addEventListener('click', () => {
    const { kind, tpl } = getActiveTemplate();
    const cssVal = $('#cf-in-user-css').value;
    if (kind === 'custom') {
      tpl.css = cssVal;
    }
    settings.customCssByTpl[tpl.id] = cssVal;
    saveSettings();
    renderPreview();
    showToast(`已覆盖保存「${tpl.name}」的样式`);
  });
  $('#cf-css-save-new').addEventListener('click', () => {
    const { kind, tpl } = getActiveTemplate();
    const cssVal = $('#cf-in-user-css').value;
    const newName = window.prompt('输入新模板名称：', `${tpl.name} · 改`);
    if (!newName || !newName.trim()) return;
    const newId = 'custom-' + Date.now();
    // 克隆当前模板（保留内置模板渲染能力，通过 baseBuiltin 标记复用骨架 + 新 CSS）
    const newTpl = kind === 'builtin'
      ? { id: newId, name: newName.trim(), desc: `基于「${tpl.name}」自定义的样式`, baseBuiltin: tpl.id, html: '', css: cssVal }
      : { id: newId, name: newName.trim(), desc: tpl.desc || '自定义模板', baseBuiltin: tpl.baseBuiltin || '', html: tpl.html || '', css: cssVal };
    settings.customTemplates.push(newTpl);
    // 同步拷贝当前模板的配套字段值
    if (settings.tplFields[tpl.id]) {
      settings.tplFields[newId] = { ...settings.tplFields[tpl.id] };
    }
    settings.template = newId;
    saveSettings();
    renderTemplateGrids();
    renderTemplateFieldsUI();
    renderPreview();
    showToast(`已另存为新模板「${newTpl.name}」`);
  });
  $('#cf-css-reset').addEventListener('click', () => {
    const { kind, tpl } = getActiveTemplate();
    delete settings.customCssByTpl[tpl.id];
    saveSettings();
    $('#cf-in-user-css').value = getEffectiveCssFor(kind, tpl);
    renderPreview();
    showToast(`已恢复「${tpl.name}」默认 CSS`);
  });

  window.addEventListener('resize', fitPreviewScale);
}

async function openStudio(initialText = '') {
  buildModal();
  if (initialText) state.quote = initialText;

  syncControlsFromState();
  _modalEl.classList.add('cf-open');
  renderPreview();

  const { charAvatar, userAvatar } = readSTAvatars();
  const [charAv, userAv] = await Promise.all([
    toDataUrlSafe(charAvatar),
    toDataUrlSafe(userAvatar),
  ]);
  state.avatar = charAv;
  state.userAvatar = userAv;
  renderPreview();
}

function closeStudio() {
  if (_modalEl) _modalEl.classList.remove('cf-open');
}

/* ==========================================================================
   零侵入触发：选字悬浮胶囊（选区下方）+ 扩展菜单 + 消息快捷按钮
   ========================================================================== */
function ensureFloatPill() {
  if (_pillEl) return _pillEl;
  const pill = document.createElement('button');
  pill.id = 'cf-float-pill';
  pill.type = 'button';
  pill.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg><span>制卡</span>`;
  pill.addEventListener('mousedown', (e) => e.preventDefault());
  pill.addEventListener('click', () => {
    const text = _selectedRangeText;
    hidePill();
    try { window.getSelection()?.removeAllRanges(); } catch {}
    openStudio(text);
  });
  document.body.appendChild(pill);
  _pillEl = pill;
  return pill;
}

function hidePill() {
  if (_pillEl) _pillEl.style.display = 'none';
}

function updateFloatPill() {
  if (_modalEl?.classList.contains('cf-open')) return hidePill();
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return hidePill();

  const anchor = sel.anchorNode?.nodeType === 1 ? sel.anchorNode : sel.anchorNode?.parentElement;
  if (!anchor || !anchor.closest('#chat, .mes_text')) return hidePill();

  const text = getSelectionWithParagraphs(sel);
  if (!text) return hidePill();

  _selectedRangeText = text;
  const rect = sel.getRangeAt(0).getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return hidePill();

  const pill = ensureFloatPill();
  pill.style.display = 'inline-flex';
  const pillW = pill.offsetWidth || 84;
  const pillH = pill.offsetHeight || 34;
  const left = Math.min(window.innerWidth - pillW - 12, Math.max(12, rect.left + rect.width / 2 - pillW / 2));
  const belowTop = rect.bottom + 14;
  const top = (belowTop + pillH + 12 <= window.innerHeight)
    ? belowTop
    : Math.max(12, window.innerHeight - pillH - 20);
  pill.style.left = `${left}px`;
  pill.style.top = `${top}px`;
}

function injectMessageButton(mesEl) {
  if (!settings.showMesButton) return;
  if (!mesEl || mesEl.querySelector('.cf-mes-btn')) return;
  const bar = mesEl.querySelector('.extraMesButtons') || mesEl.querySelector('.mes_buttons');
  if (!bar) return;

  const btn = document.createElement('div');
  btn.className = 'mes_button cf-mes-btn fa-solid fa-wand-magic-sparkles interactable';
  btn.title = '用 Cardify 制作卡片';
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const txt = extractMessageText(mesEl);
    openStudio(txt);
  });
  bar.prepend(btn);
}

function refreshMessageButtons() {
  if (!settings.showMesButton) {
    document.querySelectorAll('.cf-mes-btn').forEach(el => el.remove());
    return;
  }
  document.querySelectorAll('#chat .mes').forEach(injectMessageButton);
}

function mountExtensionMenu() {
  const menu = document.getElementById('extensionsMenu');
  if (!menu || document.getElementById('cf-ext-menu-item')) return;
  const item = document.createElement('div');
  item.id = 'cf-ext-menu-item';
  item.className = 'list-group-item flex-container flexGap5 interactable';
  item.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i><span>Cardify 制卡工作台</span>`;
  item.addEventListener('click', () => openStudio(''));
  menu.appendChild(item);
}

function init() {
  document.addEventListener('mouseup', () => setTimeout(updateFloatPill, 20));
  document.addEventListener('touchend', () => setTimeout(updateFloatPill, 80));
  let selTimer = null;
  document.addEventListener('selectionchange', () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      clearTimeout(selTimer);
      hidePill();
      return;
    }
    clearTimeout(selTimer);
    selTimer = setTimeout(updateFloatPill, 160);
  });

  const observer = new MutationObserver(() => {
    mountExtensionMenu();
    refreshMessageButtons();
  });
  observer.observe(document.body, { childList: true, subtree: true });

  mountExtensionMenu();
  refreshMessageButtons();

  window.Cardify = {
    open: openStudio,
    close: closeStudio,
    version: '1.7.3',
  };
  console.log('[Cardify] 已加载 v1.7.3');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
