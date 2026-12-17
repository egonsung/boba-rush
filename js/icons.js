// ============================================================
// icons.js — 自繪 SVG 圖示（全部原創，無外部素材）
// ============================================================
const leaf = (fill) => `
  <ellipse cx="32" cy="50" rx="24" ry="8" fill="#B78A5E" opacity=".35"/>
  <path d="M10 46c0-14 10-24 22-24s22 10 22 24z" fill="${fill}" stroke="#2F5E22" stroke-width="2.5"/>
  <path d="M32 22c-6-10-2-16 6-18 2 8-1 14-6 18z" fill="#8ED16F" stroke="#2F5E22" stroke-width="2"/>
  <circle cx="22" cy="36" r="3" fill="#ffffff66"/><circle cx="40" cy="32" r="2.5" fill="#ffffff66"/>`;

export const ICONS = {
  garden0: `<svg viewBox="0 0 64 64">${leaf('#4D9233')}</svg>`,
  garden1: `<svg viewBox="0 0 64 64">${leaf('#3E8A5B')}<circle cx="50" cy="14" r="6" fill="#FFC83D"/></svg>`,
  garden2: `<svg viewBox="0 0 64 64"><path d="M4 50 22 18l10 14 8-10 20 28z" fill="#9BB8C9" stroke="#4E6B7C" stroke-width="2"/><path d="M22 18l5 8-5-2-5 3z" fill="#fff"/>${leaf('#2F7A4A').replace('ry="8"', 'ry="6"')}</svg>`,
  brew: `<svg viewBox="0 0 64 64">
    <path d="M18 14h28l-4 44H22z" fill="#E9C9A1" stroke="#5A3A22" stroke-width="3" stroke-linejoin="round"/>
    <rect x="15" y="8" width="34" height="8" rx="3" fill="#C98A55" stroke="#5A3A22" stroke-width="3"/>
    <circle cx="27" cy="50" r="3.5" fill="#2B1D14"/><circle cx="36" cy="51" r="3.5" fill="#2B1D14"/><circle cx="31" cy="44" r="3.5" fill="#2B1D14"/>
    <path d="M8 22l4 2M8 32h5M56 22l-4 2M56 32h-5" stroke="#5A3A22" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  deliver: `<svg viewBox="0 0 64 64">
    <circle cx="16" cy="48" r="8" fill="#3A2516"/><circle cx="16" cy="48" r="3" fill="#CDBBA7"/>
    <circle cx="50" cy="48" r="8" fill="#3A2516"/><circle cx="50" cy="48" r="3" fill="#CDBBA7"/>
    <path d="M14 40h22l6-16h8l-4 16h6l2 8H8z" fill="#FF8FA3" stroke="#8A3A4A" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="12" y="20" width="18" height="16" rx="3" fill="#FFC83D" stroke="#8A6A10" stroke-width="2.5"/>
    <path d="M17 26h8M17 30h6" stroke="#8A6A10" stroke-width="2"/></svg>`,
};
