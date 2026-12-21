# The Sharded Kingdom

An educational fantasy RPG for learning **cloud databases and big data**, built on the Week 13 course material *Cloud Databases: Big data on local servers and in the cloud*.

You are the **Knowledge Architect**. The Living Database that powers the world is failing: apps cannot reach their data, servers are overloaded, copies disagree, stations flood the archives, and one disaster could erase everything. You restore six regions by solving the problems that cloud databases and big data create.

| Region | Week 13 slides | You learn by… |
|---|---|---|
| 1. Forgotten Server Kingdom | 2–8 | Rebuilding a request path, assigning provider/team duties, diagnosing control vs data plane, placing copies across zones and regions |
| 2. Scaling Frontier | 9–12 | Choosing scale up / replicas / sharding as loads change, tuning serverless min/max under bursts, configuring a connection pool |
| 3. Replication Islands | 13–15, 17 | Routing reads during replication lag, choosing sync vs async, splitting a voting group, calculating round trips |
| 4. Disaster Recovery Citadel | 16, 18–20 | Leading a failover, matching protections to disasters, calculating RPO/RTO, configuring network rules and permissions |
| 5. Big Data Expanse | 21–30 | Calculating volumes and peaks, choosing partition keys, cutting scan cost, weighted averages, shuffles, live migration |
| 6. Nexus Core | 31–40 | Fair tests, bottleneck diagnosis, a performance lab (throughput, p95, failure rate, unit cost), TCO, architecture choice, final integrated mission |

Each mission has three steps: **Learn** (concept and slide reference, with the fantasy name beside the real term), **Practice** (a scored simulation or task), and **Check** (one question, explained). Some missions start as incidents instead, with the theory one tap away.

The **final mission** is an open **architecture sandbox**. The student sets every part of the Nexus Core's database and runs it through a simulated week of bursts, a zone fire, an accidental deletion, a regional outage and nightly reports. Any design that meets all seven targets passes. The student then explains the design in writing. Regions where the student struggled send an extra incident (an "echo") into that week.

The companion evolves at levels 4 and 9 and its guidance changes with it. The Codex reopens every lesson with its diagrams. An epilogue closes the story. Sound effects can be switched off in Settings.

Before and after knowledge scans (20 items each, two per outcome) measure ten learning outcomes. The **Learning Report** compares them, shows the student's written justification, and exports pseudonymous playtest data as CSV.

All infrastructure is **simulated in the browser** and labelled as such. No cloud account, server or paid service is involved.

---

## Play locally

The game is static HTML, CSS and JavaScript with no build step.

- **Easiest:** double-click `index.html`. It works directly from the file system in Chrome, Edge and Firefox.
- **Recommended (matches GitHub Pages exactly):** from the project folder run
  ```
  python3 -m http.server 8000
  ```
  then open <http://localhost:8000>.

Progress is saved automatically in the browser (localStorage). **Continue** on the main menu resumes it.

## Publish on GitHub Pages

1. Create a new repository on GitHub, for example `the-sharded-kingdom`.
2. Upload the **contents** of this folder (so `index.html` sits at the top level of the repository, not inside another folder). On github.com: **Add file → Upload files**, then drag in everything, including the `assets`, `css`, `js` and `docs` folders and the `.nojekyll` file.
   - Hidden file: if `.nojekyll` does not appear in your file browser, enable *show hidden files*, or create it on GitHub with **Add file → Create new file**, name it `.nojekyll`, leave it empty, and commit.
3. Commit the upload.
4. Open **Settings → Pages**. Under *Build and deployment*, choose **Source: Deploy from a branch**, **Branch: `main`**, **Folder: `/ (root)`**, then **Save**.
5. After a minute or two the site appears at `https://<your-username>.github.io/<repository-name>/`.

Using git instead:
```
git init
git add .
git commit -m "The Sharded Kingdom"
git branch -M main
git remote add origin https://github.com/<your-username>/<repository-name>.git
git push -u origin main
```
Then do step 4.

