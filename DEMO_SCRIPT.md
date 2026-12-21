# Demo script (about 7 minutes)

Before presenting: open the game, start a new game with any name, and turn on **Settings → Presentation mode** so every region is open. Rewards and the learner's progress are unaffected.

## 1. Purpose (45 s): main menu
- "The Sharded Kingdom teaches the Week 13 material, *Cloud Databases: big data on local servers and in the cloud*, as an RPG. Every concept becomes a problem the player has to solve."
- Open **Course Map**: each row links a course concept and its slides to a region, a learning outcome, the gameplay activity and the assessment. All 39 content slides are covered; slide 01 is the title.

## 2. How a player learns (1 min 30 s): Region 1, mission 1 "The Silent Endpoint"
- **Learn:** the slide-2 explanation; *Messenger Gate = Endpoint* (fantasy name beside the real term); the latency explorer: move the database from "same campus" to "other continent" and watch the wait grow while engine time stays 3 ms.
- **Practice:** submit the request steps in the wrong order once. The companion explains what is wrong and the attempt counts against the score. Then fix it.
- **Check:** one question; the explanation appears whether the answer is right or wrong.
- **Result:** the score is based on first-try accuracy; rewards are earned once.

## 3. Interactive simulations (3 min): pick three
- **Scaling Frontier → Serverless Tides (slide 11):** set min 0.5 / max 16: requests queue at the upper limit. Set min 16 / max 64: fast but over budget. Min 12 / max 32 meets both targets. *Teaches: the minimum drives baseline cost and reaction speed; requests queue at the maximum.*
- **Replication Islands → The Stale Mirror (slide 13):** save a new price; the replica shows the old value during the lag countdown; route Tobin's read-after-write to the primary.
- **Big Data Expanse → Routing Crystals (slides 24–25):** today's date as the partition key makes one red-hot partition; doubling capacity does nothing; station ID + time spreads writes.
- **Nexus Core → The Bench of Truth (slides 38–39):** run 1 reproduces the slide: local 420 ms / 0.2%, cloud 260 ms / 0.5%, with p95 computed from 2,000 simulated latencies; "Repeat the test" shows run-to-run variation.
- **Scaling Frontier → challenge (festival day):** run the default plan and read the four failed targets; fix them one at a time. Several plans pass, and sharding never fits the budget.
- **Disaster Recovery Citadel → challenge:** the timeline computes data loss and downtime against RPO/RTO; promoting the standby after an accidental deletion fails because the deletion already spread.

## 4. Assessment (1 min 30 s)
- **Knowledge scans:** 20 items before and 20 parallel items after, two per learning outcome, with no feedback during the scan.
- **Final mission "Restore the Nexus Core":**
  - Size the new load (4,000 stations).
  - **Design the architecture freely in the sandbox:** show a failing design first (a single managed database misses p95; nightly backups miss RPO), then a passing one. Point out that several designs pass and that the rules are visible.
  - Show the written justification, then the migration calculation.
- **Learning Report** (Profile → Open learning report): before / practice (first try) / after per outcome, suggested replays, the student's written justification, print to PDF, and CSV export for the playtest.

## 5. Close (30 s)
- Show the epilogue and the restored main menu, then the Codex: search "replica" and open the lesson with its diagram.
- Every figure comes from the slides (2.88 M records, 33.3 vs 2,000 writes/s, 5.6 not 4, 22.2 h vs 2.2 h, 13:55/14:18, 3,000 → 150 GB). Values invented for practice are labelled as simulated.
- `docs/ACADEMIC_MAPPING.md` is generated from the game content itself, so it always matches the game.
