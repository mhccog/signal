/** Shared illustrated scenes for Spot It and reworked drills. viewBox 0 0 360 240. */

const INK = "#1D1D1F";
const MUTED = "#6E6E73";
const ACCENT = "#1F5A9A";
const BRICK = "#C4A484";
const BRICK2 = "#B08968";
const CREAM = "#F6F3EC";
const GLASS = "#D7E6F2";
const WOOD = "#8B5E3C";
const LEAF = "#7BA05B";
const PATH = "#C9B8A0";
const SKY = "#E7F0F8";

function svg(body, label) {
  return `<svg viewBox="0 0 360 240" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

function t(x, y, value, extra = "") {
  const fill = /fill=/.test(extra) ? "" : `fill="${INK}"`;
  return `<text x="${x}" y="${y}" ${fill} font-size="11" font-family="-apple-system,BlinkMacSystemFont,sans-serif" ${extra}>${value}</text>`;
}

function sky() {
  return `<rect width="360" height="240" fill="${SKY}"/><rect y="168" width="360" height="72" fill="${PATH}"/>`;
}

function shop(x, y, w, h, fascia, opts = {}) {
  const door = opts.door !== false;
  const boarded = Boolean(opts.boarded);
  const awning = opts.awning || ACCENT;
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${opts.wall || CREAM}" stroke="${INK}" stroke-width="1.2"/>
    <rect x="${x}" y="${y}" width="${w}" height="22" fill="${awning}"/>
    ${t(x + w / 2, y + 15, fascia, 'text-anchor="middle" fill="#fff" font-size="10" font-weight="700"')}
    ${boarded
      ? `<rect x="${x + 10}" y="${y + 34}" width="${w - 20}" height="${h - 48}" fill="#8A8175"/>
         <path d="M${x + 14} ${y + 40} L${x + w - 14} ${y + h - 20} M${x + w - 14} ${y + 40} L${x + 14} ${y + h - 20}" stroke="#6B6358" stroke-width="2"/>`
      : `<rect x="${x + 10}" y="${y + 34}" width="${w - 20}" height="${h - 70}" fill="${GLASS}" stroke="${ACCENT}"/>
         ${door ? `<rect x="${x + w / 2 - 12}" y="${y + h - 42}" width="24" height="42" fill="${WOOD}"/>` : ""}`}
  `;
}

function person(x, y, fill = ACCENT) {
  return `<g>
    <circle cx="${x}" cy="${y}" r="7" fill="${fill}"/>
    <path d="M${x - 10} ${y + 28} Q${x} ${y + 10} ${x + 10} ${y + 28}" fill="${fill}"/>
  </g>`;
}

function tree(x, y) {
  return `<rect x="${x - 3}" y="${y}" width="6" height="28" fill="${WOOD}"/><circle cx="${x}" cy="${y - 6}" r="16" fill="${LEAF}"/>`;
}

function clutterStreet() {
  return `${sky()}
    ${tree(28, 118)}
    <rect x="300" y="148" width="18" height="22" rx="3" fill="#5C6B73"/>
    <circle cx="318" cy="188" r="7" fill="#3A3A3C"/>
    ${t(48, 28, "", "")}
  `;
}

