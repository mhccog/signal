import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { hasVisual, visualFor } from "../js/visuals.js";
import {
  AREAS,
  AREA_TITLE,
  PEOPLE_RULE,
  accuracy,
  addDays,
  applyLevel,
  daysBetween,
  emptyProgress,
  nextLevel,
  streak,
  validateImport,
} from "../js/progress.js";
import { buildBaseline, buildEyeQueue, buildMissQueue, choiceIsAnswer, drillTypeCode, dueDrillIds, pickNext } from "../js/select.js";
import { SCHEDULE, scheduleDay } from "../js/schedule.js";

const bank = JSON.parse(readFileSync(new URL("../data/drills.json", import.meta.url)));
const schema = JSON.parse(readFileSync(new URL("../data/progress.json", import.meta.url)));

function rep(partial) {
  return {
    date: "2026-12-16",
    drill_id: "X",
    area: "people",
    level: 1,
    correct: true,
    cues_named: true,
    ...partial,
  };
}

function reps(count, partial) {
  return Array.from({ length: count }, () => rep(partial));
}

test("bank is the 61-drill source", () => {
  assert.equal(bank.drills.length, 61);
  assert.deepEqual(AREAS, ["spot", "people", "numbers", "systems", "everyday", "signals"]);
  assert.deepEqual(Object.keys(bank.areas), AREAS);
  assert.equal(bank.areas.charts, undefined);
  assert.equal(bank.areas.chess, undefined);
  assert.deepEqual(bank.counts, {
    spot: 20,
    people: 8,
    numbers: 9,
    systems: 8,
    everyday: 8,
    signals: 8,
  });
  assert.equal(AREA_TITLE.spot, "Spot It");
  assert.equal(AREA_TITLE.everyday, "Everyday patterns");
  assert.equal(AREA_TITLE.signals, "Hidden signals");
  assert.equal(AREA_TITLE.charts, undefined);
  assert.equal(AREA_TITLE.chess, undefined);
  assert.equal(bank.rules[0], PEOPLE_RULE);
  assert.equal(schema.entries.length, 0);
  assert.match(schema.entry_schema.area, /spot/);
  assert.match(schema.entry_schema.area, /everyday/);
  assert.match(schema.entry_schema.area, /signals/);
  assert.doesNotMatch(schema.entry_schema.area, /people \| charts/);
  assert.equal(schema.current_level.spot, 1);
  assert.equal(schema.current_level.everyday, 1);
  assert.equal(schema.current_level.signals, 1);
  assert.equal(schema.current_level.charts, undefined);
  assert.equal(schema.current_level.chess, undefined);
  assert.deepEqual(emptyProgress().current_level, schema.current_level);
  const ids = bank.drills.map((drill) => drill.id);
  assert.equal(new Set(ids).size, 61);
  assert.equal(bank.drills.filter((drill) => drill.area === "charts" || drill.id.startsWith("CHT-")).length, 0);
  assert.equal(bank.drills.filter((drill) => drill.area === "chess" || drill.id.startsWith("CHS-")).length, 0);
  for (const area of AREAS) {
    const drills = bank.drills.filter((drill) => drill.area === area);
    assert.equal(drills.length, bank.counts[area], area);
    assert.ok(drills.some((drill) => drill.level === 1), `${area} needs a level 1 drill`);
    assert.ok(drills.some((drill) => drill.level === 2), `${area} needs a level 2 drill`);
    assert.ok(drills.some((drill) => drill.level === 3), `${area} needs a level 3 drill`);
  }
  assert.ok(bank.drills.some((drill) => drill.id === "EVD-01"));
  assert.ok(bank.drills.some((drill) => drill.id === "SIG-01"));
  assert.ok(bank.drills.some((drill) => drill.id === "SPT-01"));
});

