import { el, copyBlock } from "./dom.js";
import { visualFor } from "./visuals.js";
import {
  AREA_TITLE,
  PEOPLE_RULE,
  applyLevel,
  londonToday,
  resultLabel,
  saveProgress,
} from "./progress.js";
import { drillTypeCode, pickNext } from "./select.js";
import { chartFor } from "./charts.js";

function padSpot(spot, generous) {
  const floor = generous ? 16 : 14;
  const padX = spot.pad ? spot.pad.x : Math.max(generous ? 4 : 2, (floor - spot.w) / 2);
  const padY = spot.pad ? spot.pad.y : Math.max(generous ? 3 : 2, (floor - spot.h) / 2);
  const x = Math.max(0, spot.x - padX);
  const y = Math.max(0, spot.y - padY);
  return {
    ...spot,
    x,
    y,
    w: Math.min(100 - x, spot.w + padX * 2),
    h: Math.min(100 - y, spot.h + padY * 2),
  };
}

function answerIds(step) {
  return Array.isArray(step.answer) ? step.answer : [step.answer];
}

function sameSet(picked, answer) {
  const left = [...new Set(picked || [])].sort();
  const right = [...new Set(answerIds({ answer }))].sort();
  return left.length === right.length && left.every((id, i) => id === right[i]);
}

function stepCorrect(step, picked) {
  if (step.answer_mode === "any") return answerIds(step).includes(picked);
  if (step.answer_mode === "all" || step.multi) return sameSet(picked, step.answer);
  if (step.interaction === "sort_groups" || step.format === "sort_groups") {
    const groups = step.groups || [];
    return groups.every((group) => sameSet((picked || {})[group.id] || [], (step.answer || {})[group.id] || []));
  }
  if (step.interaction === "order_steps" || step.format === "order_steps") {
    const want = answerIds(step);
    return Array.isArray(picked) && picked.length === want.length && picked.every((id, i) => id === want[i]);
  }
  return picked === step.answer || answerIds(step).includes(picked);
}

function currentStep(drill, session) {
  if (!session.step) {
    return {
      interaction: drill.format,
      prompt: drill.prompt,
      answer: drill.answer,
      answer_mode: drill.answer_mode,
      multi: drill.multi,
      options: drill.options,
      items: drill.items,
      groups: drill.groups,
      hotspots: drill.hotspots,
    };
  }
  return drill.steps[session.step - 1];
}

function creditNode(photo) {
  if (!photo || !photo.author) return null;
  const line = el("p", { class: "credit" });
  line.append(`${photo.author} · `);
  if (photo.licence_url) {
    const licence = document.createElement("a");
    licence.href = photo.licence_url;
    licence.target = "_blank";
    licence.rel = "noopener noreferrer";
    licence.textContent = photo.licence;
    line.append(licence);
  } else {
    line.append(photo.licence || "");
  }
  line.append(" · ");
  const source = document.createElement("a");
  source.href = photo.source;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = "source";
  line.append(source);
  return line;
}

function visualNode(drill, reveal, onHotspot, hotspots) {
  const visual = visualFor(drill, reveal);
  if (!visual) return null;
  const wrap = el("div", { class: reveal ? "visual reveal" : "visual" });
  const stage = el("div", { class: "scene-stage" });
  if (visual.photo) {
    const img = el("img", {
      src: visual.photo.src,
      alt: visual.photo.alt || "Scene to inspect",
    });
    stage.append(img);
  } else {
    stage.innerHTML = visual.svg;
  }
  const spots = hotspots || drill.hotspots;
  if (Array.isArray(spots)) {
    for (const spot of spots) {
      const box = padSpot(spot, drill.area === "spot" || Boolean(drill.image));
      const hit = Array.isArray(drill.answer) ? drill.answer.includes(spot.id) : drill.answer === spot.id;
      const btn = el("button", {
        class: reveal && hit ? "hotspot hit" : "hotspot",
        type: "button",
        "aria-label": "Scene detail",
        "data-spot": spot.id,
        style: `left:${box.x}%;top:${box.y}%;width:${box.w}%;height:${box.h}%`,
      });
      if (!reveal && onHotspot) {
        btn.addEventListener("click", () => onHotspot(spot.id));
      } else {
        btn.disabled = true;
      }
      stage.append(btn);
    }
  }
  wrap.append(stage);
  const zoom = el("button", {
    class: "zoom-btn",
    type: "button",
    text: "Zoom",
  });
  zoom.addEventListener("click", () => {
    const on = wrap.classList.toggle("zoomed");
    zoom.textContent = on ? "Fit" : "Zoom";
  });
  wrap.append(zoom);
  const credit = creditNode(visual.photo);
  if (credit) wrap.append(credit);
  return wrap;
}

