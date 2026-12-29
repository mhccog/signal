const INK = "#1D1D1F";
const MUTED = "#6E6E73";
const ACCENT = "#1F5A9A";
const SOFT = "#E7F0F8";
const LIGHT = "#F6F3EC";
const SLATE = "#C9D8E8";
const GOOD = "#0F7A4A";
const BAD = "#A33B32";

function svg(body, label) {
  return `<svg viewBox="0 0 320 168" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

function text(x, y, value, extra = "") {
  return `<text x="${x}" y="${y}" fill="${INK}" font-size="13" font-family="-apple-system,BlinkMacSystemFont,sans-serif" ${extra}>${value}</text>`;
}

function muted(x, y, value, extra = "") {
  return `<text x="${x}" y="${y}" fill="${MUTED}" font-size="12" font-family="-apple-system,BlinkMacSystemFont,sans-serif" ${extra}>${value}</text>`;
}

function person(x, y, fill = ACCENT) {
  return `<g>
    <circle cx="${x}" cy="${y - 1}" r="11" fill="${fill}"/>
    <path d="M${x - 6} ${y + 9}c1-4 3-6 6-6s5 2 6 6" fill="${fill}"/>
    <path d="M${x - 20} ${y + 38}c2-16 9-23 20-23s18 7 20 23" fill="${fill}"/>
    <circle cx="${x - 4}" cy="${y - 2}" r="1.6" fill="#fff"/>
    <circle cx="${x + 4}" cy="${y - 2}" r="1.6" fill="#fff"/>
  </g>`;
}

function card(x, y, w, h, fill = "#fff") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="rgba(31,90,154,.18)"/>`;
}