test("every drill can be answered as written", () => {
  for (const drill of bank.drills) {
    assert.ok(drill.prompt.trim());
    assert.ok(String(drill.answer).trim());
    assert.ok(drill.explanation.trim());
    assert.ok([1, 2, 3].includes(drill.level));
    if (drill.format === "pick_option") {
      assert.ok(Array.isArray(drill.options) && drill.options.length >= 2, drill.id);
      assert.ok(drill.options.some((option) => option.id === drill.answer), drill.id);
    } else if (drill.format === "sort_groups") {
      assert.ok(drill.items.length >= 2 && drill.groups.length >= 2, drill.id);
    } else if (drill.format === "order_steps") {
      assert.deepEqual([...drill.answer].sort(), drill.items.map((item) => item.id).sort(), drill.id);
    } else if (drill.format === "tap_phrase") {
      assert.ok(drill.lines || drill.message || drill.quote, drill.id);
    } else if (["hotspot", "tap_region", "tap_regions_multi", "pick_panel", "tap_chart_element"].includes(drill.format)) {
      assert.ok(Array.isArray(drill.hotspots), drill.id);
      if (drill.nothing) {
        assert.equal(drill.answer, "nothing", drill.id);
      } else {
        assert.ok(drill.hotspots.length >= 1, drill.id);
        const ids = Array.isArray(drill.answer) ? drill.answer : [drill.answer];
        for (const id of ids) assert.ok(drill.hotspots.some((spot) => spot.id === id), drill.id);
      }
      for (const spot of drill.hotspots) {
        assert.ok(spot.w >= 8 && spot.h >= 8, drill.id);
        assert.ok(spot.x >= 0 && spot.y >= 0 && spot.x + spot.w <= 100 && spot.y + spot.h <= 100, drill.id);
      }
    } else {
      assert.fail(`${drill.id} has no playable format`);
    }
    assert.notEqual(drill.format, "short_answer", drill.id);
  }
});

test("Spot It mixes created scenes and credited photos", () => {
  const spot = bank.drills.filter((drill) => drill.area === "spot");
  assert.equal(spot.length, 20);
  const created = spot.filter((drill) => drill.visual === "created");
  const photos = spot.filter((drill) => drill.visual === "photo");
  assert.equal(created.length, 14);
  assert.equal(photos.length, 6);
  const empty = spot.filter((drill) => drill.nothing);
  assert.ok(empty.length >= 3);
  assert.deepEqual(new Set(empty.map((drill) => drill.level)), new Set([1, 2, 3]));
  assert.equal(new Set(spot.map((drill) => drill.prompt)).size, 1);
  for (const drill of created) {
    assert.ok(drill.image && drill.image.src.endsWith(".webp"), drill.id);
    const file = new URL(`../${drill.image.src.replace("./", "")}`, import.meta.url);
    assert.equal(existsSync(file), true, drill.image.src);
    assert.equal(visualFor(drill).photo.src, drill.image.src);
  }
  for (const drill of photos) {
    assert.ok(drill.photo.author);
    assert.ok(drill.photo.licence);
    assert.ok(drill.photo.licence_url.startsWith("https://creativecommons.org/"));
    assert.ok(drill.photo.source.startsWith("https://commons.wikimedia.org/"));
    const file = new URL(`../${drill.photo.src.replace("./", "")}`, import.meta.url);
    assert.equal(existsSync(file), true, drill.photo.src);
    assert.equal(visualFor(drill).photo.src, drill.photo.src);
  }
  assert.equal(spot.find((drill) => drill.id === "SPT-20").photo.source.includes("Crocodile_Cafe"), true);
});

test("every drill carries a visual that does not spoil the answer", () => {
  assert.equal(bank.drills.length, 61);
  for (const drill of bank.drills) {
    assert.equal(hasVisual(drill), true, drill.id);
    const visual = visualFor(drill);
    if (visual.svg) {
      assert.match(visual.svg, /<svg /);
      assert.doesNotMatch(visual.svg, /axis starts at 80/);
      assert.doesNotMatch(visual.svg, /blank engines and cockpit/);
      assert.doesNotMatch(visual.svg, /missing bridge/);
      assert.doesNotMatch(visual.svg, /95 stands apart/);
    } else {
      assert.ok(visual.photo);
    }
  }
  const eye = buildEyeQueue(bank.drills, emptyProgress().current_level, () => 0);
  assert.equal(eye.length, 6);
  assert.equal(new Set(eye.map((drill) => drill.area)).size, 6);
  assert.ok(eye.some((drill) => drill.area === "spot"));
  assert.ok(eye.every((drill) => drill.area !== "chess"));
});

