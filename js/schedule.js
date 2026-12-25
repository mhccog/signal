/** Day labels are the plan table, cell for cell. */
export const SCHEDULE = [
  { day: 1, week: 1, area: "Chess and puzzles", drill: "K1 Five Lichess puzzles (easy)", kind: "types", types: ["K1"], fill: true },
  { day: 2, week: 1, area: "People", drill: "P1 Baseline snapshot", kind: "types", types: ["P1"], fill: true },
  { day: 3, week: 1, area: "Everyday patterns", drill: "E1 Hidden incentives", kind: "types", types: ["E1"], fill: true },
  { day: 4, week: 1, area: "Numbers and data", drill: "N1 What comes next?", kind: "types", types: ["N1"], fill: true },
  { day: 5, week: 1, area: "Systems and events", drill: "S1 Find the loop", kind: "types", types: ["S1"], fill: true },
  { day: 6, week: 1, area: "People", drill: "P2 Spot the shift", kind: "types", types: ["P2"], fill: true },
  { day: 7, week: 1, area: "Weekly review", drill: "see below", kind: "review" },
  { day: 8, week: 2, area: "Chess and puzzles", drill: "K2 Theme sort", kind: "types", types: ["K2"], fill: true },
  { day: 9, week: 2, area: "Hidden signals", drill: "G2 Survivorship bias", kind: "types", types: ["G2"], fill: true },
  { day: 10, week: 2, area: "People", drill: "P3 Cluster or single cue?", kind: "types", types: ["P3"], fill: true },
  { day: 11, week: 2, area: "Review of misses", drill: "redo 5 misses from week 1 (spacing)", kind: "misses" },
  { day: 12, week: 2, area: "Numbers and data", drill: "N3 Trend or noise?", kind: "types", types: ["N3"], fill: true },
  { day: 13, week: 2, area: "Systems and events", drill: "S3 Competing explanations", kind: "types", types: ["S3"], fill: true },
  { day: 14, week: 2, area: "Weekly review", drill: "", kind: "review" },
  { day: 15, week: 3, area: "Mixed", drill: "Interleaved reps across the six areas", kind: "mixed" },
  { day: 16, week: 3, area: "People", drill: "P4 Muted clip", kind: "read", anchor: "p4-muted-clip" },
  { day: 17, week: 3, area: "Everyday patterns", drill: "E3 Anchoring and framing", kind: "types", types: ["E3"], fill: true },
  { day: 18, week: 3, area: "Systems and events", drill: "S2 Same pattern, different field", kind: "types", types: ["S2"], fill: true },
  { day: 19, week: 3, area: "Numbers and data", drill: "N5 Chart lie-detector", kind: "types", types: ["N5"], fill: true },
  { day: 20, week: 3, area: "People / networking", drill: "P5 Networking debrief (real life)", kind: "types", types: ["P5"], fill: true },
  { day: 21, week: 3, area: "Weekly review", drill: "", kind: "review" },
  { day: 22, week: 4, area: "Chess and puzzles", drill: "K5 Woodpecker loop on past misses", kind: "misses", areaFilter: "chess", anchor: "k5-woodpecker-loop" },
  { day: 23, week: 4, area: "Hidden signals", drill: "G1 at L3 (missing expected signs)", kind: "types", types: ["G1"], level: 3 },
  { day: 24, week: 4, area: "People", drill: "P6 Room read in 30 seconds", kind: "read", anchor: "p6-room-read-in-30-seconds" },
  { day: 25, week: 4, area: "Systems and events", drill: "S7 Forecast and score", kind: "read", anchor: "s7-forecast-and-score" },
  { day: 26, week: 4, area: "Numbers and data", drill: "N4 Spot the outlier", kind: "types", types: ["N4"], fill: true },
  { day: 27, week: 4, area: "Mixed review of misses", drill: "all areas", kind: "misses" },
  { day: 28, week: 4, area: "People", drill: 'P2 at L3 ("no real change" cases)', kind: "types", types: ["P2"], level: 3 },
  { day: 29, week: 4, area: "Everyday patterns", drill: "E8 Regression to the mean", kind: "types", types: ["E8"], fill: true },
  { day: 30, week: 4, area: "Final review + re-test", drill: "repeat the baseline drills and compare", kind: "baseline" },
];

export function scheduleDay(day) {
  return SCHEDULE.find((item) => item.day === day) || null;
}

export function calendarDay(planStarted, today) {
  if (!planStarted) return 0;
  const ms = Date.parse(`${today}T12:00:00Z`) - Date.parse(`${planStarted}T12:00:00Z`);
  const diff = Math.round(ms / 86400000);
  if (diff < 0) return 1;
  return diff + 1;
}
