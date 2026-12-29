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
import { choiceIsAnswer, drillTypeCode, pickNext } from "./select.js";

function visualNode(drill, reveal, onHotspot) {
  const visual = visualFor(drill);
  if (!visual) return null;
  const wrap = el("div", { class: reveal ? "visual reveal" : "visual" });
  const stage = el("div", { class: "scene-stage" });
  if (visual.photo) {
    const img = el("img", {
      src: visual.photo.src,
      alt: "Scene to inspect",
    });
    stage.append(img);
  } else {
    stage.innerHTML = visual.svg;
  }
  if (Array.isArray(drill.hotspots)) {
    for (const spot of drill.hotspots) {
      const hit = drill.answer === spot.id;
      const btn = el("button", {
        class: reveal && hit ? "hotspot hit" : "hotspot",
        type: "button",
        "aria-label": "Scene detail",
        style: `left:${spot.x}%;top:${spot.y}%;width:${spot.w}%;height:${spot.h}%`,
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
  if (visual.photo) {
    wrap.append(el("p", { class: "credit" }, [
      `${visual.photo.author} · ${visual.photo.licence} · `,
    ]));
    const credit = wrap.querySelector(".credit");
    const link = document.createElement("a");
    link.href = visual.photo.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "source";
    credit.append(link);
  }
  wrap.append(el("p", { class: "cap", text: reveal ? "Cue highlighted. Now check your call." : visual.caption }));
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
    const isMc = drill.format === "multiple_choice" && Array.isArray(drill.choices);
    let correct = session.grade;
    if (isMc) {
      const right = choiceIsAnswer(session.picked, drill.answer);
      correct = session.wrongReason ? "right_answer_wrong_reason" : right;
    } else if (drill.format === "hotspot") {
      correct = session.picked === drill.answer;
    }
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
    const levelName = levelsMeta?.[String(drill.level)] || "";
    const count = spec.kind === "queue" && spec.queue
      ? `${session.index + 1} of ${spec.queue.length}`
      : spec.eye
        ? `${session.index + 1} of ${spec.queue.length}`
        : `Rep ${session.answered + (session.phase === "answer" || session.phase === "feedback" ? 1 : 0)}`;
    const top = el("div", { class: "drill-head" });
    top.append(el("div", { class: "meta" }, [
      el("div", { class: "meta-main" }, [
        el("p", { class: "kicker", text: drill.drill_type || AREA_TITLE[drill.area] }),
        el("p", { class: "meta-line", text: `${AREA_TITLE[drill.area]} · ${drill.id} · Level ${drill.level}` }),
      ]),
      el("div", { class: "meta-side" }, [
        el("span", { class: "pill", text: count }),
        el("span", { class: "timer", "data-timer": "1", text: session.elapsed == null ? "0s" : `${session.elapsed}s` }),
      ]),
    ]));
    if (levelName) top.append(el("p", { class: "level-name", text: levelName }));
    return top;
  }

  function feedbackBody() {
    const drill = session.drill;
    const isMc = drill.format === "multiple_choice" && Array.isArray(drill.choices);
    const isHot = drill.format === "hotspot";
    const pickedRight = isMc
      ? choiceIsAnswer(session.picked, drill.answer)
      : isHot
        ? session.picked === drill.answer
        : false;
    const marked = (isMc || isHot)
      ? (session.wrongReason ? "right_answer_wrong_reason" : pickedRight)
      : session.grade;
    const banner = el("div", {
      class: `result ${marked === true ? "good" : marked === "right_answer_wrong_reason" ? "warn" : "bad"}`,
      text: resultLabel(marked),
    });
    const shownAnswer = drill.answer_text || drill.answer;
    const blocks = [banner, el("h3", { class: "section-label", text: "Answer" }), copyBlock("copy", shownAnswer)];
    if (isMc) {
      const match = drill.choices.find((choice) => choiceIsAnswer(choice, drill.answer));
      if (match) blocks.push(copyBlock("copy answer-line", match));
    }
    blocks.push(el("h3", { class: "section-label", text: "Explanation" }), copyBlock("copy", drill.explanation));
    if (drill.source) {
      blocks.push(el("h3", { class: "section-label", text: "Source" }), copyBlock("copy source", drill.source));
    }
    if (drill.note && drill.note !== PEOPLE_RULE) {
      blocks.push(el("h3", { class: "section-label", text: "Note" }), copyBlock("copy", drill.note));
    }
    if (isMc && pickedRight) {
      blocks.push(el("button", {
        class: session.wrongReason ? "btn btn-warn" : "btn btn-ghost",
        type: "button",
        text: "Right answer, wrong reason",
        onClick: () => {
          session.note = currentNote();
          session.wrongReason = !session.wrongReason;
          render();
        },
      }));
    }
    if (!isMc && !isHot) {
      blocks.push(el("p", { class: "section-label", text: "How did the call go?" }));
      const grades = el("div", { class: "grade-row" });
      const options = [
        ["true", "Right", true],
        ["false", "Wrong", false],
        ["wrong-reason", "Right answer, wrong reason", "right_answer_wrong_reason"],
      ];
      for (const [key, label, value] of options) {
        grades.append(el("button", {
          class: session.grade === value ? "btn btn-primary" : "btn btn-secondary",
          type: "button",
          text: label,
          onClick: () => {
            session.note = currentNote();
            session.grade = value;
            render();
          },
        }));
      }
      blocks.push(grades);
    }
    blocks.push(el("p", { class: "section-label", text: "Could you say what you saw?" }));
    const cues = el("div", { class: "grade-row" });
    cues.append(el("button", {
      class: session.cues === true ? "btn btn-primary" : "btn btn-secondary",
      type: "button",
      text: "Yes, I named the cues",
      onClick: () => {
        session.note = currentNote();
        session.cues = true;
        render();
      },
    }));
    cues.append(el("button", {
      class: session.cues === false ? "btn btn-primary" : "btn btn-secondary",
      type: "button",
      text: "No, it was a guess",
      onClick: () => {
        session.note = currentNote();
        session.cues = false;
        render();
      },
    }));
    blocks.push(cues);
    const note = el("textarea", {
      "data-note": "1",
      rows: "2",
      placeholder: "What you saw, in one line",
    });
    note.value = session.note;
    blocks.push(el("label", { class: "field" }, [
      el("span", { text: "Note, optional" }),
      note,
    ]));
    const ready = session.cues !== null && (isMc || isHot || session.grade !== null);
    blocks.push(el("button", {
      class: "btn btn-primary",
      type: "button",
      text: "Log it and continue",
      disabled: ready ? null : "disabled",
      onClick: () => {
        if (!ready || session.savedThis) return;
        session.savedThis = true;
        session.note = currentNote();
        logCurrent();
        afterSave();
      },
    }));
    return el("section", { class: "card feedback", "aria-live": "polite" }, blocks);
  }

  function answerBody() {
    const drill = session.drill;
    const isMc = drill.format === "multiple_choice" && Array.isArray(drill.choices) && drill.choices.length;
    const isHot = drill.format === "hotspot";
    const parts = [];
    if (isHot) {
      parts.push(el("button", {
        class: "btn btn-secondary",
        type: "button",
        text: "Nothing unusual",
        onClick: () => {
          if (session.phase !== "answer") return;
          session.picked = "nothing";
          freezeClock();
          session.phase = "feedback";
          render();
        },
      }));
    } else if (!isMc) {
      const field = el("textarea", { "data-note": "1", rows: "3", placeholder: "Say the call before you look" });
      field.value = session.note;
      parts.push(el("label", { class: "field" }, [
        el("span", { text: "Your call" }),
        field,
      ]));
      parts.push(el("button", {
        class: "btn btn-primary",
        type: "button",
        text: "Reveal answer",
        onClick: () => {
          if (session.phase !== "answer") return;
          session.note = currentNote();
          freezeClock();
          session.phase = "feedback";
          render();
        },
      }));
    } else {
      const list = el("div", { class: "choices" });
      for (const choice of drill.choices) {
        list.append(el("button", {
          class: "choice",
          type: "button",
          text: choice,
          onClick: () => {
            if (session.phase !== "answer") return;
            session.picked = choice;
            freezeClock();
            session.phase = "feedback";
            render();
          },
        }));
      }
      parts.push(list);
    }
    return parts;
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
    const shell = el("article", { class: "drill" });
    const meter = el("div", { class: "drill-progress", "aria-hidden": "true" });
    meter.append(el("i", { style: `width:${Math.round(sessionRatio(session, spec) * 100)}%` }));
    shell.append(meter);
    shell.append(header());
    if (spec.eye) shell.append(paceNode(session));
    const honest = honestyNode(drill);
    if (honest) shell.append(honest);
    const visual = visualNode(drill, session.phase !== "answer", (id) => {
      if (session.phase !== "answer") return;
      session.picked = id;
      freezeClock();
      session.phase = "feedback";
      render();
    });
    if (visual) shell.append(visual);
    if (drill.prompt) shell.append(copyBlock("prompt", drill.prompt));
    if (session.phase === "answer") {
      for (const node of answerBody()) shell.append(node);
    } else {
      const review = choiceReview();
      if (review) shell.append(review);
      shell.append(feedbackBody());
    }
    shell.append(el("button", { class: "btn btn-ghost leave", type: "button", text: "Leave without logging this one", onClick: () => onDone() }));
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
