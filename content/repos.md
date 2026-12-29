# Signal · Open-source GitHub repos

*First draft 16 Dec 2026. Found with `fr repos` and re-checked with `fr repos --check`. Stars and "last push" are as GitHub reported them on 16 Dec 2026 and will change. Flags: DEAD = no push in over 2 years · STALE = over 1 year · quiet = over 6 months.*

**Short answer:** there is no ready-made, well-starred open-source *trainer* for human pattern recognition. The useful repos are building blocks: experiment tools and spaced-repetition software. Most "perceptual learning" and "micro-expression" repos are machine-learning research code, not training tools for people.

## Can Signal run any of these?

| Repo | Runs on the box? |
|---|---|
| PsychoJS / PsychoPy | ⚙️ Possible for building a browser "classify and get feedback" drill, but it's a developer toolkit. Not needed for message-based drills. |
| Anki | ⚙️ Desktop app; heavy to run headless. Easier for Cyrus to use the app directly. |

## Perceptual learning, experiments and micro-expressions

| Repo | Stars | Last push | What it's good for | Signal could run? |
|---|---|---|---|---|
| [psychopy/psychopy](https://github.com/psychopy/psychopy) | 2.1k | 2026-12-16 | Runs psychology and neuroscience experiments | Possible, developer tool |
| [psychopy/psychojs](https://github.com/psychopy/psychojs) | 193 | 2026-12-16 | Online version of PsychoPy, for browser experiments | Possible for a classify-and-feedback drill page |
| [Vision-Intelligence-and-Robots-Group/awesome-micro-expression-recognition](https://github.com/Vision-Intelligence-and-Robots-Group/awesome-micro-expression-recognition) | 194 | 2025-08-21 | List of machine-learning papers on micro-expression recognition · STALE | Research only; not a human trainer |
| [uark-cviu/Micron-BERT](https://github.com/uark-cviu/Micron-BERT) | 183 | 2026-05-12 | Research model for automatic micro-expression recognition | Research only |

*No open-source trainer for people to practise reading micro-expressions or body language turned up. The established trainers are commercial (Paul Ekman Group, Humintell; see `courses.md`).*

## Spaced repetition

| Repo | Stars | Last push | What it's good for | Signal could run? |
|---|---|---|---|---|
| [ankitects/anki](https://github.com/ankitects/anki) | 33.5k | 2026-12-16 | Spaced-repetition flashcards | Easier as an app for Cyrus |
| [open-spaced-repetition/free-spaced-repetition-scheduler](https://github.com/open-spaced-repetition/free-spaced-repetition-scheduler) | 756 | 2026-04-21 | Spaced-repetition scheduling algorithm (MIT) · quiet | ✅ Could schedule review of misses |
| [VienDinhCom/supermemo](https://github.com/VienDinhCom/supermemo) | 337 | 2025-03-28 | SuperMemo 2 algorithm in JS/TS (MIT) · STALE | ✅ Simple scheduler for miss reviews |

## Licence notes
- Check the licence before reusing code. GPL/AGPL code carries share-alike conditions; MIT/BSD code is more permissive. This matters only if Signal publishes a site.
- Repos with "no-clear-license" should not be reused.
