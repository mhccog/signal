const PIECES = {
  K: "K",
  Q: "Q",
  R: "R",
  B: "B",
  N: "N",
  P: "P",
  k: "k",
  q: "q",
  r: "r",
  b: "b",
  n: "n",
  p: "p",
};

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

const PIECE_SHAPES = {
  p: `
    <circle cx="22.5" cy="13.2" r="6.1"/>
    <path d="M16.2 21.6c.2-2.4 2.8-4.2 6.3-4.2s6.1 1.8 6.3 4.2c.2 2.2-1.2 3.5-2.4 4.6 3.1 1.3 5.6 3.6 5.6 6.8H13c0-3.2 2.5-5.5 5.6-6.8-1.2-1.1-2.6-2.4-2.4-4.6z"/>
    <rect x="12.2" y="33.6" width="20.6" height="4.6" rx="1.5"/>
  `,
  r: `
    <path d="M11.4 10.6h5v3.4h3.3v-3.4h5.6v3.4h3.3v-3.4h5v8.6H11.4z"/>
    <path d="M13.6 19.2h17.8v12.2H13.6z"/>
    <rect x="11.2" y="31.6" width="22.6" height="5.2" rx="1.4"/>
  `,
  n: `
    <path d="M14.2 36.6h18.4c.2-3.4-1.2-5.6-3.4-7.2 2.6-1.2 4.4-3.4 4.6-6.4.2-3.4-1.6-6.2-4.6-7.8 1.2-1.6 1.4-3.6.4-5.2-1.6.4-3.2 1.6-4.2 3.2-2.2-1.8-5.2-2.4-8-1.4-1.8.6-3.2 2-4 3.8 2.4.2 4.2 1.4 5.2 3.2-3.6 1.4-6.2 4.4-6.6 8.2-.3 2.6.6 5.2 2.2 7.2z"/>
    <circle class="eye" cx="27.6" cy="16.4" r="1.15" stroke="none"/>
    <path d="M18.4 22.8c1.6-1.4 3.6-1.8 5.4-1.2" fill="none"/>
    <rect x="12.4" y="34.4" width="21.2" height="4.4" rx="1.4"/>
  `,
  b: `
    <circle cx="22.5" cy="10.4" r="2.3"/>
    <path d="M22.5 13.2c-5.8 3.4-8 8.6-8 13 0 3.4 2.8 5.6 8 5.6s8-2.2 8-5.6c0-4.4-2.2-9.6-8-13z"/>
    <path d="M22.5 16.4v9.2" fill="none"/>
    <rect x="13.2" y="32.8" width="18.6" height="4.8" rx="1.4"/>
  `,
  q: `
    <circle cx="11.6" cy="12.4" r="2.15"/>
    <circle cx="17.4" cy="9.6" r="2.15"/>
    <circle cx="22.5" cy="8.6" r="2.25"/>
    <circle cx="27.6" cy="9.6" r="2.15"/>
    <circle cx="33.4" cy="12.4" r="2.15"/>
    <path d="M12.2 14.6 15.4 28.4h14.2L32.8 14.6 28.2 20.2 22.5 13.8 16.8 20.2z"/>
    <path d="M14.6 28.4h15.8v3.4H14.6z"/>
    <rect x="12.4" y="32.4" width="20.2" height="4.8" rx="1.4"/>
  `,
  k: `
    <path d="M21.2 6.2h2.6v3.2h3.1v2.5h-3.1v3.2h-2.6v-3.2h-3.1V9.4h3.1z"/>
    <path d="M13.4 16.2c1.8 1.8 4.2 2.8 9.1 2.8s7.3-1 9.1-2.8l1.6 12.4H11.8z"/>
    <path d="M14.4 28.6h16.2v3.2H14.4z"/>
    <rect x="12.2" y="32.4" width="20.6" height="4.8" rx="1.4"/>
  `,
};