function arrow(x1, y1, x2, y2, color = ACCENT) {
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="2" fill="none" marker-end="url(#arr)"/>`;
}

const DEFS = `<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${ACCENT}"/></marker></defs>`;

function spark(values, x, y, w, h, color = ACCENT) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((value, index) => {
    const px = x + (index / (values.length - 1)) * w;
    const py = y + h - ((value - min) / span) * h;
    return `${px},${py}`;
  });
  return `<polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const VISUALS = {
  "PPL-01": () => svg(`
    ${card(16, 18, 288, 132, SOFT)}
    ${person(160, 62)}
    ${muted(160, 132, "one person, this moment", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="16" y="18" width="288" height="132" rx="12"/></g>
  `, "A person standing in an ordinary moment"),

  "PPL-02": () => svg(`
    ${card(20, 36, 280, 96, SOFT)}
    ${text(160, 68, "Untrained lie calls", 'text-anchor="middle" font-weight="700"')}
    <rect x="48" y="84" width="224" height="18" rx="9" fill="#D4E4F2"/>
    ${muted(48, 124, "0%", "")}
    ${muted(272, 124, "100%", 'text-anchor="end"')}
    ${text(160, 148, "how often they were right", 'text-anchor="middle"')}
  `, "An unlabelled accuracy bar for untrained lie calls"),

  "PPL-03": () => svg(`
    ${card(16, 24, 88, 120)}
    ${card(116, 24, 88, 120)}
    ${card(216, 24, 88, 120)}
    ${text(60, 78, "gaze", 'text-anchor="middle" font-weight="700"')}
    ${text(160, 78, "fidget", 'text-anchor="middle" font-weight="700"')}
    ${text(260, 78, "detail", 'text-anchor="middle" font-weight="700"')}
    ${muted(60, 108, "look away", 'text-anchor="middle"')}
    ${muted(160, 108, "restless", 'text-anchor="middle"')}
    ${muted(260, 108, "the story", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="216" y="24" width="88" height="120" rx="12"/></g>
  `, "Three ways of checking a claim"),

  "PPL-04": () => svg(`
    ${card(16, 28, 288, 112, SOFT)}
    ${person(108, 62)}
    ${person(212, 62, SLATE)}
    ${muted(160, 128, "a new contact, one conversation", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="16" y="28" width="288" height="112" rx="12"/></g>
  `, "Two people in one conversation"),

  "PPL-05": () => svg(`
    ${card(16, 22, 136, 124, SOFT)}
    ${card(168, 22, 136, 124)}
    ${person(84, 58, ACCENT)}
    ${person(236, 62, SLATE)}
    ${text(84, 128, "Morning", 'text-anchor="middle" font-weight="700"')}
    ${text(236, 128, "After the news", 'text-anchor="middle" font-weight="700"')}
    <g class="cue"><rect class="cue-ring" x="168" y="22" width="136" height="124" rx="12"/></g>
  `, "The same colleague in the morning and after the news"),

  "PPL-06": () => svg(`
    ${card(20, 22, 280, 124, SOFT)}
    ${person(160, 58)}
    ${text(160, 128, "arms crossed, one moment", 'text-anchor="middle"')}
  `, "Crossed arms with several ordinary causes"),

  "PPL-07": () => svg(`
    ${card(16, 28, 288, 112)}
    ${text(160, 56, "Video call after the budget question", 'text-anchor="middle" font-weight="700"')}
    ${muted(160, 86, "shorter answers · looking away", 'text-anchor="middle"')}
    ${text(160, 116, "after the budget question", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="16" y="28" width="288" height="112" rx="12"/></g>
  `, "Video-call change with several possible reasons"),

  "PPL-08": () => svg(`
    ${card(16, 18, 288, 132, SOFT)}
    ${person(78, 64, SLATE)}
    ${person(168, 58, ACCENT)}
    ${person(214, 58, ACCENT)}
    ${person(258, 58, ACCENT)}
    ${muted(78, 128, "edge", 'text-anchor="middle"')}
    ${muted(214, 128, "groups", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="40" y="28" width="76" height="100" rx="12"/></g>
  `, "Someone standing alone at the edge of a gathering"),

  "NUM-01": () => svg(`
    ${[2, 3, 5, 9, 17].map((n, i) => `
      <circle cx="${36 + i * 50}" cy="78" r="22" fill="${SOFT}" stroke="${ACCENT}" stroke-width="2"/>
      ${text(36 + i * 50, 83, String(n), 'text-anchor="middle" font-weight="700"')}
    `).join("")}
    <circle cx="286" cy="78" r="22" fill="#fff" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 3"/>
    ${text(286, 83, "?", 'text-anchor="middle" font-weight="700"')}
  `, "Number sequence ending in a question mark"),

  "NUM-02": () => svg(`
    ${[4, 9, 16, 25, 30].map((n, i) => `
      <rect x="${22 + i * 58}" y="48" width="48" height="64" rx="12" fill="${SOFT}" stroke="${ACCENT}" stroke-width="2"/>
      ${text(46 + i * 58, 86, String(n), 'text-anchor="middle" font-weight="700"')}
    `).join("")}
    <g class="cue"><rect class="cue-ring" x="250" y="44" width="56" height="72" rx="14"/></g>
  `, "Five numbered tiles"),

  "NUM-03": () => svg(`
    ${[["£100", 70], ["£150", 118], ["?", 52]].map((item, i) => `
      <rect x="${48 + i * 90}" y="${140 - item[1]}" width="52" height="${item[1]}" rx="8" fill="${i === 2 ? ACCENT : SLATE}"/>
      ${text(74 + i * 90, 156, item[0], 'text-anchor="middle"')}
    `).join("")}
    <g class="cue"><rect class="cue-ring" x="222" y="82" width="64" height="62" rx="10"/></g>
  `, "Price rise then a larger percentage fall"),

  "NUM-04": () => svg(`
    ${card(20, 30, 130, 108, SOFT)}
    ${card(170, 30, 130, 108)}
    ${text(85, 62, "2.0%", 'text-anchor="middle" font-weight="700"')}
    ${text(235, 62, "3.0%", 'text-anchor="middle" font-weight="700"')}
    ${muted(85, 96, "year one", 'text-anchor="middle"')}
    ${muted(235, 96, "year two", 'text-anchor="middle"')}
    ${muted(160, 156, "same measure, two years", 'text-anchor="middle"')}
  `, "Inflation at 2.0 percent then 3.0 percent"),

  "NUM-05": () => svg(`
    ${spark([1.8, 0.9, 2.6, 9.1, 7.3, 2.5, 3.4], 28, 28, 264, 96)}
    <circle class="cue" cx="160" cy="28" r="6" fill="${BAD}"/>
    ${muted(28, 148, "2019", "")}
    ${muted(292, 148, "2025", 'text-anchor="end"')}
    ${text(160, 22, "UK CPI inflation", 'text-anchor="middle"')}
  `, "Inflation sparkline from 2019 to 2025"),

  "NUM-06": () => svg(`
    <line x1="46" y1="24" x2="46" y2="132" stroke="${MUTED}"/>
    <line x1="46" y1="132" x2="292" y2="132" stroke="${MUTED}"/>
    ${muted(40, 36, "84", 'text-anchor="end"')}
    ${muted(40, 132, "80", 'text-anchor="end"')}
    <rect x="92" y="108" width="56" height="24" rx="6" fill="${SLATE}"/>
    <rect x="188" y="36" width="56" height="96" rx="6" fill="${ACCENT}"/>
    ${text(120, 150, "81%", 'text-anchor="middle"')}
    ${text(216, 150, "84%", 'text-anchor="middle"')}
    ${text(250, 28, "score", 'text-anchor="end"')}
  `, "Bar chart comparing 81 percent and 84 percent"),

  "NUM-07": () => svg(`
    ${card(16, 24, 140, 120)}
    ${card(164, 24, 140, 120, SOFT)}
    ${text(86, 48, "Hospital A", 'text-anchor="middle" font-weight="700"')}
    ${text(234, 48, "Hospital B", 'text-anchor="middle" font-weight="700"')}
    ${muted(86, 76, "routine 90%", 'text-anchor="middle"')}
    ${muted(86, 96, "serious 70%", 'text-anchor="middle"')}
    ${muted(234, 76, "routine 95%", 'text-anchor="middle"')}
    ${muted(234, 96, "serious 75%", 'text-anchor="middle"')}
    ${text(86, 124, "overall 84%", 'text-anchor="middle"')}
    ${text(234, 124, "overall 79%", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="16" y="24" width="288" height="120" rx="12"/></g>
  `, "Simpson paradox hospital comparison"),

  "NUM-08": () => svg(`
    ${spark([2, 4, 3, 6, 8, 7, 9], 28, 36, 264, 70, ACCENT)}
    ${spark([3, 5, 4, 7, 8, 6, 9], 28, 48, 264, 70, GOOD)}
    ${text(160, 28, "ice cream and sunburn", 'text-anchor="middle"')}
    ${muted(160, 148, "both rise and fall together", 'text-anchor="middle"')}
    <g class="cue"><circle class="cue-ring" cx="160" cy="78" r="46"/></g>
  `, "Two rising series that may share a cause"),

  "NUM-09": () => svg(`
    <line x1="28" y1="132" x2="300" y2="132" stroke="${MUTED}"/>
    ${[48, 52, 50, 47, 51, 95, 49, 53].map((n, i) => {
      const x = 44 + i * 32;
      const y = 132 - (n - 40) * 1.5;
      return `<circle cx="${x}" cy="${y}" r="5" fill="${ACCENT}"/>${n === 95 ? `<circle class="cue" cx="${x}" cy="${y}" r="11" fill="none" stroke="${ACCENT}" stroke-width="2"/>` : ""}`;
    }).join("")}
    ${text(204, 28, "daily coffees", 'text-anchor="middle"')}
  `, "Daily coffee counts"),

  "SYS-01": () => svg(`
    ${DEFS}
    ${card(18, 58, 78, 44, SOFT)}${text(57, 85, "popular", 'text-anchor="middle"')}
    ${card(121, 58, 78, 44)}${text(160, 85, "queues", 'text-anchor="middle"')}
    ${card(224, 58, 78, 44)}${text(263, 85, "leave", 'text-anchor="middle"')}
    ${arrow(96, 80, 121, 80)}
    ${arrow(199, 80, 224, 80)}
    <path d="M263 102 C263 140, 57 140, 57 102" fill="none" stroke="${ACCENT}" stroke-width="2"/>
    ${text(160, 36, "café queues", 'text-anchor="middle" font-weight="700"')}
    <g class="cue"><rect class="cue-ring" x="12" y="48" width="296" height="100" rx="14"/></g>
  `, "Cafe popularity balancing loop"),

  "SYS-02": () => svg(`
    ${DEFS}
    ${card(28, 36, 110, 44, SOFT)}${text(83, 63, "save more", 'text-anchor="middle"')}
    ${card(182, 36, 110, 44)}${text(237, 63, "interest up", 'text-anchor="middle"')}
    ${arrow(138, 58, 182, 58)}
    <path d="M237 80 C237 128, 83 128, 83 80" fill="none" stroke="${ACCENT}" stroke-width="2"/>
    ${text(160, 156, "savings and interest", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="20" y="28" width="280" height="112" rx="14"/></g>
  `, "Bank savings reinforcing loop"),

  "SYS-03": () => svg(`
    ${DEFS}
    ${card(18, 40, 80, 44)}${text(58, 67, "turn hot", 'text-anchor="middle"')}
    ${card(120, 40, 80, 44, SOFT)}${text(160, 67, "delay", 'text-anchor="middle"')}
    ${card(222, 40, 80, 44)}${text(262, 67, "too hot", 'text-anchor="middle"')}
    ${arrow(98, 62, 120, 62)}
    ${arrow(200, 62, 222, 62)}
    ${text(160, 120, "the water changes after a pause", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="120" y="40" width="80" height="44" rx="12"/></g>
  `, "Shower delay causing overshoot"),

  "SYS-04": () => svg(`
    ${card(16, 28, 92, 112)}
    ${card(114, 28, 92, 112, SOFT)}
    ${card(212, 28, 92, 112, SOFT)}
    ${text(62, 58, "thermostat", 'text-anchor="middle" font-weight="700"')}
    ${text(160, 58, "interest", 'text-anchor="middle" font-weight="700"')}
    ${text(258, 58, "applause", 'text-anchor="middle" font-weight="700"')}
    ${muted(62, 96, "one loop", 'text-anchor="middle"')}
    ${muted(160, 96, "one loop", 'text-anchor="middle"')}
    ${muted(258, 96, "one loop", 'text-anchor="middle"')}
  `, "Three loops to classify"),

  "SYS-05": () => svg(`
    ${spark([1.8, 0.9, 2.6, 9.1, 7.3, 2.5, 3.4], 28, 32, 264, 90)}
    <line x1="28" y1="108" x2="292" y2="108" stroke="${GOOD}" stroke-dasharray="4 3"/>
    ${muted(292, 104, "2% target", 'text-anchor="end"')}
    <circle class="cue" cx="160" cy="32" r="6" fill="${BAD}"/>
  `, "Inflation cycle against the 2 percent target"),

  "SYS-06": () => svg(`
    ${card(16, 28, 92, 112)}
    ${card(114, 28, 92, 112)}
    ${card(212, 28, 92, 112, SOFT)}
    ${text(62, 70, "season?", 'text-anchor="middle"')}
    ${text(160, 70, "rival?", 'text-anchor="middle"')}
    ${text(258, 70, "price?", 'text-anchor="middle"')}
    ${muted(160, 156, "sales fell", 'text-anchor="middle"')}
  `, "Three competing explanations for a sales dip"),

  "SYS-07": () => svg(`
    ${DEFS}
    ${card(18, 28, 88, 40, SOFT)}${text(62, 53, "new road", 'text-anchor="middle"')}
    ${card(116, 28, 88, 40)}${text(160, 53, "easier", 'text-anchor="middle"')}
    ${card(214, 28, 88, 40)}${text(258, 53, "more cars", 'text-anchor="middle"')}
    ${arrow(106, 48, 116, 48)}
    ${arrow(204, 48, 214, 48)}
    ${card(70, 96, 180, 40)}${text(160, 121, "congestion returns", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="70" y="96" width="180" height="40" rx="12"/></g>
  `, "Induced demand after a new road"),

  "SYS-08": () => svg(`
    ${card(16, 36, 130, 96, SOFT)}
    ${card(174, 36, 130, 96)}
    ${text(81, 78, "pattern A", 'text-anchor="middle" font-weight="700"')}
    ${text(239, 78, "pattern B", 'text-anchor="middle" font-weight="700"')}
    ${muted(160, 152, "same shape, two fields", 'text-anchor="middle"')}
  `, "Same pattern in two different fields"),

  "EVD-01": () => svg(`
    ${DEFS}
    ${card(18, 48, 84, 52)}${text(60, 78, "you say yes", 'text-anchor="middle"')}
    ${card(118, 48, 84, 52, SOFT)}${text(160, 78, "repair sold", 'text-anchor="middle"')}
    ${card(218, 48, 84, 52)}${text(260, 78, "bonus paid", 'text-anchor="middle"')}
    ${arrow(102, 74, 118, 74)}
    ${arrow(202, 74, 218, 74)}
    ${text(160, 132, "a repair is recommended", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="218" y="48" width="84" height="52" rx="12"/></g>
  `, "Incentive flow from yes to bonus"),

  "EVD-02": () => svg(`
    ${card(20, 36, 130, 96)}
    ${card(170, 36, 130, 96, SOFT)}
    ${text(85, 70, "£60 spent", 'text-anchor="middle" font-weight="700"')}
    ${muted(85, 98, "course fee", 'text-anchor="middle"')}
    ${text(235, 70, "hours left", 'text-anchor="middle" font-weight="700"')}
    ${muted(235, 98, "still ahead", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="170" y="36" width="130" height="96" rx="12"/></g>
  `, "Sunk cost versus remaining hours"),

  "EVD-03": () => svg(`
    ${card(16, 28, 140, 112, SOFT)}
    ${card(164, 28, 140, 112)}
    ${text(86, 62, "90% fat free", 'text-anchor="middle" font-weight="700"')}
    ${text(234, 62, "10% fat", 'text-anchor="middle" font-weight="700"')}
    ${muted(86, 96, "front label", 'text-anchor="middle"')}
    ${muted(234, 96, "side label", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="16" y="28" width="288" height="112" rx="12"/></g>
  `, "Two labels framing the same yoghurt"),

  "EVD-04": () => svg(`
    ${text(160, 28, "1000 businesses · 10 exceptional", 'text-anchor="middle"')}
    <rect x="28" y="48" width="264" height="22" rx="8" fill="${SLATE}"/>
    <rect x="28" y="84" width="22" height="22" rx="6" fill="${ACCENT}"/>
    <rect class="cue" x="56" y="84" width="236" height="22" rx="6" fill="#FDEEEE"/>
    ${muted(160, 132, "10 exceptional of 1,000", 'text-anchor="middle"')}
    ${text(160, 154, "guide marks some top pick", 'text-anchor="middle"')}
  `, "A rare exceptional group beside a wider marked group"),

  "EVD-05": () => svg(`
    ${card(16, 28, 288, 48, SOFT)}
    ${text(160, 57, "Are you thinking of selling?", 'text-anchor="middle"')}
    ${card(16, 88, 288, 48)}
    ${text(160, 117, "Have you seen the new bakery?", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="16" y="88" width="288" height="48" rx="12"/></g>
  `, "Question asked and a changed subject"),

  "EVD-06": () => svg(`
    ${["oat milk ×3", "card machine down", "lunch deal gone"].map((label, i) => `
      ${card(20, 18 + i * 48, 280, 40, SOFT)}
      ${text(160, 43 + i * 48, label, 'text-anchor="middle"')}
    `).join("")}
    <g class="cue"><rect class="cue-ring" x="16" y="14" width="288" height="140" rx="14"/></g>
  `, "Repeated cafe friction points"),

  "EVD-07": () => svg(`
    ${card(16, 36, 140, 96)}
    ${card(164, 36, 140, 96, SOFT)}
    ${text(86, 72, "4pm deadline", 'text-anchor="middle" font-weight="700"')}
    ${text(234, 72, "rival at 6", 'text-anchor="middle" font-weight="700"')}
    ${muted(160, 152, "cash today", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="16" y="36" width="288" height="96" rx="12"/></g>
  `, "Deadline and rival buyer pressure"),

  "EVD-08": () => svg(`
    ${spark([5, 5.2, 4.8, 5.1, 8.6, 6.1, 5.3], 28, 28, 264, 96)}
    <circle class="cue" cx="193" cy="28" r="6" fill="${BAD}"/>
    ${muted(160, 148, "weekly sales", 'text-anchor="middle"')}
  `, "Regression to the mean after a peak week"),

  "SIG-01": () => svg(`
    ${card(20, 28, 280, 112, SOFT)}
    ${text(160, 62, "Night · horse taken", 'text-anchor="middle" font-weight="700"')}
    ${text(160, 96, "the dog did not bark", 'text-anchor="middle"')}
    ${muted(160, 122, "what should have happened?", 'text-anchor="middle"')}
    <g class="cue"><circle class="cue-ring" cx="160" cy="92" r="34"/></g>
  `, "Missing bark as the curious incident"),

  "SIG-02": () => svg(`
    <ellipse cx="160" cy="86" rx="28" ry="62" fill="${SLATE}" stroke="${ACCENT}"/>
    <rect x="70" y="70" width="180" height="28" rx="10" fill="${LIGHT}" stroke="${ACCENT}"/>
    <circle cx="160" cy="36" r="12" fill="#fff" stroke="${ACCENT}"/>
    ${[[92, 78], [118, 84], [206, 80], [232, 76], [150, 128], [172, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${BAD}"/>`).join("")}
    <circle class="cue" cx="160" cy="36" r="16" fill="none" stroke="${ACCENT}" stroke-dasharray="3 2"/>
    <circle class="cue" cx="160" cy="86" r="14" fill="none" stroke="${ACCENT}" stroke-dasharray="3 2"/>
    ${muted(160, 160, "hits marked on returning planes", 'text-anchor="middle"')}
  `, "Hit marks on a plane that came back"),

  "SIG-03": () => svg(`
    ${card(16, 28, 140, 112)}
    ${card(164, 28, 140, 112, SOFT)}
    ${text(86, 62, "said", 'text-anchor="middle" font-weight="700"')}
    ${text(234, 62, "seen", 'text-anchor="middle" font-weight="700"')}
    ${muted(86, 96, "my car, years old", 'text-anchor="middle"')}
    ${muted(234, 90, "spotless · dealer tag", 'text-anchor="middle"')}
    ${muted(234, 110, "ash on the seat", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="164" y="28" width="140" height="112" rx="12"/></g>
  `, "Claim versus details that do not match"),

  "SIG-04": () => svg(`
    ${["clearance", "lease", "coffee van"].map((label, i) => `
      <rect x="${28 + i * 96}" y="48" width="80" height="72" rx="10" fill="${i === 2 ? SOFT : LIGHT}" stroke="${ACCENT}"/>
      ${text(68 + i * 96, 88, label, 'text-anchor="middle"')}
    `).join("")}
    ${muted(160, 148, "three small changes, same street", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="20" y="40" width="280" height="88" rx="12"/></g>
  `, "High street anomaly grid"),

  "SIG-05": () => svg(`
    <circle cx="70" cy="70" r="16" fill="${ACCENT}"/>
    <circle cx="108" cy="48" r="12" fill="${SLATE}"/>
    <circle cx="108" cy="96" r="12" fill="${SLATE}"/>
    <circle cx="250" cy="70" r="16" fill="${ACCENT}"/>
    <circle cx="212" cy="48" r="12" fill="${SLATE}"/>
    <circle cx="212" cy="96" r="12" fill="${SLATE}"/>
    <path d="M86 70 H96 M108 60 V84" stroke="${ACCENT}" stroke-width="2"/>
    <path d="M234 70 H224 M212 60 V84" stroke="${ACCENT}" stroke-width="2"/>
    <path class="cue" d="M124 70 H196" stroke="${ACCENT}" stroke-width="2.4" stroke-dasharray="5 4"/>
    ${muted(160, 140, "two groups, a gap between them", 'text-anchor="middle"')}
  `, "Two groups with a gap between them"),

  "SIG-06": () => svg(`
    ${card(24, 40, 124, 88)}
    ${card(172, 40, 124, 88, SOFT)}
    ${text(86, 78, "one day", 'text-anchor="middle" font-weight="700"')}
    ${muted(86, 104, "your cost", 'text-anchor="middle"')}
    ${text(234, 78, "?", 'text-anchor="middle" font-weight="700"')}
    ${muted(234, 104, "what might come back", 'text-anchor="middle"')}
    ${muted(160, 24, "one Saturday table", 'text-anchor="middle"')}
  `, "Asymmetric payoff bars"),

  "SIG-07": () => svg(`
    ${card(16, 36, 140, 96, SOFT)}
    ${card(164, 36, 140, 96)}
    ${text(86, 78, "the claim", 'text-anchor="middle" font-weight="700"')}
    ${text(234, 78, "who counted?", 'text-anchor="middle" font-weight="700"')}
    ${muted(86, 104, "90%", 'text-anchor="middle"')}
    ${muted(234, 104, "the rest", 'text-anchor="middle"')}
    <g class="cue"><rect class="cue-ring" x="164" y="36" width="140" height="96" rx="12"/></g>
  `, "Success story with the missing failures"),

  "SIG-08": () => svg(`
    ${[1, 2, 3, 4, 5].map((n) => `
      <rect x="${22 + (n - 1) * 40}" y="48" width="32" height="44" rx="6" fill="${SOFT}" stroke="${ACCENT}"/>
      ${muted(38 + (n - 1) * 40, 74, "list", 'text-anchor="middle"')}
    `).join("")}
    <rect x="222" y="48" width="72" height="44" rx="6" fill="#fff" stroke="${BAD}" stroke-dasharray="4 3"/>
    ${text(258, 74, "?", 'text-anchor="middle"')}
    ${muted(160, 128, "five Decembers, then this year", 'text-anchor="middle"')}
  `, "Expected Christmas list missing this year"),
};

import { createdScene } from "./scenes.js";
import { chartFor } from "./charts.js";

export function visualFor(drill, reveal = false) {
  if (!drill) return null;
  const chart = chartFor(drill, reveal);
  if (chart && chart.svg && !drill.image) {
    return { svg: chart.svg, caption: "" };
  }
  if (drill.format && drill.format !== "hotspot" && !(drill.image && drill.image.src)) {
    return chart && chart.svg ? { svg: chart.svg, caption: "" } : null;
  }
  if (drill.image && drill.image.src) {
    return {
      photo: {
        src: drill.image.src,
        alt: drill.image.alt || "Scene to inspect",
        ...(drill.photo || {}),
      },
      caption: "",
    };
  }
  if (drill.photo && drill.photo.src) {
    return { photo: drill.photo, caption: "" };
  }
  if (drill.scene) {
    const svg = createdScene(drill.scene);
    if (svg) return { svg, caption: "" };
  }
  const draw = VISUALS[drill.id];
  if (!draw) return null;
  return { svg: draw(), caption: "" };
}

export function hasVisual(drill) {
  return Boolean(visualFor(drill));
}