function paceNode(session) {
  const target = 25;
  const spent = session.elapsed != null
    ? session.elapsed
    : Math.max(0, (performance.now() - session.t0) / 1000);
  const ratio = Math.min(1, spent / target);
  const wrap = el("div", { class: ratio >= 1 ? "pace hot" : "pace" });
  wrap.append(el("div", { class: "pace-row" }, [
    el("span", { text: "Visual Eye pace" }),
    el("span", { "data-pace": "1", text: `${Math.round(spent)}s / ${target}s` }),
  ]));
  const bar = el("div", { class: "bar" });
  bar.append(el("i", { style: `width:${Math.round(ratio * 100)}%` }));
  wrap.append(bar);
  return wrap;
}

function honestyNode(drill) {
  if (drill.area === "people") return el("p", { class: "honesty", text: PEOPLE_RULE });
  if (drill.area === "spot") return el("p", { class: "honesty", text: "A single clue is a guess to check, not proof." });
  return null;
}

function setDrillProgress(ratio) {
  const bar = document.getElementById("progress-top");
  if (!bar) return;
  const fill = bar.querySelector("i");
  const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
  bar.hidden = false;
  if (fill) fill.style.width = `${pct}%`;
}

function sessionRatio(session, spec) {
  if (spec.kind === "queue" && spec.queue && spec.queue.length) {
    const done = session.phase === "end" ? spec.queue.length : session.index + (session.phase === "feedback" ? 0.55 : 0.15);
    return done / spec.queue.length;
  }
  const target = 8;
  const current = session.answered + (session.phase === "answer" || session.phase === "feedback" ? 0.45 : 0);
  if (session.phase === "end") return 1;
  return Math.min(1, current / target);
}

