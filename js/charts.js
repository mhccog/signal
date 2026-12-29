const INK = "#1D1D1F";
const MUTED = "#6E6E73";
const ACCENT = "#1F5A9A";
const SOFT = "#E7F0F8";
const PAPER = "#F7F4EE";
const LINE = "#D5D0C6";
const AMBER = "#C4A46A";

function svg(body, label) {
  return `<svg viewBox="0 0 360 220" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="360" height="220" rx="18" fill="${PAPER}"/>
    ${body}
  </svg>`;
}

function text(x, y, value, extra = "") {
  return `<text x="${x}" y="${y}" fill="${INK}" font-size="13" font-family="-apple-system,BlinkMacSystemFont,sans-serif" ${extra}>${value}</text>`;
}

function muted(x, y, value, extra = "") {
  return `<text x="${x}" y="${y}" fill="${MUTED}" font-size="11" font-family="-apple-system,BlinkMacSystemFont,sans-serif" ${extra}>${value}</text>`;
}

function pct(x, y, w, h) {
  return {
    x: +(x / 360 * 100).toFixed(2),
    y: +(y / 220 * 100).toFixed(2),
    w: +(w / 360 * 100).toFixed(2),
    h: +(h / 220 * 100).toFixed(2),
  };
}

const CPI = [
  [2019, 1.8], [2020, 0.9], [2021, 2.6], [2022, 9.1],
  [2023, 7.3], [2024, 2.5], [2025, 3.4],
];

function cpiBars(reveal) {
  const max = 10;
  const base = 168;
  const bars = CPI.map(([year, value], i) => {
    const x = 34 + i * 46;
    const h = (value / max) * 118;
    const y = base - h;
    return `
      <rect x="${x}" y="${y}" width="32" height="${h}" rx="6" fill="${ACCENT}"/>
      ${text(x + 16, y - 6, String(value), 'text-anchor="middle" font-weight="700"')}
      ${muted(x + 16, 188, String(year), 'text-anchor="middle"')}
    `;
  }).join("");
  const mark = reveal ? `<rect x="122" y="28" width="44" height="148" rx="8" fill="none" stroke="${ACCENT}" stroke-width="2.5"/>` : "";
  return {
    svg: svg(`
      <line x1="24" y1="${base}" x2="348" y2="${base}" stroke="${LINE}" stroke-width="2"/>
      ${muted(24, 24, "UK CPI inflation, %")}
      ${bars}
      ${mark}
    `, "UK inflation by year"),
    hotspots: CPI.map(([year], i) => ({ id: String(year), ...pct(30 + i * 46, 36, 40, 156) })),
  };
}

function truncatedChart() {
  return {
    svg: svg(`
      <line x1="58" y1="28" x2="58" y2="168" stroke="${MUTED}" stroke-width="2"/>
      <line x1="58" y1="168" x2="330" y2="168" stroke="${MUTED}" stroke-width="2"/>
      ${muted(50, 40, "84", 'text-anchor="end"')}
      ${muted(50, 168, "80", 'text-anchor="end"')}
      <rect x="108" y="140" width="64" height="28" rx="8" fill="#C9D8E8"/>
      <rect x="214" y="42" width="64" height="126" rx="8" fill="${ACCENT}"/>
      ${text(140, 196, "81%", 'text-anchor="middle"')}
      ${text(246, 196, "84%", 'text-anchor="middle"')}
      ${muted(320, 28, "score", 'text-anchor="end"')}
    `, "Bar chart comparing 81 percent and 84 percent"),
    hotspots: [
      { id: "axis", x: 2, y: 8, w: 20, h: 78 },
      { id: "bar81", x: 28, y: 58, w: 22, h: 28 },
      { id: "bar84", x: 56, y: 16, w: 24, h: 64 },
    ],
  };
}

function coffeeDots() {
  const values = [48, 52, 50, 47, 51, 95, 49, 53];
  const dots = values.map((n, i) => {
    const x = 36 + i * 40;
    const y = 158 - (n - 40) * 1.7;
    return `
      <circle cx="${x}" cy="${y}" r="7" fill="${ACCENT}"/>
      ${text(x, y - 12, String(n), 'text-anchor="middle" font-weight="700"')}
    `;
  }).join("");
  return {
    svg: svg(`
      <line x1="22" y1="168" x2="340" y2="168" stroke="${LINE}" stroke-width="2"/>
      ${muted(24, 24, "Daily coffees")}
      ${dots}
    `, "Daily coffee counts"),
    hotspots: values.map((n, i) => {
      const x = 36 + i * 40;
      const y = 158 - (n - 40) * 1.7;
      return { id: String(n), ...pct(x - 16, y - 28, 32, 52) };
    }),
  };
}

