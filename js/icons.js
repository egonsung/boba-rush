// ============================================================
// icons.js — 佔位圖（原創 SVG）。正式素材放進 assets/ 後會自動取代，
// 檔名對照 docs/art-prompts.md；找不到圖檔時才顯示這裡的佔位圖。
// ============================================================
const INK = '#3A2516';
const shadow = '<ellipse cx="32" cy="61" rx="15" ry="3" fill="#0002"/>';
const body = (shirt) => `<rect x="18" y="34" width="28" height="24" rx="11" fill="${shirt}" stroke="${INK}" stroke-width="2"/>
  <rect x="22" y="44" width="20" height="13" rx="4" fill="#FFF8EE" stroke="${INK}" stroke-width="1.5"/>`;
const eyes = (y = 22, c = INK) => `<circle cx="27" cy="${y}" r="2" fill="${c}"/><circle cx="37" cy="${y}" r="2" fill="${c}"/>`;
const svg = (inner, vb = '0 0 64 64') => `<svg viewBox="${vb}">${inner}</svg>`;

// 人：shirt 衣服色、hair 髮色、bun 包包頭（阿姨）、towel 毛巾（阿伯）
const person = (shirt, hair, bun = false, towel = false) => svg(`${shadow}${body(shirt)}
  <circle cx="32" cy="22" r="13" fill="#F6D2B0" stroke="${INK}" stroke-width="2"/>
  <path d="M19 20a13 13 0 0 1 26 0c-4-4-9-5-13-2-4-3-9-2-13 2z" fill="${hair}" stroke="${INK}" stroke-width="1.5"/>
  ${bun ? `<circle cx="32" cy="7" r="5" fill="${hair}" stroke="${INK}" stroke-width="1.5"/>` : ''}
  ${towel ? `<path d="M16 36q16 6 32 0" stroke="#fff" stroke-width="5" fill="none"/>` : ''}
  ${eyes(23)}<path d="M29 28q3 2 6 0" stroke="${INK}" stroke-width="1.5" fill="none"/>
  <circle cx="24" cy="27" r="2" fill="#FF8FA355"/><circle cx="40" cy="27" r="2" fill="#FF8FA355"/>`);

const bear = (apron) => svg(`${shadow}<rect x="18" y="32" width="28" height="26" rx="12" fill="#2B1D14"/>
  <path d="M26 37l6 7 6-7" fill="none" stroke="#FFF1DA" stroke-width="3" stroke-linecap="round"/>
  <rect x="20" y="45" width="24" height="12" rx="5" fill="${apron}"/>
  <circle cx="32" cy="22" r="14" fill="#2B1D14"/><circle cx="20" cy="11" r="5" fill="#2B1D14"/><circle cx="44" cy="11" r="5" fill="#2B1D14"/>
  <ellipse cx="32" cy="27" rx="7" ry="5" fill="#C9A27A"/><circle cx="32" cy="25" r="2" fill="#2B1D14"/>
  <circle cx="26" cy="20" r="2" fill="#fff"/><circle cx="38" cy="20" r="2" fill="#fff"/>`);

// 石虎（額頭兩條白線、圓耳）
const cat = () => svg(`${shadow}${body('#9FD3E0')}
  <circle cx="32" cy="23" r="13" fill="#C99A5B" stroke="${INK}" stroke-width="2"/>
  <circle cx="21" cy="12" r="5" fill="#C99A5B" stroke="${INK}" stroke-width="2"/><circle cx="43" cy="12" r="5" fill="#C99A5B" stroke="${INK}" stroke-width="2"/>
  <path d="M29 11v8M35 11v8" stroke="#fff" stroke-width="2"/><circle cx="27" cy="24" r="2.5" fill="${INK}"/><circle cx="37" cy="24" r="2.5" fill="${INK}"/>
  <circle cx="26" cy="30" r="1.5" fill="#6B4A35"/><circle cx="38" cy="30" r="1.5" fill="#6B4A35"/><path d="M30 29l2 2 2-2" stroke="${INK}" fill="none" stroke-width="1.5"/>`);

// 穿山甲（鱗片）
const pangolin = () => svg(`${shadow}<ellipse cx="32" cy="42" rx="16" ry="16" fill="#B98552" stroke="${INK}" stroke-width="2"/>
  <path d="M18 38q7-5 14 0q7-5 14 0M18 46q7-5 14 0q7-5 14 0" stroke="${INK}" stroke-width="1.5" fill="none"/>
  <ellipse cx="32" cy="22" rx="11" ry="10" fill="#D7A877" stroke="${INK}" stroke-width="2"/><path d="M30 12q2-5 4 0" fill="#B98552" stroke="${INK}"/>
  ${eyes(21)}<ellipse cx="32" cy="27" rx="3" ry="2" fill="#6B4A35"/>`);

// 台灣藍鵲（藍身、紅嘴、黑頭）
const bird = () => svg(`${shadow}<ellipse cx="32" cy="42" rx="13" ry="15" fill="#2F6FD1" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="32" cy="46" rx="8" ry="9" fill="#FFF8EE"/>
  <circle cx="32" cy="22" r="11" fill="#1E1E2A" stroke="${INK}" stroke-width="2"/><circle cx="28" cy="21" r="2" fill="#FFC83D"/><circle cx="36" cy="21" r="2" fill="#FFC83D"/>
  <path d="M30 26h4l-2 5z" fill="#E2463C" stroke="${INK}" stroke-width="1"/><path d="M45 44l12 10-4 2z" fill="#2F6FD1" stroke="${INK}" stroke-width="1.5"/>`);