export function mountPlayer(root, ctx) {
  const { drills, progress, spec, levelsMeta, onDone } = ctx;
  const session = {
    spec,
    areas: [],
    exclude: [],
    lastArea: null,
    lastType: null,
    index: 0,
    answered: 0,
    illusionShown: false,
    setPromptShown: false,
    drill: null,
    phase: "answer",
    t0: 0,
    elapsed: null,
    picked: null,
    chosen: [],
    placed: {},
    order: [],
    selected: null,
    step: 0,
    stepOk: [],
    wrongReason: false,
    grade: null,
    cues: null,
    note: "",
    levelNote: "",
    results: [],
    savedThis: false,
  };
  let clock = 0;

  function stopClock() {
    if (clock) clearInterval(clock);
    clock = 0;
  }

  function startClock() {
    stopClock();
    session.t0 = performance.now();
    session.elapsed = null;
    clock = setInterval(() => {
      const node = root.querySelector("[data-timer]");
      if (!node || session.elapsed != null) return;
      const seconds = Math.round((performance.now() - session.t0) / 1000);
      node.textContent = `${seconds}s`;
      const pace = root.querySelector("[data-pace]");
      if (pace) pace.textContent = `${seconds}s / 25s`;
      const fill = root.querySelector(".pace .bar i");
      if (fill) fill.style.width = `${Math.min(100, Math.round((seconds / 25) * 100))}%`;
    }, 250);
  }

  function freezeClock() {
    session.elapsed = Math.round((performance.now() - session.t0) / 100) / 10;
    stopClock();
  }

  function currentNote() {
    const field = root.querySelector("[data-note]");
    return field ? field.value : session.note;
  }

  function showDrill() {
    if (spec.kind === "queue") {
      session.drill = spec.queue[session.index] || null;
    } else {
      session.drill = pickNext({
        drills,
        entries: progress.entries,
        levels: progress.current_level,
        spec,
        excludeIds: session.exclude,
        today: londonToday(),
        moreArea: progress.more_area,
        lastArea: session.lastArea,
        lastType: session.lastType,
        sessionAreas: session.areas,
      });
    }
    if (!session.drill) {
      session.phase = "end";
      render();
      return;
    }
    session.phase = "answer";
    session.picked = null;
    session.chosen = [];
    session.placed = {};
    session.order = [];
    session.selected = null;
    session.step = 0;
    session.stepOk = [];
    session.wrongReason = false;
    session.grade = null;
    session.cues = null;
    session.note = "";
    session.savedThis = false;
    session.elapsed = null;
    render();
  }

  function afterSave() {
    session.answered += 1;
    session.exclude.push(session.drill.id);
    session.lastArea = session.drill.area;
    session.lastType = drillTypeCode(session.drill);
    session.areas.push(session.drill.area);
    if (spec.kind === "queue") session.index += 1;
    const single = spec.single || spec.kind === "item";
    if (spec.eye && session.answered >= 5) {
      session.phase = "end";
      render();
      return;
    }
    if (!single && !spec.eye && !session.illusionShown && session.answered === 5) {
      session.illusionShown = true;
      session.phase = "illusion";
      render();
      return;
    }
    if (!single && spec.kind !== "queue" && !session.setPromptShown && session.answered === 6) {
      session.setPromptShown = true;
      session.phase = "set";
      render();
      return;
    }
    if (single) {
      session.phase = "end";
      render();
      return;
    }
    showDrill();
  }

  function logCurrent() {
    const drill = session.drill;
    const correct = session.stepOk.length ? session.stepOk.every(Boolean) : session.grade;
    const entry = {
      date: londonToday(),
      drill_id: drill.id,
      area: drill.area,
      level: drill.level,
      correct,
      response_time_seconds: session.elapsed,
      cues_named: session.cues === true,
    };
    const note = currentNote().trim();
    if (note) entry.note = note.slice(0, 500);
    progress.entries.push(entry);
    const change = applyLevel(progress, drill.area);
    let saved = true;
    try {
      saveProgress(progress);
    } catch {
      saved = false;
    }
    session.results.push({ area: drill.area, correct });
    if (!saved) {
      session.levelNote = "Couldn't save on this device.";
    } else if (change.reason === "up") {
      session.levelNote = `${AREA_TITLE[drill.area]} moved up to level ${change.level}.`;
    } else if (saved && change.reason === "down") {
      session.levelNote = `${AREA_TITLE[drill.area]} moved down to level ${change.level}.`;
    } else if (change.reason === "need-cues") {
      session.levelNote = `${AREA_TITLE[drill.area]} is at ${change.correct} of 10. Name the cues on most of them to move up.`;
    } else {
      session.levelNote = "";
    }
  }

  function header() {
    const drill = session.drill;
    const count = spec.kind === "queue" && spec.queue
      ? `${session.index + 1} of ${spec.queue.length}`
      : spec.eye
        ? `${session.index + 1} of ${spec.queue.length}`
        : `Rep ${session.answered + (session.phase === "answer" || session.phase === "feedback" ? 1 : 0)}`;
    const top = el("div", { class: "drill-head" });
    const label = AREA_TITLE[drill.area];
    top.append(el("div", { class: "meta" }, [
      el("div", { class: "meta-main" }, [
        el("p", { class: "kicker", text: label }),
      ]),
      el("div", { class: "meta-side" }, [
        el("span", { class: "pill", text: count }),
        el("span", { class: "timer", "data-timer": "1", text: session.elapsed == null ? "0s" : `${session.elapsed}s` }),
      ]),
    ]));
    return top;
  }

  function feedbackBody() {
    const drill = session.drill;
    const marked = session.stepOk.length ? session.stepOk.every(Boolean) : false;
    const banner = el("div", {
      class: `result ${marked ? "good" : "bad"}`,
      text: resultLabel(marked),
    });
    const blocks = [banner];
    if (drill.pattern) blocks.push(el("p", { class: "pattern-name", text: drill.pattern }));
    blocks.push(copyBlock("copy answer-line", drill.answer_text || String(drill.answer)));
    blocks.push(copyBlock("copy", drill.explanation));
    if (drill.spot_in_life) blocks.push(copyBlock("copy", drill.spot_in_life));
    if (drill.source && !String(drill.source).startsWith("Created illustration")) {
      blocks.push(copyBlock("copy source", drill.source));
    }
    const caveat = honestyNode(drill);
    if (caveat) {
      caveat.classList.add("caveat");
      blocks.push(caveat);
    }
    if (drill.id === "PPL-02") {
      const grid = chartFor(drill, true);
      if (grid && grid.svg) {
        const fig = el("div", { class: "visual reveal" });
        fig.innerHTML = grid.svg;
        blocks.push(fig);
      }
    }
    blocks.push(el("button", {
      class: "btn btn-primary",
      type: "button",
      text: "Next",
      onClick: () => {
        if (session.savedThis) return;
        session.savedThis = true;
        session.cues = marked;
        logCurrent();
        afterSave();
      },
    }));
    return el("section", { class: "card feedback", "aria-live": "polite" }, blocks);
  }

  function finishStep(picked) {
    const drill = session.drill;
    const step = currentStep(drill, session);
    session.stepOk.push(stepCorrect(step, picked));
    const steps = drill.steps || [];
    if (session.step < steps.length) {
      session.step += 1;
      session.picked = null;
      session.chosen = [];
      session.placed = {};
      session.order = [];
      session.selected = null;
      render();
      return;
    }
    freezeClock();
    session.phase = "feedback";
    render();
  }

  function answerBody() {
    const drill = session.drill;
    const step = currentStep(drill, session);
    const parts = [];
    if (session.step > 0) parts.push(copyBlock("prompt", step.prompt));
    if (drill.area === "people") {
      parts.push(el("p", { class: "honesty caveat", text: PEOPLE_RULE }));
    }
    const kind = step.interaction || drill.format;
    if (drill.area === "spot" && drill.format === "hotspot") {
      parts.push(el("button", {
        class: "btn btn-secondary",
        type: "button",
        text: "Nothing unusual",
        onClick: () => {
          if (session.phase !== "answer") return;
          finishStep("nothing");
        },
      }));
      return parts;
    }
    if (kind === "pick_option" || (step.options && !step.multi)) {
      const list = el("div", { class: "choices" });
      for (const option of step.options || []) {
        list.append(el("button", {
          class: "choice",
          type: "button",
          text: option.label,
          onClick: () => finishStep(option.id),
        }));
      }
      parts.push(list);
    } else if (kind === "pick_option" && step.multi) {
      const list = el("div", { class: "choices" });
      for (const option of step.options || []) {
        const on = session.chosen.includes(option.id);
        list.append(el("button", {
          class: on ? "choice on" : "choice",
          type: "button",
          text: option.label,
          onClick: () => {
            session.chosen = on ? session.chosen.filter((id) => id !== option.id) : session.chosen.concat(option.id);
            render();
          },
        }));
      }
      parts.push(list);
      parts.push(el("button", {
        class: "btn btn-primary",
        type: "button",
        text: "Check",
        onClick: () => finishStep(session.chosen),
      }));
    } else if (kind === "sort_groups") {
      parts.push(sortNode(step));
    } else if (kind === "order_steps") {
      parts.push(orderNode(step));
    } else if (kind === "tap_phrase") {
      parts.push(phraseNode(drill, step));
    } else if (step.multi || drill.multi) {
      parts.push(el("button", {
        class: "btn btn-primary",
        type: "button",
        text: "Check",
        onClick: () => finishStep(session.chosen),
      }));
    }
    return parts;
  }

  function sortNode(step) {
    const wrap = el("div", { class: "sort" });
    const pool = el("div", { class: "sort-pool" });
    const placed = session.placed || {};
    const used = new Set(Object.values(placed).flat());
    for (const item of step.items || []) {
      if (used.has(item.id)) continue;
      pool.append(el("button", {
        class: session.selected === item.id ? "sort-card on" : "sort-card",
        type: "button",
        text: item.label,
        onClick: () => {
          session.selected = session.selected === item.id ? null : item.id;
          render();
        },
      }));
    }
    wrap.append(pool);
    for (const group of step.groups || []) {
      const bin = el("button", {
        class: "sort-bin",
        type: "button",
        onClick: () => {
          if (!session.selected) return;
          const next = { ...(session.placed || {}) };
          for (const key of Object.keys(next)) next[key] = next[key].filter((id) => id !== session.selected);
          next[group.id] = (next[group.id] || []).concat(session.selected);
          session.placed = next;
          session.selected = null;
          render();
        },
      });
      bin.append(el("strong", { text: group.label }));
      for (const id of placed[group.id] || []) {
        const item = (step.items || []).find((entry) => entry.id === id);
        bin.append(el("span", { class: "sort-chip", text: item ? item.label : id }));
      }
      wrap.append(bin);
    }
    const total = (step.items || []).length;
    if (used.size === total) {
      wrap.append(el("button", {
        class: "btn btn-primary",
        type: "button",
        text: "Check",
        onClick: () => finishStep(session.placed),
      }));
    } else {
      wrap.append(el("p", { class: "muted", text: "Tap a card, then tap the group where it belongs." }));
    }
    return wrap;
  }

  function orderNode(step) {
    const wrap = el("div", { class: "sort" });
    const pool = el("div", { class: "sort-pool" });
    for (const item of step.items || []) {
      if (session.order.includes(item.id)) continue;
      pool.append(el("button", {
        class: "sort-card",
        type: "button",
        text: item.label,
        onClick: () => {
          session.order = session.order.concat(item.id);
          render();
        },
      }));
    }
    wrap.append(pool);
    const slots = el("div", { class: "order-slots" });
    (step.items || []).forEach((_, index) => {
      const id = session.order[index];
      const item = (step.items || []).find((entry) => entry.id === id);
      slots.append(el("button", {
        class: "order-slot",
        type: "button",
        text: item ? `${index + 1}. ${item.label}` : `${index + 1}.`,
        onClick: () => {
          if (!id) return;
          session.order = session.order.filter((entry) => entry !== id);
          render();
        },
      }));
    });
    wrap.append(slots);
    if (session.order.length === (step.items || []).length) {
      wrap.append(el("button", {
        class: "btn btn-primary",
        type: "button",
        text: "Check",
        onClick: () => finishStep(session.order),
      }));
    } else {
      wrap.append(el("p", { class: "muted", text: "Tap the cards in order, earliest first." }));
    }
    return wrap;
  }

  function phraseNode(drill, step) {
    const wrap = el("div", { class: "talk" });
    const lines = drill.lines || (drill.message ? [{ speaker: drill.message.speaker, parts: drill.message.parts }] : null);
    const quote = drill.quote;
    const blocks = lines || (quote ? [{ speaker: "", parts: quote.parts }] : []);
    for (const line of blocks) {
      const bubble = el("p", { class: "bubble" });
      if (line.speaker) bubble.append(el("strong", { text: `${line.speaker}: ` }));
      for (const part of line.parts) {
        const on = session.chosen.includes(part.id);
        bubble.append(el("button", {
          class: on ? "phrase on" : "phrase",
          type: "button",
          text: part.text,
          onClick: () => {
            if (step.multi || drill.multi) {
              session.chosen = on ? session.chosen.filter((id) => id !== part.id) : session.chosen.concat(part.id);
              render();
            } else {
              finishStep(part.id);
            }
          },
        }));
      }
      wrap.append(bubble);
    }
    if (step.multi || drill.multi) {
      wrap.append(el("button", {
        class: "btn btn-primary",
        type: "button",
        text: "Check",
        onClick: () => finishStep(session.chosen),
      }));
    }
    return wrap;
  }

  function choiceReview() {
    const drill = session.drill;
    if (drill.format !== "multiple_choice" || !Array.isArray(drill.choices)) return null;
    const list = el("div", { class: "choices" });
    for (const choice of drill.choices) {
      const correct = choiceIsAnswer(choice, drill.answer);
      const picked = choice === session.picked;
      let cls = "choice";
      if (correct) cls += " right";
      if (picked && !correct) cls += " wrong";
      if (picked) cls += " on";
      list.append(el("button", { class: cls, type: "button", disabled: "disabled", text: choice }));
    }
    return list;
  }

  function render() {
    stopClock();
    root.replaceChildren();
    setDrillProgress(sessionRatio(session, spec));
    if (session.levelNote && session.phase !== "answer") {
      root.append(el("p", { class: "level-note", text: session.levelNote }));
    } else if (session.levelNote && session.phase === "answer") {
      root.append(el("p", { class: "level-note", text: session.levelNote }));
    }

    if (session.phase === "illusion") {
      root.append(el("section", { class: "card" }, [
        el("p", { class: "kicker", text: "Illusion check" }),
        el("h2", { class: "card-title", text: "What would this look like if it were random? What's a rival explanation?" }),
        el("p", { class: "muted", text: "One check per session. It is not scored." }),
        el("button", {
          class: "btn btn-primary",
          type: "button",
          text: "Continue",
          onClick: () => showDrill(),
        }),
      ]));
      return;
    }

    if (session.phase === "set") {
      root.append(el("section", { class: "card" }, [
        el("p", { class: "kicker", text: "Set" }),
        el("h2", { class: "card-title", text: "That's 6 reps." }),
        el("p", { text: "A daily set is 5–8 calls." }),
        el("div", { class: "grade-row" }, [
          el("button", { class: "btn btn-primary", type: "button", text: "Keep going", onClick: () => showDrill() }),
          el("button", { class: "btn btn-secondary", type: "button", text: "Stop", onClick: () => onDone() }),
        ]),
      ]));
      return;
    }

    if (session.phase === "end") {
      const right = session.results.filter((item) => item.correct === true).length;
      const total = session.results.length;
      const title = spec.kind === "queue" && spec.baseline
        ? "Baseline done. This is the starting line, not a grade."
        : spec.eye && total
          ? `Visual Eye done. ${right} of ${total} right.`
          : total
            ? `${right} of ${total} right.`
            : "Nothing left in this set.";
      root.append(el("section", { class: "card" }, [
        el("p", { class: "kicker", text: "Done" }),
        el("h2", { class: "card-title", text: title }),
        spec.baseline && total ? el("p", { text: `${right} of ${total} right.` }) : null,
        el("button", { class: "btn btn-primary", type: "button", text: "Back", onClick: () => onDone() }),
      ]));
      return;
    }

    const drill = session.drill;
    const shell = el("article", { class: session.phase === "feedback" ? "drill revealing" : "drill" });
    const meter = el("div", { class: "drill-progress", "aria-hidden": "true" });
    meter.append(el("i", { style: `width:${Math.round(sessionRatio(session, spec) * 100)}%` }));
    shell.append(meter);
    shell.append(header());
    if (spec.eye) shell.append(paceNode(session));
    const step = currentStep(drill, session);
    const chart = chartFor(drill, session.phase !== "answer");
    const hotspots = (chart && chart.hotspots) || step.hotspots || drill.hotspots;
    const visual = visualNode(drill, session.phase !== "answer", (id) => {
      if (session.phase !== "answer") return;
      const multi = step.multi || (session.step === 0 && (drill.multi || drill.answer_mode === "all"));
      if (multi) {
        session.chosen = session.chosen.includes(id)
          ? session.chosen.filter((item) => item !== id)
          : session.chosen.concat(id);
        render();
        return;
      }
      finishStep(id);
    }, session.step === 0 ? hotspots : null);
    if (visual) shell.append(visual);
    if (drill.prompt && session.phase === "answer" && session.step === 0) shell.append(copyBlock("prompt", drill.prompt));
    if (session.phase === "answer") {
      for (const node of answerBody()) shell.append(node);
    } else {
      shell.append(feedbackBody());
    }
    if (session.phase === "answer") {
      shell.append(el("button", { class: "btn btn-ghost leave", type: "button", text: "Leave without logging this one", onClick: () => onDone() }));
    }
    root.append(shell);
    if (session.phase === "answer") startClock();
    else {
      const node = root.querySelector("[data-timer]");
      if (node && session.elapsed != null) node.textContent = `${session.elapsed}s`;
    }
  }

  showDrill();
  return () => {
    stopClock();
    root.replaceChildren();
    const bar = document.getElementById("progress-top");
    if (bar) {
      bar.hidden = true;
      const fill = bar.querySelector("i");
      if (fill) fill.style.width = "0";
    }
  };
}
