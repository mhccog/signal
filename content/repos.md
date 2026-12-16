# Signal · Open-source GitHub repos

*First draft 16 Dec 2026. Found with `fr repos` and re-checked with `fr repos --check`. Stars and "last push" are as GitHub reported them on 16 Dec 2026 and will change. Flags: DEAD = no push in over 2 years · STALE = over 1 year · quiet = over 6 months.*

**Short answer:** there is no ready-made, well-starred open-source *trainer* for human pattern recognition. The useful repos are building blocks: chess puzzle data and engines, candlestick-pattern detectors, experiment tools and spaced-repetition software. Most "perceptual learning" and "micro-expression" repos are machine-learning research code, not training tools for people.

## Can Signal run any of these?

| Repo | Runs on the box? |
|---|---|
| **Stockfish** | ✅ **Already on the box.** Another Signal session put a Stockfish binary and a helper script in `/workspace/signal/_tools/` (`stockfish`, `eng.py`), plus a download of the Lichess puzzle database in `_tools/puzzles/` (still growing when checked). I did not touch these. Signal can use them to check chess-drill answers and label positions. |
| **Lichess puzzle database** | ✅ Data, not code. Free to download from https://database.lichess.org/ (the page says the files may be downloaded, modified and redistributed). Good source of tagged puzzles for drills K2–K5. |
| Candlestick detectors (cm45t3r/candlestick, TA-Lib) | ✅ Runnable in Python/JS, but they *detect* textbook patterns by fixed rules. Useful only to auto-label practice charts, and they lean on named patterns rather than pure price action. |
| PsychoJS / PsychoPy | ⚙️ Possible for building a browser "classify and get feedback" drill, but it's a developer toolkit. Not needed for message-based drills. |
| Anki | ⚙️ Desktop app; heavy to run headless. Easier for Cyrus to use the app directly. |

## Chess and puzzles

| Repo | Stars | Last push | What it's good for | Signal could run? |
|---|---|---|---|---|
| [lichess-org/lila](https://github.com/lichess-org/lila) | 19.1k | 2026-12-16 | Source code of Lichess, the free chess site with puzzles | Not needed; use the website |
| [official-stockfish/Stockfish](https://github.com/official-stockfish/Stockfish) | 17.8k | 2026-12-13 | Strong free chess engine; checks solutions and evaluates positions | ✅ Already present on the box |
| [nmrugg/stockfish.js](https://github.com/nmrugg/stockfish.js) | 1.2k | 2026-12-10 | Stockfish for web browsers | Possible for a future web drill page |
| [brianch/offline-chess-puzzles](https://github.com/brianch/offline-chess-puzzles) | 233 | 2026-08-23 | View and solve puzzles from the Lichess puzzle database, offline | Possible (Rust desktop tool) |
| [ornicar/lichess-puzzler](https://github.com/ornicar/lichess-puzzler) | 181 | 2026-10-23 | Lichess's own puzzle generator | Possible, not needed |
| [shaack/cm-chessboard](https://github.com/shaack/cm-chessboard) | 312 | 2026-11-19 | Lightweight chessboard for web pages | Useful if Signal builds a phone drill page |
| [jupiutrera/open-chess](https://github.com/jupiutrera/open-chess) | 20 | 2026-12-16 | Open-source chess training: engine review, bots, ~104k puzzles | Possible |
| [mjrousos/ChessTrainer](https://github.com/mjrousos/ChessTrainer) | 2 | 2026-10-19 | Small tactics puzzle app (Blazor) | Low value |

## Charts and candlesticks

| Repo | Stars | Last push | What it's good for | Signal could run? |
|---|---|---|---|---|
| [TA-Lib/ta-lib](https://github.com/TA-Lib/ta-lib) | 1.8k | 2026-12-16 | Technical-analysis library with candlestick-pattern detection | ✅ Could auto-label practice charts |
| [cm45t3r/candlestick](https://github.com/cm45t3r/candlestick) | 549 | 2026-12-05 | JavaScript candlestick-pattern detection (MIT) | ✅ Same use |
| [stockalgo/stolgo](https://github.com/stockalgo/stolgo) | 373 | 2026-12-16 | Price-action APIs, pattern and trend detection | Possible |
| [przemyslawbak/OHLC_Candlestick_Patterns](https://github.com/przemyslawbak/OHLC_Candlestick_Patterns) | 42 | 2026-11-01 | Detects 40 bullish and 40 bearish candle patterns (C#) | Low value |
| [hackingthemarkets/candlestick-screener](https://github.com/hackingthemarkets/candlestick-screener) | 687 | 2023-04-07 | Web screener for candlestick patterns · **DEAD** | No |
| [TheWafool/faketrader](https://github.com/TheWafool/faketrader) | 0 | 2026-11-13 | Paper trader and trainer: replay charts, quiz on patterns, journal | Unproven (no stars) |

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
- Check the licence before reusing code. GPL/AGPL code (Stockfish, Lichess) carries share-alike conditions; MIT/BSD code is more permissive. This matters only if Signal publishes a site.
- Repos with "no-clear-license" should not be reused.