test("level moves only on a full window of 10", () => {
  assert.equal(nextLevel(reps(9, { correct: true, cues_named: true }), "people", 1).level, 1);
  const up = nextLevel(reps(8, { correct: true, cues_named: true }).concat(reps(2, { correct: false, cues_named: true })), "people", 1);
  assert.equal(up.level, 2);
  assert.equal(up.reason, "up");
  const needCues = nextLevel(reps(8, { correct: true, cues_named: false }).concat(reps(2, { correct: false, cues_named: false })), "people", 1);
  assert.equal(needCues.level, 1);
  assert.equal(needCues.reason, "need-cues");
  const fiveCues = nextLevel(
    reps(5, { correct: true, cues_named: true }).concat(reps(3, { correct: true, cues_named: false }), reps(2, { correct: false, cues_named: false })),
    "people",
    1,
  );
  assert.equal(fiveCues.correct, 8);
  assert.equal(fiveCues.cues, 5);
  assert.equal(fiveCues.reason, "need-cues");
  const half = nextLevel(reps(5, { area: "spot", level: 2, correct: true }).concat(reps(5, { area: "spot", level: 2, correct: false, cues_named: false })), "spot", 2);
  assert.equal(half.level, 2);
  assert.equal(half.reason, "stay");
  const down = nextLevel(reps(4, { area: "numbers", level: 2, correct: true, cues_named: true }).concat(reps(6, { area: "numbers", level: 2, correct: false, cues_named: false })), "numbers", 2);
  assert.equal(down.level, 1);
  assert.equal(down.reason, "down");
  const floor = nextLevel(reps(10, { area: "systems", correct: false, cues_named: false }), "systems", 1);
  assert.equal(floor.level, 1);
  const wrongReason = nextLevel(
    reps(8, { correct: true, cues_named: true }).concat(reps(2, { correct: "right_answer_wrong_reason", cues_named: true })),
    "people",
    1,
  );
  assert.equal(wrongReason.level, 2);
  const notEnough = nextLevel(
    reps(7, { correct: true, cues_named: true }).concat(reps(3, { correct: "right_answer_wrong_reason", cues_named: true })),
    "people",
    1,
  );
  assert.equal(notEnough.correct, 7);
  assert.equal(notEnough.level, 1);
});

test("only the last 10 at the current level count", () => {
  const progress = emptyProgress();
  for (const entry of reps(10, { correct: false, cues_named: false, level: 1 })) {
    progress.entries.push(entry);
    applyLevel(progress, "people");
  }
  assert.equal(progress.current_level.people, 1);
  for (const entry of reps(8, { correct: true, cues_named: true, level: 1 }).concat(reps(2, { correct: false, cues_named: true, level: 1 }))) {
    progress.entries.push(entry);
    applyLevel(progress, "people");
  }
  assert.equal(progress.current_level.people, 2);
  for (let i = 0; i < 9; i += 1) {
    progress.entries.push(rep({ area: "people", level: 2, correct: true, cues_named: true }));
    applyLevel(progress, "people");
  }
  assert.equal(progress.current_level.people, 2);
});

test("streak uses London dates and does not shame a one-day gap until it breaks", () => {
  assert.equal(streak([], "2026-12-16"), 0);
  assert.equal(streak([rep({ date: "2026-12-16" })], "2026-12-16"), 1);
  assert.equal(streak([rep({ date: "2026-12-15" }), rep({ date: "2026-12-16" })], "2026-12-16"), 2);
  assert.equal(streak([rep({ date: "2026-12-16" })], "2026-12-17"), 1);
  assert.equal(streak([rep({ date: "2026-12-16" })], "2026-12-18"), 0);
  assert.equal(daysBetween("2026-12-16", "2026-12-19"), 3);
  assert.equal(addDays("2026-12-16", 7), "2026-12-23");
});

test("misses return after about 1, 3 and 7 days", () => {
  const entries = [rep({ date: "2026-12-01", drill_id: "SPT-01", area: "spot", correct: false })];
  assert.deepEqual(dueDrillIds(entries, "2026-12-01"), []);
  assert.deepEqual(dueDrillIds(entries, "2026-12-02"), ["SPT-01"]);
  entries.push(rep({ date: "2026-12-02", drill_id: "SPT-01", area: "spot", correct: true }));
  assert.deepEqual(dueDrillIds(entries, "2026-12-02"), []);
  assert.deepEqual(dueDrillIds(entries, "2026-12-04"), ["SPT-01"]);
  entries.push(rep({ date: "2026-12-04", drill_id: "SPT-01", area: "spot", correct: true }));
  assert.deepEqual(dueDrillIds(entries, "2026-12-07"), []);
  assert.deepEqual(dueDrillIds(entries, "2026-12-08"), ["SPT-01"]);
});