**Size:** the playable game is about 16 MB, and every file is far below GitHub's 100 MB limit. The 38 original images are not included (see `assets/source/README.md`): the game does not need them.

## For presentations

- **Settings → Presentation mode** unlocks every region and mission instantly. Rewards are still earned only once, and saved progress is kept.
- **Main menu → Course Map** shows how every Week 13 concept maps to a region, outcome, activity and assessment.
- **Learning Report → Print / save as PDF** exports a learner's before/after results.
- See `docs/DEMO_SCRIPT.md` for a 7-minute demo sequence.

## Project structure

```
index.html              single page; screens are sections
css/                    style (tokens, buttons, panels), menu, game (map/HUD), play (missions, sims), responsive
js/
  storage.js            localStorage save/settings, falls back to memory if blocked
  game-state.js         progress model; every change saves automatically
  player.js             levels, titles, name validation
  companion.js          Knowledge Spirit stages, abilities, map tips
  rewards.js            XP, crystals, achievements (granted once)
  ui.js                 screens, modals, toasts, DOM helper
  audio.js              synthesised sound effects (optional)
  panels.js             profile, companion, settings, help, inventory, codex, course map
  assessment.js         pre/post knowledge scans and the learning report
  world-map.js          map hotspots and region previews
  world-screen.js       region screen: guide, missions, challenge
  intro.js              create your Architect and the prologue
  main.js               boot, main menu, HUD, dock
  engine/
    mission.js          Learn → Practice → Check → Result; scoring and rewards
    widgets.js          choice, decide/classify, order, numeric, chain
    sims.js             11 interactive simulations (zones, scaling, serverless, pool, lag, quorum,
                        gatekeeper, recovery clock, partitions, scan builder, performance bench)
    sandbox.js          final architecture sandbox, written justification, slide-34 year-job simulation
    visuals.js          slide tables, flows, art cards, explorers
  content/
    core.js             learning outcomes, items, Knowledge Codex (55 entries)
    worlds-a.js         regions 1–3
    worlds-b.js         regions 4–6 and the final mission
    hints.js            Knowledge Spirit hints
assets/
  source/               where the 38 original images go to regenerate assets (not included; see its README)
  backgrounds/ worlds/ characters/ companions/ objects/ database/ rewards/ effects/ icons/ fonts/
  manifest.json         every game asset → its source image and crop box
tools/
  slice_assets.py       regenerates the game assets from assets/source (pip install pillow numpy scipy)
  upscale_backgrounds.py  optional: 2× AI-upscaled full-screen artwork (needs PyTorch; see docs/ASSETS.md)
  rrdbnet_upscale.py    Real-ESRGAN network used by upscale_backgrounds.py
  export_mapping.js     regenerates docs/ACADEMIC_MAPPING.md from the content (node)
tests/
  content_check.js      validates content and recomputes every course figure (node)
  playthrough.py        plays the whole game through the UI on desktop and mobile (playwright)
docs/
  ACADEMIC_MAPPING.md   outcomes, concept → slide → activity → assessment, slide coverage
  DESIGN_RATIONALE.md   audience, mechanics ↔ learning (LM-GM), learning theory, evaluation plan
  PLAYTEST_PROTOCOL.md  how to run and report a small playtest with classmates
  DEMO_SCRIPT.md        presentation sequence
  DEVELOPMENT_NOTES.md  design decisions and test record
  ASSETS.md             asset inventory
```

## Testing

```
node tests/content_check.js          # content integrity + course calculations
python3 -m http.server 8765 &        # then, with playwright installed:
python3 tests/playthrough.py         # full playthrough on desktop and mobile
```

## Credits

Artwork: images generated for this project (originals in `assets/source/`).
Fonts: Cinzel and Nunito, SIL Open Font License (licences in `assets/fonts/`).
Course content: Week 13, *Cloud Databases: Big data on local servers and in the cloud*.