export function parseFen(fen) {
  if (typeof fen !== "string" || !fen.trim()) return null;
  const parts = fen.trim().split(/\s+/);
  const ranks = parts[0].split("/");
  if (ranks.length !== 8) return null;
  const grid = [];
  for (const rank of ranks) {
    const row = [];
    for (const char of rank) {
      if (/[1-8]/.test(char)) {
        for (let i = 0; i < Number(char); i += 1) row.push("");
      } else if (PIECES[char]) {
        row.push(char);
      } else {
        return null;
      }
    }
    if (row.length !== 8) return null;
    grid.push(row);
  }
  const turn = parts[1] === "b" ? "b" : parts[1] === "w" ? "w" : null;
  return { grid, turn };
}

export function fenFromPrompt(prompt) {
  const match = String(prompt || "").match(/FEN:\s*([^\n]+)/);
  return match ? match[1].trim() : null;
}

export function visibleChessPrompt(prompt) {
  const kept = [];
  for (const line of String(prompt || "").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) {
      kept.push("");
      continue;
    }
    if (/^FEN:\s*/i.test(trimmed)) continue;
    if (/^\(UPPERCASE = White/i.test(trimmed)) continue;
    if (/^[1-8](?:\s+[pnbrqkPNBRQK.]){8}$/.test(trimmed)) continue;
    if (/^[a-h](?:\s+[a-h]){7}$/.test(trimmed)) continue;
    if (/^(White|Black) to move\.?$/i.test(trimmed)) continue;
    kept.push(line);
  }
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function pieceMarkup(symbol, x, y, size) {
  const kind = symbol.toLowerCase();
  const shape = PIECE_SHAPES[kind];
  if (!shape) return "";
  const white = symbol === symbol.toUpperCase();
  const fill = white ? "#fffdf8" : "#1c2430";
  const stroke = white ? "#1c2430" : "#f4f7fb";
  const scale = size / 45;
  return `<g class="pc ${white ? "w" : "b"}" transform="translate(${x} ${y}) scale(${scale})" fill="${fill}" stroke="${stroke}" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">${shape}</g>`;
}

export function boardSvg(fen) {
  const parsed = parseFen(fen);
  if (!parsed) return null;
  const flipped = parsed.turn === "b";
  const size = 42;
  const padL = 18;
  const padT = 6;
  const padR = 8;
  const padB = 18;
  const board = size * 8;
  const width = padL + board + padR;
  const height = padT + board + padB;
  const squares = [];
  const pieces = [];
  const coords = [];

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const rankIndex = flipped ? 7 - row : row;
      const fileIndex = flipped ? 7 - col : col;
      const x = padL + col * size;
      const y = padT + row * size;
      const dark = (rankIndex + fileIndex) % 2 === 1;
      squares.push(`<rect class="sq ${dark ? "dark" : "light"}" x="${x}" y="${y}" width="${size}" height="${size}" fill="${dark ? "#c9d8e8" : "#f6f3ec"}"/>`);
      const piece = parsed.grid[rankIndex][fileIndex];
      if (piece) pieces.push(pieceMarkup(piece, x, y, size));
    }
    const rankLabel = flipped ? String(row + 1) : String(8 - row);
    coords.push(`<text class="coord rank" x="${padL - 5}" y="${padT + row * size + size / 2 + 3.5}" text-anchor="end">${rankLabel}</text>`);
  }
  for (let col = 0; col < 8; col += 1) {
    const fileLabel = FILES[flipped ? 7 - col : col];
    coords.push(`<text class="coord file" x="${padL + col * size + size / 2}" y="${padT + board + 13}" text-anchor="middle">${fileLabel}</text>`);
  }

  return `<svg class="chess-svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <rect x="${padL}" y="${padT}" width="${board}" height="${board}" rx="8" fill="#f6f3ec"/>
    ${squares.join("")}
    ${pieces.join("")}
    ${coords.join("")}
  </svg>`;
}

export function pieceGlyph(symbol) {
  return PIECES[symbol] || "";
}
