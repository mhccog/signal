export const AREAS = ["spot", "people", "numbers", "systems", "everyday", "signals"];

/** Old chart and chess reps stay readable so a stored progress file still loads. */
export const LEGACY_AREAS = ["charts", "chess"];
export const STORED_AREAS = AREAS.concat(LEGACY_AREAS);

export const AREA_TITLE = {
  spot: "Spot It",
  people: "People",
  numbers: "Numbers and data",
  systems: "Systems and events",
  everyday: "Everyday patterns",
  signals: "Hidden signals",
};

export const STORAGE_KEY = "signal.progress.v1";

export const PEOPLE_RULE = "People drills are guesses to check, never lie detection.";

export function londonToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(iso, days) {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(earlier, later) {
  const ms = Date.parse(`${later}T12:00:00Z`) - Date.parse(`${earlier}T12:00:00Z`);
  return Math.round(ms / 86400000);
}

export function emptyProgress() {
  return {
    plan_started: null,
    current_level: { spot: 1, people: 1, numbers: 1, systems: 1, everyday: 1, signals: 1 },
    entries: [],
    chunk_list: "",
    more_area: null,
  };
}

export function isRight(value) {
  return value === true;
}

export function levelWindow(entries, area, level) {
  const at = entries.filter((entry) => entry.area === area && entry.level === level).slice(-10);
  const correct = at.filter((entry) => isRight(entry.correct)).length;
  const cues = at.filter((entry) => entry.cues_named === true).length;
  return { at, correct, cues, n: at.length };
}

/** Last 10 at this level: up at >=80% and cues on most, down under 50%. */
export function nextLevel(entries, area, level) {
  const window = levelWindow(entries, area, level);
  const result = {
    level,
    ready: window.n >= 10,
    correct: window.correct,
    cues: window.cues,
    n: window.n,
    reason: "stay",
  };
  if (window.n < 10) return result;
  const rate = window.correct / 10;
  if (rate >= 0.8 && window.cues >= 6 && level < 3) {
    result.level = level + 1;
    result.reason = "up";
  } else if (rate < 0.5 && level > 1) {
    result.level = level - 1;
    result.reason = "down";
  } else if (rate >= 0.8 && window.cues < 6 && level < 3) {
    result.reason = "need-cues";
  }
  return result;
}

export function applyLevel(progress, area) {
  if (!AREAS.includes(area)) {
    return { level: 1, ready: false, correct: 0, cues: 0, n: 0, reason: "stay" };
  }
  const change = nextLevel(progress.entries, area, progress.current_level[area]);
  progress.current_level[area] = change.level;
  return change;
}

export function streak(entries, today) {
  const dates = [...new Set(entries.map((entry) => entry.date))].sort();
  if (!dates.length) return 0;
  const last = dates[dates.length - 1];
  if (daysBetween(last, today) > 1) return 0;
  let count = 1;
  for (let index = dates.length - 1; index > 0; index -= 1) {
    if (daysBetween(dates[index - 1], dates[index]) === 1) count += 1;
    else break;
  }
  return count;
}

export function weekStartMonday(today) {
  const date = new Date(`${today}T12:00:00Z`);
  const weekday = date.getUTCDay();
  const fromMonday = weekday === 0 ? 6 : weekday - 1;
  return addDays(today, -fromMonday);
}

export function accuracy(entries, area, limit) {
  let list = area ? entries.filter((entry) => entry.area === area) : entries.slice();
  if (limit) list = list.slice(-limit);
  const correct = list.filter((entry) => isRight(entry.correct)).length;
  const wrongReason = list.filter((entry) => entry.correct === "right_answer_wrong_reason").length;
  const cues = list.filter((entry) => entry.cues_named === true).length;
  return {
    correct,
    total: list.length,
    rate: list.length ? correct / list.length : null,
    wrongReason,
    cues,
  };
}

export function validateImport(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("That file is not a Signal progress file.");
  }
  if (!Array.isArray(data.entries)) throw new Error("The file needs an entries list.");
  if (data.entries.length > 20000) throw new Error("That file has too many entries.");
  const entries = data.entries.map((entry, index) => {
    const where = `Entry ${index + 1}`;
    if (!entry || typeof entry !== "object") throw new Error(`${where} is not an object.`);
    if (!STORED_AREAS.includes(entry.area)) throw new Error(`${where} has an unknown area.`);
    const level = Number(entry.level);
    if (![1, 2, 3].includes(level)) throw new Error(`${where} has a level outside 1 to 3.`);
    if (entry.correct !== true && entry.correct !== false && entry.correct !== "right_answer_wrong_reason") {
      throw new Error(`${where} has a result Signal does not use.`);
    }
    if (typeof entry.drill_id !== "string" || !entry.drill_id.trim()) {
      throw new Error(`${where} needs a drill id.`);
    }
    if (typeof entry.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
      throw new Error(`${where} needs a YYYY-MM-DD date.`);
    }
    const clean = {
      date: entry.date,
      drill_id: entry.drill_id.trim(),
      area: entry.area,
      level,
      correct: entry.correct,
    };
    if (entry.response_time_seconds != null && entry.response_time_seconds !== "") {
      const seconds = Number(entry.response_time_seconds);
      if (!Number.isFinite(seconds) || seconds < 0 || seconds > 86400) {
        throw new Error(`${where} has a bad time.`);
      }
      clean.response_time_seconds = seconds;
    }
    if (entry.cues_named === true || entry.cues_named === false) clean.cues_named = entry.cues_named;
    if (typeof entry.note === "string" && entry.note.trim()) clean.note = entry.note.trim().slice(0, 500);
    return clean;
  });

  const progress = emptyProgress();
  progress.entries = entries;
  if (data.current_level && typeof data.current_level === "object") {
    for (const area of AREAS) {
      const level = Number(data.current_level[area]);
      if ([1, 2, 3].includes(level)) progress.current_level[area] = level;
    }
  } else {
    const replay = emptyProgress();
    for (const entry of entries) {
      replay.entries.push(entry);
      if (AREAS.includes(entry.area)) applyLevel(replay, entry.area);
    }
    progress.current_level = replay.current_level;
  }
  if (typeof data.plan_started === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.plan_started)) {
    progress.plan_started = data.plan_started;
  }
  if (typeof data.chunk_list === "string") progress.chunk_list = data.chunk_list.slice(0, 4000);
  if (AREAS.includes(data.more_area)) progress.more_area = data.more_area;
  else progress.more_area = null;
  return progress;
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const progress = validateImport(JSON.parse(raw));
    for (const area of AREAS) {
      if (![1, 2, 3].includes(progress.current_level[area])) progress.current_level[area] = 1;
    }
    return progress;
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function resultLabel(correct) {
  if (correct === true) return "Right";
  if (correct === "right_answer_wrong_reason") return "Right answer, wrong reason";
  return "Wrong";
}
