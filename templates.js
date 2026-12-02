/* ==========================================================================
   Cardify v1.5.0 — 13 套长文友好模板
   - X 帖子 100% 采用 X 官方原版矢量 SVG（Grok 1024 / 蓝V 22 / 21px 互动与导航栏）
   - 新增 3 套高创意长文模板：🎧 沉浸流光歌词 / 🎟️ 午夜电影票根 / 📡 废土电台截获
   ========================================================================== */

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInline(line, keepInline = true) {
  let s = escapeHtml(line);
  if (keepInline) {
    s = s.replace(/~~([^~]+)~~/g, '<s>$1</s>');
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  }
  return s;
}

export function formatParagraphs(raw, { keepInline = true } = {}) {
  const text = String(raw || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return '<p>在这里输入或从聊天中选中你的摘录段落…</p>';

  return text
    .split(/\n{2,}/)
    .map(block => `<p>${block.split('\n').map(l => renderInline(l, keepInline)).join('<br>')}</p>`)
    .join('');
}

/** 空行分 <p>，并自动识别中英文引号中的“对白”与旁白 */
export function formatDialogueParagraphs(raw, { keepInline = true } = {}) {
  const text = String(raw || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return '<p class="cf-p-narr">在这里输入或从聊天中选中你的摘录段落…</p>';

  const highlightDlg = (htmlLine) =>
    htmlLine.replace(/(“[^”]+”|「[^」]+」|『[^』]+』|&quot;[^&]+&quot;)/g, '<span class="cf-dlg">$1</span>');

  return text
    .split(/\n{2,}/)
    .map(block => {
      const trimmed = block.trim();
      const pureDlg = /^(“[^”]+”|「[^」]+」|『[^』]+』|"[^"]+")$/.test(trimmed);
      const html = block
        .split('\n')
        .map(l => highlightDlg(renderInline(l, keepInline)))
        .join('<br>');
      return `<p class="${pureDlg ? 'cf-p-dlg' : 'cf-p-narr'}">${html}</p>`;
    })
    .join('');
}

export function splitMessageBubbles(raw, { keepInline = true } = {}) {
  const text = String(raw || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return [];
  return text
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => renderInline(line, keepInline));
}

const DEFAULT_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">' +
      '<rect width="80" height="80" fill="#d8dbe2"/>' +
      '<circle cx="40" cy="31" r="14" fill="#9ca3af"/>' +
      '<path d="M16 70c4-14 14-21 24-21s20 7 24 21" fill="#9ca3af"/>' +
    '</svg>'
  );

const DEFAULT_COVER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#8b929e"/><stop offset="100%" stop-color="#3f434a"/>' +
      '</linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#g)"/>' +
      '<circle cx="60" cy="60" r="24" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="4"/>' +
      '<circle cx="60" cy="60" r="6" fill="rgba(255,255,255,0.75)"/>' +
    '</svg>'
  );

/* 1:1 复刻 X 官方 Grok 星轨图标与底部 5 栏 */
const SVG = {
  back: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>`,
  chevronLeft: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
  more: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></svg>`,
  grok: `<svg width="14" height="14" viewBox="0 0 1024 1024" fill="currentColor"><path d="M395.479 633.828L735.91 381.105C752.599 368.715 776.454 373.548 784.406 392.792C826.26 494.285 807.561 616.253 724.288 699.996C641.016 783.739 525.151 802.104 419.247 760.277L303.556 814.143C469.49 928.202 670.987 899.995 796.901 773.282C896.776 672.843 927.708 535.937 898.785 412.476L899.047 412.739C857.105 231.37 909.358 158.874 1016.4 10.6326C1018.93 7.11771 1021.47 3.60279 1024 0L883.144 141.651V141.212L395.392 633.916"/><path d="M325.226 695.251C206.128 580.84 226.662 403.776 328.285 301.668C403.431 226.097 526.549 195.254 634.026 240.596L749.454 186.994C728.657 171.88 702.007 155.623 671.424 144.2C533.19 86.9942 367.693 115.465 255.323 228.382C147.234 337.081 113.244 504.215 171.613 646.833C215.216 753.423 143.739 828.818 71.7385 904.916C46.2237 931.893 20.6216 958.87 0 987.429L325.139 695.339"/></svg>`,
  grokTab: `<svg width="21" height="21" viewBox="0 0 1024 1024" fill="currentColor"><path d="M395.479 633.828L735.91 381.105C752.599 368.715 776.454 373.548 784.406 392.792C826.26 494.285 807.561 616.253 724.288 699.996C641.016 783.739 525.151 802.104 419.247 760.277L303.556 814.143C469.49 928.202 670.987 899.995 796.901 773.282C896.776 672.843 927.708 535.937 898.785 412.476L899.047 412.739C857.105 231.37 909.358 158.874 1016.4 10.6326C1018.93 7.11771 1021.47 3.60279 1024 0L883.144 141.651V141.212L395.392 633.916"/><path d="M325.226 695.251C206.128 580.84 226.662 403.776 328.285 301.668C403.431 226.097 526.549 195.254 634.026 240.596L749.454 186.994C728.657 171.88 702.007 155.623 671.424 144.2C533.19 86.9942 367.693 115.465 255.323 228.382C147.234 337.081 113.244 504.215 171.613 646.833C215.216 753.423 143.739 828.818 71.7385 904.916C46.2237 931.893 20.6216 958.87 0 987.429L325.139 695.339"/></svg>`,
  verified: `<svg width="15" height="15" viewBox="0 0 22 22" fill="#1D9BF0"><path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.855-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.69-.13.636-.08 1.297.144 1.907-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.61-.273 1.271-.144 1.907.13.635.433 1.22.878 1.69.47.446 1.055.752 1.69.882.635.132 1.294.083 1.902-.14.272.587.702 1.087 1.24 1.44s1.167.551 1.813.568c.647-.017 1.277-.213 1.817-.568s.972-.854 1.245-1.44c.604.223 1.262.272 1.894.14.634-.13 1.22-.436 1.69-.882.445-.47.749-1.055.878-1.69.13-.636.08-1.297-.144-1.908.588-.273 1.088-.704 1.444-1.244.354-.543.551-1.174.569-1.82ZM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246-5.683 6.206Z"/></svg>`,
  thumbUp: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v11"/><path d="M14.5 5.6L13.5 10h5.7a2 2 0 0 1 1.93 2.52l-2.05 7.2A2 2 0 0 1 17.15 21H4.5A1.5 1.5 0 0 1 3 19.5v-8A1.5 1.5 0 0 1 4.5 10H7l3.7-6.8A1.8 1.8 0 0 1 14.5 5.6z"/></svg>`,
  thumbDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14V3"/><path d="M9.5 18.4L10.5 14H4.8a2 2 0 0 1-1.93-2.52l2.05-7.2A2 2 0 0 1 6.85 3h12.65A1.5 1.5 0 0 1 21 4.5v8a1.5 1.5 0 0 1-1.5 1.5H17l-3.7 6.8a1.8 1.8 0 0 1-3.8-2.4z"/></svg>`,
  xReply: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5c-4.97 0-9 3.58-9 8 0 2.02.84 3.87 2.24 5.27-.24 1.38-.92 2.55-1.54 3.23 1.75-.08 3.43-.64 4.68-1.43 1.12.34 2.34.53 3.62.53 4.97 0 9-3.58 9-8s-4.03-7.6-9-7.6z"/></svg>`,
  xRepost: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9.5L7.5 6.5L10.5 9.5"/><path d="M7.5 6.5V15.5C7.5 16.88 8.62 18 10 18H13"/><path d="M19.5 14.5L16.5 17.5L13.5 14.5"/><path d="M16.5 17.5V8.5C16.5 7.12 15.38 6 14 6H11"/></svg>`,
  xHeart: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.4s-7.5-4.8-9.2-9.2C1.7 8.4 3.4 5 6.8 5c2 0 3.7 1.1 5.2 2.9C13.5 6.1 15.2 5 17.2 5c3.4 0 5.1 3.4 4 6.2-1.7 4.4-9.2 9.2-9.2 9.2z"/></svg>`,
  xBookmark: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5z"/></svg>`,
  xShare: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11.5"/><path d="M8 7l4-4 4 4"/><path d="M4.5 13.5v4.8A1.7 1.7 0 0 0 6.2 20h11.6a1.7 1.7 0 0 0 1.7-1.7v-4.8"/></svg>`,
  xHomeFill: `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M21.591 7.146L12.52 1.157c-.316-.21-.724-.21-1.04 0l-9.071 5.99c-.26.173-.409.456-.409.757v13.183c0 .502.418.913.929.913h6.638c.511 0 .929-.411.929-.913v-5.73c0-.81.676-1.466 1.504-1.466s1.504.656 1.504 1.466v5.73c0 .502.418.913.929.913h6.638c.511 0 .929-.411.929-.913V7.904c0-.301-.158-.584-.409-.758z"/></svg>`,
  xSearch: `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="7.1"/><path d="M20.2 20.2l-4.1-4.1"/></svg>`,
  xBell: `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M18.2 15.8c-.9-1.1-1.4-2.5-1.4-4.1v-1.2a4.8 4.8 0 0 0-9.6 0v1.2c0 1.6-.5 3-1.4 4.1-.4.5-.1 1.2.5 1.2h11.4c.6 0 .9-.7.5-1.2z"/><path d="M9.6 19.4a2.5 2.5 0 0 0 4.8 0"/></svg>`,
  xChat: `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.8c-4.7 0-8.5 3.4-8.5 7.6 0 1.85.75 3.55 2 4.87l-.9 3.4 3.55-1.05c1.18.42 2.48.65 3.85.65 4.7 0 8.5-3.4 8.5-7.6S16.7 3.8 12 3.8z"/></svg>`,
  heart: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  share: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>`,
  folderFill: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"/></svg>`,
  trash: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  pin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`,
  lock: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2" stroke-linecap="round"/></svg>`,
  star: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  starFill: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.82 5.71 6.3.92c.78.11 1.09 1.07.52 1.62l-4.56 4.44 1.08 6.28c.13.78-.68 1.37-1.38 1L12 19.6l-5.64 2.97c-.7.37-1.51-.22-1.38-1l1.08-6.28-4.56-4.44c-.57-.55-.26-1.51.52-1.62l6.3-.92L11.14 2.6c.35-.71 1.37-.71 1.72 0z"/></svg>`,
  starList: `<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M5.2 4.3L5.85 5.65L7.3 5.85L6.25 6.85L6.5 8.3L5.2 7.6L3.9 8.3L4.15 6.85L3.1 5.85L4.55 5.65L5.2 4.3Z"/><path d="M5.2 9.9L5.85 11.25L7.3 11.45L6.25 12.45L6.5 13.9L5.2 13.2L3.9 13.9L4.15 12.45L3.1 11.45L4.55 11.25L5.2 9.9Z"/><path d="M5.2 15.5L5.85 16.85L7.3 17.05L6.25 18.05L6.5 19.5L5.2 18.8L3.9 19.5L4.15 18.05L3.1 17.05L4.55 16.85L5.2 15.5Z"/><rect x="9.5" y="5.1" width="11.2" height="2.3" rx="1.15"/><rect x="9.5" y="10.7" width="11.2" height="2.3" rx="1.15"/><rect x="9.5" y="16.3" width="11.2" height="2.3" rx="1.15"/></svg>`,
  playTri: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.2v13.6c0 1.2 1.3 1.9 2.3 1.3l11.2-6.8c1-.6 1-2 0-2.6L9.3 3.9C8.3 3.3 7 4 7 5.2z"/></svg>`,
  pauseCircle: `<svg width="34" height="34" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="16" stroke="rgba(255,255,255,0.4)" stroke-width="2"/><rect x="13.5" y="12" width="3" height="12" rx="1.5" fill="#fff"/><rect x="19.5" y="12" width="3" height="12" rx="1.5" fill="#fff"/></svg>`,
  expand: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9.5V4.5H9.5"/><path d="M4.5 4.5L10.5 10.5"/><path d="M19.5 14.5V19.5H14.5"/><path d="M19.5 19.5L13.5 13.5"/></svg>`,
  book: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a2 2 0 0 1 2 2v11H6.5A1.5 1.5 0 0 0 5 18.5V4z"/><path d="M5 18.5A1.5 1.5 0 0 0 6.5 20H18"/><path d="M9 4v13"/></svg>`,
  copy: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="11" height="13" rx="2"/><path d="M8 8V6a2 2 0 0 1 2-2h5l4 4v8a2 2 0 0 1-2 2h-2"/><path d="M15 4v4h4"/></svg>`,
  videoCam: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6.5" width="13.5" height="11" rx="2.5"/><path d="M16 10l5.5-3v10L16 14v-4z"/></svg>`,
};