function hospitalTable() {
  const rows = [
    ["Routine", "90%", "95%"],
    ["Serious", "70%", "75%"],
    ["Overall", "84%", "79%"],
  ];
  const body = rows.map((row, i) => {
    const y = 78 + i * 40;
    return `
      ${muted(28, y, row[0])}
      ${text(168, y, row[1], 'text-anchor="middle" font-weight="700"')}
      ${text(268, y, row[2], 'text-anchor="middle" font-weight="700"')}
    `;
  }).join("");
  return {
    svg: svg(`
      ${text(168, 42, "Hospital A", 'text-anchor="middle" font-weight="700"')}
      ${text(268, 42, "Hospital B", 'text-anchor="middle" font-weight="700"')}
      ${muted(168, 58, "1,400 cases", 'text-anchor="middle"')}
      ${muted(268, 58, "1,000 cases", 'text-anchor="middle"')}
      ${body}
      ${muted(28, 204, "Routine A 900/1,000 · B 190/200")}
    `, "Hospital recovery table"),
    hotspots: [
      { id: "Hospital A", x: 36, y: 12, w: 28, h: 78 },
      { id: "Hospital B", x: 66, y: 12, w: 30, h: 78 },
    ],
  };
}

function peakLine(reveal) {
  const pts = CPI.map(([year, value], i) => {
    const x = 36 + i * 46;
    const y = 168 - (value / 10) * 118;
    return { year, value, x, y };
  });
  const line = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const dots = pts.map((p) => `
    <circle cx="${p.x}" cy="${p.y}" r="5" fill="${ACCENT}"/>
    ${muted(p.x, 196, String(p.year).slice(2), 'text-anchor="middle"')}
  `).join("");
  const targetY = 168 - (2 / 10) * 118;
  const mark = reveal ? `<circle cx="${pts[3].x}" cy="${pts[3].y}" r="12" fill="none" stroke="${ACCENT}" stroke-width="2.5"/>` : "";
  return {
    svg: svg(`
      <line x1="24" y1="168" x2="340" y2="168" stroke="${LINE}" stroke-width="2"/>
      <line x1="24" y1="${targetY}" x2="340" y2="${targetY}" stroke="#0F7A4A" stroke-dasharray="4 3"/>
      ${muted(338, targetY - 6, "2% target", 'text-anchor="end"')}
      <polyline points="${line}" fill="none" stroke="${ACCENT}" stroke-width="2.5"/>
      ${dots}
      ${mark}
    `, "UK inflation with a 2 percent target"),
    hotspots: pts.map((p) => ({ id: String(p.year), ...pct(p.x - 18, 28, 36, 160) })),
  };
}

function baseRateBars() {
  const bars = [
    ["em", "Exceptional and marked", 8],
    ["om", "Ordinary but marked", 99],
    ["en", "Exceptional, not marked", 2],
    ["on", "Ordinary, not marked", 891],
  ];
  const max = 891;
  const body = bars.map((bar, i) => {
    const y = 36 + i * 44;
    const w = Math.max(8, (bar[2] / max) * 168);
    return `
      ${muted(16, y + 16, bar[1])}
      <rect x="168" y="${y}" width="${w}" height="22" rx="6" fill="${i === 3 ? "#C9D8E8" : ACCENT}"/>
      ${text(168 + w + 6, y + 16, String(bar[2]), 'font-weight="700"')}
    `;
  }).join("");
  return {
    svg: svg(body, "Counts of marked and unmarked businesses"),
    hotspots: bars.map((bar, i) => ({ id: bar[0], x: 2, y: 12 + i * 20, w: 96, h: 18 })),
  };
}

function salesBars(reveal) {
  const values = [120, 112, 125, 118, 122, 170, 124, 117, 121];
  const base = 168;
  const bars = values.map((value, i) => {
    const x = 22 + i * 37;
    const h = ((value - 90) / 90) * 110;
    const y = base - h;
    const camera = i === 5 ? `${muted(x + 13, y - 8, "photo", 'text-anchor="middle"')}` : "";
    return `
      <rect x="${x}" y="${y}" width="26" height="${h}" rx="5" fill="${ACCENT}"/>
      ${camera}
      ${muted(x + 13, 188, String(i + 1), 'text-anchor="middle"')}
    `;
  }).join("");
  const guide = reveal ? `<line x1="18" y1="${base - ((120 - 90) / 90) * 110}" x2="346" y2="${base - ((120 - 90) / 90) * 110}" stroke="${AMBER}" stroke-dasharray="4 3"/>` : "";
  return {
    svg: svg(`
      <line x1="16" y1="${base}" x2="348" y2="${base}" stroke="${LINE}" stroke-width="2"/>
      ${muted(18, 22, "Weekly café sales")}
      ${bars}
      ${guide}
    `, "Weekly cafe sales"),
    hotspots: values.map((_, i) => ({ id: String(i + 1), ...pct(18 + i * 37, 40, 34, 150) })),
  };
}