test("baseline is 2 drills in each area and picks stay in area", () => {
  const queue = buildBaseline(bank.drills, () => 0);
  assert.equal(queue.length, 12);
  for (const area of AREAS) {
    assert.equal(queue.filter((drill) => drill.area === area).length, 2);
  }
  const levels = emptyProgress().current_level;
  const drill = pickNext({
    drills: bank.drills,
    entries: [],
    levels,
    spec: { kind: "area", area: "spot" },
    today: "2026-12-16",
    rng: () => 0,
  });
  assert.equal(drill.area, "spot");
  assert.equal(drill.level, 1);
  const everyday = pickNext({
    drills: bank.drills,
    entries: [],
    levels,
    spec: { kind: "area", area: "everyday" },
    today: "2026-12-16",
    rng: () => 0,
  });
  assert.equal(everyday.area, "everyday");
  const mixedSeen = new Set();
  const sessionAreas = [];
  let lastArea = null;
  for (let i = 0; i < 24; i += 1) {
    const mixed = pickNext({
      drills: bank.drills,
      entries: [],
      levels,
      spec: { kind: "mixed" },
      today: "2026-12-16",
      rng: () => 0,
      lastArea,
      sessionAreas,
    });
    mixedSeen.add(mixed.area);
    sessionAreas.push(mixed.area);
    lastArea = mixed.area;
  }
  for (const area of AREAS) assert.ok(mixedSeen.has(area), `mixed should reach ${area}`);
  assert.equal(mixedSeen.has("charts"), false);
  assert.equal(mixedSeen.has("chess"), false);
  const misses = buildMissQueue(bank.drills, [
    rep({ drill_id: "NUM-01", area: "numbers", correct: false }),
    rep({ drill_id: "PPL-01", area: "people", correct: false }),
    rep({ drill_id: "EVD-01", area: "everyday", correct: false }),
    rep({ drill_id: "SIG-01", area: "signals", correct: false }),
    rep({ drill_id: "SPT-01", area: "spot", correct: false }),
  ], 5);
  assert.deepEqual(misses.map((item) => item.id), ["SPT-01", "SIG-01", "EVD-01", "PPL-01", "NUM-01"]);
});

test("the 30-day labels match the plan table", () => {
  assert.equal(SCHEDULE.length, 30);
  assert.equal(scheduleDay(1).drill, "T1 Signs of wear");
  assert.equal(scheduleDay(7).drill, "see below");
  assert.equal(scheduleDay(11).drill, "redo 5 misses from week 1 (spacing)");
  assert.equal(scheduleDay(14).drill, "");
  assert.equal(scheduleDay(3).area, "Everyday patterns");
  assert.equal(scheduleDay(9).area, "Hidden signals");
  assert.equal(scheduleDay(15).drill, "Interleaved reps across Spot It and the other areas");
  assert.equal(scheduleDay(15).kind, "mixed");
  assert.equal(scheduleDay(17).area, "Everyday patterns");
  assert.equal(scheduleDay(23).area, "Hidden signals");
  assert.equal(scheduleDay(29).area, "Everyday patterns");
  assert.equal(scheduleDay(21).drill, "");
  assert.equal(scheduleDay(28).drill, 'P2 at L3 ("no real change" cases)');
  assert.equal(scheduleDay(30).drill, "repeat the baseline drills and compare");
  assert.equal(drillTypeCode(bank.drills.find((drill) => drill.id === "NUM-01")), "N1");
});

