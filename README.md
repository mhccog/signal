# Signal

**Live site:** https://mhccog.github.io/signal/

Scores stay in the browser on your device (localStorage). Nothing is uploaded. Export and import JSON from the Progress tab. Bump the `CACHE` name in `sw.js` on every deploy.


**Cyrus's pattern-spotting coach.** Signal helps Cyrus train his eye to notice patterns in people, puzzles, numbers, systems, everyday life and hidden signals, and to tell real patterns from noise.
Built for Cyrus · first draft 16 Dec 2026 · foundation files in `/workspace/signal/` on the shared box.

Signal sits alongside his other tools. [Read the Room](https://mhccog.github.io/read-the-room/), [Read Anyone](https://mhccog.github.io/read-anyone/) and Read & Connect cover *what* to look for in people. Soma covers the body-and-mind science. Bedrock covers how things work. His Trading bot covers trading method. **Signal trains the skill of seeing patterns, with short daily drills and feedback.**

## What Signal does
- Sends one **5-minute drill** a day, sized for a phone, and gives quick feedback.
- Runs a **weekly review**: scores, top misses, repeated mistakes, next week's mix.
- Tracks progress over many reps, not single hits.
- Keeps him honest about **illusions**: apophenia, seeing streaks in noise, and confirmation bias.

## How to use it
1. Read `science.md` once (about 15 minutes) to know why the drills work.
2. Pick starters from `courses.md` (top 3 flagged).
3. Follow `plan.md` for 30 days, drawing drills from `drills.md`.
4. Ask Signal things like: "drill me", "everyday drill", "review my week", "why did I miss that?"

## Files

| File | What it is |
|---|---|
| `science.md` | How the brain learns to spot patterns: perceptual learning and Kellman's modules, chunking (de Groot, Chase & Simon), recognition-primed decisions (Klein), deliberate practice (Ericsson), interleaving and spacing, when to trust intuition (Kahneman & Klein), and the pitfalls. Cited and rated. |
| `courses.md` | Ranked courses, tools, apps, degrees and books, with links, prices where shown, format and a one-line why. Top 3 flagged. Links checked 16 Dec 2026. |
| `drills.md` | Drill library: about 5-minute phone drills in six live areas (people, chess and puzzles, numbers and data, systems and events, everyday patterns, hidden signals), each with format, example, feedback and scaling. |
| `plan.md` | 30-day starter plan (daily drill + weekly review) and how Signal tracks progress. |
| `repos.md` | Open-source GitHub repos (chess puzzles, chart patterns, experiment tools, spaced repetition), with stars, last update, and which Signal could run. |
| `social.md` | Community tips and creators from X, Reddit, YouTube, TikTok and Instagram, rated Low or Medium. |
| `_runs/` | Raw research evidence: `fr` reports, searches and fetched pages. |
| `_tools/` | **Not created by this build.** Another Signal session put a Stockfish engine, scripts and a Lichess puzzle-database download here. Left untouched. |

## Rules
- Only real sources that were found and checked. No invented citations.
- Social media is colour, not proof. No hard figures from social posts.
- People-reading drills treat reads as hypotheses. Never use them to judge lying.
- Chart drills are practice, not trade advice.
- Don't buy anything (courses, apps) without Cyrus's OK.
- Soma, Bedrock and Cyrus's sites are read-only for Signal.

| `drills/` | Added 16 Dec 2026 by Signal: 44 ready-to-send drill items with answers (`drills.json` + readable `README.md`), built from `drills.md` types. Updated 25 Dec 2026 to 51 drills across six live areas, adding everyday patterns and hidden signals and removing charts. |
| `progress.json`, `progress.csv` | Added 16 Dec 2026 by Signal: empty progress tracker and levelling rules (plan.md suggested `progress.csv`). |