// 台灣獼猴
const monkey = () => svg(`${shadow}${body('#8ED16F')}
  <circle cx="32" cy="22" r="13" fill="#9C7B5B" stroke="${INK}" stroke-width="2"/>
  <circle cx="19" cy="22" r="4" fill="#E9B9A0" stroke="${INK}" stroke-width="1.5"/><circle cx="45" cy="22" r="4" fill="#E9B9A0" stroke="${INK}" stroke-width="1.5"/>
  <ellipse cx="32" cy="25" rx="8" ry="7" fill="#E9B9A0"/>${eyes(23)}<path d="M30 29q2 1.5 4 0" stroke="${INK}" fill="none" stroke-width="1.5"/>`);

// 客人：6 種（人 4 + 動物 2），顏色不同
const CUST = [
  () => person('#7FA7E0', '#2B1D14'), () => person('#F2B84B', '#6B4A35', true), () => person('#B48FD9', '#2B1D14'),
  () => bear('#FFC83D'), () => person('#6DBB4F', '#C9C9C9'), () => cat(),
];

// 飲料杯（菜單卡用）：tea 飲料色、milk 上層奶色、bits 配料
const cup = (tea, milk, bits = '') => svg(`<ellipse cx="32" cy="60" rx="14" ry="2.5" fill="#0002"/>
  <path d="M15 18h34l-4 40H19z" fill="${tea}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  ${milk ? `<path d="M15.6 22h32.8l-1 12H16.6z" fill="${milk}"/>` : ''}${bits}
  <path d="M15 18h34l-4 40H19z" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M13 18q19-9 38 0z" fill="#FFF8EEcc" stroke="${INK}" stroke-width="2"/><rect x="34" y="2" width="4" height="18" rx="1.5" fill="#FF8FA3" stroke="${INK}" stroke-width="1.5" transform="rotate(12 36 11)"/>
  <path d="M20 24l2 28" stroke="#fff8" stroke-width="2.5" stroke-linecap="round"/>`);
const dots = (c, r = 3) => [[24, 52], [31, 53], [38, 52], [27, 47], [35, 47]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const DRINK = [
  cup('#B5652E', ''),                                                               // 古早味紅茶：只有茶
  cup('#D9AD7C', '#EAD3B4', dots('#2B1D14')),                                       // 珍珠奶茶
  cup('#B5652E', '#FFF8EE'),                                                        // 紅茶拿鐵：上面一層鮮奶
  cup('#F3E4CF', '', `<path d="M17 30q15 6 30 0M18 40q14 6 28 0" stroke="#7A3E1E" stroke-width="4" fill="none"/>${dots('#2B1D14')}`),   // 黑糖珍珠鮮奶
  cup('#F3E4CF', '', `<path d="M18.6 44h26.8l-1.2 14H19.8z" fill="#B48FD9"/>${dots('#2B1D14', 2.2)}`),                                  // 芋泥波波鮮奶：底下一層芋泥
  cup('#D9B455', '#FFFDF6', '<path d="M16 34q16 4 32 0" stroke="#F2E6C8" stroke-width="3" fill="none"/>'),                               // 凍頂烏龍奶蓋：上面一層奶蓋
];

export const PLACEHOLDER = {
  drink: DRINK,
  person, bear, cat, pangolin, bird, monkey,
  customer: (n) => CUST[(n - 1) % CUST.length](),
  cupsPile: svg(`<rect x="4" y="50" width="56" height="8" rx="3" fill="#C98A55" stroke="${INK}" stroke-width="2.5"/>
    <path d="M12 24h14l-2 26H14z M36 24h14l-2 26H38z" fill="#E9C9A1" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="19" cy="44" r="2.5" fill="#2B1D14"/><circle cx="43" cy="44" r="2.5" fill="#2B1D14"/><rect x="20" y="12" width="3" height="14" fill="#FF8FA3"/><rect x="44" y="12" width="3" height="14" fill="#FF8FA3"/>`),
  tray: svg(`<path d="M6 40h52l-4 14H10z" fill="#C98A55" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="20" cy="36" r="7" fill="#E9C9A1" stroke="${INK}" stroke-width="2"/><circle cx="34" cy="34" r="7" fill="#2B1D14"/><circle cx="46" cy="37" r="6" fill="#B48FD9" stroke="${INK}" stroke-width="2"/>`),
  sealer: svg(`<rect x="14" y="10" width="36" height="46" rx="5" fill="#FF8FA3" stroke="${INK}" stroke-width="2.5"/>
    <rect x="20" y="30" width="24" height="18" rx="3" fill="#FFF8EE" stroke="${INK}" stroke-width="2"/><rect x="26" y="16" width="12" height="8" rx="2" fill="${INK}"/>`),
  mgrBadge: svg(`<circle cx="32" cy="32" r="28" fill="#FFC83D" stroke="${INK}" stroke-width="3"/>
    <text x="32" y="41" font-size="24" text-anchor="middle" font-weight="900" fill="${INK}">長</text>`),
};

// 帶 fallback 的圖片：assets/ 有圖就用圖，沒有就換成佔位 SVG
export function sprite(file, fallbackSvg, cls = '') {
  return `<span data-ph='${fallbackSvg.replace(/'/g, '&#39;')}' class="spr ${cls}"><img src="assets/${file}" alt="" draggable="false" onerror="this.parentNode.innerHTML=this.parentNode.dataset.ph" /></span>`;
}
