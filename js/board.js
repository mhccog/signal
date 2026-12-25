const PIECES = {
  K: "♔",
  Q: "♕",
  R: "♖",
  B: "♗",
  N: "♘",
  P: "♙",
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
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

export function pieceGlyph(symbol) {
  return PIECES[symbol] || "";
}