export const BUILTIN_TEMPLATES = [
  {
    id: 'xpost',
    name: '𝕏 帖子',
    desc: '多段长文详情页 + 蓝标 + Grok + 评论',
    usesAvatar: true,
    thoughtHint: '填写后将显示为帖子下方的一条评论回复',
    fields: [
      { key: 'displayName', label: '昵称', type: 'text', placeholder: '我们 呼吸宇宙的冬天', default: '我们 呼吸宇宙的冬天' },
      { key: 'handle', label: '账号 @handle', type: 'text', placeholder: '@cat_404', default: '@cat_404' },
      { key: 'subText', label: '右侧按钮', type: 'text', placeholder: '订阅', default: '订阅' },
      { key: 'replyName', label: '回复者昵称（有想法时）', type: 'text', placeholder: '我', default: '我' },
      { key: 'metaPrefix', label: '日期前缀', type: 'text', placeholder: '摘录于（留空则显示时间）', default: '摘录于' },
      { key: 'viewsText', label: '查看数', type: 'text', placeholder: '留空显示“次查看”', default: '' },
      { key: 'showGrok', label: '显示「由 Grok 翻译自英语」与评价', type: 'toggle', default: true },
      { key: 'showTopNav', label: '显示顶部「← 帖子」导航栏', type: 'toggle', default: false },
    ],
    defaultCss: `.cf-tpl-xpost { background: #fffffe; color: #000000; padding: 24px 30px 14px; }
.cf-tpl-xpost.cf-dark { background: #000000; color: #d7d7d7; }
.cf-xp-nav { display: flex; align-items: center; justify-content: space-between; height: 36px; margin-bottom: 12px; }
.cf-xp-nav-title { font-size: 17px; font-weight: 700; white-space: nowrap; }
.cf-xp-nav-right { display: flex; align-items: center; gap: 14px; }
.cf-xp-user { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 12px; }
.cf-xp-avatar { width: 45px; height: 45px; border-radius: 50%; object-fit: cover; background: #e5e5ea; flex-shrink: 0; }
.cf-xp-uinfo { flex: 1; min-width: 0; padding-top: 3px; }
.cf-xp-name-row { display: flex; align-items: center; gap: 4px; font-size: 15px; font-weight: 600; line-height: 1.3; white-space: nowrap; }
.cf-xp-handle { font-size: 13.5px; font-weight: 600; color: #536471; line-height: 1.3; margin-top: 1px; white-space: nowrap; }
.cf-tpl-xpost.cf-dark .cf-xp-handle { color: #73787d; }
.cf-xp-sub { margin-top: 1px; padding: 8px 18px; border-radius: 999px; background: #0f1419; color: #ffffff; font-size: 12.5px; font-weight: 700; line-height: 1; white-space: nowrap; flex-shrink: 0; }
.cf-tpl-xpost.cf-dark .cf-xp-sub { background: #eff3f4; color: #000000; }
.cf-xp-grok { display: flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #536471; margin: -2px 0 8px; white-space: nowrap; }
.cf-tpl-xpost.cf-dark .cf-xp-grok { color: #73787d; }
.cf-xp-body { font-size: var(--cf-size, 16px); line-height: var(--cf-lh, 1.56); letter-spacing: var(--cf-ls, 0em); color: #1c1c1e; font-weight: 580; margin-bottom: 8px; }
.cf-tpl-xpost.cf-dark .cf-xp-body { color: #d7d7d7; }
.cf-xp-body p { margin-bottom: 1em; }
.cf-xp-body p:last-child { margin-bottom: 0; }
.cf-xp-rate { display: flex; align-items: center; gap: 10px; font-size: 12.5px; font-weight: 600; color: #536471; margin: 4px 0 14px; white-space: nowrap; }
.cf-tpl-xpost.cf-dark .cf-xp-rate { color: #73787d; }
.cf-xp-meta { font-size: 13px; font-weight: 590; color: #536471; margin-bottom: 10px; white-space: nowrap; }
.cf-tpl-xpost.cf-dark .cf-xp-meta { color: #73787d; }
.cf-xp-actions { display: flex; align-items: center; justify-content: space-between; padding: 6px 6px 10px; color: #536471; }
.cf-tpl-xpost.cf-dark .cf-xp-actions { color: #73787d; }
.cf-xp-reply-card { margin-top: 8px; padding: 12px 0 8px; border-top: 1px solid #eff3f4; display: flex; gap: 10px; }
.cf-tpl-xpost.cf-dark .cf-xp-reply-card { border-top-color: #2f3336; }
.cf-xp-reply-av { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; background: #e2e8f0; flex-shrink: 0; }
.cf-xp-reply-meta { font-size: 13px; font-weight: 700; margin-bottom: 3px; white-space: nowrap; }
.cf-xp-reply-meta span { font-weight: 400; color: #536471; margin-left: 5px; }
.cf-xp-reply-text { font-size: calc(var(--cf-size, 16px) * 0.9); line-height: 1.55; }
.cf-xp-input-bar { margin-top: 8px; background: #eff3f4; color: #57616d; border-radius: 999px; padding: 10px 16px; font-size: 14.5px; font-weight: 550; white-space: nowrap; }
.cf-tpl-xpost.cf-dark .cf-xp-input-bar { background: #202327; color: #8b98a5; }
.cf-xp-tabbar { display: flex; align-items: center; justify-content: space-around; padding: 15px 4px 2px; color: #0f1419; }
.cf-tpl-xpost.cf-dark .cf-xp-tabbar { color: #e7e9ea; }
.cf-xp-home-wrap { position: relative; display: inline-flex; }
.cf-xp-home-dot { position: absolute; top: -3px; right: -3px; width: 7px; height: 7px; border-radius: 50%; background: #1d9bf0; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      const av = d.avatar || DEFAULT_AVATAR_SVG;
      const uav = d.userAvatar || av;
      const handleRaw = (f.handle || '').trim();
      const handle = handleRaw ? (handleRaw.startsWith('@') ? handleRaw : '@' + handleRaw) : '';
      const metaLeft = f.metaPrefix ? `${f.metaPrefix} ${d.date}` : `${d.time} · ${d.date}`;
      const viewsPart = f.viewsText ? `${f.viewsText} 次查看` : '次查看';

      const thoughtBlock = d.thought
        ? `<div class="cf-xp-reply-card">
            <img class="cf-xp-reply-av" src="${uav}" alt="">
            <div>
              <div class="cf-xp-reply-meta">${escapeHtml(f.replyName || '我')}<span>· 刚刚</span></div>
              <div class="cf-xp-reply-text">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>
            </div>
          </div>`
        : '';

      return `
        <div class="cf-card cf-tpl-xpost ${dark}">
          ${f.showTopNav ? `
            <div class="cf-xp-nav">
              ${SVG.back}
              <div class="cf-xp-nav-title">帖子</div>
              <div class="cf-xp-nav-right">${SVG.grok}${SVG.more}</div>
            </div>` : ''}
          <div class="cf-xp-user">
            <img class="cf-xp-avatar" src="${av}" alt="">
            <div class="cf-xp-uinfo">
              <div class="cf-xp-name-row"><span>${escapeHtml(f.displayName || '我们 呼吸宇宙的冬天')}</span>${SVG.verified}</div>
              ${handle ? `<div class="cf-xp-handle">${escapeHtml(handle)}</div>` : ''}
            </div>
            ${f.subText ? `<div class="cf-xp-sub">${escapeHtml(f.subText)}</div>` : ''}
          </div>
          ${f.showGrok ? `<div class="cf-xp-grok">${SVG.grok}<span>由 Grok 翻译自英语</span></div>` : ''}
          <div class="cf-xp-body">${formatParagraphs(d.quote, { keepInline: d.keepInline })}</div>
          ${f.showGrok ? `<div class="cf-xp-rate"><span>评价此翻译：</span>${SVG.thumbUp}${SVG.thumbDown}</div>` : ''}
          <div class="cf-xp-meta">${escapeHtml(metaLeft)} · ${escapeHtml(viewsPart)}</div>
          <div class="cf-xp-actions">${SVG.xReply}${SVG.xRepost}${SVG.xHeart}${SVG.xBookmark}${SVG.xShare}</div>
          ${thoughtBlock}
          <div class="cf-xp-input-bar">发布你的回复</div>
          <div class="cf-xp-tabbar">
            <span class="cf-xp-home-wrap">${SVG.xHomeFill}<span class="cf-xp-home-dot"></span></span>
            ${SVG.xSearch}${SVG.grokTab}${SVG.xBell}${SVG.xChat}
          </div>
          ${d.watermark ? `<div class="cf-wm">${escapeHtml(d.watermark)}</div>` : ''}
        </div>`;
    },
  },
  {
    id: 'imessage',
    name: 'iMessage 聊天',
    desc: '正文一段一条左侧气泡，想法为右侧我方回复',
    usesAvatar: true,
    usesCover: true,
    thoughtHint: '填写我方回复（每换行一段自动拆成一条右侧气泡）',
    fields: [
      { key: 'contactName', label: '对方备注名', type: 'text', placeholder: '1', default: '1' },
      { key: 'unreadCount', label: '左上未读数', type: 'text', placeholder: '2969', default: '2969' },
      { key: 'showMusic', label: '顶部附带 Apple Music 歌曲卡片', type: 'toggle', default: false },
      { key: 'song', label: '歌曲名（开启音乐时）', type: 'text', placeholder: 'august', default: 'august' },
      { key: 'artist', label: '歌手（开启音乐时）', type: 'text', placeholder: 'Taylor Swift', default: 'Taylor Swift' },
    ],
    defaultCss: `.cf-tpl-imessage { background: #ffffff; color: #111111; padding: 18px 16px 22px; }
.cf-tpl-imessage.cf-dark { background: #000000; color: #f5f5f7; }
.cf-im-top { position: relative; display: flex; align-items: flex-start; justify-content: center; min-height: 78px; margin-bottom: 12px; }
.cf-im-pill { position: absolute; left: 0; top: 6px; display: inline-flex; align-items: center; gap: 5px; padding: 7px 11px; border-radius: 999px; background: #ffffff; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08); font-size: 12px; font-weight: 700; white-space: nowrap; }
.cf-tpl-imessage.cf-dark .cf-im-pill { background: #1c1c1e; box-shadow: none; }
.cf-im-unread { background: #111111; color: #ffffff; border-radius: 999px; padding: 2px 7px; font-size: 11px; white-space: nowrap; }
.cf-tpl-imessage.cf-dark .cf-im-unread { background: #ffffff; color: #000000; }
.cf-im-contact { display: flex; flex-direction: column; align-items: center; gap: 5px; }
.cf-im-av { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; background: #d1d1d6; }
.cf-im-name-pill { padding: 2px 11px; border-radius: 999px; background: #ffffff; box-shadow: 0 3px 12px rgba(0, 0, 0, 0.07); font-size: 12.5px; font-weight: 700; display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; }
.cf-tpl-imessage.cf-dark .cf-im-name-pill { background: #1c1c1e; box-shadow: none; }
.cf-im-cam { position: absolute; right: 0; top: 6px; width: 38px; height: 38px; border-radius: 50%; background: #ffffff; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08); display: flex; align-items: center; justify-content: center; }
.cf-tpl-imessage.cf-dark .cf-im-cam { background: #1c1c1e; box-shadow: none; }
.cf-im-stamp { text-align: center; font-size: 11.5px; color: #8e8e93; line-height: 1.45; margin-bottom: 14px; white-space: nowrap; }
.cf-im-music-mini { margin-left: auto; width: 78%; background: #46474b; color: #ffffff; border-radius: 20px; padding: 10px 12px; display: flex; align-items: center; gap: 11px; margin-bottom: 12px; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14); }
.cf-im-cover { width: 44px; height: 44px; border-radius: 10px; object-fit: cover; background: linear-gradient(135deg, #6b7280, #374151); flex-shrink: 0; }
.cf-im-song-info { flex: 1; min-width: 0; }
.cf-im-song-title { font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cf-im-song-artist { font-size: 12px; opacity: 0.78; white-space: nowrap; }
.cf-im-music-tag { font-size: 11px; opacity: 0.7; margin-top: 2px; white-space: nowrap; }
.cf-im-group-left { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-bottom: 12px; }
.cf-im-bubble-left { max-width: 84%; background: #e9e9eb; color: #111111; border-radius: 18px; padding: 10px 14px; font-size: var(--cf-size, 15.5px); line-height: var(--cf-lh, 1.55); letter-spacing: var(--cf-ls, 0.01em); font-weight: 500; }
.cf-im-bubble-left.cf-tail { border-bottom-left-radius: 6px; }
.cf-tpl-imessage.cf-dark .cf-im-bubble-left { background: #262629; color: #f5f5f7; }
.cf-im-group-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.cf-im-bubble-right { max-width: 82%; background: #7d7d82; color: #ffffff; border-radius: 18px; padding: 10px 14px; font-size: var(--cf-size, 15.5px); line-height: var(--cf-lh, 1.55); letter-spacing: var(--cf-ls, 0.01em); font-weight: 500; }
.cf-im-bubble-right.cf-tail { border-bottom-right-radius: 6px; }
.cf-im-read { font-size: 11px; color: #8e8e93; margin-top: 2px; padding-right: 4px; white-space: nowrap; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      const av = d.avatar || DEFAULT_AVATAR_SVG;
      const cover = d.cover || av || DEFAULT_COVER_SVG;

      const leftMsgs = splitMessageBubbles(d.quote, { keepInline: d.keepInline });
      const leftHtml = (leftMsgs.length ? leftMsgs : ['在这里输入或选中对方发来的消息，每段自动变成一条气泡～'])
        .map((msg, i, arr) => `<div class="cf-im-bubble-left ${i === arr.length - 1 ? 'cf-tail' : ''}">${msg}</div>`)
        .join('');

      const rightMsgs = splitMessageBubbles(d.thought, { keepInline: d.keepInline });
      const rightHtml = rightMsgs.length
        ? `<div class="cf-im-group-right">
            ${rightMsgs.map((msg, i, arr) => `<div class="cf-im-bubble-right ${i === arr.length - 1 ? 'cf-tail' : ''}">${msg}</div>`).join('')}
            <div class="cf-im-read">${escapeHtml(d.time)} Read</div>
          </div>`
        : '';

      const musicHtml = f.showMusic
        ? `<div class="cf-im-music-mini">
            <img class="cf-im-cover" src="${cover}" alt="">
            <div class="cf-im-song-info">
              <div class="cf-im-song-title">${escapeHtml(f.song || 'august')}</div>
              <div class="cf-im-song-artist">${escapeHtml(f.artist || 'Taylor Swift')}</div>
              <div class="cf-im-music-tag"> Music</div>
            </div>
            ${SVG.pauseCircle}
          </div>`
        : '';

      return `
        <div class="cf-card cf-tpl-imessage ${dark}">
          <div class="cf-im-top">
            <div class="cf-im-pill">${SVG.chevronLeft}${f.unreadCount ? `<span class="cf-im-unread">${escapeHtml(f.unreadCount)}</span>` : ''}</div>
            <div class="cf-im-contact">
              <img class="cf-im-av" src="${av}" alt="">
              <div class="cf-im-name-pill"><span>${escapeHtml(f.contactName || '1')}</span><span style="opacity:.45;">›</span></div>
            </div>
            <div class="cf-im-cam">${SVG.videoCam}</div>
          </div>
          <div class="cf-im-stamp">Text Message • SMS<br>Today ${escapeHtml(d.time)}</div>
          ${musicHtml}
          <div class="cf-im-group-left">${leftHtml}</div>
          ${rightHtml}
          ${d.watermark ? `<div class="cf-wm">${escapeHtml(d.watermark)}</div>` : ''}
        </div>`;
    },
  },
  {
    id: 'icit',
    name: '📝 icit · 吾志日记',
    desc: '1:1 复刻 icit 日记详情页 + 小纸条底栏',
    usesAvatar: true,
    thoughtHint: '填写后显示为正文下方附带的「小纸条」批注',
    fields: [
      { key: 'author', label: '昵称', type: 'text', placeholder: 'Pual', default: 'Pual' },
      { key: 'handle', label: '账号 @handle', type: 'text', placeholder: '@ce1leuuu7', default: '@ce1leuuu7' },
      { key: 'topTitle', label: '顶栏标题（留空自动“昵称 · 日记”）', type: 'text', placeholder: '例如：Pual · 日记', default: '' },
      { key: 'customTime', label: '自定义时间（留空自动当前时间）', type: 'text', placeholder: '2026-07-27 02:34', default: '' },
      { key: 'showTopBar', label: '显示顶部「‹ 昵称 · 日记」导航栏', type: 'toggle', default: true },
    ],
    defaultCss: `.cf-tpl-icit { background: #efefef; color: #141414; padding: 0 0 8px; }
.cf-tpl-icit.cf-dark { background: #111113; color: #ececef; }
.cf-ic-topbar { display: grid; grid-template-columns: 44px 1fr 44px; align-items: center; height: 50px; padding: 0 4px; background: #f6f6f6; border-bottom: 1px solid #e8e8e8; margin-bottom: 8px; }
.cf-tpl-icit.cf-dark .cf-ic-topbar { background: #1a1a1d; border-bottom-color: #27272b; }
.cf-ic-back { display: flex; align-items: center; justify-content: center; width: 44px; height: 50px; color: #7a7a7a; }
.cf-tpl-icit.cf-dark .cf-ic-back { color: #9e9ea6; }
.cf-ic-top-title { font-size: 16.5px; font-weight: 600; color: #111111; text-align: center; letter-spacing: 0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cf-tpl-icit.cf-dark .cf-ic-top-title { color: #f2f2f5; }
.cf-ic-sheet { margin: 0 8px; background: #ffffff; border: 1px solid rgba(0, 0, 0, 0.035); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02); }
.cf-tpl-icit.cf-dark .cf-ic-sheet { background: #1c1c1f; border-color: rgba(255, 255, 255, 0.06); box-shadow: none; }
.cf-ic-main { padding: 20px 20px 16px; }
.cf-ic-user { display: flex; align-items: center; gap: 12px; margin-bottom: 15px; }
.cf-ic-avatar { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; background: #e5e5ea; flex-shrink: 0; }
.cf-ic-uinfo { display: flex; flex-direction: column; justify-content: center; min-width: 0; }
.cf-ic-name { font-size: 16px; font-weight: 600; color: #111111; line-height: 1.25; white-space: nowrap; }
.cf-tpl-icit.cf-dark .cf-ic-name { color: #f2f2f5; }
.cf-ic-handle { font-size: 13.5px; font-weight: 400; color: #b5b5b5; line-height: 1.25; margin-top: 3px; white-space: nowrap; }
.cf-tpl-icit.cf-dark .cf-ic-handle { color: #787880; }
.cf-ic-body { font-size: var(--cf-size, 16.5px); line-height: var(--cf-lh, 1.72); letter-spacing: var(--cf-ls, 0.02em); color: #141414; font-weight: 400; }
.cf-tpl-icit.cf-dark .cf-ic-body { color: #e5e5ea; }
.cf-ic-body p { margin-bottom: 0.85em; }
.cf-ic-body p:last-child { margin-bottom: 0; }
.cf-ic-note { margin-top: 14px; padding: 10px 13px; border-radius: 8px; background: #f7f7f8; border-left: 2.5px solid #d4d4d8; font-size: calc(var(--cf-size, 16.5px) * 0.88); line-height: 1.6; color: #52525b; }
.cf-tpl-icit.cf-dark .cf-ic-note { background: rgba(255, 255, 255, 0.05); border-left-color: #52525b; color: #b4b4bc; }
.cf-ic-time { margin-top: 18px; display: flex; align-items: center; gap: 6px; font-size: 13px; line-height: 1; color: #bfbfbf; font-variant-numeric: tabular-nums; white-space: nowrap; }
.cf-ic-time svg { transform: translateY(-1px); }
.cf-tpl-icit.cf-dark .cf-ic-time { color: #6e6e77; }
.cf-ic-foot { display: grid; grid-template-columns: 1.05fr 1.15fr 1.3fr 0.65fr; align-items: center; height: 48px; border-top: 1px solid #f0f0f0; }
.cf-tpl-icit.cf-dark .cf-ic-foot { border-top-color: rgba(255, 255, 255, 0.07); }
.cf-ic-foot-item { display: flex; align-items: center; justify-content: center; gap: 6px; height: 48px; font-size: 14px; line-height: 1; color: #a6a6a6; white-space: nowrap; }
.cf-ic-foot-item svg { transform: translateY(-1px); }
.cf-tpl-icit.cf-dark .cf-ic-foot-item { color: #787880; }
.cf-ic-foot-item + .cf-ic-foot-item { background: linear-gradient(#ebebeb, #ebebeb) left center / 1px 18px no-repeat; }
.cf-tpl-icit.cf-dark .cf-ic-foot-item + .cf-ic-foot-item { background: linear-gradient(rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.1)) left center / 1px 18px no-repeat; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      const av = d.avatar || DEFAULT_AVATAR_SVG;
      const author = (f.author || 'Pual').trim();
      const handleRaw = (f.handle || '').trim();
      const handle = handleRaw ? (handleRaw.startsWith('@') ? handleRaw : '@' + handleRaw) : '';
      const topTitle = (f.topTitle || '').trim() || `${author} · 日记`;
      const defaultDateDash = String(d.date || '').split('/').map((p, i) => i > 0 ? p.padStart(2, '0') : p).join('-');
      const timeStr = (f.customTime || '').trim() || `${defaultDateDash} ${d.time}`;

      const icBackSvg = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 19l-7-7 7-7"/></svg>`;
      const icClockSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v4.8l3.2 1.9"/></svg>`;
      const icHeartSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
      const icNoteSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4H7a2 2 0 0 0-2 2v14l6-3.6L17 20v-7"/><path d="M18 3v6"/><path d="M15 6h6"/></svg>`;
      const icSaveImgSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5"/><path d="M10 14c1.2-3.8 4.2-6 9-6h1"/><path d="M17 5l3 3-3 3"/></svg>`;
      const icDotsSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/></svg>`;

      return `
        <div class="cf-card cf-tpl-icit ${dark}">
          ${f.showTopBar !== false ? `
            <div class="cf-ic-topbar">
              <span class="cf-ic-back">${icBackSvg}</span>
              <span class="cf-ic-top-title">${escapeHtml(topTitle)}</span>
              <span></span>
            </div>` : '<div style="height:8px;"></div>'}
          <div class="cf-ic-sheet">
            <div class="cf-ic-main">
              <div class="cf-ic-user">
                <img class="cf-ic-avatar" src="${av}" alt="">
                <div class="cf-ic-uinfo">
                  <div class="cf-ic-name">${escapeHtml(author)}</div>
                  ${handle ? `<div class="cf-ic-handle">${escapeHtml(handle)}</div>` : ''}
                </div>
              </div>
              <div class="cf-ic-body">${formatParagraphs(d.quote, { keepInline: d.keepInline })}</div>
              ${d.thought ? `<div class="cf-ic-note">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
              <div class="cf-ic-time">${icClockSvg}<span>${escapeHtml(timeStr)}</span></div>
            </div>
            <div class="cf-ic-foot">
              <div class="cf-ic-foot-item">${icHeartSvg}<span>喜欢</span></div>
              <div class="cf-ic-foot-item">${icNoteSvg}<span>小纸条</span></div>
              <div class="cf-ic-foot-item">${icSaveImgSvg}<span>存为图片</span></div>
              <div class="cf-ic-foot-item">${icDotsSvg}</div>
            </div>
          </div>
          ${d.watermark ? `<div class="cf-wm">${escapeHtml(d.watermark)}</div>` : ''}
        </div>`;
    },
  },
  {
    id: 'diary',
    name: 'ins 心情日记',
    desc: '初冬日记卡片 + 头像 + 喜欢收藏底栏',
    usesAvatar: true,
    thoughtHint: '填写后显示在正文下方的浅色批注胶囊里',
    fields: [
      { key: 'headerTitle', label: '顶栏标题', type: 'text', placeholder: '初冬 · 日记', default: '初冬 · 日记' },
      { key: 'authorLine', label: '作者 / 账号行', type: 'text', placeholder: '例如：垢@1358030710', default: '' },
    ],
    defaultCss: `.cf-tpl-diary { background: #f2f2f4; color: #2c2c2e; padding: 20px; }
.cf-tpl-diary.cf-dark { background: #1c1c1e; color: #e5e5ea; }
.cf-dy-card { background: #ffffff; border-radius: 24px; border: 1px solid rgba(0, 0, 0, 0.06); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06); overflow: hidden; }
.cf-tpl-diary.cf-dark .cf-dy-card { background: #2c2c2e; border-color: rgba(255, 255, 255, 0.08); box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45); }
.cf-dy-head { position: relative; display: flex; align-items: center; justify-content: center; height: 50px; padding: 0 44px; background: #f7f7f9; border-bottom: 1px solid rgba(0, 0, 0, 0.06); font-size: 16px; font-weight: 600; letter-spacing: 0.06em; color: #8e8e93; }
.cf-dy-head-title { white-space: nowrap; display: inline-block; padding: 0 4px; }
.cf-tpl-diary.cf-dark .cf-dy-head { background: #363638; border-bottom-color: rgba(255, 255, 255, 0.07); color: #aeaeb2; }
.cf-dy-back { position: absolute; left: 16px; top: 0; bottom: 0; display: flex; align-items: center; color: #8e8e93; }
.cf-dy-main { padding: 20px 22px 16px; }
.cf-dy-user { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.cf-dy-avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; background: #e5e5ea; flex-shrink: 0; }
.cf-dy-author { font-size: 14px; font-weight: 600; color: #636366; white-space: nowrap; }
.cf-tpl-diary.cf-dark .cf-dy-author { color: #b5b5ba; }
.cf-dy-body { font-size: var(--cf-size, 15.5px); line-height: var(--cf-lh, 1.78); letter-spacing: var(--cf-ls, 0.02em); color: #3a3a3c; }
.cf-tpl-diary.cf-dark .cf-dy-body { color: #e2e2e7; }
.cf-dy-thought { margin-top: 14px; padding: 10px 13px; border-radius: 12px; background: #f6f6f8; font-size: calc(var(--cf-size, 15.5px) * 0.88); line-height: 1.6; color: #6e6e73; }
.cf-tpl-diary.cf-dark .cf-dy-thought { background: rgba(255, 255, 255, 0.06); color: #b4b4bc; }
.cf-dy-time { margin-top: 16px; display: flex; align-items: center; gap: 6px; font-size: 12px; color: #9e9ea6; font-variant-numeric: tabular-nums; white-space: nowrap; }
.cf-dy-foot { display: grid; grid-template-columns: 1fr 1fr 1fr; border-top: 1px solid rgba(0, 0, 0, 0.06); height: 46px; }
.cf-tpl-diary.cf-dark .cf-dy-foot { border-top-color: rgba(255, 255, 255, 0.08); }
.cf-dy-foot-btn { display: flex; align-items: center; justify-content: center; gap: 6px; height: 46px; font-size: 13px; color: #8e8e93; position: relative; white-space: nowrap; }
.cf-dy-foot-btn + .cf-dy-foot-btn { background: linear-gradient(rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.08)) left center / 1px 20px no-repeat; }
.cf-tpl-diary.cf-dark .cf-dy-foot-btn + .cf-dy-foot-btn { background: linear-gradient(rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.1)) left center / 1px 20px no-repeat; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      const av = d.avatar || DEFAULT_AVATAR_SVG;
      const authorLine = (f.authorLine || '').trim();
      return `
        <div class="cf-card cf-tpl-diary ${dark}">
          <div class="cf-dy-card">
            <div class="cf-dy-head">
              <span class="cf-dy-back">${SVG.chevronLeft}</span>
              <span class="cf-dy-head-title">${escapeHtml(f.headerTitle || '初冬 · 日记')}</span>
            </div>
            <div class="cf-dy-main">
              <div class="cf-dy-user">
                <img class="cf-dy-avatar" src="${av}" alt="">
                ${authorLine ? `<div class="cf-dy-author">${escapeHtml(authorLine)}</div>` : ''}
              </div>
              <div class="cf-dy-body">${formatParagraphs(d.quote, { keepInline: d.keepInline })}</div>
              ${d.thought ? `<div class="cf-dy-thought">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
              <div class="cf-dy-time">${SVG.clock}<span>${escapeHtml(d.date)}</span><span style="margin-left:8px;">${escapeHtml(d.time)}</span></div>
            </div>
            <div class="cf-dy-foot">
              <div class="cf-dy-foot-btn">${SVG.heart}<span>喜欢</span></div>
              <div class="cf-dy-foot-btn">${SVG.star}<span>收藏</span></div>
              <div class="cf-dy-foot-btn">${SVG.more}</div>
            </div>
          </div>
          ${d.watermark ? `<div class="cf-wm">${escapeHtml(d.watermark)}</div>` : ''}
        </div>`;
    },
  },
  {
    id: 'notes',
    name: 'iOS 备忘录',
    desc: '纯白大圆角便签 + 底部悬浮快捷菜单',
    usesAvatar: false,
    thoughtHint: '填写后显示在便签底部虚线分隔区',
    fields: [
      { key: 'noteTitle', label: '便签标题（可选）', type: 'text', placeholder: '留空则直接显示正文', default: '' },
    ],
    defaultCss: `.cf-tpl-notes { background: linear-gradient(180deg, #d8d9de 0%, #c8c9cf 100%); color: #1c1c1e; padding: 18px 18px 26px; }
.cf-tpl-notes.cf-dark { background: linear-gradient(180deg, #1b1c20 0%, #111216 100%); color: #f2f2f7; }
.cf-nt-topbar { display: flex; align-items: center; justify-content: space-between; padding: 0 4px 12px; color: #1c1c1e; }
.cf-tpl-notes.cf-dark .cf-nt-topbar { color: #f2f2f7; }
.cf-nt-sheet { background: #ffffff; border-radius: 26px; padding: 22px 22px 24px; box-shadow: 0 18px 40px rgba(0, 0, 0, 0.13); }
.cf-tpl-notes.cf-dark .cf-nt-sheet { background: #242428; box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45); }
.cf-nt-title { font-size: calc(var(--cf-size, 16px) * 1.18); font-weight: 700; margin-bottom: 12px; line-height: 1.38; }
.cf-nt-body { font-size: var(--cf-size, 16px); line-height: var(--cf-lh, 1.72); letter-spacing: var(--cf-ls, 0.01em); color: #1d1d1f; }
.cf-tpl-notes.cf-dark .cf-nt-body { color: #e9e9ef; }
.cf-nt-thought { margin-top: 16px; padding-top: 14px; border-top: 1px dashed rgba(0, 0, 0, 0.1); font-size: calc(var(--cf-size, 16px) * 0.88); line-height: 1.6; color: #6e6e73; }
.cf-tpl-notes.cf-dark .cf-nt-thought { border-top-color: rgba(255, 255, 255, 0.12); color: #a1a1a8; }
.cf-nt-menu { width: 236px; margin: 18px auto 0; background: rgba(250, 250, 252, 0.96); border-radius: 22px; box-shadow: 0 14px 36px rgba(0, 0, 0, 0.14); overflow: hidden; color: #1c1c1e; }
.cf-tpl-notes.cf-dark .cf-nt-menu { background: rgba(42, 42, 48, 0.96); color: #f2f2f7; }
.cf-nt-menu-top { display: grid; grid-template-columns: 1fr 1fr; padding: 14px 12px 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.08); text-align: center; }
.cf-tpl-notes.cf-dark .cf-nt-menu-top { border-bottom-color: rgba(255, 255, 255, 0.09); }
.cf-nt-menu-act { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 12px; font-weight: 500; white-space: nowrap; }
.cf-nt-menu-act.cf-danger { color: #d94b4b; }
.cf-nt-menu-list { padding: 6px 0; }
.cf-nt-menu-item { display: flex; align-items: center; gap: 11px; padding: 10px 22px; font-size: 14px; font-weight: 500; white-space: nowrap; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      return `
        <div class="cf-card cf-tpl-notes ${dark}">
          <div class="cf-nt-topbar">${SVG.chevronLeft}${SVG.more}</div>
          <div class="cf-nt-sheet">
            ${f.noteTitle ? `<div class="cf-nt-title">${escapeHtml(f.noteTitle)}</div>` : ''}
            <div class="cf-nt-body">${formatParagraphs(d.quote, { keepInline: d.keepInline })}</div>
            ${d.thought ? `<div class="cf-nt-thought">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
          </div>
          <div class="cf-nt-menu">
            <div class="cf-nt-menu-top">
              <div class="cf-nt-menu-act">${SVG.folderFill}<span>移动</span></div>
              <div class="cf-nt-menu-act cf-danger">${SVG.trash}<span>删除</span></div>
            </div>
            <div class="cf-nt-menu-list">
              <div class="cf-nt-menu-item">${SVG.pin}<span>置顶备忘录</span></div>
              <div class="cf-nt-menu-item">${SVG.lock}<span>锁定备忘录</span></div>
              <div class="cf-nt-menu-item">${SVG.share}<span>共享备忘录</span></div>
            </div>
          </div>
          ${d.watermark ? `<div class="cf-wm">${escapeHtml(d.watermark)}</div>` : ''}
        </div>`;
    },
  },
  {
    id: 'translate',
    name: 'iOS Translate',
    desc: '苹果翻译卡片，上栏原句、下栏想法/译文',
    usesAvatar: false,
    thoughtHint: '填写后显示在下栏浅灰译文区',
    fields: [
      { key: 'srcLang', label: '上栏语言标签', type: 'text', placeholder: 'Chinese (Mandarin, Simplified)', default: 'Chinese (Mandarin, Simplified)' },
      { key: 'dstLang', label: '下栏语言标签', type: 'text', placeholder: 'English (US)', default: 'English (US)' },
    ],
    defaultCss: `.cf-tpl-translate { background: #f4f4f6; color: #111111; padding: 24px 20px 26px; }
.cf-tpl-translate.cf-dark { background: #0d0d10; color: #f5f5f7; }
.cf-tr-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.cf-tr-circle { width: 44px; height: 44px; border-radius: 50%; background: #ffffff; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06); display: flex; align-items: center; justify-content: center; color: #111111; }
.cf-tpl-translate.cf-dark .cf-tr-circle { background: #1f1f24; color: #f5f5f7; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35); }
.cf-tr-h1 { font-size: 32px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; margin: 0 0 14px 2px; white-space: nowrap; }
.cf-tr-box { background: #ffffff; border-radius: 26px; box-shadow: 0 8px 28px rgba(0, 0, 0, 0.045); overflow: hidden; }
.cf-tpl-translate.cf-dark .cf-tr-box { background: #1c1c20; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45); }
.cf-tr-sec { padding: 20px 22px; display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
.cf-tr-sec + .cf-tr-sec { border-top: 1px solid #efeff2; }
.cf-tpl-translate.cf-dark .cf-tr-sec + .cf-tr-sec { border-top-color: rgba(255, 255, 255, 0.08); }
.cf-tr-sec-content { flex: 1; min-width: 0; }
.cf-tr-lang { font-size: 13px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.01em; white-space: nowrap; }
.cf-tr-text { font-size: var(--cf-size, 18px); font-weight: 700; line-height: var(--cf-lh, 1.55); letter-spacing: var(--cf-ls, 0.01em); }
.cf-tr-sec.cf-tr-sub { color: #b4b4b9; }
.cf-tpl-translate.cf-dark .cf-tr-sec.cf-tr-sub { color: #7e7e86; }
.cf-tr-play { width: 34px; height: 34px; border-radius: 50%; background: #111111; color: #ffffff; display: flex; align-items: center; justify-content: center; margin-top: 18px; flex-shrink: 0; }
.cf-tpl-translate.cf-dark .cf-tr-play { background: #f5f5f7; color: #111111; }
.cf-tr-sec.cf-tr-sub .cf-tr-play { background: #b8b8bd; color: #ffffff; }
.cf-tpl-translate.cf-dark .cf-tr-sec.cf-tr-sub .cf-tr-play { background: #48484f; color: #e5e5ea; }
.cf-tr-tools { display: flex; align-items: center; gap: 24px; padding: 2px 22px 20px; color: #b4b4b9; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      const subText = d.thought || 'Write your note or translation here...';
      return `
        <div class="cf-card cf-tpl-translate ${dark}">
          <div class="cf-tr-top">
            <div class="cf-tr-circle">${SVG.starList}</div>
            <div class="cf-tr-circle">${SVG.more}</div>
          </div>
          <div class="cf-tr-h1">Translate</div>
          <div class="cf-tr-box">
            <div class="cf-tr-sec">
              <div class="cf-tr-sec-content">
                <div class="cf-tr-lang">${escapeHtml(f.srcLang || 'Chinese (Mandarin, Simplified)')}</div>
                <div class="cf-tr-text">${formatParagraphs(d.quote, { keepInline: d.keepInline })}</div>
              </div>
              <div class="cf-tr-play">${SVG.playTri}</div>
            </div>
            <div class="cf-tr-sec cf-tr-sub">
              <div class="cf-tr-sec-content">
                <div class="cf-tr-lang">${escapeHtml(f.dstLang || 'English (US)')}</div>
                <div class="cf-tr-text">${formatParagraphs(subText, { keepInline: d.keepInline })}</div>
              </div>
              <div class="cf-tr-play">${SVG.playTri}</div>
            </div>
            <div class="cf-tr-tools">${SVG.expand}${SVG.starFill}${SVG.book}${SVG.copy}</div>
          </div>
          ${d.watermark ? `<div class="cf-wm">${escapeHtml(d.watermark)}</div>` : ''}
        </div>`;
    },
  },
  {
    id: 'mail',
    name: 'Apple Mail 信笺',
    desc: '干净邮件信纸，适合角色独白与长描写',
    usesAvatar: true,
    thoughtHint: '填写后显示为信末 P.S. 附言',
    fields: [
      { key: 'subject', label: '邮件主题', type: 'text', placeholder: '一封未寄出的信', default: '一封未寄出的信' },
      { key: 'sender', label: '发件人', type: 'text', placeholder: '留空或自填', default: '' },
      { key: 'recipient', label: '收件人', type: 'text', placeholder: '你', default: '你' },
    ],
    defaultCss: `.cf-tpl-mail { background: #f5f5f7; color: #1d1d1f; padding: 20px; }
.cf-tpl-mail.cf-dark { background: #121216; color: #f5f5f7; }
.cf-ml-paper { background: #ffffff; border-radius: 20px; padding: 22px 24px 24px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06); }
.cf-tpl-mail.cf-dark .cf-ml-paper { background: #1e1e24; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45); }
.cf-ml-top { display: flex; align-items: center; justify-content: space-between; color: #007aff; font-size: 13px; font-weight: 600; margin-bottom: 14px; white-space: nowrap; }
.cf-ml-subject { font-size: calc(var(--cf-size, 16px) * 1.25); font-weight: 700; line-height: 1.35; margin-bottom: 14px; }
.cf-ml-header { display: flex; align-items: center; gap: 11px; padding-bottom: 14px; margin-bottom: 16px; border-bottom: 1px solid #efeff2; }
.cf-tpl-mail.cf-dark .cf-ml-header { border-bottom-color: rgba(255, 255, 255, 0.09); }
.cf-ml-av { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; background: #e5e5ea; flex-shrink: 0; }
.cf-ml-from { font-size: 14px; font-weight: 700; white-space: nowrap; }
.cf-ml-to { font-size: 12px; color: #8e8e93; margin-top: 2px; white-space: nowrap; }
.cf-ml-date { margin-left: auto; font-size: 11.5px; color: #8e8e93; align-self: flex-start; white-space: nowrap; }
.cf-ml-body { font-size: var(--cf-size, 15.5px); line-height: var(--cf-lh, 1.78); letter-spacing: var(--cf-ls, 0.015em); }
.cf-ml-ps { margin-top: 18px; padding-top: 14px; border-top: 1px solid #efeff2; font-size: calc(var(--cf-size, 15.5px) * 0.88); color: #6e6e73; font-style: italic; }
.cf-ml-ps p:first-child { display: inline; }
.cf-tpl-mail.cf-dark .cf-ml-ps { border-top-color: rgba(255, 255, 255, 0.09); color: #a1a1aa; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      const av = d.avatar || DEFAULT_AVATAR_SVG;
      return `
        <div class="cf-card cf-tpl-mail ${dark}">
          <div class="cf-ml-paper">
            <div class="cf-ml-top"><span>‹ 收件箱</span><span>${escapeHtml(d.date)}</span></div>
            <div class="cf-ml-subject">${escapeHtml(f.subject || '一封未寄出的信')}</div>
            <div class="cf-ml-header">
              <img class="cf-ml-av" src="${av}" alt="">
              <div>
                <div class="cf-ml-from">${escapeHtml(f.sender || '发件人')}</div>
                <div class="cf-ml-to">收件人：${escapeHtml(f.recipient || '你')}</div>
              </div>
              <div class="cf-ml-date">${escapeHtml(d.time)}</div>
            </div>
            <div class="cf-ml-body">${formatParagraphs(d.quote, { keepInline: d.keepInline })}</div>
            ${d.thought ? `<div class="cf-ml-ps">P.S. ${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
          </div>
          ${d.watermark ? `<div class="cf-wm">${escapeHtml(d.watermark)}</div>` : ''}
        </div>`;
    },
  },
  {
    id: 'editorial',
    name: 'Editorial 杂志',
    desc: '文艺衬线刊物内页，500字+ 也能优雅呼吸',
    usesAvatar: false,
    thoughtHint: '填写后显示为正文下方的编辑批注栏',
    fields: [
      { key: 'issueTitle', label: '篇章标题（可选）', type: 'text', placeholder: '留空则直接展示正文', default: '' },
      { key: 'byline', label: '右上角署名', type: 'text', placeholder: 'ARCHIVE', default: 'ARCHIVE' },
      { key: 'footerLeft', label: '左下角注脚', type: 'text', placeholder: 'Cardify Archive', default: 'Cardify Archive' },
    ],
    defaultCss: `.cf-tpl-editorial { background: #f8f5ef; color: #1f1d1a; padding: 28px 28px 24px; }
.cf-tpl-editorial.cf-dark { background: #171614; color: #e8e3d9; }
.cf-ed-head { display: flex; align-items: center; justify-content: space-between; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.58; padding-bottom: 10px; border-bottom: 1px solid currentColor; margin-bottom: 20px; white-space: nowrap; }
.cf-ed-title { font-size: calc(var(--cf-size, 16px) * 1.35); font-weight: 700; line-height: 1.38; margin-bottom: 18px; }
.cf-ed-body { font-size: var(--cf-size, 16px); line-height: var(--cf-lh, 1.88); letter-spacing: var(--cf-ls, 0.03em); }
.cf-ed-note { margin-top: 20px; padding: 12px 14px; border-left: 2px solid currentColor; opacity: 0.78; font-size: calc(var(--cf-size, 16px) * 0.88); line-height: 1.65; }
.cf-ed-foot { margin-top: 22px; padding-top: 12px; border-top: 1px solid rgba(128, 124, 116, 0.28); display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; opacity: 0.62; white-space: nowrap; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      return `
        <div class="cf-card cf-tpl-editorial ${dark}">
          <div class="cf-ed-head">
            <span>ISSUE · ${escapeHtml(d.date)}</span>
            <span>${escapeHtml(f.byline || 'ARCHIVE')}</span>
          </div>
          ${f.issueTitle ? `<div class="cf-ed-title">${escapeHtml(f.issueTitle)}</div>` : ''}
          <div class="cf-ed-body">${formatParagraphs(d.quote, { keepInline: d.keepInline })}</div>
          ${d.thought ? `<div class="cf-ed-note">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
          <div class="cf-ed-foot">
            <span>${escapeHtml(f.footerLeft || 'Cardify Archive')}</span>
            <span>${escapeHtml(d.watermark || 'P. 01')}</span>
          </div>
        </div>`;
    },
  },
  {
    id: 'novel',
    name: '🎬 剧场 · 对白旁白',
    desc: '全题材零割裂！自动区分旁白与“对白”',
    usesAvatar: false,
    thoughtHint: '填写后显示为底部斜体批注 / 观后感',
    fields: [
      { key: 'sceneTag', label: '顶部场景 / 章节标', type: 'text', placeholder: 'SCENE · 01', default: 'SCENE · 01' },
      { key: 'storyTitle', label: '篇名（可选）', type: 'text', placeholder: '留空更极简', default: '' },
      { key: 'castLine', label: '底部出处 / 角色', type: 'text', placeholder: '例如：第十二章 · 雨夜', default: '' },
    ],
    defaultCss: `.cf-tpl-novel { background: #faf9f6; color: #2b2926; padding: 28px 28px 24px; }
.cf-tpl-novel.cf-dark { background: #151517; color: #e5e3de; }
.cf-nv-top { display: flex; align-items: center; justify-content: space-between; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.48; margin-bottom: 18px; white-space: nowrap; }
.cf-nv-title { font-size: calc(var(--cf-size, 16px) * 1.25); font-weight: 700; margin-bottom: 18px; line-height: 1.4; }
.cf-nv-body { font-size: var(--cf-size, 16px); line-height: var(--cf-lh, 1.82); letter-spacing: var(--cf-ls, 0.02em); }
.cf-nv-body p { margin-bottom: 1.05em; }
.cf-nv-body .cf-p-narr { color: #5c5852; }
.cf-tpl-novel.cf-dark .cf-nv-body .cf-p-narr { color: #9c9890; }
.cf-nv-body .cf-dlg { color: #161513; font-weight: 600; }
.cf-tpl-novel.cf-dark .cf-nv-body .cf-dlg { color: #f6f4ef; }
.cf-nv-body .cf-p-dlg { padding-left: 12px; border-left: 2px solid rgba(120, 113, 108, 0.35); color: #161513; font-weight: 600; }
.cf-tpl-novel.cf-dark .cf-nv-body .cf-p-dlg { border-left-color: rgba(255, 255, 255, 0.25); color: #f6f4ef; }
.cf-nv-thought { margin-top: 18px; padding: 11px 14px; border-radius: 10px; background: rgba(120, 113, 108, 0.08); font-size: calc(var(--cf-size, 16px) * 0.88); line-height: 1.65; color: #66615a; font-style: italic; }
.cf-tpl-novel.cf-dark .cf-nv-thought { background: rgba(255, 255, 255, 0.06); color: #a8a49c; }
.cf-nv-foot { margin-top: 22px; padding-top: 12px; border-top: 1px solid rgba(120, 113, 108, 0.2); display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; opacity: 0.55; white-space: nowrap; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      return `
        <div class="cf-card cf-tpl-novel ${dark}">
          <div class="cf-nv-top">
            <span>${escapeHtml(f.sceneTag || 'SCENE · 01')}</span>
            <span>${escapeHtml(d.date)}</span>
          </div>
          ${f.storyTitle ? `<div class="cf-nv-title">${escapeHtml(f.storyTitle)}</div>` : ''}
          <div class="cf-nv-body">${formatDialogueParagraphs(d.quote, { keepInline: d.keepInline })}</div>
          ${d.thought ? `<div class="cf-nv-thought">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
          <div class="cf-nv-foot">
            <span>${escapeHtml(f.castLine || '')}</span>
            <span>${escapeHtml(d.watermark || d.time)}</span>
          </div>
        </div>`;
    },
  },
  {
    id: 'scroll',
    name: '📜 素笺 · 古风信札',
    desc: '宣纸双框 + 朱砂印章，适配古风/仙侠/民国',
    usesAvatar: false,
    thoughtHint: '填写后显示为笺末眉批 / 落款小注',
    fields: [
      { key: 'scrollTitle', label: '笺题（可选）', type: 'text', placeholder: '例如：冬夜寄怀', default: '' },
      { key: 'sealText', label: '朱砂印章（2~4字）', type: 'text', placeholder: '长夜', default: '长夜' },
      { key: 'signText', label: '落款署名', type: 'text', placeholder: '例如：癸卯冬月记', default: '' },
    ],
    defaultCss: `.cf-tpl-scroll { background: #f4efe6; color: #2b241d; padding: 20px; }
.cf-tpl-scroll.cf-dark { background: #191614; color: #e5ddd2; }
.cf-sc-frame { border: 1px solid rgba(112, 92, 68, 0.34); padding: 5px; }
.cf-sc-inner { border: 1px solid rgba(112, 92, 68, 0.18); padding: 24px 24px 20px; position: relative; }
.cf-sc-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
.cf-sc-title { font-size: calc(var(--cf-size, 16px) * 1.22); font-weight: 700; letter-spacing: 0.12em; color: #2b241d; }
.cf-tpl-scroll.cf-dark .cf-sc-title { color: #efe7dc; }
.cf-sc-seal { display: inline-flex; align-items: center; justify-content: center; padding: 3px 6px; border: 1.5px solid #a63429; border-radius: 3px; color: #a63429; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; line-height: 1.25; white-space: nowrap; flex-shrink: 0; }
.cf-tpl-scroll.cf-dark .cf-sc-seal { border-color: #c85246; color: #c85246; }
.cf-sc-body { font-size: var(--cf-size, 16px); line-height: var(--cf-lh, 1.9); letter-spacing: var(--cf-ls, 0.04em); }
.cf-sc-body .cf-p-narr { color: #4a3f34; }
.cf-tpl-scroll.cf-dark .cf-sc-body .cf-p-narr { color: #b9aea0; }
.cf-sc-body .cf-dlg { color: #1e1710; font-weight: 600; }
.cf-tpl-scroll.cf-dark .cf-sc-body .cf-dlg { color: #f6efe4; }
.cf-sc-note { margin-top: 18px; padding-top: 12px; border-top: 1px dashed rgba(112, 92, 68, 0.28); font-size: calc(var(--cf-size, 16px) * 0.86); line-height: 1.7; color: #7a6955; }
.cf-tpl-scroll.cf-dark .cf-sc-note { color: #9c8f7f; }
.cf-sc-foot { margin-top: 20px; display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; letter-spacing: 0.08em; color: #8c7b67; white-space: nowrap; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      return `
        <div class="cf-card cf-tpl-scroll ${dark}">
          <div class="cf-sc-frame">
            <div class="cf-sc-inner">
              <div class="cf-sc-top">
                <div class="cf-sc-title">${escapeHtml(f.scrollTitle || '')}</div>
                ${f.sealText ? `<div class="cf-sc-seal">${escapeHtml(f.sealText)}</div>` : ''}
              </div>
              <div class="cf-sc-body">${formatDialogueParagraphs(d.quote, { keepInline: d.keepInline })}</div>
              ${d.thought ? `<div class="cf-sc-note">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
              <div class="cf-sc-foot">
                <span>${escapeHtml(f.signText || d.date)}</span>
                <span>${escapeHtml(d.watermark || '')}</span>
              </div>
            </div>
          </div>
        </div>`;
    },
  },
  {
    id: 'archive',
    name: '🗂️ 档案 · 末世/悬疑',
    desc: '编号日志 + 终端质感，适配末世/赛博/克苏鲁',
    usesAvatar: false,
    thoughtHint: '填写后显示为底部 [ 调查员备注 / FIELD NOTE ]',
    fields: [
      { key: 'fileNo', label: '档案编号', type: 'text', placeholder: 'LOG // NO.0404', default: 'LOG // NO.0404' },
      { key: 'statusTag', label: '右上状态标', type: 'text', placeholder: 'ENCRYPTED', default: 'RECORDED' },
      { key: 'location', label: '地点 / 频道', type: 'text', placeholder: 'SECTOR-07', default: 'SECTOR-07' },
    ],
    defaultCss: `.cf-tpl-archive { background: #eceef0; color: #1b2026; padding: 20px; }
.cf-tpl-archive.cf-dark { background: #0e1116; color: #d8dee9; }
.cf-ar-box { background: #f8f9fa; border: 1px solid #cbd2d9; border-radius: 6px; padding: 20px 22px 18px; position: relative; }
.cf-tpl-archive.cf-dark .cf-ar-box { background: #161b22; border-color: #30363d; }
.cf-ar-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 1px solid rgba(100, 116, 139, 0.28); font-family: "SF Mono", ui-monospace, Menlo, Consolas, monospace; font-size: 11px; letter-spacing: 0.08em; white-space: nowrap; }
.cf-ar-no { font-weight: 700; color: #475569; }
.cf-tpl-archive.cf-dark .cf-ar-no { color: #8b949e; }
.cf-ar-badge { padding: 2px 7px; border-radius: 3px; background: #1e293b; color: #f8fafc; font-size: 10px; font-weight: 700; }
.cf-tpl-archive.cf-dark .cf-ar-badge { background: #238636; color: #ffffff; }
.cf-ar-body { font-size: var(--cf-size, 15.5px); line-height: var(--cf-lh, 1.78); letter-spacing: var(--cf-ls, 0.015em); }
.cf-ar-body .cf-p-narr { color: #475569; }
.cf-tpl-archive.cf-dark .cf-ar-body .cf-p-narr { color: #9aa4b2; }
.cf-ar-body .cf-dlg { color: #0f172a; font-weight: 600; }
.cf-tpl-archive.cf-dark .cf-ar-body .cf-dlg { color: #f0f6fc; }
.cf-ar-note { margin-top: 16px; padding: 10px 12px; background: rgba(100, 116, 139, 0.09); border-left: 2.5px solid #475569; font-size: calc(var(--cf-size, 15.5px) * 0.86); line-height: 1.6; color: #334155; }
.cf-tpl-archive.cf-dark .cf-ar-note { background: rgba(255, 255, 255, 0.05); border-left-color: #58a6ff; color: #c9d1d9; }
.cf-ar-note-tag { font-family: "SF Mono", ui-monospace, monospace; font-size: 10.5px; font-weight: 700; opacity: 0.65; margin-bottom: 4px; letter-spacing: 0.06em; }
.cf-ar-foot { margin-top: 18px; padding-top: 10px; border-top: 1px dashed rgba(100, 116, 139, 0.3); display: flex; align-items: center; justify-content: space-between; font-family: "SF Mono", ui-monospace, monospace; font-size: 10.5px; color: #64748b; white-space: nowrap; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      return `
        <div class="cf-card cf-tpl-archive ${dark}">
          <div class="cf-ar-box">
            <div class="cf-ar-head">
              <span class="cf-ar-no">${escapeHtml(f.fileNo || 'LOG // NO.0404')}</span>
              ${f.statusTag ? `<span class="cf-ar-badge">${escapeHtml(f.statusTag)}</span>` : ''}
            </div>
            <div class="cf-ar-body">${formatDialogueParagraphs(d.quote, { keepInline: d.keepInline })}</div>
            ${d.thought ? `
              <div class="cf-ar-note">
                <div class="cf-ar-note-tag">FIELD NOTE //</div>
                ${formatParagraphs(d.thought, { keepInline: d.keepInline })}
              </div>` : ''}
            <div class="cf-ar-foot">
              <span>${escapeHtml(f.location || 'SECTOR-07')} · ${escapeHtml(d.date)} ${escapeHtml(d.time)}</span>
              <span>${escapeHtml(d.watermark || 'EOF')}</span>
            </div>
          </div>
        </div>`;
    },
  },
  {
    id: 'aura_lyrics',
    name: '🎧 沉浸流光歌词',
    desc: '封面流光模糊底 + 滚动歌词式对白高亮 + 播放条',
    usesAvatar: true,
    usesCover: true,
    thoughtHint: '填写后作为「正在播放的副歌批注」显示在进度条上方',
    fields: [
      { key: 'trackTitle', label: '曲目 / 章节名', type: 'text', placeholder: 'After Hours', default: 'After Hours' },
      { key: 'trackArtist', label: '角色 / 歌手', type: 'text', placeholder: 'Midnight Radio', default: 'Midnight Radio' },
      { key: 'curTime', label: '当前进度', type: 'text', placeholder: '02:14', default: '02:14' },
      { key: 'endTime', label: '剩余时长', type: 'text', placeholder: '-01:46', default: '-01:46' },
    ],
    defaultCss: `.cf-tpl-aura { position: relative; overflow: hidden; background: #1e2433; color: #ffffff; padding: 24px 24px 22px; }
.cf-tpl-aura.cf-dark { background: #0c0e14; }
.cf-au-bg { position: absolute; inset: -30px; width: calc(100% + 60px); height: calc(100% + 60px); object-fit: cover; filter: blur(34px) saturate(1.45) brightness(0.62); transform: scale(1.1); pointer-events: none; }
.cf-tpl-aura.cf-dark .cf-au-bg { filter: blur(36px) saturate(1.2) brightness(0.38); }
.cf-au-scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(16,18,28,0.22) 0%, rgba(12,14,22,0.52) 100%); pointer-events: none; }
.cf-au-inner { position: relative; z-index: 2; }
.cf-au-head { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; }
.cf-au-cover { width: 48px; height: 48px; border-radius: 11px; object-fit: cover; box-shadow: 0 8px 20px rgba(0,0,0,0.32); flex-shrink: 0; }
.cf-au-meta { flex: 1; min-width: 0; }
.cf-au-title { font-size: 15px; font-weight: 700; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cf-au-artist { font-size: 12.5px; color: rgba(255,255,255,0.68); margin-top: 2px; white-space: nowrap; }
.cf-au-pill { width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,0.16); display: flex; align-items: center; justify-content: center; color: #ffffff; flex-shrink: 0; }
.cf-au-lyrics { font-size: var(--cf-size, 17px); line-height: var(--cf-lh, 1.72); letter-spacing: var(--cf-ls, 0.01em); margin-bottom: 20px; }
.cf-au-lyrics p { margin-bottom: 0.95em; }
.cf-au-lyrics .cf-p-narr { color: rgba(255,255,255,0.62); font-weight: 500; }
.cf-au-lyrics .cf-dlg { color: #ffffff; font-weight: 700; text-shadow: 0 2px 14px rgba(255,255,255,0.24); }
.cf-au-lyrics .cf-p-dlg { color: #ffffff; font-weight: 700; font-size: calc(var(--cf-size, 17px) * 1.08); text-shadow: 0 2px 16px rgba(255,255,255,0.28); }
.cf-au-thought { margin-bottom: 18px; padding: 10px 13px; border-radius: 12px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.14); font-size: calc(var(--cf-size, 17px) * 0.84); line-height: 1.55; color: rgba(255,255,255,0.9); }
.cf-au-bar-track { height: 5px; border-radius: 999px; background: rgba(255,255,255,0.22); overflow: hidden; margin-bottom: 7px; }
.cf-au-bar-fill { width: 58%; height: 100%; border-radius: 999px; background: rgba(255,255,255,0.92); }
.cf-au-times { display: flex; justify-content: space-between; font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.62); font-variant-numeric: tabular-nums; margin-bottom: 14px; white-space: nowrap; }
.cf-au-ctrls { display: flex; align-items: center; justify-content: center; gap: 34px; color: #ffffff; opacity: 0.94; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      const cover = d.cover || d.avatar || DEFAULT_COVER_SVG;
      const prevIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M11 12L20 6v12l-9-6zm-8 0l9-6v12l-9-6z"/></svg>`;
      const nextIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M13 12L4 6v12l9-6zm8 0l-9-6v12l9-6z"/></svg>`;
      const pauseIcon = `<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/></svg>`;
      return `
        <div class="cf-card cf-tpl-aura ${dark}">
          <img class="cf-au-bg" src="${cover}" alt="">
          <div class="cf-au-scrim"></div>
          <div class="cf-au-inner">
            <div class="cf-au-head">
              <img class="cf-au-cover" src="${cover}" alt="">
              <div class="cf-au-meta">
                <div class="cf-au-title">${escapeHtml(f.trackTitle || 'After Hours')}</div>
                <div class="cf-au-artist">${escapeHtml(f.trackArtist || 'Midnight Radio')}</div>
              </div>
              <div class="cf-au-pill">${SVG.more}</div>
            </div>
            <div class="cf-au-lyrics">${formatDialogueParagraphs(d.quote, { keepInline: d.keepInline })}</div>
            ${d.thought ? `<div class="cf-au-thought">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
            <div class="cf-au-bar-track"><div class="cf-au-bar-fill"></div></div>
            <div class="cf-au-times"><span>${escapeHtml(f.curTime || '02:14')}</span><span>${escapeHtml(f.endTime || '-01:46')}</span></div>
            <div class="cf-au-ctrls">${prevIcon}${pauseIcon}${nextIcon}</div>
            ${d.watermark ? `<div class="cf-wm" style="color:#fff;">${escapeHtml(d.watermark)}</div>` : ''}
          </div>
        </div>`;
    },
  },
  {
    id: 'ticket',
    name: '🎟️ 午夜电影票根',
    desc: '检票半圆缺口 + 红章 + 条形码，文艺氛围拉满',
    usesAvatar: false,
    thoughtHint: '填写后显示在副券撕线下方，像看完电影留下的短评',
    fields: [
      { key: 'cinemaName', label: '影院 / 剧场名', type: 'text', placeholder: 'MIDNIGHT CINEMA', default: 'MIDNIGHT CINEMA' },
      { key: 'filmTitle', label: '片名 / 章节', type: 'text', placeholder: '冬日恋歌 · WINTER', default: '冬日恋歌 · WINTER' },
      { key: 'seatInfo', label: '场次与座位', type: 'text', placeholder: 'HALL 04 · ROW G · SEAT 12', default: 'HALL 04 · ROW G · SEAT 12' },
      { key: 'stampText', label: '检票印章', type: 'text', placeholder: 'ADMIT ONE', default: 'ADMIT ONE' },
    ],
    defaultCss: `.cf-tpl-ticket { background: #e8e4dc; color: #1c1a17; padding: 20px; }
.cf-tpl-ticket.cf-dark { background: #101114; color: #ece7de; }
.cf-tk-card { position: relative; background: #fbf8f1; border-radius: 16px; box-shadow: 0 14px 36px rgba(24,20,16,0.12); overflow: hidden; }
.cf-tpl-ticket.cf-dark .cf-tk-card { background: #1b1c20; box-shadow: 0 16px 38px rgba(0,0,0,0.5); }
.cf-tk-top { padding: 18px 22px 14px; border-bottom: 1.5px solid #1c1a17; display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.cf-tpl-ticket.cf-dark .cf-tk-top { border-bottom-color: rgba(255,255,255,0.18); }
.cf-tk-cinema { font-family: "SF Mono", ui-monospace, monospace; font-size: 10.5px; font-weight: 700; letter-spacing: 0.16em; opacity: 0.58; margin-bottom: 4px; white-space: nowrap; }
.cf-tk-film { font-size: 17px; font-weight: 800; letter-spacing: 0.02em; }
.cf-tk-stamp { padding: 4px 8px; border: 1.6px solid #c93b2b; border-radius: 4px; color: #c93b2b; font-family: "SF Mono", ui-monospace, monospace; font-size: 10px; font-weight: 800; letter-spacing: 0.1em; transform: rotate(-6deg); white-space: nowrap; flex-shrink: 0; margin-top: 2px; }
.cf-tpl-ticket.cf-dark .cf-tk-stamp { border-color: #ef5a4a; color: #ef5a4a; }
.cf-tk-meta-grid { display: flex; justify-content: space-between; padding: 9px 22px; background: rgba(28,26,23,0.04); font-family: "SF Mono", ui-monospace, monospace; font-size: 10.5px; font-weight: 600; opacity: 0.72; white-space: nowrap; }
.cf-tpl-ticket.cf-dark .cf-tk-meta-grid { background: rgba(255,255,255,0.04); }
.cf-tk-body { padding: 20px 22px 18px; font-size: var(--cf-size, 15.5px); line-height: var(--cf-lh, 1.8); letter-spacing: var(--cf-ls, 0.015em); }
.cf-tk-body .cf-p-narr { color: #544e46; }
.cf-tpl-ticket.cf-dark .cf-tk-body .cf-p-narr { color: #a8a299; }
.cf-tk-body .cf-dlg { color: #161411; font-weight: 700; }
.cf-tpl-ticket.cf-dark .cf-tk-body .cf-dlg { color: #faf6ee; }
.cf-tk-tear { position: relative; height: 22px; display: flex; align-items: center; }
.cf-tk-tear::before, .cf-tk-tear::after { content: ""; position: absolute; top: 1px; width: 20px; height: 20px; border-radius: 50%; background: #e8e4dc; }
.cf-tpl-ticket.cf-dark .cf-tk-tear::before, .cf-tpl-ticket.cf-dark .cf-tk-tear::after { background: #101114; }
.cf-tk-tear::before { left: -10px; }
.cf-tk-tear::after { right: -10px; }
.cf-tk-dash { width: calc(100% - 34px); margin: 0 auto; border-top: 1.5px dashed rgba(28,26,23,0.22); }
.cf-tpl-ticket.cf-dark .cf-tk-dash { border-top-color: rgba(255,255,255,0.18); }
.cf-tk-stub { padding: 10px 22px 18px; }
.cf-tk-thought { font-size: calc(var(--cf-size, 15.5px) * 0.88); line-height: 1.6; color: #696258; margin-bottom: 12px; font-style: italic; }
.cf-tpl-ticket.cf-dark .cf-tk-thought { color: #b5afa6; }
.cf-tk-barcode-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.cf-tk-barcode { height: 26px; width: 150px; background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 4px, currentColor 4px 5px, transparent 5px 8px, currentColor 8px 11px, transparent 11px 13px); opacity: 0.72; }
.cf-tk-serial { font-family: "SF Mono", ui-monospace, monospace; font-size: 10.5px; opacity: 0.55; white-space: nowrap; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      return `
        <div class="cf-card cf-tpl-ticket ${dark}">
          <div class="cf-tk-card">
            <div class="cf-tk-top">
              <div>
                <div class="cf-tk-cinema">${escapeHtml(f.cinemaName || 'MIDNIGHT CINEMA')}</div>
                <div class="cf-tk-film">${escapeHtml(f.filmTitle || '冬日恋歌 · WINTER')}</div>
              </div>
              ${f.stampText ? `<div class="cf-tk-stamp">${escapeHtml(f.stampText)}</div>` : ''}
            </div>
            <div class="cf-tk-meta-grid">
              <span>${escapeHtml(f.seatInfo || 'HALL 04 · ROW G · SEAT 12')}</span>
              <span>${escapeHtml(d.date)} ${escapeHtml(d.time)}</span>
            </div>
            <div class="cf-tk-body">${formatDialogueParagraphs(d.quote, { keepInline: d.keepInline })}</div>
            <div class="cf-tk-tear"><div class="cf-tk-dash"></div></div>
            <div class="cf-tk-stub">
              ${d.thought ? `<div class="cf-tk-thought">${formatParagraphs(d.thought, { keepInline: d.keepInline })}</div>` : ''}
              <div class="cf-tk-barcode-row">
                <div class="cf-tk-barcode"></div>
                <div class="cf-tk-serial">${escapeHtml(d.watermark || 'NO. 2026-0404')}</div>
              </div>
            </div>
          </div>
        </div>`;
    },
  },
  {
    id: 'radio',
    name: '📡 废土电台 · 截获',
    desc: '频段示波器 + 加密脉冲，末世/赛博/悬疑炸场',
    usesAvatar: false,
    thoughtHint: '填写后显示为底部加密回传指令 [ REPLY // ]',
    fields: [
      { key: 'freq', label: '电台频段', type: 'text', placeholder: 'FM 107.4 MHz', default: 'FM 107.4 MHz' },
      { key: 'callsign', label: '发信呼号', type: 'text', placeholder: 'OUTPOST-09', default: 'OUTPOST-09' },
      { key: 'signalState', label: '信号状态', type: 'text', placeholder: 'SIGNAL LOCKED', default: 'SIGNAL LOCKED' },
    ],
    defaultCss: `.cf-tpl-radio { background: #14171a; color: #e2e8f0; padding: 20px; background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); background-size: 20px 20px; }
.cf-tpl-radio.cf-dark { background: #090b0e; color: #f1f5f9; }
.cf-rd-panel { background: rgba(24, 28, 34, 0.94); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 18px 20px; box-shadow: inset 0 1px 0 rgba(255,255,255,0.06); }
.cf-rd-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; font-family: "SF Mono", ui-monospace, monospace; white-space: nowrap; }
.cf-rd-freq { font-size: 16px; font-weight: 800; color: #f59e0b; letter-spacing: 0.04em; }
.cf-rd-live { display: inline-flex; align-items: center; gap: 6px; padding: 3px 8px; border-radius: 999px; background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.4); color: #fbbf24; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; }
.cf-rd-dot { width: 6px; height: 6px; border-radius: 50%; background: #f59e0b; }
.cf-rd-wave { height: 22px; margin-bottom: 16px; display: flex; align-items: center; gap: 3px; opacity: 0.82; }
.cf-rd-wave span { flex: 1; background: linear-gradient(180deg, #fbbf24, #d97706); border-radius: 2px; }
.cf-rd-body { font-size: var(--cf-size, 15.5px); line-height: var(--cf-lh, 1.78); letter-spacing: var(--cf-ls, 0.02em); }
.cf-rd-body .cf-p-narr { color: #94a3b8; }
.cf-rd-body .cf-dlg { color: #fef3c7; font-weight: 600; }
.cf-rd-body .cf-p-dlg { color: #fef3c7; font-weight: 600; padding-left: 10px; border-left: 2px solid #f59e0b; }
.cf-rd-reply { margin-top: 16px; padding: 10px 12px; border-radius: 8px; background: rgba(245,158,11,0.08); border: 1px dashed rgba(245,158,11,0.35); font-size: calc(var(--cf-size, 15.5px) * 0.88); line-height: 1.6; color: #fde68a; }
.cf-rd-reply-tag { font-family: "SF Mono", ui-monospace, monospace; font-size: 10px; font-weight: 700; color: #f59e0b; margin-bottom: 4px; letter-spacing: 0.08em; }
.cf-rd-foot { margin-top: 16px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.09); display: flex; justify-content: space-between; font-family: "SF Mono", ui-monospace, monospace; font-size: 10.5px; color: #64748b; white-space: nowrap; }`,
    render(d, f) {
      const dark = d.theme === 'dark' ? 'cf-dark' : '';
      const heights = [25, 45, 70, 35, 90, 60, 100, 40, 80, 55, 30, 75, 95, 50, 35, 65, 85, 45, 25, 60, 80, 40, 55, 30];
      const waveHtml = heights.map(h => `<span style="height:${h}%"></span>`).join('');
      return `
        <div class="cf-card cf-tpl-radio ${dark}">
          <div class="cf-rd-panel">
            <div class="cf-rd-top">
              <span class="cf-rd-freq">${escapeHtml(f.freq || 'FM 107.4 MHz')}</span>
              <span class="cf-rd-live"><span class="cf-rd-dot"></span>${escapeHtml(f.signalState || 'SIGNAL LOCKED')}</span>
            </div>
            <div class="cf-rd-wave">${waveHtml}</div>
            <div class="cf-rd-body">${formatDialogueParagraphs(d.quote, { keepInline: d.keepInline })}</div>
            ${d.thought ? `
              <div class="cf-rd-reply">
                <div class="cf-rd-reply-tag">REPLY // ${escapeHtml(f.callsign || 'OUTPOST-09')}</div>
                ${formatParagraphs(d.thought, { keepInline: d.keepInline })}
              </div>` : ''}
            <div class="cf-rd-foot">
              <span>SRC: ${escapeHtml(f.callsign || 'OUTPOST-09')}</span>
              <span>${escapeHtml(d.date)} ${escapeHtml(d.time)} ${d.watermark ? '· ' + escapeHtml(d.watermark) : ''}</span>
            </div>
          </div>
        </div>`;
    },
  },
];

export function getTemplateDefaults(tpl) {
  const out = {};
  (tpl.fields || []).forEach(field => {
    out[field.key] = field.default ?? '';
  });
  return out;
}

/**
 * 提取正文中引号内的对白，格式化为古早聊天窗口记录（用于 Y2K / Win98 聊天窗等模板）
 * 若正文中没有引号，则按自然段拆分成聊天消息
 */
export function formatDialogueChats(raw, { sender = '对方', date = '', keepInline = true } = {}) {
  const text = String(raw || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return '';
  const quoted = [...text.matchAll(/[“「『]([^”」』]+)[”」』]/g)]
    .map(m => m[1].trim())
    .filter(Boolean);
  const items = quoted.length
    ? quoted
    : text.split(/\n+/).map(s => s.trim()).filter(Boolean);

  return items
    .map(msg => `
      <div class="cf-chat-entry cf-chat-other">
        <div class="cf-chat-meta"><span class="cf-chat-sender">${escapeHtml(sender)}</span><span class="cf-chat-date">${escapeHtml(date)}</span></div>
        <div class="cf-chat-msg">${renderInline(msg, keepInline)}</div>
      </div>`)
    .join('');
}

export function formatMyChats(raw, { sender = '我', date = '', keepInline = true } = {}) {
  const text = String(raw || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return '';
  return text
    .split(/\n+/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(msg => `
      <div class="cf-chat-entry cf-chat-self">
        <div class="cf-chat-meta"><span class="cf-chat-sender">${escapeHtml(sender)}</span><span class="cf-chat-date">${escapeHtml(date)}</span></div>
        <div class="cf-chat-msg">${renderInline(msg, keepInline)}</div>
      </div>`)
    .join('');
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDatePattern(pattern = 'YYYY-MM-DD HH:mm', dateStr = '', timeStr = '') {
  const now = new Date();
  const dParts = String(dateStr || '').trim().split(/[\/\-.\s]+/).map(Number);
  const tParts = String(timeStr || '').trim().split(/[:\s]+/).map(Number);
  const Y = dParts[0] > 1000 ? dParts[0] : now.getFullYear();
  const M = dParts[1] >= 1 && dParts[1] <= 12 ? dParts[1] : (now.getMonth() + 1);
  const D = dParts[2] >= 1 && dParts[2] <= 31 ? dParts[2] : now.getDate();
  const H = !Number.isNaN(tParts[0]) ? tParts[0] : now.getHours();
  const m = !Number.isNaN(tParts[1]) ? tParts[1] : now.getMinutes();
  const s = !Number.isNaN(tParts[2]) ? tParts[2] : now.getSeconds();
  const pad = (n) => String(n).padStart(2, '0');

  return String(pattern)
    .replace(/YYYY/g, String(Y))
    .replace(/YY/g, String(Y).slice(-2))
    .replace(/MMM/g, MONTHS_EN[M - 1] || String(M))
    .replace(/MM/g, pad(M))
    .replace(/M/g, String(M))
    .replace(/DD/g, pad(D))
    .replace(/D/g, String(D))
    .replace(/HH/g, pad(H))
    .replace(/H/g, String(H))
    .replace(/mm/g, pad(m))
    .replace(/ss/g, pad(s));
}

export function renderCustomTemplate(tpl, d, f = {}) {
  const ef = { ...getTemplateDefaults(tpl), ...(f || {}) };
  const rules = (tpl.rules && typeof tpl.rules === 'object') ? tpl.rules : {};
  let quoteRaw = String(d.quote || '');
  let thoughtRaw = String(d.thought || '');

  // 1. JSON 声明式规则：正文/字段正则替换 rules.replace
  if (Array.isArray(rules.replace)) {
    for (const r of rules.replace) {
      if (!r || !r.pattern) continue;
      try {
        const re = new RegExp(r.pattern, r.flags ?? 'g');
        const rep = String(r.replacement ?? '');
        if (!r.target || r.target === 'quote') quoteRaw = quoteRaw.replace(re, rep);
        else if (r.target === 'thought') thoughtRaw = thoughtRaw.replace(re, rep);
        else if (r.target in ef && typeof ef[r.target] === 'string') ef[r.target] = ef[r.target].replace(re, rep);
      } catch {}
    }
  }

  // 2. JSON 声明式规则：字段空值联动默认 rules.defaults（如 {"topTitle": "{author} · 日记"}）
  if (rules.defaults && typeof rules.defaults === 'object') {
    for (const [k, expr] of Object.entries(rules.defaults)) {
      const cur = ef[k];
      if (cur === undefined || cur === null || String(cur).trim() === '') {
        ef[k] = String(expr).replace(/\{(\w+)\}/g, (_, refKey) => String(ef[refKey] ?? d[refKey] ?? ''));
      }
    }
  }

  // 3. JSON 声明式规则：自动前后缀 rules.prefixes / rules.suffixes（如 {"handle": "@"}）
  if (rules.prefixes && typeof rules.prefixes === 'object') {
    for (const [k, pre] of Object.entries(rules.prefixes)) {
      const v = String(ef[k] ?? '').trim();
      if (v && pre && !v.startsWith(pre)) ef[k] = pre + v;
    }
  }
  if (rules.suffixes && typeof rules.suffixes === 'object') {
    for (const [k, suf] of Object.entries(rules.suffixes)) {
      const v = String(ef[k] ?? '').trim();
      if (v && suf && !v.endsWith(suf)) ef[k] = v + suf;
    }
  }

  const dateDashStr = formatDatePattern('YYYY-MM-DD', d.date, d.time);
  const dateDotStr = formatDatePattern('YYYY.MM.DD', d.date, d.time);
  const dateCNStr = formatDatePattern('YYYY年M月D日', d.date, d.time);
  const datetimeDashStr = formatDatePattern('YYYY-MM-DD HH:mm', d.date, d.time);
  const customFormattedDate = rules.dateFormat
    ? formatDatePattern(rules.dateFormat, d.date, d.time)
    : datetimeDashStr;

  const leftBubbles = splitMessageBubbles(quoteRaw, { keepInline: d.keepInline })
    .map((m, i, a) => `<div class="cf-bubble cf-bubble-other ${i === a.length - 1 ? 'cf-tail' : ''}">${m}</div>`).join('');
  const rightBubbles = splitMessageBubbles(thoughtRaw, { keepInline: d.keepInline })
    .map((m, i, a) => `<div class="cf-bubble cf-bubble-self ${i === a.length - 1 ? 'cf-tail' : ''}">${m}</div>`).join('');

  const vars = {
    quote: formatParagraphs(quoteRaw, { keepInline: d.keepInline }),
    quoteDialogue: formatDialogueParagraphs(quoteRaw, { keepInline: d.keepInline }),
    quotePlain: escapeHtml(quoteRaw),
    quoteBubbles: leftBubbles,
    thought: thoughtRaw ? formatParagraphs(thoughtRaw, { keepInline: d.keepInline }) : '',
    thoughtPlain: escapeHtml(thoughtRaw),
    thoughtBubbles: rightBubbles,
    dialogueChats: formatDialogueChats(quoteRaw, { sender: ef.sender || ef.author || 'C2371', date: d.date, keepInline: d.keepInline }),
    myChats: formatMyChats(thoughtRaw, { sender: ef.selfName || ef.user || '我', date: d.date, keepInline: d.keepInline }),
    wordCount: String(quoteRaw.replace(/\s+/g, '').length),
    author: escapeHtml(ef.author || ''),
    handle: escapeHtml(ef.handle || ''),
    user: escapeHtml(ef.user || ''),
    title: escapeHtml(ef.title || ''),
    date: escapeHtml(rules.overrideDate && rules.dateFormat ? customFormattedDate : (d.date || '')),
    rawDate: escapeHtml(d.date || ''),
    dateDash: escapeHtml(dateDashStr),
    dateDot: escapeHtml(dateDotStr),
    dateCN: escapeHtml(dateCNStr),
    datetime: escapeHtml(datetimeDashStr),
    formattedDate: escapeHtml(customFormattedDate),
    time: escapeHtml(d.time || ''),
    year: escapeHtml(formatDatePattern('YYYY', d.date, d.time)),
    month: escapeHtml(formatDatePattern('MM', d.date, d.time)),
    day: escapeHtml(formatDatePattern('DD', d.date, d.time)),
    avatar: d.avatar || DEFAULT_AVATAR_SVG,
    userAvatar: d.userAvatar || d.avatar || DEFAULT_AVATAR_SVG,
    cover: d.cover || d.avatar || DEFAULT_COVER_SVG,
    watermark: escapeHtml(d.watermark || ''),
    themeClass: d.theme === 'dark' ? 'cf-dark' : '',
  };

  // 支持模板 JSON 自带 fields 的 {{f.key}} 与 {{key}} 占位符
  Object.entries(ef).forEach(([k, v]) => {
    const escaped = typeof v === 'boolean' ? v : escapeHtml(v ?? '');
    vars[`f_${k}`] = escaped;
    if (!(k in vars) || (k in ef && String(ef[k] ?? '') !== '')) {
      vars[k] = escaped;
    }
  });

  // 4. JSON 声明式派生变量 rules.computed（如 {"headerText": "{author} · 日记"}）
  if (rules.computed && typeof rules.computed === 'object') {
    for (const [k, expr] of Object.entries(rules.computed)) {
      const rendered = String(expr).replace(/\{(\w+)\}/g, (_, refKey) => String(ef[refKey] ?? vars[refKey] ?? ''));
      vars[k] = escapeHtml(rendered);
    }
  }

  // 5. JSON 脚本引擎 tpl.script（允许模板自带 JS 规则逻辑，无需修改插件源码）
  if (typeof tpl.script === 'string' && tpl.script.trim()) {
    try {
      const helpers = {
        escapeHtml,
        formatDate: (fmt) => formatDatePattern(fmt, d.date, d.time),
        formatParagraphs: (txt) => formatParagraphs(txt, { keepInline: d.keepInline }),
        formatDialogueParagraphs: (txt) => formatDialogueParagraphs(txt, { keepInline: d.keepInline }),
        splitBubbles: (txt) => splitMessageBubbles(txt, { keepInline: d.keepInline }),
      };
      const fn = new Function('vars', 'fields', 'raw', 'helpers', tpl.script);
      fn(vars, ef, { ...d, quote: quoteRaw, thought: thoughtRaw }, helpers);
    } catch (err) {
      console.warn('[Cardify] 自定义模板 script 执行警告:', err);
    }
  }

  let html = String(tpl.html || `<div class="cf-card cf-custom {{themeClass}}"><div class="cf-custom-body">{{quote}}</div></div>`);

  // 支持正向条件块 {{#key}}...{{/key}} 与反向条件块 {{^key}}...{{/key}}
  const isTruthyKey = (k) => {
    if (k === 'thought') return !!thoughtRaw.trim();
    if (k === 'watermark') return !!(d.watermark && String(d.watermark).trim());
    const v = k in ef ? ef[k] : vars[k];
    return !(v === false || v === undefined || v === null || String(v).trim() === '');
  };
  html = html.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, k, inner) => (isTruthyKey(k) ? inner : ''));
  html = html.replace(/\{\{\^(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, k, inner) => (!isTruthyKey(k) ? inner : ''));

  // 支持管道过滤器语法：{{ key | default:'{author} · 日记' | prefix:'@' | date:'YYYY-MM-DD HH:mm' }}
  const applyFilters = (rawVal, filterChain) => {
    let val = String(rawVal ?? '');
    for (const seg of filterChain) {
      const m = seg.trim().match(/^(\w+)(?::(['"]?)(.*)\2)?$/);
      if (!m) continue;
      const [, name, , argRaw = ''] = m;
      const arg = argRaw.replace(/\{(\w+)\}/g, (_, rk) => String(ef[rk] ?? vars[rk] ?? ''));
      if (name === 'default') {
        if (!val.trim()) val = escapeHtml(arg);
      } else if (name === 'prefix') {
        if (val.trim() && !val.startsWith(arg)) val = escapeHtml(arg) + val;
      } else if (name === 'suffix') {
        if (val.trim() && !val.endsWith(arg)) val = val + escapeHtml(arg);
      } else if (name === 'date') {
        val = escapeHtml(formatDatePattern(arg || 'YYYY-MM-DD HH:mm', d.date, d.time));
      } else if (name === 'upper') {
        val = val.toUpperCase();
      } else if (name === 'lower') {
        val = val.toLowerCase();
      } else if (name === 'length') {
        val = String(val.length);
      }
    }
    return val;
  };

  html = html.replace(/\{\{\s*([\w.]+)((?:\s*\|\s*[^}]+)*)\s*\}\}/g, (_, k, pipes) => {
    const cleanKey = k.startsWith('f.') ? 'f_' + k.slice(2) : k;
    const baseVal = cleanKey in vars ? vars[cleanKey] : '';
    if (!pipes || !pipes.trim()) return baseVal;
    const chain = pipes.split('|').map(s => s.trim()).filter(Boolean);
    return applyFilters(baseVal, chain);
  });

  return { html, css: String(tpl.css || '') };
}