test("rendered pages keep anchors, hedges and citations", () => {
  const pages = JSON.parse(readFileSync(new URL("../data/pages.json", import.meta.url)));
  for (const id of [
    "p4-muted-clip",
    "p6-room-read-in-30-seconds",
    "s7-forecast-and-score",
  ]) {
    assert.match(pages.drills.html, new RegExp(`id="${id}"`));
  }
  assert.match(pages.science.html, /about 54%/);
  assert.match(pages.science.html, /Say it better/);
  assert.match(pages.science.html, /Subjective experience is not a reliable indicator of judgment accuracy/);
  assert.match(pages.science.html, /Chase/);
  assert.match(pages.plan.html, /at least 80%/);
  assert.match(pages.plan.html, /under 50%/);
  assert.match(pages.courses.html, /£13,675/);
  assert.match(pages.courses.html, /Nothing here should be bought without your OK/);
  assert.match(pages.science.html, /idea-tiles/);
  assert.match(pages.plan.html, /creativecommons.org/);
  assert.doesNotMatch(pages.about.html, /Cyrus/);
  assert.doesNotMatch(pages.science.html, /\/workspace/);
  assert.doesNotMatch(JSON.stringify(bank), /\/workspace/);
  assert.doesNotMatch(JSON.stringify(bank), /Cyrus/);
  assert.match(pages.repos.html, /33\.5k|2\.1k/);
  assert.match(pages.social.html, /None is used as a source for hard figures/);
  assert.match(pages.about.html, /Never use them to judge lying|Never use drills to judge whether someone is lying|reads are hypotheses/);
  assert.match(pages.plan.html, /page-visual/);
  const science = pages.science.html;
  const leadOpen = science.indexOf('lead-notes');
  const leadClose = science.indexOf("</details>", leadOpen);
  const firstSection = science.indexOf('id="the-60-second-version"');
  assert.ok(leadClose > leadOpen && firstSection > leadClose);
  assert.equal(bank.drills.find((drill) => drill.id === "NUM-06").format, "tap_chart_element");
  assert.equal(bank.drills.filter((drill) => drill.format === "short_answer").length, 0);
  assert.equal(bank.drills.find((drill) => drill.id === "EVD-01").image.src, "./media/evd-01.webp");
  assert.doesNotMatch(pages.plan.html, /Lichess/);
  assert.doesNotMatch(pages.courses.html, /Candlestick Pattern Trainer/);
  assert.doesNotMatch(pages.repos.html, /Stockfish/);
});

test("import keeps the schema and rejects a bent result", () => {
  const imported = validateImport({
    entries: [rep({ correct: "right_answer_wrong_reason", cues_named: false, note: "called range" })],
    plan_started: "2026-12-16",
  });
  assert.equal(imported.entries[0].correct, "right_answer_wrong_reason");
  assert.equal(imported.plan_started, "2026-12-16");
  assert.equal(accuracy(imported.entries, "people").correct, 0);
  const withNewAreas = validateImport({
    entries: [
      rep({ drill_id: "EVD-01", area: "everyday", correct: true }),
      rep({ drill_id: "SIG-01", area: "signals", correct: false }),
      rep({ drill_id: "SPT-01", area: "spot", correct: true }),
    ],
    current_level: { people: 2, everyday: 2, signals: 3, spot: 2 },
  });
  assert.equal(withNewAreas.current_level.people, 2);
  assert.equal(withNewAreas.current_level.everyday, 2);
  assert.equal(withNewAreas.current_level.signals, 3);
  assert.equal(withNewAreas.current_level.spot, 2);
  assert.equal(withNewAreas.current_level.charts, undefined);
  const legacy = validateImport({
    entries: [
      rep({ correct: true }),
      rep({ drill_id: "CHT-01", area: "charts", correct: false, cues_named: true }),
      rep({ drill_id: "CHS-01", area: "chess", correct: true, cues_named: true }),
    ],
    current_level: { people: 2, charts: 2, chess: 1, numbers: 1, systems: 1 },
    more_area: "charts",
  });
  assert.equal(legacy.current_level.people, 2);
  assert.equal(legacy.current_level.spot, 1);
  assert.equal(legacy.current_level.everyday, 1);
  assert.equal(legacy.current_level.signals, 1);
  assert.equal(legacy.current_level.charts, undefined);
  assert.equal(legacy.current_level.chess, undefined);
  assert.equal(legacy.entries[1].area, "charts");
  assert.equal(legacy.entries[2].area, "chess");
  assert.equal(legacy.more_area, null);
  assert.throws(() => validateImport({ entries: [rep({ area: "trading" })] }), /unknown area/);
});
