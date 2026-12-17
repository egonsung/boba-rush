// ============================================================
// icons.js — 佔位圖（原創 SVG）。正式素材放進 assets/ 後會自動取代，
// 檔名對照 docs/art-prompts.md；找不到圖檔時才顯示這裡的佔位圖。
// ============================================================
const bear = (accent, extra = '') => `<svg viewBox="0 0 64 64">
  <ellipse cx="32" cy="60" rx="16" ry="3" fill="#0002"/>
  <rect x="18" y="30" width="28" height="26" rx="12" fill="#2B1D14"/>
  <path d="M26 36l6 8 6-8" fill="none" stroke="#FFF1DA" stroke-width="3" stroke-linecap="round"/>
  <rect x="20" y="44" width="24" height="12" rx="5" fill="${accent}"/>
  <circle cx="32" cy="22" r="14" fill="#2B1D14"/>
  <circle cx="20" cy="11" r="5" fill="#2B1D14"/><circle cx="44" cy="11" r="5" fill="#2B1D14"/>
  <ellipse cx="32" cy="27" rx="7" ry="5" fill="#C9A27A"/><circle cx="32" cy="25" r="2" fill="#2B1D14"/>
  <circle cx="26" cy="20" r="2" fill="#fff"/><circle cx="38" cy="20" r="2" fill="#fff"/>${extra}</svg>`;

export const PLACEHOLDER = {
  helper: bear('#F6E7D2', '<rect x="18" y="6" width="28" height="6" rx="3" fill="#FFF8EE"/>'),
  barista: bear('#FF8FA3', '<rect x="18" y="6" width="28" height="6" rx="3" fill="#FFF8EE"/>'),
  rider: `<svg viewBox="0 0 80 64">
    <circle cx="18" cy="52" r="8" fill="#3A2516"/><circle cx="62" cy="52" r="8" fill="#3A2516"/>
    <path d="M14 46h28l8-18h10l-4 18h8l2 6H8z" fill="#FF8FA3" stroke="#8A3A4A" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="6" y="24" width="20" height="18" rx="3" fill="#FFC83D" stroke="#8A6A10" stroke-width="2.5"/>
    <circle cx="40" cy="18" r="10" fill="#2B1D14"/><circle cx="33" cy="10" r="4" fill="#2B1D14"/><circle cx="47" cy="10" r="4" fill="#2B1D14"/>
    <path d="M30 14a10 10 0 0 1 20 0z" fill="#FFF8EE"/><ellipse cx="44" cy="22" rx="4" ry="3" fill="#C9A27A"/></svg>`,
  lift: `<svg viewBox="0 0 64 64"><rect x="8" y="10" width="48" height="48" rx="4" fill="#C98A55" stroke="#3A2516" stroke-width="3"/>
    <rect x="14" y="20" width="36" height="32" rx="2" fill="#8A5532"/><rect x="18" y="34" width="28" height="16" rx="2" fill="#6DBB4F"/>
    <circle cx="26" cy="32" r="4" fill="#2B1D14"/><circle cx="36" cy="31" r="4" fill="#2B1D14"/><path d="M32 0v10" stroke="#3A2516" stroke-width="3"/></svg>`,
  ingrPile: `<svg viewBox="0 0 64 64"><path d="M8 34h48l-4 24H12z" fill="#C98A55" stroke="#3A2516" stroke-width="3"/>
    <circle cx="22" cy="30" r="8" fill="#6DBB4F"/><circle cx="34" cy="27" r="9" fill="#4D9233"/><circle cx="45" cy="31" r="7" fill="#2B1D14"/></svg>`,
  cupsPile: `<svg viewBox="0 0 64 64"><rect x="4" y="50" width="56" height="8" rx="3" fill="#C98A55" stroke="#3A2516" stroke-width="2.5"/>
    <path d="M12 24h14l-2 26H14z M36 24h14l-2 26H38z" fill="#E9C9A1" stroke="#3A2516" stroke-width="2.5"/>
    <circle cx="19" cy="44" r="2.5" fill="#2B1D14"/><circle cx="43" cy="44" r="2.5" fill="#2B1D14"/><rect x="20" y="12" width="3" height="14" fill="#FF8FA3"/><rect x="44" y="12" width="3" height="14" fill="#FF8FA3"/></svg>`,
  mgr: (accent) => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#FFF8EE" stroke="#3A2516" stroke-width="3"/>
    <circle cx="32" cy="36" r="16" fill="#2B1D14"/><circle cx="19" cy="23" r="6" fill="#2B1D14"/><circle cx="45" cy="23" r="6" fill="#2B1D14"/>
    <ellipse cx="32" cy="42" rx="8" ry="6" fill="#C9A27A"/><circle cx="32" cy="40" r="2" fill="#2B1D14"/>
    <circle cx="25" cy="33" r="4" fill="none" stroke="${accent}" stroke-width="2"/><circle cx="39" cy="33" r="4" fill="none" stroke="${accent}" stroke-width="2"/></svg>`,
};

// 帶 fallback 的圖片：assets/ 有圖就用圖，沒有就換成佔位 SVG
export function sprite(file, fallbackSvg, cls = '') {
  return `<span class="spr ${cls}"><img src="assets/${file}" alt="" draggable="false" onerror="this.parentNode.innerHTML=this.parentNode.dataset.ph" />`
    .replace('<span class="spr', `<span data-ph='${fallbackSvg.replace(/'/g, '&#39;')}' class="spr`) + '</span>';
}
