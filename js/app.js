import { el } from "./dom.js";
import { mountPlayer } from "./player.js";
import {
  AREAS,
  AREA_TITLE,
  PEOPLE_RULE,
  accuracy,
  emptyProgress,
  levelWindow,
  loadProgress,
  londonToday,
  resultLabel,
  saveProgress,
  streak,
  validateImport,
  weekStartMonday,
} from "./progress.js";
import { buildBaseline, buildEyeQueue, buildMissQueue } from "./select.js";
import { SCHEDULE, calendarDay, scheduleDay } from "./schedule.js";

let progress = loadProgress();
let bank = null;
let pages = null;
let schema = null;
let cleanup = () => {};
let pickedDay = null;
let booted = false;

const ICONS = {
  home: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/></svg>',
  plan: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/></svg>',
  progress: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M5 19V11M12 19V6M19 19v-7"/></svg>',
  more: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg>',
};

const AREA_ICONS = {
  spot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.2"/><path d="M16 16.2 20.2 20.4"/><path d="M11 8.2v5.6M8.2 11h5.6"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19c.6-3 2.7-4.5 5.5-4.5S14 16 14.5 19"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.6c2 .3 3.6 1.6 4.2 4.4"/></svg>',
  numbers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19V9"/><path d="M10 19V5"/><path d="M15 19v-7"/><path d="M20 19V8"/><path d="M4 19h17"/></svg>',
  systems: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.5" cy="7" r="2.2"/><circle cx="17.5" cy="7" r="2.2"/><circle cx="12" cy="17" r="2.2"/><path d="M8.4 8.4 10.6 15"/><path d="M15.6 8.4 13.4 15"/><path d="M8.7 7h6.6"/></svg>',
  everyday: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.4"/><path d="M12 3.5v1.8M12 18.7v1.8M3.5 12h1.8M18.7 12h1.8M6.05 6.05l1.27 1.27M16.68 16.68l1.27 1.27M17.95 6.05l-1.27 1.27M7.32 16.68l-1.27 1.27"/></svg>',
  signals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 12s3.4-6.2 9.2-6.2S21.2 12 21.2 12s-3.4 6.2-9.2 6.2S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.4"/></svg>',
  mixed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M12 5.2a6.8 6.8 0 0 1 0 13.6"/><path d="M12 2.4a9.6 9.6 0 0 1 0 19.2"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 12s3.4-6.2 9.2-6.2S21.2 12 21.2 12s-3.4 6.2-9.2 6.2S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.4"/><path d="M12 3.2v1.6M19.2 6.2l-1.1 1.1"/></svg>',
};

const HERO_MOTIF = `<svg class="hero-motif" viewBox="0 0 220 180" aria-hidden="true">
  <circle class="ring" cx="128" cy="78" r="28"/>
  <circle class="ring" cx="128" cy="78" r="48"/>
  <circle class="ring" cx="128" cy="78" r="68"/>
  <circle class="dot" cx="128" cy="78" r="4.2"/>
  <circle class="dot" cx="168" cy="52" r="3.2"/>
  <circle class="dot" cx="92" cy="118" r="3.4"/>
  <circle class="dot" cx="176" cy="108" r="2.8"/>
  <circle class="dot" cx="78" cy="54" r="2.6"/>
  <path d="M128 78 L168 52 M128 78 L92 118 M128 78 L176 108 M128 78 L78 54" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".45"/>
</svg>`;

let readProgressBound = false;

function percent(rate) {
  if (rate == null) return "–";
  return `${Math.round(rate * 100)}%`;
}

function persistChunk() {
  const node = document.querySelector("[data-chunk]");
  if (!node) return;
  progress.chunk_list = node.value.slice(0, 4000);
  saveProgress(progress);
}

