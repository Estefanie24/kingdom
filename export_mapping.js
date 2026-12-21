#!/usr/bin/env node
/* Generates docs/ACADEMIC_MAPPING.md from the game's own content files,
 * so the mapping can never drift from what the game actually teaches.
 * Usage (from the project root):  node tools/export_mapping.js            */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
global.window = {}; global.NEXUS = window.NEXUS = { ui: { el: () => ({}) } };
["core.js", "worlds-a.js", "worlds-b.js", "hints.js"].forEach(f => require(path.join(root, "js/content", f)));
global.document = { querySelector: () => null };
require(path.join(root, "js/assessment.js"));
const N = window.NEXUS;
const ACT = { order: "Ordering task", classify: "Classification", decide: "Decision set", numeric: "Calculation", chain: "Incident decision chain", choice: "Decision",
  zones: "Placement simulation + disaster drill", scaling: "Scaling simulation", serverless: "Capacity simulation", pool: "Connection-pool simulation",
  lag: "Replication-lag simulation", quorum: "Partition / voting simulation", gatekeeper: "Access-control simulation", recoveryClock: "RPO/RTO timeline simulation",
  partitions: "Partition-key simulation", scanBuilder: "Query-scan simulation", bench: "Performance-test simulation",
  sandbox: "Architecture sandbox + simulated week", justify: "Reasons + written justification", spill: "Full-year job simulation (memory, shuffle, skew)", festival: "Festival-day capacity simulation", mirrors: "Storm-day replication simulation" };