function planeMap() {
  const dots = [[118, 92], [142, 100], [210, 96], [236, 90], [160, 148], [188, 154], [128, 118], [220, 122]];
  return {
    svg: svg(`
      <ellipse cx="180" cy="108" rx="28" ry="78" fill="#E7F0F8" stroke="${ACCENT}" stroke-width="2"/>
      <rect x="78" y="92" width="204" height="28" rx="12" fill="#F6F3EC" stroke="${ACCENT}" stroke-width="2"/>
      <circle cx="180" cy="42" r="14" fill="#fff" stroke="${ACCENT}" stroke-width="2"/>
      <rect x="108" y="96" width="22" height="18" rx="4" fill="#fff" stroke="${ACCENT}"/>
      <rect x="230" y="96" width="22" height="18" rx="4" fill="#fff" stroke="${ACCENT}"/>
      ${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#A33B32"/>`).join("")}
      ${muted(180, 206, "Holes on bombers that came back", 'text-anchor="middle"')}
    `, "Hit marks on returning bombers"),
    hotspots: [
      { id: "cockpit", x: 42, y: 8, w: 16, h: 22 },
      { id: "engines", x: 26, y: 38, w: 48, h: 18 },
      { id: "wings_dotted", x: 18, y: 40, w: 64, h: 16 },
      { id: "tail_dotted", x: 40, y: 62, w: 20, h: 22 },
    ],
  };
}

function sequenceTiles(reveal) {
  const seq = [2, 3, 5, 9, 17];
  const tiles = seq.map((n, i) => `
    <circle cx="${42 + i * 58}" cy="100" r="24" fill="${SOFT}" stroke="${ACCENT}" stroke-width="2"/>
    ${text(42 + i * 58, 105, String(n), 'text-anchor="middle" font-weight="700"')}
  `).join("");
  const gaps = reveal ? ["+1", "+2", "+4", "+8", "+16"].map((g, i) => muted(70 + i * 58, 58, g, 'text-anchor="middle"')).join("") : "";
  return svg(`
    ${tiles}
    <circle cx="332" cy="100" r="24" fill="#fff" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 3"/>
    ${text(332, 105, "?", 'text-anchor="middle" font-weight="700"')}
    ${gaps}
  `, "Number sequence ending in a question mark");
}

function numberTiles() {
  return svg([4, 9, 16, 25, 30].map((n, i) => `
    <rect x="${22 + i * 66}" y="68" width="52" height="72" rx="14" fill="${SOFT}" stroke="${ACCENT}" stroke-width="2"/>
    ${text(48 + i * 66, 110, String(n), 'text-anchor="middle" font-weight="700"')}
  `).join(""), "Five numbered tiles");
}

function statCards() {
  return svg(`
    <rect x="28" y="48" width="140" height="120" rx="16" fill="${SOFT}" stroke="${LINE}"/>
    <rect x="192" y="48" width="140" height="120" rx="16" fill="#fff" stroke="${LINE}"/>
    ${text(98, 108, "2.0%", 'text-anchor="middle" font-weight="700"')}
    ${text(262, 108, "3.0%", 'text-anchor="middle" font-weight="700"')}
    ${muted(98, 136, "year one", 'text-anchor="middle"')}
    ${muted(262, 136, "year two", 'text-anchor="middle"')}
  `, "Inflation at 2.0 percent then 3.0 percent");
}

function twoLines(reveal) {
  const a = [2, 4, 3, 6, 8, 7, 9];
  const b = [3, 5, 4, 7, 8, 6, 9];
  const line = (values, color) => {
    const pts = values.map((v, i) => `${36 + i * 46},${168 - v * 12}`).join(" ");
    return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5"/>`;
  };
  const sun = reveal ? `${text(180, 36, "sunny weather", 'text-anchor="middle" font-weight="700"')}` : "";
  return svg(`
    ${muted(24, 24, "Ice cream and sunburn")}
    ${line(a, ACCENT)}
    ${line(b, "#0F7A4A")}
    ${sun}
  `, "Two series that rise and fall together");
}

