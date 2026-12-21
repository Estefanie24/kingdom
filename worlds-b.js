/* The Sharded Kingdom – content/worlds-b.js
 * Regions 4–6: recovery & security (slides 16, 18–20), big data (21–30),
 * local vs cloud evaluation (31–40) and the final integrated mission.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var W = NEXUS.worldsData = NEXUS.worldsData || [];

  /* =================== WORLD 4 =================== */
  W.push({
    id: 4, name: "Disaster Recovery Citadel", x: 29.6, y: 27,
    theme: "Availability, security and recovery", slides: "16, 18–20",
    tagline: "When the towers fall, the plan is all that stands.",
    summary: "A major infrastructure failure threatens the world. Lead failovers, choose the right protection for each disaster, measure loss and downtime, and lock the gates.",
    preview: "worlds/w6-fortress-corrupted", scene: "worlds/w6-fortress-corrupted", restoredScene: "worlds/w6-fortress",
    item: "artifacts", component: true,
    npc: { img: "characters/npc-guardian", name: "Sentinel Vael", role: "Guardian of the citadel" },
    intro: [
      "Architect. The Corruption struck the citadel's primary tower. Orders are failing and the gates stand open.",
      "Recovery is not luck. It is a plan built before the storm, measured in minutes of loss and minutes of darkness.",
      "Restore the towers, and teach me which shield answers which disaster."
    ],
    missions: [
      {
        id: "w4m1", title: "The Fallen Primary", fantasy: "Raising the second tower", term: "Failover (Multi-AZ standby)", slides: [16], outcome: "O5",
        incident: "🔥 The primary database tower is down. Orders are failing right now. Sentinel Vael needs you to lead the failover.",
        codex: ["failover", "standby"],
        learn: "<p><b>Database failover:</b> if the primary fails in an <b>RDS Multi-AZ</b> DB instance deployment, the platform can <b>promote the standby</b> and <b>update the endpoint's DNS record</b>.</p>" +
          "<p><b>Application recovery:</b> open connections may break. The app must <b>reconnect</b> and <b>check the outcome of requests that received no reply</b> before trying them again (slide 16).</p>",
        visuals: [{ type: "flow", nodes: [{ t: "Primary fails", img: "characters/enemy-corrupted", hot: true }, { t: "Standby promoted", img: "objects/w6-tower-shield" }, { t: "Endpoint DNS updated", img: "database/join-portals" }, { t: "App reconnects", img: "objects/w1-shop" }] }],
        practice: [{ type: "chain", goal: "The primary tower has fallen. Lead the failover, step by step.", steps: [
          { situation: "🔥 The primary in Zone A has failed and orders are failing. Your first action?", options: [
            { t: "Wait for the primary to be repaired", why: "Waiting extends the outage; the standby exists for exactly this." },
            { t: "Restore last night's backup", why: "A restore is slower and loses data; the standby is current." },
            { t: "Promote the standby in Zone B", ok: true, why: "In an RDS Multi-AZ deployment the platform can promote the standby." }
          ] },
          { situation: "The standby is now the primary. How do apps find it?", options: [
            { t: "The endpoint's DNS record is updated to point to the new primary", ok: true, why: "Apps keep using the same endpoint name, which now resolves to the new primary." },
            { t: "Hard-code the standby's address into every app", why: "Fragile; the platform updates the endpoint's DNS record instead." }
          ] },
          { situation: "Open connections broke during the switch. What must the app do?", options: [
            { t: "Nothing: connections move automatically", why: "Slide 16: open connections may break." },
            { t: "Reconnect to the endpoint", ok: true, why: "The app must reconnect." }
          ] },
          { situation: "Some order requests received no reply before the failure. Before retrying them…", options: [
            { t: "Retry them all immediately", why: "Some may have committed already; blind retries can create duplicate orders." },
            { t: "Check the outcome of each one, then retry only those that did not complete", ok: true, why: "The app must check the outcome of requests that received no reply before trying them again." }
          ] }
        ] }],
        check: { prompt: "Why is a standby server not enough protection against an accidental DELETE?", options: [
          { t: "The standby is too slow to take over", why: "Speed is not the issue." },
          { t: "The deletion is copied to the standby as well", ok: true, why: "Slide 18: with a standby, accidental deletions can spread." },
          { t: "Standbys only work across regions", why: "A Multi-AZ standby sits in another zone of the same region." },
          { t: "Standbys cannot be promoted", why: "Promoting the standby is exactly what failover does." }
        ] }
      },
      {
        id: "w4m2", title: "Three Shields", fantasy: "Shield tower · time crystal · refuge citadel", term: "Standby · Point-in-time recovery · Cross-region recovery", slides: [18], outcome: "O5",
        codex: ["pitr", "cross-region"],
        learn: "<p>Each protection answers a different disaster, and each leaves a remaining risk or requirement.</p>",
        visuals: [{ type: "table", caption: "Availability, backups and disaster recovery (slide 18)", head: ["Protection", "Purpose", "Remaining risk or requirement"], rows: [
          ["Standby server", "Takes over after a server fails", "Accidental deletions can spread"],
          ["Point-in-time recovery", "Restores data from before a mistake", "Needs usable backups and logs"],
          ["Cross-region recovery", "Restores service after a regional outage", "Check data gaps and redirect apps"]] }],
        practice: [{ type: "classify", goal: "Disasters strike the citadel. Raise the right shield for each one.", buckets: ["Standby server", "Point-in-time recovery", "Cross-region recovery"], items: [
          { t: "The primary server's hardware fails", answer: 0, why: "A standby takes over after a server fails." },
          { t: "An analyst accidentally deletes 500 station records at 10:40", answer: 1, why: "The deletion spreads to the standby; restore data from before the mistake." },
          { t: "A storm takes the whole region offline", answer: 2, why: "Only another region can restore service after a regional outage." },
          { t: "A faulty script corrupts the orders table this morning", answer: 1, why: "A mistake in the data itself: restore to a point before it, using backups and logs." },
          { t: "Power fails in the facility of one availability zone", answer: 0, why: "A standby in another zone takes over." }
        ] }],
        check: { prompt: "Cross-region recovery has brought the service back. According to the course, what remains to do?", options: [
          { t: "Nothing: the service is restored", why: "Slide 18 lists remaining requirements." },
          { t: "Check data gaps and redirect apps", ok: true, why: "Remaining requirement for cross-region recovery (slide 18)." },
          { t: "Delete the old region's backups", why: "Not part of the recovery." },
          { t: "Promote another standby", why: "The service is already running in the other region." }
        ] }
      },
      {
        id: "w4m3", title: "The Recovery Clock", fantasy: "Acceptable loss and acceptable darkness", term: "RPO · RTO", slides: [19], outcome: "O5",
        codex: ["rpo", "rto"],
        learn: "<p><b>Recovery point objective (RPO):</b> how much data loss, measured in time, we can accept.</p>" +
          "<p><b>Recovery time objective (RTO):</b> how much downtime we can accept.</p>" +
          "<p>Course example: a failure at <b>14:00</b> leaves a recovery point of <b>13:55</b>. If service resumes at <b>14:18</b>… you will calculate the rest (slide 19).</p>",
        visuals: [{ type: "flow", nodes: [{ t: "13:55", s: "recovery point" }, { t: "14:00", s: "failure", hot: true }, { t: "14:18", s: "service back" }], caption: "Loss is measured before the failure; downtime after it." }],
        practice: [
          { type: "numeric", goal: "Work through the course example. Failure at <b>14:00</b>; latest recovery point <b>13:55</b>; service resumes at <b>14:18</b>.", fields: [
            { label: "Data lost (recovery point → failure)", answer: 5, tol: 0, unit: "min", why: "14:00 − 13:55 = 5 minutes of changes are lost." },
            { label: "Outage duration (failure → service back)", answer: 18, tol: 0, unit: "min", why: "14:18 − 14:00 = 18 minutes of downtime." }
          ] },
          { type: "decide", goal: "Judge the result against the objectives.", items: [
            { t: "Is an <b>RPO of 2 minutes</b> met?", options: ["Met", "Not met"], answer: 1, why: "5 minutes lost exceeds an RPO of 2 minutes." },
            { t: "Is an <b>RTO of 30 minutes</b> met?", options: ["Met", "Not met"], answer: 0, why: "18 minutes of downtime is within 30 minutes." }
          ] }
        ],
        check: { prompt: "What must change for this system to meet the 2-minute RPO?", options: [
          { t: "Restart the service faster", why: "That shortens downtime (RTO), not data loss." },
          { t: "Take recovery points more often, so the latest one is never more than 2 minutes old", ok: true, why: "RPO is about how old the latest recovery point can be when failure strikes." },
          { t: "Buy a larger server", why: "Size does not change how much data is lost." },
          { t: "Add read replicas", why: "Replicas serve reads; they do not set the recovery point." }
        ] }
      },
      {
        id: "w4m4", title: "The Gatekeeper", fantasy: "Citadel gates and keys", term: "Network access · Account permissions", slides: [20], outcome: "O5",
        codex: ["network-access", "permissions"],
        learn: "<p><b>Network rules:</b> place the database on a <b>private network</b>. Allow connections from <b>approved app servers</b> and provide an <b>approved access path</b> for remote analysts.</p>" +
          "<p><b>Account permissions:</b> give analysts <b>read access only to the data they need</b>. Use <b>separate accounts for writes</b>. The database <b>checks permissions even after a connection succeeds</b> (slide 20).</p>",
        visuals: [{ type: "art", imgs: [{ img: "icons/security", label: "Network rules: who can connect" }, { img: "database/primary-key", label: "Permissions: what they can do" }] }],
        practice: [{ type: "gatekeeper", goal: "Configure the citadel's gates so that every test request is allowed or blocked exactly as the security policy requires.", prompt: "Adjust the rules, then send test traffic. The policy: apps and analysts get exactly what they need, and nothing more.",
          hint: "Network rules decide who may connect; permissions decide what each account may do once connected. You need both." }],
        check: { prompt: "An analyst connects successfully through the approved path. Can they now read every table?", options: [
          { t: "Yes: a successful connection grants access", why: "Connecting and being allowed to read are separate checks." },
          { t: "No: the database checks permissions even after a connection succeeds", ok: true, why: "Slide 20." },
          { t: "Only if they use the admin account", why: "Analysts should never share an admin account." },
          { t: "Only tables on the private network", why: "Permissions are set per account and data, not per network." }
        ] }
      }
    ],
    challenge: {
      id: "w4c", challenge: true, title: "The Citadel Recovery Plan", slides: [16, 18, 19], outcome: "O5",
      learn: "<p>The Corruption strikes twice. For each disaster, choose the recovery that meets the <b>RPO</b> and <b>RTO</b> targets. The game calculates data loss and downtime from your choice; recovery points measure loss, and downtime counts from when the problem is detected.</p>",
      visuals: [{ type: "art", imgs: [{ img: "characters/enemy-corrupted", label: "The Corruption" }, { img: "objects/w6-backup-vault", label: "Backups and logs" }, { img: "objects/w6-tower-shield", label: "Standby" }] }],
      practice: [{ type: "recoveryClock", goal: "Choose a recovery for each disaster that meets both objectives.",
        prompt: "Pick an option in each scenario to see its timeline, then run both recoveries.",
        hint: "Ask where each copy lives (same region or another) and whether the mistake has already spread to it.",
        scenarios: [
          { title: "Scenario A · Region outage", t: "At <b>14:00</b> the whole Northreach region goes offline.", failure: "14:00", rpo: 5, rto: 30, options: [
            { t: "Promote the Multi-AZ standby", impossible: true, why: "✗ Scenario A: the standby is in another zone of the <b>same</b> region, which is offline too." },
            { t: "Restore last night's 02:00 snapshot in Southmere", point: "02:00", resume: "14:50", why: "✗ Scenario A: a nightly snapshot loses 12 hours of data and takes 50 minutes." },
            { t: "Fail over to the cross-region copy in Southmere (about 1 min behind) and redirect apps", point: "13:59", resume: "14:12", best: true, why: "✓ Scenario A: cross-region recovery loses about 1 minute (asynchronous lag) and is back in 12 minutes. Then check data gaps and redirect apps." }
          ] },
          { title: "Scenario B · Accidental deletion", t: "At <b>10:40</b> an analyst deletes 500 records; it is noticed at <b>10:50</b>.", failure: "10:40", detected: "10:50", rpo: 2, rto: 30, options: [
            { t: "Promote the standby", impossible: true, why: "✗ Scenario B: the standby already copied the deletion. Accidental deletions can spread." },
            { t: "Point-in-time recovery to 10:39 using backups and logs", point: "10:39", resume: "11:10", best: true, why: "✓ Scenario B: point-in-time recovery restores data from just before the mistake: 1 minute lost, back 20 minutes after detection." },
            { t: "Restore last night's 02:00 snapshot", point: "02:00", resume: "11:05", why: "✗ Scenario B: over 8 hours of changes would be lost." }
          ] }
        ] }],
      outro: "The towers stand and the gates hold. The citadel shines again. Go east, Architect: the stations are drowning in data."
    }
  });

  /* =================== WORLD 5 =================== */
  W.push({
    id: 5, name: "Big Data Expanse", x: 69.2, y: 77,
    theme: "Large-scale data processing", slides: "21–30",
    tagline: "Two thousand stations. One relentless river of data.",
    summary: "Thousands of stations report every minute. Estimate the volume, survive the spikes, route writes across partitions, read less data, combine results correctly and migrate a live database.",
    preview: "worlds/w4-dungeon", scene: "worlds/w4-dungeon",
    item: "tokens", component: true,
    npc: { img: "characters/npc-automaton", name: "Pip", role: "Station network automaton" },
    intro: [
      "Beep! Architect! Pip counts station reports. Pip counted 2,000 stations. Then Pip stopped counting because Pip overheated.",
      "The archive chambers fill up, one chamber glows red-hot, and reports take forever.",
      "Please teach Pip the numbers. Pip likes numbers."
    ],
    missions: [
      {
        id: "w5m1", title: "Counting the Stations", fantasy: "Pip's census", term: "Estimating data volume and write rates", slides: [21, 22], outcome: "O6",
        codex: ["data-volume", "write-rate"],
        learn: "<p>Suppose <b>2,000 stations</b> each send <b>one 500-byte record every minute</b>. These figures are for teaching only (slide 21).</p>" +
          "<p>Use <b>decimal units</b> (1 GB = 1,000,000,000 bytes). They cover <b>raw data only</b>: indexes, logs, backups and compression change the storage needed.</p>" +
          "<p>A day has 1,440 minutes and 86,400 seconds.</p>",
        visuals: [{ type: "flow", nodes: [{ t: "2,000 stations" }, { t: "× 1 record / min", s: "× 1,440 min per day" }, { t: "× 500 bytes", hot: true }, { t: "= per day ?" }] }],
        practice: [{ type: "numeric", goal: "Calculate the station network's load. Round as the course does.", fields: [
          { label: "Records per day (in <b>millions</b>)", answer: 2.88, tol: 0.005, unit: "million", why: "2,000 stations × 1,440 minutes = 2,880,000 = 2.88 million records per day." },
          { label: "Raw data per day", answer: 1.44, tol: 0.005, unit: "GB", why: "2,880,000 × 500 bytes = 1,440,000,000 bytes = 1.44 GB (decimal)." },
          { label: "Records in 365 days (in <b>billions</b>)", answer: 1.0512, tol: 0.006, unit: "billion", why: "2.88 million × 365 = 1,051,200,000 ≈ 1.05 billion." },
          { label: "Raw data in 365 days", answer: 525.6, tol: 0.1, unit: "GB", why: "1.44 GB × 365 = 525.6 GB." },
          { label: "Average write rate", answer: 33.33, tol: 0.06, unit: "writes/s", why: "2,880,000 ÷ 86,400 seconds ≈ 33.3 writes per second." },
          { label: "Peak ÷ average, if every station reports in the same second (2,000 writes/s)", answer: 60, tol: 0.2, unit: "×", why: "2,000 ÷ 33.3 ≈ 60: the peak is 60 times the average (slide 22)." }
        ], hint: "Records/day = stations × 1,440. Bytes = records × 500. Average writes/s = records/day ÷ 86,400." }],
        check: { prompt: "Pip's estimate says 525.6 GB per year. Why might the real storage need be different?", options: [
          { t: "Because 1 GB is always 1,024 MB", why: "The course uses decimal units on purpose; that is not why storage differs." },
          { t: "Indexes, logs, backups and compression change the storage needed", ok: true, why: "Slide 21: the decimal figures cover raw data only." },
          { t: "Stations send fewer records at night", why: "The scenario assumes one record every minute." },
          { t: "It will not differ", why: "Raw data is only the starting point." }
        ] }
      },
      {
        id: "w5m2", title: "The Synchronized Storm", fantasy: "Synchronized storm", term: "Average vs peak write rate", slides: [22], outcome: "O6",
        incident: "⚡ Every station just reported in the same second. Pip's server, sized for the daily average, is drowning in a queue.",
        codex: ["write-rate"],
        learn: "<p><b>Average of 33.3 writes per second:</b> 2.88 million daily records ÷ 86,400 seconds. One local server might handle the load if reports arrive evenly.</p>" +
          "<p><b>Peak of 2,000 writes per second:</b> if every station reports in the same second, the peak reaches <b>60 times the average</b>. <b>Measure how long each system takes to clear the queue</b> (slide 22).</p>",
        visuals: [{ type: "explorer", name: "spike" }],
        practice: [
          { type: "numeric", goal: "All 2,000 stations report in the same second. How long does each server need to clear that burst?", fields: [
            { label: "Server that processes 40 writes/s (sized for the average)", answer: 50, tol: 0, unit: "s", why: "2,000 ÷ 40 = 50 seconds: almost the whole minute until the next burst." },
            { label: "Server that processes 500 writes/s", answer: 4, tol: 0, unit: "s", why: "2,000 ÷ 500 = 4 seconds." },
            { label: "Server that processes 2,000 writes/s", answer: 1, tol: 0, unit: "s", why: "2,000 ÷ 2,000 = 1 second." }
          ] },
          { type: "choice", goal: "Testing.", prompt: "What should a load test measure for this workload?", options: [
            { t: "Only the daily average write rate", why: "Averages hide the spikes that cause queues." },
            { t: "How long each system takes to clear the queue at the peak", ok: true, why: "Slide 22." },
            { t: "Only the total storage per year", why: "Storage does not reveal peak behaviour." }
          ] }
        ],
        check: { prompt: "Why can an average write rate be misleading?", options: [
          { t: "It is always calculated wrongly", why: "33.3 writes/s is correct; it just hides the spike." },
          { t: "It hides spikes: if every station reports in the same second, the peak is 60 times the average", ok: true, why: "Slide 22." },
          { t: "It ignores storage costs", why: "Write rate and storage are different questions." },
          { t: "Averages include failed requests", why: "Not the issue here." }
        ] }
      },
      {
        id: "w5m3", title: "Routing Crystals", fantasy: "Routing crystals and archive chambers", term: "Partitioning · Sharding · Partition keys · Hot partitions", slides: [23, 24, 25], outcome: "O7",
        codex: ["partitioning", "sharding", "partition-key", "hot-partition", "throttling"],
        learn: "<p><b>Partitioning</b> splits a table into smaller parts by date or another rule; a query for one day can skip other dates, and all parts can stay on one machine. <b>Sharding</b> spreads records across nodes, so each node handles part of the traffic; reports covering all stations must combine results from several nodes (slide 23).</p>" +
          "<p><b>Too few distinct keys:</b> if all stations use today's date as their partition key, writes target the same key all day while other partitions may have spare capacity. In <b>DynamoDB</b>, a station ID can distribute writes, with time as the <b>sort key</b> (slide 24).</p>" +
          "<p>On-demand capacity adjusts to traffic, but a sudden jump far above the previous peak can still cause <b>throttling</b>. Check whether requests cluster around a few keys, then review service quotas. <b>Increasing total capacity alone may do little for a hot partition</b> (slide 25).</p>",
        visuals: [{ type: "art", imgs: [{ img: "database/rune-04", label: "Partition key = routing crystal" }, { img: "objects/w4-door-2", label: "Partition = archive chamber" }] }],
        practice: [
          { type: "partitions", goal: "Design the station table so 2,000 writes/s are never throttled and each station's reports can be read in time order.", prompt: "Try different keys and capacity, and watch where the writes land.",
            hint: "A good partition key has many distinct values that receive traffic evenly." },
          { type: "classify", goal: "Partitioning or sharding?", buckets: ["Partitioning", "Sharding"], items: [
            { t: "Split a table by date so a one-day query skips other dates", answer: 0, why: "Slide 23: partitioning." },
            { t: "Spread records across nodes so each handles part of the traffic", answer: 1, why: "Slide 23: sharding." },
            { t: "All the parts can stay on one machine", answer: 0, why: "Partitioning does not require several machines." },
            { t: "Reports covering all stations must combine results from several nodes", answer: 1, why: "The cost of sharding." }
          ] }
        ],
        check: { prompt: "A table on on-demand capacity starts throttling after a sudden jump far above its previous peak. What do you check first?", options: [
          { t: "Whether requests cluster around a few keys, then the service quotas", ok: true, why: "Slide 25." },
          { t: "Just double the total capacity", why: "Increasing total capacity alone may do little for a hot partition." },
          { t: "The backup retention period", why: "Unrelated to throttling." },
          { t: "Whether the console says Available", why: "A control-plane status will not explain clustered writes." }
        ] }
      },
      {
        id: "w5m4", title: "Read Less, Pay Less", fantasy: "Column scrolls and sealed vaults", term: "Columnar storage · Partition pruning · Scan cost", slides: [26, 37], outcome: "O8",
        codex: ["columnar", "pruning", "scan-cost"], bg: "worlds/w5-laboratory",
        learn: "<p><b>Columnar storage:</b> BigQuery stores values by column, so an analysis of station IDs, times and bike counts can <b>skip unrelated fields</b>.</p>" +
          "<p><b>Partition pruning:</b> when a table uses <b>date partitions</b> and a query <b>filters on the partition date</b>, the engine can skip the dates outside that range (slide 26).</p>" +
          "<p><b>Scan volume and the bill:</b> running a report 30 times a month with a fresh 100 GB scan processes 3,000 GB. Selecting only relevant columns and partitions can cut it to 5 GB per run, 150 GB a month: a 95% drop. Fixed capacity charges may stay the same (slide 37).</p>",
        visuals: [{ type: "art", imgs: [{ img: "database/scroll-6", label: "Columns stored separately" }, { img: "objects/storage-archive", label: "Date partitions" }] }],
        practice: [
          { type: "scanBuilder", goal: "Pip's report: <b>bikes per station over the last 3 months</b>, run 30 times a month. Get the scan down to <b>5 GB or less per run</b>.", prompt: "Choose the columns, the date filter and whether the table is date-partitioned." },
          { type: "numeric", goal: "Check the bill (slide 37).", fields: [
            { label: "Monthly scan with a fresh 100 GB scan per run (30 runs)", answer: 3000, tol: 0, unit: "GB", why: "30 × 100 GB = 3,000 GB." },
            { label: "Monthly scan at 5 GB per run", answer: 150, tol: 0, unit: "GB", why: "30 × 5 GB = 150 GB." },
            { label: "Reduction", answer: 95, tol: 0.1, unit: "%", why: "(3,000 − 150) ÷ 3,000 = 95%." }
          ] }
        ],
        check: { prompt: "The monthly scan dropped by 95%. Does the whole bill drop by 95%?", options: [
          { t: "Yes, always", why: "Only scan-based charges fall with scan volume." },
          { t: "Not necessarily: fixed capacity charges may stay the same", ok: true, why: "Slide 37." },
          { t: "No, it increases", why: "Scanning less never raises scan charges." },
          { t: "Yes, because storage becomes free", why: "Storage is still charged." }
        ] }
      },
      {
        id: "w5m5", title: "The Council of Nodes", fantasy: "The fair council · messenger exchange", term: "Weighted averages · Shuffle · Data skew", slides: [27, 28], outcome: "O8",
        codex: ["weighted-average", "shuffle", "data-skew"],
        learn: "<p><b>Combining results from several nodes:</b> one node gets 10 reports with an average of 2 bikes; another gets 90 reports with an average of 6. Averaging the two means gives 4, but that is wrong. Each node should send its <b>sum and count</b> (slide 27).</p>" +
          "<p><b>Shuffle:</b> reports for one station may sit on several nodes. To group by station, the system moves matching keys to the same workers, which costs network traffic. <b>Data skew:</b> a few busy stations can leave one worker with most of the records. <b>Calculating local totals first</b> can reduce network traffic (slide 28).</p>",
        visuals: [{ type: "explorer", name: "shuffle" }],
        practice: [
          { type: "numeric", goal: "Combine the two nodes' results correctly.", fields: [
            { label: "Naive result: average of the two node averages", answer: 4, tol: 0, unit: "bikes", why: "(2 + 6) ÷ 2 = 4. It ignores that node 2 has nine times as many reports." },
            { label: "Node 1 sum (10 reports × average 2)", answer: 20, tol: 0, why: "10 × 2 = 20." },
            { label: "Node 2 sum (90 reports × average 6)", answer: 540, tol: 0, why: "90 × 6 = 540." },
            { label: "Correct overall average", answer: 5.6, tol: 0.01, unit: "bikes", why: "(20 + 540) ÷ (10 + 90) = 560 ÷ 100 = 5.6." }
          ] },
          { type: "choice", goal: "Reduce the shuffle.", prompt: "Grouping a year of reports by station moves huge amounts of data between workers. Which change helps most?", options: [
            { t: "Send every raw record to a single worker", why: "That maximises the load on one worker and the network." },
            { t: "Calculate local totals (sum and count per station) first, then shuffle", ok: true, why: "Slide 28: local totals first reduce network traffic, and they are exactly what a weighted average needs." },
            { t: "Average each worker's averages", why: "That is the naive-average error from slide 27." }
          ] }
        ],
        check: { prompt: "Adding more workers barely speeds up a grouping job, and one worker holds most of the records. What is this called?", options: [
          { t: "Replication lag", why: "Lag concerns replicas falling behind." },
          { t: "Partition pruning", why: "Pruning skips data; it does not overload a worker." },
          { t: "Data skew", ok: true, why: "Slide 28: a few busy stations leave one worker with most records, limiting gains from more workers (slide 34)." },
          { t: "Failover", why: "Failover concerns a failed primary." }
        ] }
      },
      {
        id: "w5m6", title: "The Great Migration", fantasy: "The great caravan", term: "Live migration · CDC · Transfer time", slides: [29, 30], outcome: "O6",
        codex: ["migration", "cdc", "transfer-time"],
        learn: "<p><b>Initial copy:</b> copy the existing records. If the source keeps changing during the transfer, the two systems may already differ when the copy finishes.</p>" +
          "<p><b>Change data capture (CDC):</b> read inserts, updates and deletions from the source log. Check record counts, contents and replication lag before switching to the new system (slide 29).</p>" +
          "<p><b>Upload time:</b> one decimal terabyte equals eight trillion bits. Protocol overhead, disk speed and competing traffic can add time (slide 30).</p>",
        visuals: [{ type: "flow", nodes: [{ t: "Initial copy" }, { t: "CDC from source log", hot: true }, { t: "Verify counts, contents, lag" }, { t: "Switch" }] }],
        practice: [
          { type: "numeric", goal: "Pip must upload <b>1 TB</b> of station archives. Calculate the ideal times.", fields: [
            { label: "Seconds at 100 Mbps (100 million bits per second)", answer: 80000, tol: 0, unit: "s", why: "8,000,000,000,000 bits ÷ 100,000,000 bits/s = 80,000 s." },
            { label: "Hours at 100 Mbps", answer: 22.2, tol: 0.06, unit: "h", why: "80,000 ÷ 3,600 ≈ 22.2 hours: it may exceed an overnight window." },
            { label: "Hours at 1 Gbps", answer: 2.2, tol: 0.03, unit: "h", why: "Ten times the bandwidth: one tenth of the ideal time, ≈2.2 hours." }
          ] },
          { type: "order", goal: "Order the steps to move the live archive without losing changes.", steps: [
            "Copy the existing records (initial copy)",
            "Read inserts, updates and deletions from the source log and apply them (CDC)",
            "Check record counts, contents and replication lag",
            "Switch the apps to the new system"
          ], start: [3, 1, 0, 2], why: "Copy, catch up with CDC, verify, then switch (slide 29)." }
        ],
        check: { prompt: "Why isn't the initial copy enough when moving a live database?", options: [
          { t: "The copy is always corrupted", why: "Nothing suggests corruption." },
          { t: "The source keeps changing during the transfer, so the systems may differ when the copy finishes", ok: true, why: "Slide 29: that is why CDC follows the copy." },
          { t: "The cloud cannot store copies", why: "Not true." },
          { t: "Copies are slower than CDC", why: "Speed is not the reason; changes during the copy are." }
        ] }
      }
    ],
    challenge: {
      id: "w5c", challenge: true, title: "The Station Network Blueprint", slides: [21, 22, 23, 24, 26, 27, 28, 29, 30], outcome: "O7",
      learn: "<p>Pip's network is doubling: <b>4,000 stations</b>, each sending <b>one 250-byte record per minute</b>. Calculate the new load, then design the big-data architecture end to end.</p>",
      visuals: [{ type: "art", imgs: [{ img: "characters/npc-automaton", label: "Pip" }, { img: "objects/w5-processor", label: "Processing" }, { img: "objects/storage-archive", label: "Archive" }] }],
      practice: [
        { type: "numeric", goal: "Size the doubled network.", fields: [
          { label: "Records per day (in <b>millions</b>)", answer: 5.76, tol: 0.01, unit: "million", why: "4,000 × 1,440 = 5,760,000." },
          { label: "Raw data per day", answer: 1.44, tol: 0.005, unit: "GB", why: "5,760,000 × 250 bytes = 1.44 GB: twice the records, half the size." },
          { label: "Average write rate", answer: 66.67, tol: 0.1, unit: "writes/s", why: "5,760,000 ÷ 86,400 ≈ 66.7 writes/s." },
          { label: "Peak if all stations report in the same second", answer: 4000, tol: 0, unit: "writes/s", why: "4,000 stations at once = 4,000 writes/s." }
        ] },
        { type: "decide", goal: "Design the architecture.", items: [
          { t: "Size write capacity for…", options: ["The average rate", "The peak, measuring queue clearing time"], answer: 1, why: "Averages hide spikes (slide 22)." },
          { t: "Partition key", options: ["Today's date", "Station ID"], answer: 1, why: "Many distinct keys spread writes; a date key creates a hot partition (slide 24)." },
          { t: "Sort key", options: ["Report time", "Bike count"], answer: 0, why: "Time as the sort key keeps each station's reports in order." },
          { t: "Storage for yearly analysis", options: ["Row store, scanning every field", "Columnar warehouse with date partitions"], answer: 1, why: "Skip unrelated columns and dates (slide 26)." },
          { t: "Combining averages from nodes", options: ["Average the node averages", "Send sum and count, then divide"], answer: 1, why: "Weighted average (slide 27)." },
          { t: "Grouping by station across workers", options: ["Shuffle raw records", "Local totals first, then shuffle"], answer: 1, why: "Less network traffic (slide 28)." },
          { t: "Moving the live archive", options: ["Copy once overnight and switch", "Initial copy + CDC + verify, then switch"], answer: 1, why: "The source keeps changing during the copy (slide 29)." },
          { t: "1 TB must move in an 8-hour night over 100 Mbps", options: ["That is enough time", "It needs ≈22.2 h ideal: use ≈1 Gbps (≈2.2 h) or a longer window"], answer: 1, why: "Slide 30." }
        ] }
      ],
      outro: "Pip's chambers glow evenly now! Pip has assembled the fifth Architecture Component. The Nexus Core awaits!"
    }
  });

  /* =================== WORLD 6 =================== */
  W.push({
    id: 6, name: "Nexus Core", x: 49.9, y: 52,
    theme: "Architecture evaluation and final integration", slides: "31–40",
    tagline: "Every problem converges here.",
    summary: "Run fair experiments, hunt bottlenecks, read throughput, p95 latency, failure rate and unit cost, weigh total cost of ownership and choose architectures. Then restore the Nexus Core.",
    preview: "backgrounds/menu-nexus-tower", scene: "backgrounds/menu-nexus-tower",
    item: "tokens", component: false, requiresComponents: 5,
    npc: { img: "characters/npc-wizard", name: "Archivist Orin", role: "Keeper of the Nexus" },
    intro: [
      "You have come far, Architect. Five components hum in your pack.",
      "The Nexus Core must decide how the whole world runs: on local towers, in the cloud, or both. Opinions will not do. Only fair tests and honest numbers.",
      "Prove your architecture, and the Living Database will wake."
    ],
    missions: [
      {
        id: "w6m1", title: "A Fair Trial", fantasy: "The fair trial", term: "Fair local vs cloud testing", slides: [31], outcome: "O9",
        codex: ["fair-test"],
        learn: "<p>Test one <b>local server</b> and a <b>managed cloud database</b> with the <b>same data, tasks and number of users</b>.</p>" +
          "<p>First <b>match engine versions and hardware</b> as closely as possible. Then <b>enable cloud scaling</b> and measure the <b>speed gain and extra cost</b>.</p>" +
          "<p>Test a <b>local cluster separately</b>: a limit on one server may disappear when several local machines share the work (slide 31).</p>",
        visuals: [{ type: "art", imgs: [{ img: "objects/storage-archive", label: "Local server" }, { img: "objects/w6-nexus-crystal", label: "Managed cloud database" }] }],
        practice: [{ type: "classify", goal: "Orin's apprentices drafted a test plan. Mark each step fair or unfair.", buckets: ["Fair", "Unfair"], items: [
          { t: "Use the same data, tasks and number of users on both systems", answer: 0, why: "The foundation of a fair test." },
          { t: "Give the cloud a 10× larger dataset \"to be realistic\"", answer: 1, why: "Different data makes the comparison meaningless." },
          { t: "First match engine versions and hardware as closely as possible", answer: 0, why: "Slide 31." },
          { t: "Compare an old engine version locally with the newest in the cloud", answer: 1, why: "Versions should be matched first." },
          { t: "Then enable cloud scaling and measure the speed gain and the extra cost", answer: 0, why: "Measure both gain and cost." },
          { t: "Turn on autoscaling from the start and report only the speed gain", answer: 1, why: "It hides the extra cost and skips the matched baseline." },
          { t: "Test a local cluster separately from the single local server", answer: 0, why: "A single server's limit may disappear in a cluster." }
        ] }],
        check: { prompt: "A single local server hits its limit. Why test a local cluster separately?", options: [
          { t: "Clusters are always faster than the cloud", why: "Not a course claim; it must be measured." },
          { t: "A limit on one server may disappear when several local machines share the work", ok: true, why: "Slide 31." },
          { t: "Clusters cannot run databases", why: "They can." },
          { t: "To avoid testing the cloud", why: "Both are tested." }
        ] }
      },
      {
        id: "w6m2", title: "Bottleneck Hunt", fantasy: "Choke points", term: "Storage, connection, memory and failure bottlenecks", slides: [32, 33, 34, 35], outcome: "O9",
        incident: "🚨 Seven alarms are ringing across the Nexus at once, and the full-year report missed its deadline. Find the choke points.",
        codex: ["bottlenecks"],
        learn: "<p>Local and cloud systems fail in different places. Read the course tables, then diagnose the symptoms.</p>",
        visuals: [
          { type: "table", caption: "Storage bottlenecks (slide 32)", head: ["Issue", "Single local server", "Managed cloud database"], rows: [
            ["Low free space", "A full disk may stop writes", "Scaling has storage limits and quotas"],
            ["Random reads and writes", "Longer disk queues increase delays", "The storage plan may cap operations per second"],
            ["Long retention", "Add disks or move old records", "Storage and backup charges grow"]] },
          { type: "table", caption: "Many users at once (slide 33)", head: ["Issue", "Single local server", "Managed cloud database"], rows: [
            ["New connections", "Memory runs low or connections fail", "A full connection pool makes requests wait"],
            ["More reads", "Queries compete for memory and processing time", "Read replicas may return old data"],
            ["More writes", "Log writes and locks can delay work", "One primary or a hot shard can limit writes"]] },
          { type: "table", caption: "Network outages and hardware failures (slide 35)", head: ["Failure", "Single local server", "Managed cloud database"], rows: [
            ["Campus internet fails", "Internal apps may still work on campus", "Users may need a second network link"],
            ["Server fails", "Repair the machine or restore a spare", "A standby can take over, but connections may break"],
            ["Accidental deletion", "Restore backups or replay saved logs", "Recovery must be set up in advance"]] }
        ],
        practice: [{ type: "decide", goal: "Diagnose each symptom.", items: [
          { t: "<i>Local server:</i> writes suddenly stop overnight", options: ["Replication lag", "A full disk", "A slow endpoint"], answer: 1, why: "Slide 32: a full disk may stop writes." },
          { t: "<i>Cloud:</i> requests wait although CPU is low; the connection pool is full", options: ["A full connection pool makes requests wait", "A hot partition", "The disk is full"], answer: 0, why: "Slide 33." },
          { t: "<i>Cloud:</i> a dashboard served by a replica shows values a minute old", options: ["Memory spill", "Throttling", "Read replicas may return old data"], answer: 2, why: "Slide 33 (replication lag)." },
          { t: "<i>Local server:</i> a full-year analysis makes live transactions slow", options: ["Grouping and sorting need more memory than the server has, so temporary results go to disk", "The pool is too large", "A network partition"], answer: 0, why: "Slide 34: memory on one server." },
          { t: "<i>Cloud:</i> ten more workers barely speed up the yearly job", options: ["Not enough storage", "Shuffle costs and uneven (skewed) workloads", "Too many permissions"], answer: 1, why: "Slide 34: distributed processing costs." },
          { t: "<i>Campus internet fails:</i> campus apps still work, but cloud users are cut off", options: ["Users may need a second network link", "Promote a standby", "Partition by date"], answer: 0, why: "Slide 35." },
          { t: "<i>Cloud:</i> an accidental deletion cannot be undone", options: ["The storage plan caps operations", "Recovery was not set up in advance", "The engine version is old"], answer: 1, why: "Slide 35: recovery must be set up in advance." }
        ] },
        { type: "spill", goal: "The <b>full-year report</b> must finish within <b>2 hours</b>. Choose where to run it and how to group the data.",
          prompt: "Grouping a full year of station reports by station. Watch where the time goes.",
          hint: "First make sure the working data fits in memory; then reduce what crosses the network." }],
        check: { prompt: "On a managed cloud database, heavy random reads and writes slow down although the engine is idle. What does the course warn about?", options: [
          { t: "The storage plan may cap operations per second", ok: true, why: "Slide 32." },
          { t: "A full disk stops writes", why: "That is the local-server low-space case." },
          { t: "The endpoint has moved", why: "That is failover." },
          { t: "The data is skewed", why: "Skew concerns distributed processing." }
        ] }
      },
      {
        id: "w6m3", title: "The Bench of Truth", fantasy: "The bench of truth", term: "Throughput · p95 latency · Failure rate · Unit cost", slides: [38, 39], outcome: "O9",
        codex: ["throughput", "p95", "failure-rate", "unit-cost"], bg: "worlds/w5-laboratory",
        learn: "<p>Four numbers tell you whether a database is good enough, and at what price.</p><p>Test targets from the course: both systems receive <b>2,000 writes per second</b>; the <b>95th-percentile latency</b> must stay at or below <b>300 ms</b>; <b>fewer than 1%</b> of requests may fail (slide 39).</p>",
        visuals: [{ type: "table", caption: "How to measure database performance (slide 38)", head: ["Metric", "How to measure it", "What it tells us"], rows: [
          ["Throughput", "Successful requests per second", "Can the system keep up at peak times?"],
          ["95th percentile latency", "Time within which about 95% of requests finish", "How long do slower requests take?"],
          ["Failure rate", "Failed requests divided by all requests", "Does high throughput hide failures?"],
          ["Unit cost", "Total cost divided by successful requests", "Which system costs less at equal quality?"]] }],
        practice: [
          { type: "bench", goal: "Run the simulated performance test and read the results against the targets.", prompt: "The lab runs both systems at 2,000 writes per second for 60 seconds (120,000 requests)." },
          { type: "numeric", goal: "Work out the metrics for run 1 yourself.", fields: [
            { label: "Cloud failure rate: 600 failed of 120,000", answer: 0.5, tol: 0.01, unit: "%", why: "600 ÷ 120,000 = 0.005 = 0.5%." },
            { label: "Cloud throughput: 119,400 successful requests in 60 s", answer: 1990, tol: 0, unit: "req/s", why: "Throughput counts successful requests per second: 119,400 ÷ 60 = 1,990." },
            { label: "Cloud unit cost per 1,000 successful requests: 4.50 credits ÷ 119,400 × 1,000", answer: 0.0377, tol: 0.0002, unit: "credits", why: "Unit cost = total cost ÷ successful requests: 4.50 ÷ 119,400 × 1,000 ≈ 0.0377." },
            { label: "Local unit cost per 1,000 successful: 3.00 credits; 119,760 successful", answer: 0.0251, tol: 0.0002, unit: "credits", why: "3.00 ÷ 119,760 × 1,000 ≈ 0.0251." }
          ] }
        ],
        check: { prompt: "The local server is cheaper per successful request. Should it be chosen for this workload?", options: [
          { t: "Yes: the lowest unit cost always wins", why: "Unit cost compares systems at equal quality." },
          { t: "No: it misses the p95 target, so compare cost only among systems that meet the targets", ok: true, why: "Slide 38 asks which system costs less at equal quality; slide 39: only the cloud meets both targets in this run. Then repeat the test." },
          { t: "Yes: its failure rate is lower", why: "Both targets must hold; its p95 is 420 ms." },
          { t: "It cannot be decided from metrics", why: "The four metrics answer exactly this question." }
        ] }
      },
      {
        id: "w6m4", title: "The True Price of the Realm", fantasy: "True price of the realm", term: "Total cost of ownership", slides: [36], outcome: "O9",
        codex: ["tco"],
        learn: "<p>The cost of a database is more than its invoice. Compare <b>fixed costs</b>, <b>usage costs</b> and <b>staff time</b> on both sides (slide 36).</p>",
        visuals: [{ type: "table", caption: "Total cost of ownership (slide 36)", head: ["Cost", "Single local server", "Managed cloud database"], rows: [
          ["Fixed costs", "Equipment depreciation, facilities and service contracts", "Reserved resources or minimum compute capacity"],
          ["Usage costs", "Power, upgrades and backup media", "Compute, storage, backups and data transfers"],
          ["Staff time", "Repairs, updates and recovery tests", "Permissions, usage tracking and recovery tests"]] }],
        practice: [{ type: "classify", goal: "Sort the realm's expenses into the right cost category.", buckets: ["Fixed costs", "Usage costs", "Staff time"], items: [
          { t: "<i>Local:</i> equipment depreciation, facilities and service contracts", answer: 0, why: "Fixed costs of owning hardware." },
          { t: "<i>Cloud:</i> reserved resources or minimum compute capacity", answer: 0, why: "Paid regardless of traffic: fixed." },
          { t: "<i>Local:</i> power, upgrades and backup media", answer: 1, why: "These grow with use." },
          { t: "<i>Cloud:</i> compute, storage, backups and data transfers", answer: 1, why: "Usage-based charges." },
          { t: "<i>Local:</i> repairs, updates and recovery tests", answer: 2, why: "People's time." },
          { t: "<i>Cloud:</i> permissions, usage tracking and recovery tests", answer: 2, why: "Even managed services need staff time." }
        ] },
        { type: "numeric", goal: "Compare one year of ownership. <i>Invented figures for practice:</i> <b>Local:</b> fixed 4,000 · usage 1,500 · staff 60 h. <b>Cloud:</b> fixed 2,000 · usage 4,800 · staff 30 h. Staff time costs 50 per hour.", fields: [
          { label: "Local total cost of ownership per year", answer: 8500, tol: 0, unit: "credits", why: "4,000 + 1,500 + 60 × 50 = 8,500." },
          { label: "Cloud total cost of ownership per year", answer: 8300, tol: 0, unit: "credits", why: "2,000 + 4,800 + 30 × 50 = 8,300." },
          { label: "Traffic doubles. Cloud usage costs double; the local server still has capacity, so its costs stay the same. New cloud total?", answer: 13100, tol: 0, unit: "credits", why: "2,000 + 9,600 + 1,500 = 13,100. Now the local server (8,500) is cheaper: usage costs scale with traffic." }
        ] }],
        check: { prompt: "Which staff task appears for <b>both</b> the local server and the managed cloud database?", options: [
          { t: "Repairing hardware", why: "In the cloud, the provider repairs hardware." },
          { t: "Recovery tests", ok: true, why: "Slide 36 lists recovery tests on both sides." },
          { t: "Equipment depreciation", why: "That is a local fixed cost, not staff time." },
          { t: "Usage tracking", why: "Listed for the cloud only." }
        ] }
      },
      {
        id: "w6m5", title: "The Architect's Choice", fantasy: "The architect's choice", term: "Choosing an architecture for big data", slides: [40], outcome: "O10",
        codex: ["architecture-choice"],
        learn: "<p>No architecture wins everywhere. Match the <b>workload</b> to the architecture to evaluate, and know <b>what to verify</b>.</p>",
        visuals: [{ type: "table", caption: "Choosing an architecture for big data (slide 40)", head: ["Workload", "Architecture to evaluate", "What to verify"], rows: [
          ["Steady campus analysis", "Local server or campus cluster", "Can memory and disk speed meet the deadline?"],
          ["Variable online traffic", "Managed cloud database with scaling", "Scaling speed, connection limits and failover time"],
          ["High write volume", "Distributed database sharded by key", "Do writes concentrate on a few shards?"],
          ["Reports across years", "Cloud warehouse or local analytics cluster", "Transfer time, scan costs and compute needs"]] }],
        practice: [
          { type: "decide", goal: "Four guilds ask for advice. Choose the architecture to evaluate for each.", items: [
            { t: "The university runs the same analysis every night on campus data", options: ["Local server or campus cluster", "Managed cloud database with scaling", "Distributed database sharded by key", "Cloud warehouse or local analytics cluster"], answer: 0, why: "Steady campus analysis (slide 40)." },
            { t: "A ticket shop with quiet weeks and sudden sell-outs", options: ["Local server or campus cluster", "Managed cloud database with scaling", "Distributed database sharded by key", "Cloud warehouse or local analytics cluster"], answer: 1, why: "Variable online traffic." },
            { t: "50,000 sensors writing every second", options: ["Local server or campus cluster", "Managed cloud database with scaling", "Distributed database sharded by key", "Cloud warehouse or local analytics cluster"], answer: 2, why: "High write volume." },
            { t: "Ten years of history for annual trend reports", options: ["Local server or campus cluster", "Managed cloud database with scaling", "Distributed database sharded by key", "Cloud warehouse or local analytics cluster"], answer: 3, why: "Reports across years." }
          ] },
          { type: "decide", goal: "What must each guild verify?", items: [
            { t: "Ticket shop on a managed cloud database with scaling", options: ["Scaling speed, connection limits and failover time", "Whether writes concentrate on a few shards"], answer: 0, why: "Slide 40." },
            { t: "Sensor network on a sharded database", options: ["Transfer time and scan costs", "Whether writes concentrate on a few shards"], answer: 1, why: "A hot shard defeats the point of sharding." },
            { t: "Nightly campus analysis", options: ["Whether memory and disk speed meet the deadline", "Failover time"], answer: 0, why: "Slide 40." },
            { t: "Ten-year trend reports in a warehouse", options: ["Transfer time, scan costs and compute needs", "Connection limits"], answer: 0, why: "Slide 40." }
          ] }
        ],
        check: { prompt: "Why should the sharded sensor database be checked for writes concentrating on a few shards?", options: [
          { t: "A hot shard can limit writes, cancelling the benefit of sharding", ok: true, why: "Slides 33 and 40: one primary or a hot shard can limit writes." },
          { t: "Shards return stale data", why: "That is a replica issue." },
          { t: "Shards cannot be backed up", why: "They can." },
          { t: "Sharding removes the need for testing", why: "Testing is still needed." }
        ] }
      }
    ],
    challenge: {
      id: "w6c", challenge: true, final: true, title: "Restore the Nexus Core", slides: [10, 12, 13, 16, 18, 19, 21, 22, 24, 26, 29, 30, 36, 37, 38, 40], outcome: "O10",
      learn: "<p><b>The final integrated mission.</b> The Nexus Core will run a world-wide station network: <b>4,000 stations</b>, each sending <b>one 250-byte record per minute</b>, live dashboards, operators who change station settings, a nightly yearly report and strict recovery targets.</p>" +
        "<p>You will <b>size the load</b>, <b>design the architecture yourself</b> in a sandbox and run it through a simulated week of bursts, failures and reports, <b>explain your design</b> in writing, then plan the <b>migration</b>.</p>" +
        "<p>There is no single right design: any architecture that meets every target passes. Regions you found hard send an extra test into the week.</p>",
      visuals: [{ type: "art", imgs: [{ img: "objects/w6-nexus-crystal", label: "Nexus Core" }, { img: "companions/spirit-legendary", label: "Your companion" }] }],
      practice: [
        { type: "numeric", goal: "<b>1 · Size the load.</b> 4,000 stations × one 250-byte record per minute.", fields: [
          { label: "Records per day (in <b>millions</b>)", answer: 5.76, tol: 0.01, unit: "million", why: "4,000 × 1,440 = 5.76 million." },
          { label: "Average write rate", answer: 66.67, tol: 0.1, unit: "writes/s", why: "5,760,000 ÷ 86,400 ≈ 66.7." },
          { label: "Peak write rate if all report in the same second", answer: 4000, tol: 0, unit: "writes/s", why: "All 4,000 at once: the peak is 60× the average." }
        ] },
        { type: "sandbox", failWeight: 0.1, goal: "<b>2 · Design and test the architecture.</b> Set every part, then run the simulated week. Any design that meets all targets passes.",
          prompt: "Build the Nexus Core's database. Use the rules if you want to reason it out before testing.",
          hint: "Go target by target: what limits writes at the peak? Where should dashboards and operators read? Which protection covers a zone fire, a deletion and a regional outage? Where should the yearly report run?" },
        { type: "justify", goal: "<b>3 · Explain your design.</b> Choose the reason behind each decision, then write a short explanation for your teacher.",
          items: [
            { t: "Why spread writes over several shards keyed by station ID?", options: ["At the peak, 4,000 writes/s exceed one node; station IDs spread writes evenly", "Sharding makes replicas return newer data", "Sharding is always the cheapest option"], answer: 0, why: "Slides 10, 24, 40: high write volume → shard by a key with many distinct values." },
            { t: "Why do operators read from the primary?", options: ["They read values they just changed, which a replica may not have yet", "The primary is cheaper to query"], answer: 0, why: "Slide 13: read-after-write goes to the primary." },
            { t: "Why point-in-time recovery when there is already a standby?", options: ["A standby copies accidental deletions; point-in-time recovery restores data from before the mistake", "Point-in-time recovery makes failover faster"], answer: 0, why: "Slide 18." },
            { t: "Why a copy in another region?", options: ["All zones of one region can go offline together in a regional outage", "It makes dashboards faster"], answer: 0, why: "Slides 7, 18." },
            { t: "Which trade-off does the design accept?", options: ["Reports across all stations must combine results from several shards, and the async cross-region copy may lose about a minute", "None: the design has no trade-offs"], answer: 0, why: "Slides 10, 14: every method has a limitation." }
          ] },
        { type: "numeric", goal: "<b>4 · Migrate.</b> The old archive holds <b>2 TB</b>; the link is <b>1 Gbps</b>. Changes keep arriving during the copy.", fields: [
          { label: "Ideal transfer time", answer: 4.44, tol: 0.05, unit: "h", why: "2 × 8 trillion bits ÷ 1 billion bits/s = 16,000 s ≈ 4.4 h. Overhead and competing traffic add time, and CDC must apply the changes made meanwhile, verified by counts, contents and lag before switching (slides 29–30)." }
        ] }
      ],
      outro: "The Nexus Core blazes with light. The Living Database remembers, scales, recovers and endures, because you designed it to. You are its Guardian now."
    }
  });

  NEXUS.content = {
    worlds: NEXUS.worldsData,
    world: function (id) { return NEXUS.worldsData.filter(function (w) { return w.id === id; })[0]; },
    allMissions: function () {
      var out = [];
      NEXUS.worldsData.forEach(function (w) { w.missions.forEach(function (m, i) { out.push({ w: w, m: m, index: i }); }); out.push({ w: w, m: w.challenge, index: "challenge" }); });
      return out;
    }
  };
})();