export const CREATED_SCENES = {
  "worn-step": () => svg(`
    ${clutterStreet()}
    ${shop(70, 58, 150, 120, "H. BELL  ·  IRONMONGER")}
    <rect x="112" y="174" width="66" height="14" rx="2" fill="#A89880"/>
    <ellipse cx="145" cy="181" rx="22" ry="6" fill="#7A684F"/>
    <rect x="236" y="96" width="70" height="82" fill="${CREAM}" stroke="${INK}"/>
    ${t(271, 118, "KEYS", 'text-anchor="middle"')}
    ${t(271, 136, "CUT", 'text-anchor="middle"')}
    <rect x="20" y="188" width="40" height="8" fill="#B7A48C"/>
  `, "Ironmonger shopfront with ordinary street clutter"),

  "shadow-board": () => svg(`
    <rect width="360" height="240" fill="#EFE8DC"/>
    <rect x="18" y="18" width="210" height="150" fill="#D9CBB4" stroke="${WOOD}" stroke-width="3"/>
    <rect x="36" y="40" width="18" height="70" rx="3" fill="#6E6E73"/>
    <rect x="70" y="48" width="46" height="10" rx="2" fill="#6E6E73"/>
    <rect x="132" y="42" width="12" height="78" fill="#6E6E73"/>
    <rect x="164" y="56" width="40" height="8" fill="#6E6E73"/>
    <path d="M48 128 h28 v10 h-28z" fill="none" stroke="#8A8175" stroke-dasharray="3 2"/>
    <rect x="92" y="124" width="22" height="16" fill="#6E6E73"/>
    <rect x="248" y="36" width="90" height="170" fill="${WOOD}"/>
    <rect x="258" y="50" width="70" height="12" fill="#C4A484"/>
    <rect x="258" y="78" width="70" height="12" fill="#C4A484"/>
    <circle cx="292" cy="150" r="16" fill="#6E6E73"/>
    <rect x="40" y="188" width="160" height="28" fill="#C4A484"/>
    ${t(120, 206, "offcuts · oil rag · mug", 'text-anchor="middle" fill="${MUTED}"')}
  `, "Workshop wall with tools and a bench"),

  "menu-frame": () => svg(`
    <rect width="360" height="240" fill="#F3EDE3"/>
    <rect x="28" y="18" width="150" height="204" rx="8" fill="#fff" stroke="${INK}"/>
    ${t(103, 42, "LUNCH", 'text-anchor="middle" font-weight="700"')}
    ${t(48, 70, "Soup")} ${t(140, 70, "£6.50")}
    ${t(48, 94, "Pie")} ${t(140, 94, "£9.00")}
    ${t(48, 118, "Toastie")} ${t(140, 118, "£5.50")}
    ${t(48, 150, "Tea")} ${t(140, 150, "£2.20")}
    <rect x="196" y="28" width="140" height="184" rx="8" fill="#1D1D1F"/>
    ${t(266, 54, "TODAY", 'text-anchor="middle" fill="#fff" font-weight="700"')}
    ${t(214, 86, "Pie  was £9", 'fill="#fff"')}
    ${t(214, 110, "now £9", 'fill="#F6F3EC" font-weight="700"')}
    ${t(214, 146, "Soup £6.50", 'fill="#fff"')}
    ${t(214, 170, "Tea £2.20", 'fill="#fff"')}
  `, "Cafe menu board beside a lunch card"),

  "oat-mismatch": () => svg(`
    <rect width="360" height="240" fill="#EAF2EA"/>
    <rect x="0" y="150" width="360" height="90" fill="#C4A484"/>
    <rect x="24" y="28" width="150" height="110" fill="#fff" stroke="${INK}"/>
    ${t(99, 50, "MENU", 'text-anchor="middle" font-weight="700"')}
    ${t(40, 74, "Latte")} ${t(130, 74, "£3.40")}
    ${t(40, 96, "Oat latte")} ${t(130, 96, "£3.70")}
    ${t(40, 118, "Tea")} ${t(130, 118, "£2.10")}
    <rect x="200" y="40" width="130" height="70" rx="8" fill="#fff" stroke="${ACCENT}"/>
    ${t(265, 70, "Sorry —", 'text-anchor="middle"')}
    ${t(265, 88, "no oat milk", 'text-anchor="middle" font-weight="700"')}
    <rect x="70" y="168" width="50" height="28" rx="4" fill="#fff"/>
    <rect x="200" y="164" width="36" height="40" fill="${GLASS}"/>
    ${person(300, 168, "#8A5A12")}
  `, "Cafe counter with a menu and a counter sign"),

  "desire-path": () => svg(`
    <rect width="360" height="240" fill="${SKY}"/>
    <rect y="70" width="360" height="170" fill="${LEAF}"/>
    <path d="M0 200 H360" stroke="${PATH}" stroke-width="28"/>
    <path d="M40 200 C90 150, 150 120, 210 78" stroke="#8C7A52" stroke-width="16" fill="none"/>
    ${shop(230, 86, 110, 90, "POST OFFICE")}
    ${tree(40, 90)}
    <rect x="16" y="188" width="22" height="14" fill="#5C6B73"/>
  `, "Green beside a paved path and a post office"),

  "street-change": () => svg(`
    ${clutterStreet()}
    ${shop(16, 62, 100, 116, "SHOE REPAIR")}
    <rect x="28" y="108" width="76" height="18" fill="#F6E7A8"/>
    ${t(66, 121, "CLEARANCE", 'text-anchor="middle" font-size="9" font-weight="700"')}
    ${shop(128, 62, 100, 116, "EMPTY UNIT", { boarded: true })}
    <rect x="148" y="150" width="60" height="16" fill="#fff" stroke="${INK}"/>
    ${t(178, 162, "TO LET", 'text-anchor="middle" font-size="9" font-weight="700"')}
    <rect x="250" y="128" width="86" height="48" rx="6" fill="#F6F3EC" stroke="${INK}"/>
    <circle cx="268" cy="178" r="8" fill="#3A3A3C"/>
    <circle cx="318" cy="178" r="8" fill="#3A3A3C"/>
    ${t(293, 156, "COFFEE", 'text-anchor="middle" font-weight="700"')}
  `, "High street with three neighbouring units"),

  "receipt-mismatch": () => svg(`
    <rect width="360" height="240" fill="#F5F5F7"/>
    <rect x="24" y="20" width="150" height="200" fill="#fff" stroke="${INK}"/>
    ${t(99, 44, "BOARD", 'text-anchor="middle" font-weight="700"')}
    ${t(40, 74, "Filter")} ${t(130, 74, "£2.40")}
    ${t(40, 100, "Cake")} ${t(130, 100, "£3.10")}
    ${t(40, 126, "Soup")} ${t(130, 126, "£4.00")}
    <rect x="196" y="28" width="140" height="184" fill="#FFFEF8" stroke="${MUTED}"/>
    ${t(266, 52, "RECEIPT", 'text-anchor="middle" font-weight="700"')}
    ${t(212, 82, "Filter     £2.40")}
    ${t(212, 106, "Cake      £3.80")}
    ${t(212, 130, "Soup      £4.00")}
    ${t(212, 162, "TOTAL     £10.20")}
  `, "Menu board beside a printed receipt"),

  "axis-bars": () => svg(`
    <rect width="360" height="240" fill="#fff"/>
    <line x1="56" y1="28" x2="56" y2="190" stroke="${MUTED}"/>
    <line x1="56" y1="190" x2="330" y2="190" stroke="${MUTED}"/>
    ${t(48, 40, "84", 'text-anchor="end" fill="${MUTED}"')}
    ${t(48, 190, "80", 'text-anchor="end" fill="${MUTED}"')}
    <rect x="110" y="158" width="56" height="32" fill="#C9D8E8"/>
    <rect x="210" y="48" width="56" height="142" fill="${ACCENT}"/>
    ${t(138, 210, "81%", 'text-anchor="middle"')}
    ${t(238, 210, "84%", 'text-anchor="middle"')}
    ${t(300, 36, "score", 'text-anchor="end" fill="${MUTED}"')}
  `, "Two bars on a short vertical axis"),

  "two-framers": () => svg(`
    <rect width="360" height="240" fill="#F6F3EC"/>
    <rect x="16" y="24" width="150" height="192" rx="12" fill="#fff" stroke="${INK}"/>
    ${person(91, 58, ACCENT)}
    ${t(91, 108, "Picture framer", 'text-anchor="middle"')}
    ${t(91, 126, "full order book", 'text-anchor="middle"')}
    ${t(91, 156, "shop for decades", 'text-anchor="middle" fill="${MUTED}"')}
    <rect x="194" y="24" width="150" height="192" rx="12" fill="#fff" stroke="${INK}"/>
    ${person(269, 58, "#8A5A12")}
    ${t(269, 108, "Picture framer", 'text-anchor="middle"')}
    ${t(269, 126, "looking for work", 'text-anchor="middle"')}
    ${t(269, 156, "tools in a bag", 'text-anchor="middle" fill="${MUTED}"')}
  `, "Two workshops with complementary gaps"),

  "quiet-street": () => svg(`
    ${clutterStreet()}
    ${shop(24, 58, 100, 118, "BAKERY")}
    ${shop(136, 58, 100, 118, "CHEMIST")}
    ${shop(248, 58, 96, 118, "POST")}
    ${person(80, 188, ACCENT)}
    ${person(200, 190, "#8A5A12")}
    <rect x="300" y="186" width="28" height="16" fill="#5C6B73"/>
  `, "Ordinary high street with open shops"),

  "quiet-workshop": () => svg(`
    <rect width="360" height="240" fill="#EFE8DC"/>
    <rect x="20" y="20" width="200" height="140" fill="#D9CBB4" stroke="${WOOD}" stroke-width="3"/>
    <rect x="40" y="42" width="16" height="64" fill="#6E6E73"/>
    <rect x="72" y="50" width="44" height="10" fill="#6E6E73"/>
    <rect x="132" y="44" width="12" height="72" fill="#6E6E73"/>
    <rect x="160" y="58" width="36" height="8" fill="#6E6E73"/>
    <rect x="48" y="122" width="24" height="14" fill="#6E6E73"/>
    <rect x="240" y="40" width="96" height="160" fill="${WOOD}"/>
    <rect x="40" y="180" width="180" height="36" fill="#C4A484"/>
    ${t(130, 202, "bench · mug · rag", 'text-anchor="middle"')}
  `, "Ordinary workshop with tools in place"),

  "door-wear": () => svg(`
    ${clutterStreet()}
    ${shop(90, 48, 180, 140, "FAMILY BUTCHER")}
    <rect x="164" y="146" width="32" height="42" fill="${WOOD}"/>
    <circle cx="188" cy="168" r="4" fill="#D4AF37"/>
    <ellipse cx="188" cy="168" rx="9" ry="7" fill="none" stroke="#8C7A62" stroke-width="3"/>
    <rect x="40" y="188" width="50" height="10" fill="#B7A48C"/>
    ${tree(320, 120)}
  `, "Butcher door with street clutter"),

  "price-outlier": () => svg(`
    <rect width="360" height="240" fill="#F5F5F7"/>
    ${[["Tea", "£2.20"], ["Coffee", "£2.60"], ["Cake", "£2.40"], ["Soup", "£8.90"], ["Toast", "£2.50"]].map((row, i) => `
      <rect x="40" y="${24 + i * 40}" width="280" height="32" rx="8" fill="#fff" stroke="${INK}"/>
      ${t(56, 45 + i * 40, row[0])}
      ${t(300, 45 + i * 40, row[1], 'text-anchor="end" font-weight="700"')}
    `).join("")}
  `, "Cafe price list with five items"),

  "quiet-cafe": () => svg(`
    <rect width="360" height="240" fill="#EAF2EA"/>
    <rect y="150" width="360" height="90" fill="#C4A484"/>
    <rect x="24" y="28" width="150" height="110" fill="#fff" stroke="${INK}"/>
    ${t(99, 50, "MENU", 'text-anchor="middle" font-weight="700"')}
    ${t(40, 74, "Latte")} ${t(130, 74, "£3.40")}
    ${t(40, 96, "Tea")} ${t(130, 96, "£2.10")}
    ${t(40, 118, "Cake")} ${t(130, 118, "£3.00")}
    <rect x="200" y="48" width="36" height="44" fill="${GLASS}"/>
    <rect x="250" y="56" width="28" height="36" fill="#fff" stroke="${INK}"/>
    ${person(310, 168, ACCENT)}
    <rect x="70" y="168" width="48" height="26" rx="4" fill="#fff"/>
  `, "Ordinary cafe counter"),
};

export function createdScene(id) {
  const draw = CREATED_SCENES[id];
  return draw ? draw() : null;
}