function loopDiagram(kind, reveal) {
  if (kind === "cafe") {
    const label = reveal ? "balancing" : "";
    return svg(`
      <rect x="22" y="78" width="88" height="48" rx="12" fill="${SOFT}" stroke="${LINE}"/>
      <rect x="136" y="78" width="88" height="48" rx="12" fill="#fff" stroke="${LINE}"/>
      <rect x="250" y="78" width="88" height="48" rx="12" fill="#fff" stroke="${LINE}"/>
      ${text(66, 107, "popular", 'text-anchor="middle"')}
      ${text(180, 107, "queues", 'text-anchor="middle"')}
      ${text(294, 107, "leave", 'text-anchor="middle"')}
      <path d="M110 102 H136" stroke="${ACCENT}" stroke-width="2"/>
      <path d="M224 102 H250" stroke="${ACCENT}" stroke-width="2"/>
      <path d="M294 126 C294 176, 66 176, 66 126" fill="none" stroke="${ACCENT}" stroke-width="2"/>
      ${text(180, 48, "café queues", 'text-anchor="middle" font-weight="700"')}
      ${label ? text(180, 200, label, 'text-anchor="middle" font-weight="700"') : ""}
    `, "Cafe popularity loop");
  }
  const label = reveal ? "reinforcing" : "";
  return svg(`
    <rect x="36" y="58" width="120" height="52" rx="12" fill="${SOFT}" stroke="${LINE}"/>
    <rect x="204" y="58" width="120" height="52" rx="12" fill="#fff" stroke="${LINE}"/>
    ${text(96, 89, "save more", 'text-anchor="middle"')}
    ${text(264, 89, "interest up", 'text-anchor="middle"')}
    <path d="M156 84 H204" stroke="${ACCENT}" stroke-width="2"/>
    <path d="M264 110 C264 168, 96 168, 96 110" fill="none" stroke="${ACCENT}" stroke-width="2"/>
    ${label ? text(180, 200, label, 'text-anchor="middle" font-weight="700"') : ""}
  `, "Savings and interest loop");
}

function analogyCards() {
  return svg(`
    <rect x="24" y="36" width="148" height="148" rx="16" fill="#fff" stroke="${LINE}"/>
    <rect x="188" y="36" width="148" height="148" rx="16" fill="${SOFT}" stroke="${LINE}"/>
    <polyline points="44,140 78,78 112,108 152,62" fill="none" stroke="${ACCENT}" stroke-width="2.5"/>
    <polyline points="208,140 242,78 276,108 316,62" fill="none" stroke="${ACCENT}" stroke-width="2.5"/>
    ${text(98, 168, "price", 'text-anchor="middle" font-weight="700"')}
    ${text(262, 168, "rumour", 'text-anchor="middle" font-weight="700"')}
  `, "Two similar rise-and-reverse sketches");
}

const BUILDERS = {
  "NUM-01": (reveal) => ({ svg: sequenceTiles(reveal) }),
  "NUM-02": () => ({
    svg: numberTiles(),
    hotspots: [4, 9, 16, 25, 30].map((n, i) => ({ id: String(n), ...pct(22 + i * 66, 68, 52, 72) })),
  }),
  "NUM-04": () => ({ svg: statCards() }),
  "NUM-05": (reveal) => cpiBars(reveal),
  "NUM-06": () => truncatedChart(),
  "NUM-07": () => hospitalTable(),
  "NUM-08": (reveal) => ({ svg: twoLines(reveal) }),
  "NUM-09": () => coffeeDots(),
  "SYS-01": (reveal) => ({ svg: loopDiagram("cafe", reveal) }),
  "SYS-02": (reveal) => ({ svg: loopDiagram("bank", reveal) }),
  "SYS-05": (reveal) => peakLine(reveal),
  "SYS-08": () => ({ svg: analogyCards() }),
  "EVD-04": () => baseRateBars(),
  "EVD-08": (reveal) => salesBars(reveal),
  "SIG-02": () => planeMap(),
  "PPL-02": (reveal) => ({
    svg: svg(`
      ${Array.from({ length: 100 }, (_, i) => {
        const x = 28 + (i % 10) * 30;
        const y = 28 + Math.floor(i / 10) * 18;
        const fill = reveal && i < 54 ? ACCENT : "#E4E0D8";
        return `<circle cx="${x}" cy="${y}" r="6" fill="${fill}"/>`;
      }).join("")}
    `, reveal ? "About 54 of 100 judgements correct" : "One hundred judgement marks"),
  }),
};

function paperCard(label) {
  return {
    svg: svg(`
      <rect x="28" y="36" width="304" height="148" rx="18" fill="#fff" stroke="${LINE}"/>
      <rect x="52" y="62" width="120" height="14" rx="7" fill="${SOFT}"/>
      <rect x="52" y="92" width="220" height="14" rx="7" fill="#EFEAE2"/>
      <rect x="52" y="122" width="176" height="14" rx="7" fill="#EFEAE2"/>
    `, label),
  };
}

export function chartFor(drill, reveal) {
  const build = BUILDERS[drill.id];
  if (build) return build(reveal);
  if (drill && drill.format && drill.format !== "hotspot" && !drill.image) {
    return paperCard("Practice card");
  }
  return null;
}

export function chartHotspots(drill) {
  const built = chartFor(drill, false);
  return built && built.hotspots ? built.hotspots : null;
}
