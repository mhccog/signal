import { AREAS, addDays } from "./progress.js";

export function drillTypeCode(drill) {
  const match = String(drill.drill_type || "").match(/^([A-Z]+\d+)/);
  return match ? match[1] : "";
}

export function choiceIsAnswer(choice, answer) {
  return typeof choice === "string" && typeof answer === "string" && choice.startsWith(`${answer})`);
}

/** Missed drills come back after about 1, 3 and 7 days. One later attempt clears every review already due. */
export function dueDrillIds(entries, today) {
  const pending = new Map();
  for (const entry of entries) {
    const dates = pending.get(entry.drill_id) || [];
    const stillDueLater = dates.some((due) => due <= entry.date)
      ? dates.filter((due) => due > entry.date)
      : dates;
    if (entry.correct !== true) {
      for (const gap of [1, 3, 7]) stillDueLater.push(addDays(entry.date, gap));
    }
    pending.set(entry.drill_id, stillDueLater);
  }
  const due = [];
  for (const [id, dates] of pending) {
    if (dates.some((date) => date <= today)) due.push(id);
  }
  return due;
}

function choose(pool, rng) {
  if (!pool.length) return null;
  const index = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[index];
}

function unusedOrAll(pool, excludeIds) {
  const fresh = pool.filter((drill) => !excludeIds.includes(drill.id));
  return fresh.length ? fresh : pool.slice();
}

export function buildBaseline(drills, rng = Math.random) {
  const order = AREAS;
  const used = new Set();
  const queue = [];
  for (let round = 0; round < 2; round += 1) {
    for (const area of order) {
      let pool = drills.filter((drill) => drill.area === area && drill.level === 1 && !used.has(drill.id));
      if (!pool.length) pool = drills.filter((drill) => drill.area === area && !used.has(drill.id));
      const drill = choose(pool, rng);
      if (!drill) continue;
      used.add(drill.id);
      queue.push(drill);
    }
  }
  return queue;
}

export function buildEyeQueue(drills, levels, rng = Math.random) {
  const visualAreas = AREAS.filter((area) => area !== "chess");
  const used = new Set();
  const queue = [];
  const order = visualAreas.slice();
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (const area of order) {
    if (queue.length >= 5) break;
    let pool = drills.filter((drill) => drill.area === area && drill.level === (levels[area] || 1) && !used.has(drill.id));
    if (!pool.length) pool = drills.filter((drill) => drill.area === area && !used.has(drill.id));
    const drill = choose(pool, rng);
    if (!drill) continue;
    used.add(drill.id);
    queue.push(drill);
  }
  return queue;
}

export function buildMissQueue(drills, entries, limit = 5, area = null) {
  const byId = new Map(drills.map((drill) => [drill.id, drill]));
  const ids = [];
  for (let index = entries.length - 1; index >= 0; index -= 1) {
    const entry = entries[index];
    if (area && entry.area !== area) continue;
    if (entry.correct === true) continue;
    if (!ids.includes(entry.drill_id)) ids.push(entry.drill_id);
  }
  return ids.map((id) => byId.get(id)).filter(Boolean).slice(0, limit);
}

export function pickNext({
  drills,
  entries,
  levels,
  spec,
  excludeIds = [],
  today,
  rng = Math.random,
  moreArea = null,
  lastArea = null,
  lastType = null,
  sessionAreas = [],
}) {
  if (spec.kind === "queue") return spec.queue[spec.index] || null;

  const dueIds = new Set(dueDrillIds(entries, today));
  const dueIn = (pool) => pool.filter((drill) => dueIds.has(drill.id) && !excludeIds.includes(drill.id));

  if (spec.kind === "mixed") {
    const dueDrills = drills.filter((drill) => dueIds.has(drill.id) && !excludeIds.includes(drill.id));
    if (dueDrills.length) {
      const otherArea = dueDrills.filter((drill) => drill.area !== lastArea);
      return choose(otherArea.length ? otherArea : dueDrills, rng);
    }
    const areas = AREAS;
    const counts = Object.fromEntries(areas.map((area) => [area, 0]));
    sessionAreas.forEach((area) => {
      if (counts[area] != null) counts[area] += 1;
    });
    const weight = (area) => (moreArea === area ? 2 : 1);
    let candidates = areas.filter((area) => area !== lastArea);
    if (!candidates.length) candidates = areas.slice();
    candidates.sort((a, b) => counts[a] / weight(a) - counts[b] / weight(b));
    const best = counts[candidates[0]] / weight(candidates[0]);
    const tied = candidates.filter((area) => counts[area] / weight(area) === best);
    const area = tied[Math.floor(rng() * tied.length)];
    let pool = drills.filter((drill) => drill.area === area && drill.level === levels[area]);
    if (!pool.length) pool = drills.filter((drill) => drill.area === area);
    const due = dueIn(pool);
    if (due.length) return choose(due, rng);
    let fresh = unusedOrAll(pool, excludeIds);
    if (lastType) {
      const other = fresh.filter((drill) => drillTypeCode(drill) !== lastType);
      if (other.length) fresh = other;
    }
    return choose(fresh, rng);
  }

  if (spec.kind === "area") {
    let pool = drills.filter((drill) => drill.area === spec.area && drill.level === levels[spec.area]);
    if (!pool.length) pool = drills.filter((drill) => drill.area === spec.area);
    const due = dueIn(pool);
    if (due.length) return choose(due, rng);
    let fresh = unusedOrAll(pool, excludeIds);
    if (lastType) {
      const other = fresh.filter((drill) => drillTypeCode(drill) !== lastType);
      if (other.length) fresh = other;
    }
    return choose(fresh, rng);
  }

  if (spec.kind === "types") {
    let primary = drills.filter((drill) => spec.types.includes(drillTypeCode(drill)));
    if (spec.level != null) {
      const atLevel = primary.filter((drill) => drill.level === spec.level);
      if (atLevel.length) primary = atLevel;
    }
    if (!primary.length) return null;
    const due = dueIn(primary);
    if (due.length && !(spec.types.length > 1 && lastType && due.every((drill) => drillTypeCode(drill) === lastType))) {
      const altDue = spec.types.length > 1 && lastType
        ? due.filter((drill) => drillTypeCode(drill) !== lastType)
        : due;
      return choose(altDue.length ? altDue : due, rng);
    }
    let pool = unusedOrAll(primary, excludeIds);
    if (pool.every((drill) => excludeIds.includes(drill.id)) && spec.fill) {
      const areas = new Set(primary.map((drill) => drill.area));
      const extra = drills.filter((drill) => {
        if (!areas.has(drill.area)) return false;
        if (primary.some((item) => item.id === drill.id)) return false;
        const level = spec.level != null ? spec.level : levels[drill.area];
        return drill.level === level;
      });
      if (extra.length) pool = unusedOrAll(extra, excludeIds);
    }
    if (spec.types.length > 1 && lastType) {
      const other = pool.filter((drill) => drillTypeCode(drill) !== lastType);
      if (other.length) pool = other;
    }
    return choose(pool, rng);
  }

  return null;
}
