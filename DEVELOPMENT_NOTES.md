# Development notes

## Decisions

- **Course focus.** The game follows the Week 13 brief: cloud databases and big data are the main content. The earlier draft's SQL/tables curriculum was replaced. Region names and themes follow the master prompt; the existing artwork was reassigned to fit (village → server kingdom, library city → scaling frontier, islands → replication islands, dark fortress → recovery citadel with its corrupted/restored pair, rune dungeon "archive chambers" → big data expanse, central crystal tower → Nexus Core).
- **No SQL engine.** Week 13 contains no SQL syntax, so SQLite WASM would add weight without teaching the course. Learning is driven by simulations whose results come from real calculations in JavaScript.
- **Simulations are labelled.** Every simulated value says so in the game. Values from the slides are kept exactly; invented values (latencies, capacity units, credits, column sizes, partition limits, extra scenario times) are flagged in the game and in `ACADEMIC_MAPPING.md`.
- **Performance lab.** Latencies are generated from a seeded log-normal distribution and scaled so that run 1 reproduces slide 39 exactly (p95 420 ms local, 260 ms cloud). Failure counts give 0.2% and 0.5% of 120,000 requests. Later runs vary by a few percent, which shows why tests are repeated.
- **Serverless model.** Capacity starts at the minimum, roughly doubles per step while demand exceeds it, never passes the maximum, and scales down slowly. Tuned so the targets require a maximum of at least 32 (the queue-at-limit lesson) and a minimum high enough to react, but not so high that baseline cost breaks the budget.
- **Scoring.** First-try accuracy; −25 points per failed attempt on a part (minimum 25); a knowledge check counts only on the first try; score = 70% practice + 30% check. Rewards (XP, items, crystals) are granted once, on first completion. Exploring a simulation is free; only pressing its Run/Check button counts as an attempt.
- **No guessing patterns.** Options in decision sets and in the knowledge scans are shuffled deterministically by their text, so the right answer's position carries no pattern. Answer explanations are shown for every option.
- **Rewards have purposes.** Knowledge Crystals pay for practice hints. Fragments, artifacts and tokens record mission mastery per region (a region challenge opens when all its missions are done). Architecture Components from five challenges open the Nexus Core.
- **Visible consequences.** Region backdrops start grey and dark and regain colour with each completed mission; the Citadel switches from corrupted to restored artwork; map markers turn green; the companion evolves at levels 4 and 9.
- **Storage.** localStorage holds progress and settings. It works from `file://` and GitHub Pages, and falls back to memory with a warning if a browser blocks it. IndexedDB was unnecessary for data this small.
- **No build step or frameworks.** Classic scripts sharing one namespace, so the game also runs by double-clicking `index.html`.
- **Fonts bundled.** Cinzel and Nunito (OFL) ship in `assets/fonts`: no third-party requests, and the game works offline.
- **Presentation mode.** A setting unlocks everything for demonstrations without changing earned rewards.

## Revision after the professor-style review
- **Final mission → open design sandbox** with visible rules, seven targets and a simulated week. Any valid design passes (verified: 2 shards + 2 replicas, 2 shards + 4 replicas, and 4 shards + 3 replicas all pass; a single managed database, a date key, missing replicas, no pool, no standby, nightly backups, no cross-region copy, a row-store report and 8 shards each fail for their course reason). Failed runs cost 10% of that part (exploration is encouraged).
- **Written justification** (reasons plus at least 40 words), saved to the report and the CSV.
- **Echoes:** regions with a first-try average below 80% add an incident to the final week.
- **Visible models:** the serverless, pool, slide-34 and sandbox simulations show their rules. Serverless now has six valid settings; the pool has two.
- **Assessment:** 20 items per scan (two per outcome; half the new ones are application items with unseen numbers). A skipped pre-scan is recorded.
- **Hints** cost a crystal and cap the part at 75%; achievements no longer give crystals; every mission now has a hint.
- **New content:** a slide-34 full-year job simulation (memory spill, shuffle, skew); a slide-36 TCO calculation including a traffic-doubling reversal; three incident-style missions to vary the rhythm.
- **Accessibility:** overloaded gauges show text labels (OVER, HIGH, ⚠) as well as colour.
- **Playtest support:** a time-on-task log, a CSV export, `PLAYTEST_PROTOCOL.md` and `DESIGN_RATIONALE.md`. **No playtest has been run yet:** the results template must be filled with real data.

## Revision 2 (second review)
- **Companion evolution now changes guidance.** From the Advanced form, a mistake shows links to the Codex entries to review. The Legendary form gives a crystal-free first hint per mission; a hint still caps the part at 75%.
- **Codex lessons:** every learned entry reopens its full lesson, with the slide table, diagram and interactive explorer.
- **Region challenges as simulations:** the Kingdom challenge starts with a placement-and-drill simulation. The Frontier challenge is a festival-day simulation combining replicas, the serverless range, a connection pool and storage copies; seven designs pass, and sharding never fits the budget (the slide-10 lesson for modest writes). Reasons follow the simulation.
- **Replication Islands challenge as a simulation:** a storm day (link failure, then a primary crash) tests each data set's replication mode and read routing against its own requirements, with every failure naming its slide rule. Four of the five region challenges are now simulations followed by reasons; the Big Data Expanse challenge stays a calculation plus design decisions, and those same decisions are tested in simulation in the final sandbox.
- **World memory:** the map shows restoration stars per region; the HUD shows network stability (average first-try challenge score); after the finale the main menu shows the legendary spirit and "restored".
- **Ending:** an epilogue in which every guide recalls what the learner fixed, using the course terms.
- **Sound:** synthesised effects for right, wrong, reward and level-up, with a toggle in Settings.

## Test record (latest run)

- `tests/content_check.js`: 33 missions/challenges and 55 Codex entries validated (every Codex entry taught, every answer index valid, one correct option per question, explanations present); 15 course figures recomputed from first principles.
- `tests/playthrough.py` on desktop (1440×900) and mobile (390×844), through the real UI (including the sandbox, the justification and the CSV export):
  - Create player → prologue → pre-scan.
  - All 6 regions and all 27 missions with every practice part and check; all 6 challenges; the final mission.
  - Post-scan, learning report, profile, codex (including search), inventory, companion, help, settings, course map (33 rows).
  - Reload mid-game and Continue: progress intact.
  - A deliberate wrong attempt lowers the score.
  - Result: both passed, no console errors.
- Earlier Stage 2 test (menu, validation, settings, reset, new-game confirmation) also passed on desktop, tablet and mobile.
- Loading from `file://` was verified: fonts load, saving works, and the save survives a reload.
