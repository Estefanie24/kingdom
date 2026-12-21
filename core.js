/* The Sharded Kingdom – content/core.js
 * Learning outcomes, reward items and the Knowledge Codex.
 * Source: Week 13 "Cloud Databases – Big data on local servers and in the cloud".
 * Slide numbers refer to the numbered slides (01–40); slide 01 is the title slide.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};

  NEXUS.outcomes = [
    { id: "O1", t: "Explain cloud database architecture" },
    { id: "O2", t: "Distinguish local servers, cloud VMs and managed databases" },
    { id: "O3", t: "Explain scaling strategies" },
    { id: "O4", t: "Understand replication and consistency" },
    { id: "O5", t: "Apply recovery concepts" },
    { id: "O6", t: "Calculate and interpret data volume and write rates" },
    { id: "O7", t: "Identify partitioning and data distribution problems" },
    { id: "O8", t: "Understand distributed processing trade-offs" },
    { id: "O9", t: "Compare local and cloud performance" },
    { id: "O10", t: "Select a database architecture based on workload" }
  ];

  NEXUS.items = {
    crystals: { name: "Knowledge Crystal", img: "rewards/crystal-01",
      purpose: "Earned for a correct first answer in a knowledge check. Spend one to ask your Knowledge Spirit for a hint during practice." },
    fragments: { name: "Infrastructure Fragment", img: "rewards/crystal-04",
      purpose: "Proof of a mission mastered in the Forgotten Server Kingdom or the Scaling Frontier. A region challenge opens when all its missions are done." },
    artifacts: { name: "Recovery Artifact", img: "rewards/crystal-09",
      purpose: "Proof of a mission mastered in the Replication Islands or the Disaster Recovery Citadel." },
    tokens: { name: "Data Token", img: "rewards/crystal-11",
      purpose: "Proof of a mission mastered in the Big Data Expanse or the Nexus Core." },
    components: { name: "Architecture Component", img: "objects/w5-processor",
      purpose: "Awarded for restoring a region (its challenge). The Nexus Core opens when you hold all five." }
  };

  /* ---------- Knowledge Codex ---------- */
  var C = [
    ["endpoint", "Endpoint", "Messenger Gate", "The network address an app uses to reach a database engine running on a cloud server.", "The engine checks access rights, reads or changes the data and sends the result back.", [2], 1],
    ["latency", "Network latency", "Road time", "Time spent travelling across the network. It adds to the wait even when the engine works quickly.", "An engine that answers in 3 ms still makes the app wait 153 ms over a 150 ms round trip.", [2, 17], 1],
    ["local-server", "Local server", "Castle tower", "A database server in a lab or campus data center. Campus staff repair or replace failed equipment; the team schedules updates.", "Capacity grows by adding or reassigning hardware.", [3, 4], 1],
    ["cloud-vm", "Cloud virtual machine", "Rented tower", "A rented cloud machine on which the team installs and maintains the database engine. The provider repairs hardware.", "The team still schedules engine updates and sets permissions; capacity grows by renting a larger machine.", [3, 4], 1],
    ["managed-db", "Managed database", "Tended tower", "A database service where the provider takes over some work, such as scheduled backups, patches and performance metrics (e.g. Amazon RDS).", "The team still selects machine size, backup retention and who can read or change data.", [3, 4, 5], 1],
    ["control-plane", "Control plane", "Council chamber", "Where administrators create databases, adjust capacity and schedule backups through a management console. These actions change service settings.", "A green console does not prove apps can reach the data.", [6], 1],
    ["data-plane", "Data plane", "Messenger roads", "The path apps use to read or write data through an endpoint.", "Test it with a real query from the app's server.", [6], 1],
    ["region", "Region", "Realm", "A geographic area where a provider runs infrastructure, usually containing several availability zones.", "Surviving a whole-region outage needs a recovery plan in another region.", [7], 1],
    ["az", "Availability zone", "Protected island", "A zone with separate infrastructure inside a region; a fault in one facility is less likely to affect every copy.", "Primary in zone A, standby in zone B.", [7], 1],
    ["compute-storage", "Compute and storage separation", "Workshop and vault", "Compute (processors, memory) runs queries; storage keeps data and logs. Separate layers let a team add storage without adding compute nodes.", "Fast-growing records with light queries: add storage, not compute.", [8], 1],
    ["aurora-copies", "Storage copies (Aurora)", "Mirrored vaults", "Amazon Aurora keeps two copies of each part of its shared cluster storage in each of three availability zones: six copies.", "Losing one zone leaves four copies. Storage copies protect against loss.", [9], 2],
    ["read-replica", "Read replica", "Information mirror", "An extra database node that serves reads, so more queries can run at once. One primary still handles writes.", "Thousands of readers: add replicas.", [9, 10, 13], 2],
    ["scale-up", "Scale up", "Taller tower", "Add processing power or memory to one server. Suits a busy single server; limited by maximum size and possible downtime.", "Guild Hall at 150% load → twice the size → 75%.", [10], 2],
    ["sharding", "Sharding", "Distributed archive chambers", "Spread records across nodes that hold different records so each handles part of the traffic. Suits writes spread across keys; combining results takes more work.", "Four shards each take a quarter of the writes.", [10, 23], 2],
    ["serverless", "Serverless capacity", "Tidal tower", "With Aurora Serverless v2 the team sets a minimum and maximum capacity and the service adjusts within that range.", "The minimum affects baseline cost and response to sudden demand; requests can still queue at the maximum.", [11], 2],
    ["connection-pool", "Connection pool", "Pool of messengers", "Requests share a set of open connections (e.g. Amazon RDS Proxy) instead of each opening a new one. Long transactions can hold connections and make others wait.", "300 requests, 100-connection limit: pool them and keep transactions short.", [12], 2],
    ["replication-lag", "Replication lag", "Stale mirror", "With asynchronous replication, the primary can confirm an update before a replica applies it; the gap is replication lag.", "A user who just saved a change may see the older value on a replica.", [13], 3],
    ["read-after-write", "Read after write", "Ask the source", "When the latest value matters (e.g. right after saving), route the read to the primary.", "Tobin checks the price he just saved: read from the primary.", [13], 3],
    ["sync-replication", "Synchronous replication", "Bound mirrors", "Write confirmation waits for the required replicas. Delay depends on the network and replicas; too few replicas can stop writes.", "Records that need strong protection.", [14], 3],
    ["async-replication", "Asynchronous replication", "Free mirrors", "Write confirmation can follow local confirmation, so there is usually less waiting; recent changes may be lost on failure.", "Remote reads that tolerate some lag.", [14, 17], 3],
    ["majority", "Majority voting", "Council of three", "In a simplified Spanner group with three voting replicas, the leader needs a majority (two of three) to commit a write.", "", [15], 3],
    ["network-partition", "Network partition", "Severed bridges", "A network split. Two connected replicas can still commit if they elect a leader; an isolated replica cannot approve a write on its own.", "", [15], 3],
    ["distance-latency", "Distance and response time", "Far islands", "A nearby read replica shortens the round trip; a write that needs confirmation from a distant replica waits for that round trip.", "120 ms round trip vs 10 ms nearby.", [17], 3],
    ["global-database", "Cross-region copies", "Distant mirrors", "Aurora Global Database copies data across regions asynchronously. Check replica lag before switching regions.", "", [17], 3],
    ["failover", "Failover", "Raising the second tower", "If the primary fails in an RDS Multi-AZ deployment, the platform can promote the standby and update the endpoint's DNS record. Apps must reconnect and check unanswered requests before retrying.", "", [16], 4],
    ["standby", "Standby server", "Shield tower", "Takes over after a server fails, but accidental deletions can spread to it.", "", [16, 18], 4],
    ["pitr", "Point-in-time recovery", "Time crystal", "Restores data from before a mistake. Needs usable backups and logs.", "Deletion at 10:40 → restore to 10:39.", [18], 4],
    ["cross-region", "Cross-region recovery", "Refuge citadel", "Restores service after a regional outage. Check data gaps and redirect apps.", "", [18], 4],
    ["rpo", "Recovery point objective (RPO)", "Acceptable loss", "How much data (measured in time) we can accept losing.", "Failure 14:00, recovery point 13:55: 5 minutes lost, exceeding an RPO of 2 minutes.", [19], 4],
    ["rto", "Recovery time objective (RTO)", "Acceptable darkness", "How much downtime we can accept.", "Service back at 14:18: an 18-minute outage meets an RTO of 30 minutes.", [19], 4],
    ["network-access", "Network access rules", "Citadel gates", "Place the database on a private network; allow approved app servers and an approved access path for remote analysts.", "", [20], 4],
    ["permissions", "Account permissions", "Keys of the citadel", "Give analysts read access only to the data they need; use separate accounts for writes. The database checks permissions even after a connection succeeds.", "", [20], 4],
    ["data-volume", "Estimating data volume", "Counting the stations", "Multiply sources × frequency × record size. Decimal units, raw data only; indexes, logs, backups and compression change real storage.", "2,000 stations × 1 record/min × 500 B = 2.88 M records ≈ 1.44 GB/day; ≈1.05 billion records ≈ 525.6 GB/year.", [21], 5],
    ["write-rate", "Average vs peak write rate", "The synchronized storm", "Averages can hide spikes. Measure how long each system takes to clear the queue.", "2.88 M ÷ 86,400 s ≈ 33.3 writes/s average; 2,000 writes/s peak = 60× the average.", [22], 5],
    ["partitioning", "Partitioning", "Dividing the archive", "Split a table into smaller parts by date or another rule; a query for one day can skip other dates. All parts can stay on one machine.", "", [23], 5],
    ["partition-key", "Partition key", "Routing crystal", "The value that decides which partition a record goes to. In DynamoDB a station ID can spread writes, with time as the sort key.", "", [24], 5],
    ["hot-partition", "Hot partition", "Overheated chamber", "Too few distinct keys concentrate writes on one partition while others have spare capacity.", "Today's date as the key: every write targets the same key all day.", [24], 5],
    ["throttling", "Throttling despite auto-scaling", "Choked gate", "On-demand capacity adjusts to traffic, but a sudden jump far above the previous peak can still throttle. Check for clustered keys, then service quotas.", "", [25], 5],
    ["columnar", "Columnar storage", "Column scrolls", "Values are stored by column (e.g. BigQuery), so an analysis can skip unrelated fields.", "", [26], 5],
    ["pruning", "Partition pruning", "Skipping sealed vaults", "When a table uses date partitions and a query filters on the partition date, the engine skips dates outside the range.", "", [26], 5],
    ["scan-cost", "Scan volume and cost", "Paying per page read", "Under scan-based pricing, charges rise with data processed. Fixed capacity charges may stay the same.", "30 runs × 100 GB = 3,000 GB vs 30 × 5 GB = 150 GB: a 95% drop.", [37], 5],
    ["weighted-average", "Weighted average", "The fair council", "To combine results from nodes, each sends its sum and count; divide total sum by total count.", "(20 + 540) ÷ (10 + 90) = 5.6 bikes, not the naive 4.", [27], 5],
    ["shuffle", "Shuffle", "Messenger exchange", "Moving matching keys to the same workers to group records. It costs network and temporary storage.", "Calculating local totals first reduces network traffic.", [28, 34], 5],
    ["data-skew", "Data skew", "Overloaded worker", "A few busy keys leave one worker with most of the records, limiting gains from more workers.", "", [28, 34], 5],
    ["migration", "Live migration", "The great caravan", "Copy existing records, apply changes captured from the source log, verify counts, contents and lag, then switch.", "", [29], 5],
    ["cdc", "Change data capture (CDC)", "Listening crystal", "Reading inserts, updates and deletions from the source log so the new system catches up with a changing source.", "", [29], 5],
    ["transfer-time", "Data transfer time", "Caravan speed", "Bits ÷ bandwidth gives the ideal time. Protocol overhead, disk speed and competing traffic add time.", "1 TB = 8 trillion bits: ≥80,000 s ≈ 22.2 h at 100 Mbps; ≈2.2 h at 1 Gbps.", [30], 5],
    ["fair-test", "Fair local vs cloud test", "The fair trial", "Same data, tasks and users; match engine versions and hardware first; then enable cloud scaling and measure speed gain and extra cost; test a local cluster separately.", "", [31], 6],
    ["bottlenecks", "Bottlenecks", "Choke points", "Storage (full disk, operation caps, retention), connections (memory, full pool), reads (replica staleness), writes (logs, locks, one primary, hot shard), memory spills and shuffle costs, network and hardware failures.", "", [32, 33, 34, 35], 6],
    ["throughput", "Throughput", "Flow of the river", "Successful requests per second: can the system keep up at peak times?", "", [38], 6],
    ["p95", "95th-percentile latency", "The slow tail", "The time within which about 95% of requests finish: how long slower requests take.", "Local 420 ms vs cloud 260 ms against a 300 ms target.", [38, 39], 6],
    ["failure-rate", "Failure rate", "Lost messengers", "Failed requests divided by all requests: does high throughput hide failures?", "600 of 120,000 = 0.5%.", [38, 39], 6],
    ["unit-cost", "Unit cost", "Price per message", "Total cost divided by successful requests: which system costs less at equal quality?", "", [38], 6],
    ["tco", "Total cost of ownership", "True price of the realm", "Fixed costs, usage costs and staff time, compared for local servers and managed cloud databases.", "", [36], 6],
    ["architecture-choice", "Choosing an architecture", "The architect's choice", "Match workload to architecture: steady campus analysis → local server/cluster; variable online traffic → managed cloud with scaling; high write volume → sharded distributed DB; multi-year reports → cloud warehouse or local analytics cluster.", "", [40], 6]
  ];

  NEXUS.codexEntries = C.map(function (r) {
    return { id: r[0], term: r[1], fantasy: r[2], def: r[3], example: r[4], slides: r[5], world: r[6] };
  });

  NEXUS.codex = {
    learn: function (ids) {
      var st = NEXUS.state.get();
      if (!st) return;
      var add = ids.filter(function (id) { return st.progress.learned.indexOf(id) === -1; });
      if (!add.length) return;
      NEXUS.state.update(function (s) { add.forEach(function (id) { s.progress.learned.push(id); }); });
    },
    entry: function (id) { return NEXUS.codexEntries.filter(function (e) { return e.id === id; })[0]; }
  };
})();