function route() {
  const parts = (location.hash || "#/").replace(/^#/, "").split("/").filter(Boolean);
  return { name: parts[0] || "home", rest: parts.slice(1) };
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

function tabName(name) {
  if (name === "doc" || name === "more") return "more";
  if (name === "play") return "play";
  if (name === "plan") return "plan";
  if (name === "progress") return "progress";
  return "home";
}

function renderTabs(name) {
  const tabs = document.getElementById("tabs");
  const topNav = document.getElementById("top-nav");
  const items = [
    ["home", "#/", "Home", ICONS.home],
    ["play", "#/play", "Drill", ICONS.play],
    ["plan", "#/plan", "Plan", ICONS.plan],
    ["progress", "#/progress", "Progress", ICONS.progress],
    ["more", "#/more", "More", ICONS.more],
  ];
  tabs.replaceChildren();
  if (topNav) topNav.replaceChildren();
  const active = tabName(name);
  for (const [id, hash, label, icon] of items) {
    const button = el("button", {
      class: id === active ? "tab on" : "tab",
      type: "button",
      "aria-current": id === active ? "page" : null,
      onClick: () => go(hash),
    });
    button.innerHTML = icon;
    button.append(el("span", { text: label }));
    tabs.append(button);
    if (topNav) {
      topNav.append(el("button", {
        class: id === active ? "on" : "",
        type: "button",
        text: label,
        "aria-current": id === active ? "page" : null,
        onClick: () => go(hash),
      }));
    }
  }
}

function photoCredit(author, licence, licenceUrl, sourceUrl) {
  const line = el("p", { class: "credit" });
  line.append(`${author} · `);
  const licenceLink = document.createElement("a");
  licenceLink.href = licenceUrl;
  licenceLink.target = "_blank";
  licenceLink.rel = "noopener noreferrer";
  licenceLink.textContent = licence;
  line.append(licenceLink);
  line.append(" · ");
  const source = document.createElement("a");
  source.href = sourceUrl;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = "source";
  line.append(source);
  return line;
}

function iconTile(kind) {
  const tile = el("span", { class: "qi", "aria-hidden": "true" });
  tile.innerHTML = AREA_ICONS[kind] || AREA_ICONS.mixed;
  return tile;
}

function setReadProgress(on) {
  const bar = document.getElementById("progress-top");
  if (!bar) return;
  bar.hidden = !on;
  const fill = bar.querySelector("i");
  if (!on) {
    if (fill) fill.style.width = "0";
    return;
  }
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    if (fill) fill.style.width = `${pct}%`;
  };
  update();
  if (!readProgressBound) {
    readProgressBound = true;
    window.addEventListener("scroll", () => {
      const node = document.getElementById("progress-top");
      if (!node || node.hidden) return;
      const inner = node.querySelector("i");
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      if (inner) inner.style.width = `${pct}%`;
    }, { passive: true });
  }
}

const AREA_ART = {
  spot: "./media/spt-01.webp",
  people: "./media/spt-09.webp",
  numbers: "./media/spt-13.webp",
  systems: "./media/spt-05.webp",
  everyday: "./media/extra-evd-06-cafe.webp",
  signals: "./media/extra-sig-04-cobbler-bench.webp",
};

function areaCard(area, wide = false) {
  const stats = accuracy(progress.entries, area, 20);
  const level = progress.current_level[area] || 1;
  const detail = stats.total
    ? `Level ${level} · ${percent(stats.rate)} of last ${stats.total}`
    : `Level ${level} · no reps yet`;
  const art = el("img", {
    class: "area-thumb",
    src: AREA_ART[area],
    alt: "",
  });
  return el("button", {
    class: wide ? "area-card wide" : "area-card",
    type: "button",
    onClick: () => go(`#/play/${area}`),
  }, [
    art,
    el("strong", { text: AREA_TITLE[area] }),
    el("span", { text: bank.areas[area] }),
    el("span", { text: detail }),
  ]);
}

function appendAreaCards(grid) {
  AREAS.filter((area) => area !== "spot").forEach((area) => {
    grid.append(areaCard(area));
  });
}

function viewHome() {
  const today = londonToday();
  const dayNum = calendarDay(progress.plan_started, today);
  const run = streak(progress.entries, today);
  const root = el("div", { class: "view stack" });
  const hero = el("section", { class: "hero photo-hero" });
  hero.append(el("img", {
    class: "hero-photo",
    src: "./media/extra-home-hardware.webp",
    alt: "Streets hardware store, a traditional ironmonger shopfront.",
  }));
  const copy = el("div", { class: "hero-copy" }, [
    el("p", { class: "kicker", text: "Pattern coach" }),
    el("h1", { class: "display", text: "See the pattern." }),
    el("p", { class: "lede", text: "Five minutes. Look, call, reveal." }),
  ]);
  if (run > 0) copy.append(el("p", {}, [el("span", { class: "pill", text: `${run}-day streak` })]));
  copy.append(el("div", { class: "hero-actions" }, [
    el("button", {
      class: "btn btn-primary",
      type: "button",
      text: "Spot It",
      onClick: () => go("#/play/spot"),
    }),
  ]));
  hero.append(copy);
  hero.append(el("p", { class: "credit" }, [
    "Peter Facey · ",
  ]));
  const homeCredit = hero.querySelector(".credit");
  const licence = document.createElement("a");
  licence.href = "https://creativecommons.org/licenses/by-sa/2.0";
  licence.target = "_blank";
  licence.rel = "noopener noreferrer";
  licence.textContent = "CC BY-SA 2.0";
  homeCredit.append(licence);
  homeCredit.append(" · ");
  const source = document.createElement("a");
  source.href = "https://commons.wikimedia.org/wiki/File:Streets_hardware_store,_Brockenhurst_-_geograph.org.uk_-_170729.jpg";
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = "source";
  homeCredit.append(source);
  root.append(hero);

  if (!progress.plan_started) {
    const plan = el("details", { class: "card fold" });
    plan.append(el("summary", { text: "Start the 30-day plan" }));
    plan.append(el("p", { text: "Pick your order, then five minutes a day." }));
    plan.append(el("div", { class: "stack-btns" }, [
      el("button", {
        class: "btn btn-secondary",
        type: "button",
        text: "Take the baseline",
        onClick: () => go("#/play/baseline"),
      }),
      el("button", {
        class: "btn btn-primary",
        type: "button",
        text: "Start day 1",
        onClick: () => {
          progress.plan_started = londonToday();
          saveProgress(progress);
          go("#/play/day/1");
        },
      }),
    ]));
    root.append(plan);
  } else if (dayNum > 30) {
    root.append(el("section", { class: "card" }, [
      el("p", { class: "kicker", text: "After day 30" }),
      el("h2", { class: "card-title", text: "Keep the five minutes, and choose the mix yourself." }),
      el("button", { class: "btn btn-secondary", type: "button", text: "Open the plan", onClick: () => go("#/plan") }),
    ]));
  } else {
    const item = scheduleDay(dayNum);
    root.append(el("section", { class: "card" }, [
      el("p", { class: "kicker", text: `Day ${dayNum} of 30` }),
      el("h2", { class: "card-title", text: item.drill || item.area }),
      el("p", { class: "muted", text: item.area }),
      el("button", {
        class: "btn btn-primary",
        type: "button",
        text: item.kind === "review" ? "Open the weekly review" : "Do this drill",
        onClick: () => go(`#/play/day/${dayNum}`),
      }),
      el("p", { class: "muted", text: "If a day is missed, just carry on. Don't double up." }),
    ]));
  }

  const rules = el("details", { class: "card fold" });
  rules.append(el("summary", { text: "How to use the drills" }));
  for (const rule of bank.rules) rules.append(el("p", { class: "honesty", text: rule }));
  root.append(rules);

  const grid = el("div", { class: "area-grid" });
  grid.append(el("button", {
    class: "area-card wide spot-hero",
    type: "button",
    onClick: () => go("#/play/spot"),
  }, [
    el("img", { class: "area-thumb wide-thumb", src: "./media/spt-06.webp", alt: "" }),
    el("strong", { text: "Spot It" }),
    el("span", { text: "Look at the scene. Tap what is worth a second look." }),
  ]));
  grid.append(el("button", {
    class: "area-card wide",
    type: "button",
    onClick: () => go("#/play/eye"),
  }, [
    el("img", { class: "area-thumb wide-thumb", src: "./media/spt-10.webp", alt: "" }),
    el("strong", { text: "Visual Eye" }),
    el("span", { text: "Quick visual spots. A live pace bar keeps the sprint punchy." }),
  ]));
  grid.append(el("button", {
    class: "area-card wide",
    type: "button",
    onClick: () => go("#/play/mixed"),
  }, [
    el("img", { class: "area-thumb wide-thumb", src: "./media/extra-social-yard.webp", alt: "" }),
    el("strong", { text: "Mixed" }),
    el("span", { text: "Interleaved. A different kind of pattern each rep." }),
  ]));
  appendAreaCards(grid);
  root.append(grid);
  return root;
}

function playSpec(rest) {
  const [head, arg] = rest;
  if (!head) return { kind: "picker" };
  if (AREAS.includes(head)) return { kind: "area", area: head };
  if (head === "mixed") return { kind: "mixed" };
  if (head === "eye") {
    return {
      kind: "queue",
      eye: true,
      queue: buildEyeQueue(bank.drills, progress.current_level),
    };
  }
  if (head === "baseline") return { kind: "queue", baseline: true, queue: buildBaseline(bank.drills) };
  if (head === "item" && arg) {
    const drill = bank.drills.find((item) => item.id === arg);
    if (!drill) return { kind: "missing" };
    return { kind: "queue", queue: [drill], single: true };
  }
  if (head === "misses") {
    return {
      kind: "queue",
      queue: buildMissQueue(bank.drills, progress.entries, 5, arg || null),
      misses: true,
    };
  }
  if (head === "day" && arg) {
    const item = scheduleDay(Number(arg));
    if (!item) return { kind: "picker" };
    if (item.kind === "review") return { kind: "review" };
    if (item.kind === "read") return { kind: "read", item };
    if (item.kind === "mixed") return { kind: "mixed" };
    if (item.kind === "baseline") return { kind: "queue", baseline: true, queue: buildBaseline(bank.drills) };
    if (item.kind === "misses") {
      return {
        kind: "queue",
        queue: buildMissQueue(bank.drills, progress.entries, 5, item.areaFilter || null),
        misses: true,
        anchor: item.anchor || null,
        title: item.drill,
      };
    }
    const spec = { kind: "types", types: item.types, fill: Boolean(item.fill) };
    if (item.level != null) spec.level = item.level;
    return spec;
  }
  return { kind: "picker" };
}

function viewPicker() {
  const root = el("div", { class: "view stack" });
  root.append(el("section", { class: "page-head" }, [
    el("p", { class: "kicker", text: "Drill" }),
    el("h1", { class: "display", text: "Pick an area." }),
    el("p", { class: "lede", text: "Mixed interleaves Spot It with the other five areas. Each area stays at your current level." }),
  ]));
  const grid = el("div", { class: "area-grid" });
  grid.append(el("button", {
    class: "area-card wide spot-hero",
    type: "button",
    onClick: () => go("#/play/spot"),
  }, [
    el("img", { class: "area-thumb wide-thumb", src: "./media/spt-01.webp", alt: "" }),
    el("strong", { text: "Spot It" }),
    el("span", { text: "Tap the detail in the scene." }),
  ]));
  grid.append(el("button", {
    class: "area-card wide",
    type: "button",
    onClick: () => go("#/play/eye"),
  }, [
    el("img", { class: "area-thumb wide-thumb", src: "./media/spt-10.webp", alt: "" }),
    el("strong", { text: "Visual Eye" }),
    el("span", { text: "Visual sprint with a live pace bar." }),
  ]));
  grid.append(el("button", {
    class: "area-card wide",
    type: "button",
    onClick: () => go("#/play/mixed"),
  }, [
    el("img", { class: "area-thumb wide-thumb", src: "./media/extra-social-yard.webp", alt: "" }),
    el("strong", { text: "Mixed" }),
    el("span", { text: "Interleaved reps." }),
  ]));
  appendAreaCards(grid);
  root.append(grid);
  const extras = el("details", { class: "card fold" });
  extras.append(el("summary", { text: "Baseline and misses" }));
  extras.append(el("p", { class: "honesty", text: PEOPLE_RULE }));
  extras.append(el("button", { class: "btn btn-secondary", type: "button", text: "Take the baseline", onClick: () => go("#/play/baseline") }));
  extras.append(el("button", { class: "btn btn-ghost", type: "button", text: "Redo misses", onClick: () => go("#/play/misses") }));
  root.append(extras);
  return root;
}

function viewRead(item) {
  return el("div", { class: "view stack" }, [
    el("section", { class: "card" }, [
      el("p", { class: "kicker", text: item.area }),
      el("h2", { class: "card-title", text: item.drill }),
      el("p", { text: "This one lives in the drill types, not as a scored question in the bank." }),
      el("button", {
        class: "btn btn-primary",
        type: "button",
        text: "Read the drill",
        onClick: () => go(`#/doc/drills/${item.anchor}`),
      }),
    ]),
  ]);
}

function viewEmptyMisses(spec) {
  const card = el("section", { class: "card" }, [
    el("p", { class: "kicker", text: "Misses" }),
    el("h2", { class: "card-title", text: "No misses stored on this device yet." }),
  ]);
  if (spec.title) card.append(el("p", { text: spec.title }));
  const row = el("div", { class: "grade-row" });
  if (spec.anchor) {
    row.append(el("button", {
      class: "btn btn-secondary",
      type: "button",
      text: "Read the drill",
      onClick: () => go(`#/doc/drills/${spec.anchor}`),
    }));
  }
  row.append(el("button", { class: "btn btn-primary", type: "button", text: "Start mixed", onClick: () => go("#/play/mixed") }));
  card.append(row);
  return el("div", { class: "view" }, [card]);
}

function viewPlay(rest) {
  const spec = playSpec(rest);
  if (spec.kind === "review") {
    queueMicrotask(() => {
      if (location.hash !== "#/progress/review") location.hash = "#/progress/review";
    });
    return el("p", { class: "muted", text: "Opening the weekly review…" });
  }
  if (spec.kind === "picker") return viewPicker();
  if (spec.kind === "read") return viewRead(spec.item);
  if (spec.kind === "missing") {
    return el("div", { class: "view card" }, [
      el("h2", { class: "card-title", text: "That drill isn't in the bank." }),
      el("button", { class: "btn btn-primary", type: "button", text: "Pick an area", onClick: () => go("#/play") }),
    ]);
  }
  if (spec.kind === "queue" && (!spec.queue || !spec.queue.length)) return viewEmptyMisses(spec);
  const host = el("div", { class: "view" });
  cleanup = mountPlayer(host, {
    drills: bank.drills,
    progress,
    spec,
    levelsMeta: bank.levels,
    onDone: () => go("#/"),
  });
  return host;
}

function viewPlan() {
  const today = londonToday();
  const dayNum = calendarDay(progress.plan_started, today);
  const focus = pickedDay || (dayNum >= 1 && dayNum <= 30 ? dayNum : 1);
  const item = scheduleDay(focus);
  const root = el("div", { class: "view stack" });
  root.append(el("section", { class: "page-head" }, [
    el("p", { class: "kicker", text: "30-day plan" }),
    el("h1", { class: "display", text: "Five minutes a day." }),
  ]));
  root.append(el("img", { class: "screen-photo", src: "./media/extra-plan-shoe-repairs.webp", alt: "A shoe repairs stall inside Cardiff Market." }));
  root.append(photoCredit("Sionk", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0", "https://commons.wikimedia.org/wiki/File:Shoe_Repairs_Cardiff_Market.jpg"));
  const strip = el("div", { class: "day-grid" });
  for (const day of SCHEDULE) {
    const classes = ["day-chip"];
    if (day.day === focus) classes.push("on");
    else if (dayNum >= 1 && dayNum <= 30 && day.day === dayNum) classes.push("today");
    strip.append(el("button", {
      class: classes.join(" "),
      type: "button",
      text: String(day.day),
      "aria-label": `Day ${day.day}`,
      "aria-pressed": day.day === focus ? "true" : "false",
      onClick: () => {
        pickedDay = day.day;
        render();
      },
    }));
  }
  root.append(strip);
  root.append(el("section", { class: "card" }, [
    el("p", { class: "kicker", text: `Day ${item.day} · Week ${item.week}` }),
    el("h2", { class: "card-title", text: item.drill || item.area }),
    el("p", { class: "muted", text: item.area }),
    el("button", {
      class: "btn btn-primary",
      type: "button",
      text: item.kind === "review" ? "Open the weekly review" : "Do this drill",
      onClick: () => go(`#/play/day/${item.day}`),
    }),
    el("p", { class: "muted", text: "If a day is missed, just carry on. Don't double up." }),
  ]));
  const article = el("article", { class: "doc" });
  article.innerHTML = pages.plan.html;
  root.append(article);
  return root;
}

function viewProgress(rest) {
  persistChunk();
  const today = londonToday();
  const root = el("div", { class: "view stack" });
  const run = streak(progress.entries, today);
  const week = weekStartMonday(today);
  const weekEntries = progress.entries.filter((entry) => entry.date >= week && entry.date <= today);
  const days = new Set(weekEntries.map((entry) => entry.date));
  root.append(el("section", { class: "page-head" }, [
    el("p", { class: "kicker", text: "Progress" }),
    el("h1", { class: "display", text: run ? `${run}-day streak` : "No streak yet" }),
    el("p", { class: "lede", text: "Scores stay on this device. Nothing is uploaded." }),
  ]));
  root.append(el("img", { class: "screen-photo", src: "./media/extra-drills-ironmonger.webp", alt: "The crowded interior of a traditional ironmonger." }));
  root.append(photoCredit("Peter Facey", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0", "https://commons.wikimedia.org/wiki/File:Interior_detail_of_Streets_Ironmongers,_Brockenhurst_-_geograph.org.uk_-_170725.jpg"));

  const stats = el("div", { class: "stat-grid" });
  stats.append(el("div", { class: "card stat" }, [
    el("strong", { text: String(progress.entries.length) }),
    el("span", { text: "Reps logged" }),
  ]));
  stats.append(el("div", { class: "card stat" }, [
    el("strong", { text: String(days.size) }),
    el("span", { text: "Days this week" }),
  ]));
  root.append(stats);

  for (const area of AREAS) {
    const level = progress.current_level[area];
    const all = accuracy(progress.entries, area);
    const recent = accuracy(progress.entries, area, 20);
    const window = levelWindow(progress.entries, area, level);
    const times = progress.entries.filter((entry) => (
      entry.area === area && entry.level === level && typeof entry.response_time_seconds === "number"
    ));
    const avg = times.length ? times.reduce((sum, entry) => sum + entry.response_time_seconds, 0) / times.length : null;
    const card = el("section", { class: "card" }, [
      el("p", { class: "kicker", text: AREA_TITLE[area] }),
      el("h2", { class: "card-title", text: `Level ${level}` }),
      el("p", { text: all.total ? `${percent(all.rate)} right over ${all.total} reps. Last ${recent.total}: ${percent(recent.rate)}.` : "No reps yet." }),
      el("p", { class: "muted", text: `Cues named on ${all.total ? all.cues : 0} of ${all.total}. Right answer, wrong reason: ${all.wrongReason}.` }),
      el("p", { class: "muted", text: window.n < 10
        ? `Last ${window.n} at level ${level}: ${window.correct} right, cues on ${window.cues}. ${10 - window.n} more at this level before a level change.`
        : `Last 10 at level ${level}: ${window.correct} right, cues on ${window.cues}.` }),
    ]);
    if (avg != null) card.append(el("p", { class: "muted", text: `Average ${avg.toFixed(1)}s at level ${level}.` }));
    if (all.total) {
      const width = Math.max(0, Math.min(100, Math.round((all.rate || 0) * 100)));
      const bar = el("div", { class: "bar" });
      bar.append(el("i", { style: `width:${width}%` }));
      card.append(bar);
    }
    card.append(el("button", {
      class: "btn btn-secondary",
      type: "button",
      text: `Drill ${AREA_TITLE[area]}`,
      onClick: () => go(`#/play/${area}`),
    }));
    root.append(card);
  }

  const rules = el("section", { class: "card" }, [
    el("h2", { class: "card-title", text: "How levelling works" }),
    el("p", { text: schema.level_rules.level_up }),
    el("p", { text: schema.level_rules.level_down }),
    el("p", { text: schema.level_rules.caution }),
    el("p", { class: "muted", text: schema.level_rules.spacing }),
    el("p", { class: "muted", text: schema.level_rules.interleaving }),
    el("p", { class: "muted", text: schema.notes }),
  ]);
  root.append(rules);

  const review = el("section", { class: "card", id: "review" }, [
    el("p", { class: "kicker", text: "Weekly review" }),
    el("h2", { class: "card-title", text: "What's working, and one fix." }),
    el("p", { text: `${days.size} day${days.size === 1 ? "" : "s"} logged this week.` }),
  ]);
  for (const area of AREAS) {
    const weekStats = accuracy(weekEntries, area);
    review.append(el("p", {
      text: weekStats.total
        ? `${AREA_TITLE[area]}: ${weekStats.correct} of ${weekStats.total} right.`
        : `${AREA_TITLE[area]}: no reps this week.`,
    }));
  }
  const misses = progress.entries.filter((entry) => entry.correct !== true).slice(-3).reverse();
  review.append(el("h3", { text: "Top misses" }));
  if (!misses.length) review.append(el("p", { class: "muted", text: "No misses stored on this device yet." }));
  for (const miss of misses) {
    const row = el("div", { class: "log-item" }, [
      el("div", { text: `${miss.date} · ${miss.drill_id} · ${resultLabel(miss.correct)}` }),
      miss.note ? el("div", { class: "muted", text: miss.note }) : null,
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: "Retry",
        onClick: () => go(`#/play/item/${miss.drill_id}`),
      }),
    ]);
    review.append(row);
  }
  const wrongCounts = {};
  for (const entry of progress.entries) {
    if (entry.correct === true) continue;
    wrongCounts[entry.drill_id] = (wrongCounts[entry.drill_id] || 0) + 1;
  }
  const repeated = Object.entries(wrongCounts).filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1])[0];
  review.append(el("h3", { text: "Repeated mistake?" }));
  review.append(el("p", { text: repeated ? `${repeated[0]} missed ${repeated[1]} times.` : "No drill id has been missed twice." }));
  const wrongReason = weekEntries.filter((entry) => entry.correct === "right_answer_wrong_reason").length;
  review.append(el("h3", { text: "Illusion check" }));
  review.append(el("p", { text: `Right answer, wrong reason this week: ${wrongReason}.` }));
  review.append(el("h3", { text: "Chunk list" }));
  review.append(el("p", { class: "muted", text: "One line per pattern you now recognise." }));
  const chunk = el("textarea", { "data-chunk": "1", rows: "4" });
  chunk.value = progress.chunk_list || "";
  chunk.addEventListener("blur", () => {
    progress.chunk_list = chunk.value.slice(0, 4000);
    saveProgress(progress);
  });
  review.append(chunk);
  review.append(el("h3", { text: "Which area do you want more of?" }));
  const chips = el("div", { class: "grade-row" });
  for (const area of AREAS) {
    chips.append(el("button", {
      class: progress.more_area === area ? "btn btn-primary" : "btn btn-secondary",
      type: "button",
      text: AREA_TITLE[area],
      onClick: () => {
        persistChunk();
        progress.more_area = progress.more_area === area ? null : area;
        saveProgress(progress);
        render();
      },
    }));
  }
  review.append(chips);
  root.append(review);

  const recent = el("section", { class: "card" }, [el("h2", { class: "card-title", text: "Recent reps" })]);
  const latest = progress.entries.slice(-12).reverse();
  if (!latest.length) recent.append(el("p", { class: "muted", text: "No reps logged on this device yet." }));
  for (const entry of latest) {
    const bits = [`${entry.date} · ${entry.drill_id}`, resultLabel(entry.correct)];
    if (typeof entry.response_time_seconds === "number") bits.push(`${entry.response_time_seconds}s`);
    recent.append(el("div", { class: "log-item", text: bits.join(" · ") }));
  }
  root.append(recent);

  const file = el("input", { type: "file", accept: "application/json,.json" });
  file.hidden = true;
  file.addEventListener("change", async () => {
    const picked = file.files && file.files[0];
    file.value = "";
    if (!picked) return;
    try {
      const text = await picked.text();
      if (text.length > 2000000) throw new Error("That file is too big.");
      const next = validateImport(JSON.parse(text));
      const ok = confirm(`Replace progress on this device with ${next.entries.length} entries?`);
      if (!ok) return;
      progress.plan_started = next.plan_started;
      progress.current_level = next.current_level;
      progress.entries = next.entries;
      progress.chunk_list = next.chunk_list;
      progress.more_area = next.more_area;
      saveProgress(progress);
      render();
    } catch (error) {
      alert(error.message || "That file could not be read.");
    }
  });
  root.append(el("section", { class: "card stack" }, [
    el("h2", { class: "card-title", text: "Export and import" }),
    el("p", { class: "muted", text: "JSON on this device only." }),
    el("button", { class: "btn btn-primary", type: "button", text: "Export progress", onClick: exportProgress }),
    el("button", { class: "btn btn-secondary", type: "button", text: "Import progress", onClick: () => file.click() }),
    file,
    el("button", {
      class: "btn btn-ghost",
      type: "button",
      text: "Restart the 30-day count",
      onClick: () => {
        progress.plan_started = londonToday();
        saveProgress(progress);
        pickedDay = 1;
        go("#/plan");
      },
    }),
    el("button", {
      class: "btn btn-ghost",
      type: "button",
      text: "Clear progress on this device",
      onClick: () => {
        if (!confirm("Clear all progress on this device?")) return;
        const fresh = emptyProgress();
        progress.plan_started = fresh.plan_started;
        progress.current_level = fresh.current_level;
        progress.entries = fresh.entries;
        progress.chunk_list = fresh.chunk_list;
        progress.more_area = fresh.more_area;
        saveProgress(progress);
        render();
      },
    }),
  ]));

  if (rest[0] === "review") {
    requestAnimationFrame(() => {
      const node = document.getElementById("review");
      if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  return root;
}

function exportProgress() {
  const file = {
    title: schema.title,
    created: schema.created,
    timezone: schema.timezone,
    notes: schema.notes,
    entry_schema: schema.entry_schema,
    current_level: progress.current_level,
    level_rules: schema.level_rules,
    entries: progress.entries,
    plan_started: progress.plan_started,
    chunk_list: progress.chunk_list,
    more_area: progress.more_area,
    exported: londonToday(),
  };
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `signal-progress-${londonToday()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function viewMore() {
  const links = [
    ["The science", "#/doc/science", "Why the drills work."],
    ["30-day plan", "#/plan", "One short drill a day."],
    ["Courses", "#/doc/courses", "What to start with. Nothing gets bought without your OK."],
    ["Repos", "#/doc/repos", "Open-source building blocks."],
    ["Social", "#/doc/social", "Community colour, not proof."],
    ["Drill types", "#/doc/drills", "Spot It and the other areas."],
    ["About", "#/doc/about", "What Signal is."],
  ];
  const root = el("div", { class: "view stack" });
  root.append(el("section", { class: "page-head" }, [
    el("p", { class: "kicker", text: "Library" }),
    el("h1", { class: "display", text: "Read it, then drill it." }),
  ]));
  root.append(el("img", { class: "screen-photo", src: "./media/extra-courses-bookshop.webp", alt: "Wenlock Books, an old timber-framed bookshop." }));
  root.append(photoCredit("MichaelMaggs", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0", "https://commons.wikimedia.org/wiki/File:Bookshop_in_Much_Wenlock.jpg"));
  for (const [label, hash, detail] of links) {
    const button = el("button", { class: "list-link", type: "button", onClick: () => go(hash) }, [
      el("span", {}, [
        el("strong", { text: label }),
        el("span", { class: "muted", text: detail }),
      ]),
      el("span", { class: "chev", text: "›" }),
    ]);
    root.append(button);
  }
  root.append(el("section", { class: "card" }, [
    el("p", { text: "Add Signal to your home screen from the browser share menu." }),
    el("p", { class: "muted", text: "After one load, the drills work offline." }),
  ]));
  return root;
}

function viewDoc(rest) {
  const key = rest[0];
  const page = pages[key];
  if (!page) return viewMore();
  const root = el("div", { class: "view" });
  root.append(el("button", { class: "back", type: "button", text: "Library", onClick: () => go("#/more") }));
  const article = el("article", { class: "doc" });
  article.innerHTML = page.html;
  root.append(article);
  const anchor = rest[1];
  if (anchor) {
    requestAnimationFrame(() => {
      const node = document.getElementById(anchor);
      if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  return root;
}

function render() {
  cleanup();
  cleanup = () => {};
  persistChunk();
  const app = document.getElementById("app");
  const current = route();
  renderTabs(current.name);
  let view;
  if (current.name === "play") view = viewPlay(current.rest);
  else if (current.name === "plan") view = viewPlan();
  else if (current.name === "progress") view = viewProgress(current.rest);
  else if (current.name === "more") view = viewMore();
  else if (current.name === "doc") view = viewDoc(current.rest);
  else view = viewHome();
  app.replaceChildren(view);
  if (current.name !== "play") {
    setReadProgress(current.name === "doc" || current.name === "plan");
  }
  if (!current.rest.length || current.name === "home") window.scrollTo(0, 0);
}

function registerWorker() {
  if (!("serviceWorker" in navigator)) return;
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) {
      hadController = true;
      return;
    }
    const app = document.getElementById("app");
    if (app.querySelector(".update-banner")) return;
    app.prepend(el("button", {
      class: "banner update-banner",
      type: "button",
      text: "A new version is ready. Tap to refresh.",
      onClick: () => location.reload(),
    }));
  });
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

async function main() {
  const app = document.getElementById("app");
  app.append(el("p", { class: "muted", text: "Loading Signal…" }));
  try {
    const [drillFile, pageFile, schemaFile] = await Promise.all([
      fetch("./data/drills.json").then((response) => response.json()),
      fetch("./data/pages.json").then((response) => response.json()),
      fetch("./data/progress.json").then((response) => response.json()),
    ]);
    bank = drillFile;
    pages = pageFile;
    schema = schemaFile;
  } catch {
    app.replaceChildren(el("section", { class: "card" }, [
      el("h1", { class: "card-title", text: "Signal needs one online load first." }),
      el("p", { text: "Open this page once while online, then the drills work offline." }),
    ]));
    return;
  }
  if (!booted) {
    booted = true;
    window.addEventListener("hashchange", render);
    registerWorker();
  }
  if (!location.hash) location.hash = "#/";
  render();
}

main();