const all = N.content.allMissions();
const out = [];
out.push("# The Sharded Kingdom: Academic Mapping Report", "");
out.push("Source: *Week 13, Cloud Databases: Big data on local servers and in the cloud* (slides 01–40; slide 01 is the title slide).", "");
out.push("This report is generated from the game's content files (`node tools/export_mapping.js`), so it always matches what the game teaches. The same table is available in the game under **Main menu → Course Map**.", "");
out.push("## 1. Learning outcomes", "");
out.push("| ID | Outcome | Taught in | Practised by | Measured by |", "|---|---|---|---|---|");
N.outcomes.forEach(o => {
  const ms = all.filter(x => x.m.outcome === o.id);
  const pre = N.assessment.ITEMS.pre.find(i => i.o === o.id), post = N.assessment.ITEMS.post.find(i => i.o === o.id);
  out.push(`| ${o.id} | ${o.t} | ${ms.map(x => x.m.title).join("; ")} | ${[...new Set(ms.flatMap(x => x.m.practice.map(p => ACT[p.type])))].join("; ")} | Knowledge checks; challenges; pre-scan Q: “${pre.q}”; post-scan Q: “${post.q}” |`);
});
out.push("", "## 2. Concept → slide → region → activity → assessment", "");
out.push("| Course concept | Week 13 slides | Region | Outcome | Gameplay activity | Assessment |", "|---|---|---|---|---|---|");
all.forEach(({ w, m }) => {
  out.push(`| ${m.term || m.title} | ${m.slides.join(", ")} | ${w.id}. ${w.name} | ${m.outcome} | ${m.practice.map(p => ACT[p.type]).join(" → ")} | ${m.challenge ? (m.final ? "Final integrated assessment: sizing, open design sandbox, written justification, migration" : "Region challenge (scored)") : "Scored practice + knowledge check"} |`);
});
out.push("", "## 3. Slide coverage", "");
out.push("| Slide | Taught in |", "|---|---|");
const titles = { 1: "Title: Cloud Databases (big data on local servers and in the cloud)", 2: "How a cloud database works", 3: "Location and management are separate choices", 4: "Who manages each part of the system?", 5: "What does a managed service handle?", 6: "The control plane and the data plane", 7: "Regions and availability zones", 8: "Why separate compute and storage?", 9: "How Aurora stores six copies", 10: "Three ways to scale", 11: "Serverless database capacity", 12: "How connection pools reduce delays", 13: "Why a read replica can return old data", 14: "Synchronous and asynchronous replication", 15: "How a majority protects distributed writes", 16: "What happens during failover?", 17: "Distance and response time", 18: "Availability, backups and disaster recovery", 19: "How much loss and downtime can we accept?", 20: "Network access and data permissions", 21: "Estimating data volume", 22: "Average write rates can hide spikes", 23: "Partitioning and sharding", 24: "How a partition key creates a hot spot", 25: "Why automatic scaling can still limit requests", 26: "How warehouses read less data", 27: "Combining results from several nodes", 28: "Why moving data can slow a query", 29: "Moving a live database to the cloud", 30: "How long does it take to upload 1 TB?", 31: "A fair local and cloud test", 32: "Where storage bottlenecks appear", 33: "When many users connect at once", 34: "What slows a full year of analysis?", 35: "Network outages and hardware failures", 36: "Total cost of ownership", 37: "How scan volume affects the bill", 38: "How to measure database performance", 39: "Reading a simulated performance test", 40: "Choosing an architecture for big data" };
let missing = [];
for (let s = 1; s <= 40; s++) {
  const ms = all.filter(x => x.m.slides.includes(s)).map(x => x.m.title);
  if (!ms.length && s !== 1) missing.push(s);
  out.push(`| ${s} · ${titles[s]} | ${ms.join("; ") || (s === 1 ? "Title slide: sets the game's theme (cloud databases and big data)" : "–")} |`);
}
out.push("", "## 4. Course figures preserved", "");
out.push("| Figure (slide) | Value in the game |", "|---|---|");
[["Data volume (21)", "2,000 stations × one 500-byte record/min → 2.88 M records ≈ 1.44 GB per day; ≈1.05 billion records ≈ 525.6 GB per 365 days"],
 ["Write rates (22)", "≈33.3 writes/s average; 2,000 writes/s peak = 60× the average"],
 ["Weighted average (27)", "(20 + 540) ÷ (10 + 90) = 5.6 bikes, not the naive 4"],
 ["Transfer time (30)", "1 TB = 8 trillion bits: 80,000 s ≈ 22.2 h at 100 Mbps; ≈2.2 h at 1 Gbps"],
 ["RPO / RTO (19)", "Failure 14:00, recovery point 13:55 → 5 min > RPO 2; back 14:18 → 18 min ≤ RTO 30"],
 ["Scan cost (37)", "30 × 100 GB = 3,000 GB → 30 × 5 GB = 150 GB, a 95% drop"],
 ["Aurora (9)", "Two copies in each of three AZs = six copies"],
 ["Performance test (39)", "2,000 writes/s; p95 ≤ 300 ms; < 1% failures; local 420 ms / 0.2%, cloud 260 ms / 0.5% (run 1 reproduces these exactly)"]
].forEach(r => out.push(`| ${r[0]} | ${r[1]} |`));
out.push("", "Values that are **not** from the slides are labelled in the game as simulated or invented for practice: latency round trips (slides 2, 17 exercises), serverless capacity units and credits (11), connection-pool timings (12), the partition throughput limit (24–25), column sizes (26), test-run credits for unit cost (38), the 4,000-station and 2 TB variants used in challenges, and the extra scenario times in the Citadel challenge.", "");
out.push("## 5. Assessment design", "",
  "- **Pre-game knowledge scan:** 20 items, two per outcome, no feedback until the end (fair baseline). A skipped scan is recorded as skipped.",
  "- **Missions:** each concept is taught (Learn), practised in a scored interactive task (Practice), and checked (one question). Every option, right or wrong, is explained. Three missions start as incidents, with the theory one tap away.",
  "- **Scoring:** first-try accuracy. Each extra failed attempt on a part lowers it by 25 points (10 in the exploratory final sandbox; minimum 25). A hint costs a Knowledge Crystal and caps the part at 75%. A knowledge check counts only if correct on the first try. Mission score = 70% practice + 30% check. Rewards are granted once. Answer positions are shuffled deterministically, so the right answer's position carries no pattern.",
  "- **Region challenges:** scenario-based decision sets and simulations that combine a region's concepts.",
  "- **Final integrated assessment:** (1) size a new load; (2) design the architecture freely in a sandbox and run it through a simulated week of bursts, a zone fire, an accidental deletion, a regional outage and nightly reports, where any design meeting all seven targets passes; (3) choose the reasons for the design and write a justification of at least 40 words, saved to the learning report; (4) calculate the migration time. Regions with a first-try average below 80% add an extra incident (an echo) to the week.",
  "- **Post-game knowledge scan:** 20 parallel items on the same outcomes, half of them applying the concepts to numbers the game never showed. The Learning Report compares before / practice / after per outcome, lists suggested replays, shows the written justification, and exports pseudonymous playtest data as CSV.", "");
fs.writeFileSync(path.join(root, "docs/ACADEMIC_MAPPING.md"), out.join("\n"));
console.log("docs/ACADEMIC_MAPPING.md written · slides not taught:", missing.length ? missing.join(", ") : "none");
