# The Sharded Kingdom: Academic Mapping Report

Source: *Week 13, Cloud Databases: Big data on local servers and in the cloud* (slides 01–40; slide 01 is the title slide).

This report is generated from the game's content files (`node tools/export_mapping.js`), so it always matches what the game teaches. The same table is available in the game under **Main menu → Course Map**.

## 1. Learning outcomes

| ID | Outcome | Taught in | Practised by | Measured by |
|---|---|---|---|---|
| O1 | Explain cloud database architecture | The Silent Endpoint; The Two Planes; Islands of Safety | Ordering task; Classification; Incident decision chain; Placement simulation + disaster drill | Knowledge checks; challenges; pre-scan Q: “How does an app reach a database engine running on a cloud server?”; post-scan Q: “The console shows the database as Available, but the app cannot load data. What must you test?” |
| O2 | Distinguish local servers, cloud VMs and managed databases | Where It Runs, Who Runs It | Classification | Knowledge checks; challenges; pre-scan Q: “With a managed database service, who decides who can read or change the data?”; post-scan Q: “A team runs a database engine on a rented cloud VM. Who schedules engine updates?” |
| O3 | Explain scaling strategies | Six Copies of the Crown Archive; The Growing Kingdom; Serverless Tides; The Pool of Messengers; The Harvest Festival Rush | Calculation; Classification; Scaling simulation; Capacity simulation; Connection-pool simulation; Festival-day capacity simulation; Decision set | Knowledge checks; challenges; pre-scan Q: “One server is overwhelmed by many concurrent reads and is already the largest size. What suits this best?”; post-scan Q: “Heavy writes spread across thousands of keys overload a primary that cannot grow further. What fits?” |
| O4 | Understand replication and consistency | The Stale Mirror; Bound or Free Mirrors; The Council of Three; Far Islands; The Council of Mirrors | Replication-lag simulation; Classification; Decision; Partition / voting simulation; Calculation; Storm-day replication simulation; Decision set | Knowledge checks; challenges; pre-scan Q: “A user saves a change and immediately sees the old value. The most likely cause?”; post-scan Q: “In a three-replica voting group, replica C is cut off from A and B. Can C commit a write on its own?” |
| O5 | Apply recovery concepts | The Fallen Primary; Three Shields; The Recovery Clock; The Gatekeeper; The Citadel Recovery Plan | Incident decision chain; Classification; Calculation; Decision set; Access-control simulation; RPO/RTO timeline simulation | Knowledge checks; challenges; pre-scan Q: “A failure at 14:00 leaves a recovery point of 13:55. Is an RPO of 2 minutes met?”; post-scan Q: “An analyst accidentally deletes records. Which protection restores the data?” |
| O6 | Calculate and interpret data volume and write rates | Counting the Stations; The Synchronized Storm; The Great Migration | Calculation; Decision; Ordering task | Knowledge checks; challenges; pre-scan Q: “2,000 stations each send one record per minute. How many records per day?”; post-scan Q: “1,000 stations each send one record per minute. What is the average write rate?” |
| O7 | Identify partitioning and data distribution problems | Routing Crystals; The Station Network Blueprint | Partition-key simulation; Classification; Calculation; Decision set | Knowledge checks; challenges; pre-scan Q: “Every station uses today's date as the partition key. What happens?”; post-scan Q: “All writes hit one key. You double the table's total capacity. What happens?” |
| O8 | Understand distributed processing trade-offs | Read Less, Pay Less; The Council of Nodes | Query-scan simulation; Calculation; Decision | Knowledge checks; challenges; pre-scan Q: “Node 1: 10 reports, average 2. Node 2: 90 reports, average 6. The overall average?”; post-scan Q: “Grouping by station moves too much data between workers. What reduces network traffic?” |
| O9 | Compare local and cloud performance | A Fair Trial; Bottleneck Hunt; The Bench of Truth; The True Price of the Realm | Classification; Decision set; Full-year job simulation (memory, shuffle, skew); Performance-test simulation; Calculation | Knowledge checks; challenges; pre-scan Q: “Targets: p95 ≤ 300 ms, failures < 1%. Local: 420 ms, 0.2%. Cloud: 260 ms, 0.5%. Which meets both?”; post-scan Q: “How is unit cost calculated?” |
| O10 | Select a database architecture based on workload | The Kingdom Records Hall; The Architect's Choice; Restore the Nexus Core | Placement simulation + disaster drill; Decision set; Calculation; Architecture sandbox + simulated week; Reasons + written justification | Knowledge checks; challenges; pre-scan Q: “Which architecture should you evaluate for reports across many years of data?”; post-scan Q: “Online traffic varies wildly from day to day. Which architecture should you evaluate first?” |

## 2. Concept → slide → region → activity → assessment

| Course concept | Week 13 slides | Region | Outcome | Gameplay activity | Assessment |
|---|---|---|---|---|---|
| Endpoint | 2 | 1. Forgotten Server Kingdom | O1 | Ordering task | Scored practice + knowledge check |
| Local server · Cloud VM · Managed database | 3, 4, 5 | 1. Forgotten Server Kingdom | O2 | Classification | Scored practice + knowledge check |
| Control plane · Data plane | 6 | 1. Forgotten Server Kingdom | O1 | Classification → Incident decision chain | Scored practice + knowledge check |
| Regions · Availability zones · Compute and storage | 7, 8 | 1. Forgotten Server Kingdom | O1 | Placement simulation + disaster drill → Classification | Scored practice + knowledge check |
| The Kingdom Records Hall | 2, 3, 4, 5, 6, 7, 8 | 1. Forgotten Server Kingdom | O10 | Placement simulation + disaster drill → Decision set | Region challenge (scored) |
| Storage copies vs read replicas | 9 | 2. Scaling Frontier | O3 | Calculation → Classification | Scored practice + knowledge check |
| Scale up · Read replicas · Sharding | 10 | 2. Scaling Frontier | O3 | Scaling simulation | Scored practice + knowledge check |
| Serverless capacity (minimum / maximum) | 11 | 2. Scaling Frontier | O3 | Capacity simulation | Scored practice + knowledge check |
| Connection pool (RDS Proxy) | 12 | 2. Scaling Frontier | O3 | Connection-pool simulation | Scored practice + knowledge check |
| The Harvest Festival Rush | 9, 10, 11, 12 | 2. Scaling Frontier | O3 | Festival-day capacity simulation → Decision set | Region challenge (scored) |
| Replication lag | 13 | 3. Replication Islands | O4 | Replication-lag simulation | Scored practice + knowledge check |
| Synchronous vs asynchronous replication | 14 | 3. Replication Islands | O4 | Classification → Decision | Scored practice + knowledge check |
| Majority voting · Network partition | 15 | 3. Replication Islands | O4 | Partition / voting simulation | Scored practice + knowledge check |
| Distance, response time and cross-region copies | 17 | 3. Replication Islands | O4 | Calculation → Decision | Scored practice + knowledge check |
| The Council of Mirrors | 13, 14, 15, 17 | 3. Replication Islands | O4 | Storm-day replication simulation → Decision set | Region challenge (scored) |
| Failover (Multi-AZ standby) | 16 | 4. Disaster Recovery Citadel | O5 | Incident decision chain | Scored practice + knowledge check |
| Standby · Point-in-time recovery · Cross-region recovery | 18 | 4. Disaster Recovery Citadel | O5 | Classification | Scored practice + knowledge check |
| RPO · RTO | 19 | 4. Disaster Recovery Citadel | O5 | Calculation → Decision set | Scored practice + knowledge check |
| Network access · Account permissions | 20 | 4. Disaster Recovery Citadel | O5 | Access-control simulation | Scored practice + knowledge check |
| The Citadel Recovery Plan | 16, 18, 19 | 4. Disaster Recovery Citadel | O5 | RPO/RTO timeline simulation | Region challenge (scored) |
| Estimating data volume and write rates | 21, 22 | 5. Big Data Expanse | O6 | Calculation | Scored practice + knowledge check |
| Average vs peak write rate | 22 | 5. Big Data Expanse | O6 | Calculation → Decision | Scored practice + knowledge check |
| Partitioning · Sharding · Partition keys · Hot partitions | 23, 24, 25 | 5. Big Data Expanse | O7 | Partition-key simulation → Classification | Scored practice + knowledge check |
| Columnar storage · Partition pruning · Scan cost | 26, 37 | 5. Big Data Expanse | O8 | Query-scan simulation → Calculation | Scored practice + knowledge check |
| Weighted averages · Shuffle · Data skew | 27, 28 | 5. Big Data Expanse | O8 | Calculation → Decision | Scored practice + knowledge check |
| Live migration · CDC · Transfer time | 29, 30 | 5. Big Data Expanse | O6 | Calculation → Ordering task | Scored practice + knowledge check |
| The Station Network Blueprint | 21, 22, 23, 24, 26, 27, 28, 29, 30 | 5. Big Data Expanse | O7 | Calculation → Decision set | Region challenge (scored) |
| Fair local vs cloud testing | 31 | 6. Nexus Core | O9 | Classification | Scored practice + knowledge check |
| Storage, connection, memory and failure bottlenecks | 32, 33, 34, 35 | 6. Nexus Core | O9 | Decision set → Full-year job simulation (memory, shuffle, skew) | Scored practice + knowledge check |
| Throughput · p95 latency · Failure rate · Unit cost | 38, 39 | 6. Nexus Core | O9 | Performance-test simulation → Calculation | Scored practice + knowledge check |
| Total cost of ownership | 36 | 6. Nexus Core | O9 | Classification → Calculation | Scored practice + knowledge check |
| Choosing an architecture for big data | 40 | 6. Nexus Core | O10 | Decision set → Decision set | Scored practice + knowledge check |
| Restore the Nexus Core | 10, 12, 13, 16, 18, 19, 21, 22, 24, 26, 29, 30, 36, 37, 38, 40 | 6. Nexus Core | O10 | Calculation → Architecture sandbox + simulated week → Reasons + written justification → Calculation | Final integrated assessment: sizing, open design sandbox, written justification, migration |

## 3. Slide coverage

| Slide | Taught in |
|---|---|
| 1 · Title: Cloud Databases (big data on local servers and in the cloud) | Title slide: sets the game's theme (cloud databases and big data) |
| 2 · How a cloud database works | The Silent Endpoint; The Kingdom Records Hall |
| 3 · Location and management are separate choices | Where It Runs, Who Runs It; The Kingdom Records Hall |
| 4 · Who manages each part of the system? | Where It Runs, Who Runs It; The Kingdom Records Hall |
| 5 · What does a managed service handle? | Where It Runs, Who Runs It; The Kingdom Records Hall |
| 6 · The control plane and the data plane | The Two Planes; The Kingdom Records Hall |
| 7 · Regions and availability zones | Islands of Safety; The Kingdom Records Hall |
| 8 · Why separate compute and storage? | Islands of Safety; The Kingdom Records Hall |
| 9 · How Aurora stores six copies | Six Copies of the Crown Archive; The Harvest Festival Rush |
| 10 · Three ways to scale | The Growing Kingdom; The Harvest Festival Rush; Restore the Nexus Core |
| 11 · Serverless database capacity | Serverless Tides; The Harvest Festival Rush |
| 12 · How connection pools reduce delays | The Pool of Messengers; The Harvest Festival Rush; Restore the Nexus Core |
| 13 · Why a read replica can return old data | The Stale Mirror; The Council of Mirrors; Restore the Nexus Core |
| 14 · Synchronous and asynchronous replication | Bound or Free Mirrors; The Council of Mirrors |
| 15 · How a majority protects distributed writes | The Council of Three; The Council of Mirrors |
| 16 · What happens during failover? | The Fallen Primary; The Citadel Recovery Plan; Restore the Nexus Core |
| 17 · Distance and response time | Far Islands; The Council of Mirrors |
| 18 · Availability, backups and disaster recovery | Three Shields; The Citadel Recovery Plan; Restore the Nexus Core |
| 19 · How much loss and downtime can we accept? | The Recovery Clock; The Citadel Recovery Plan; Restore the Nexus Core |
| 20 · Network access and data permissions | The Gatekeeper |
| 21 · Estimating data volume | Counting the Stations; The Station Network Blueprint; Restore the Nexus Core |
| 22 · Average write rates can hide spikes | Counting the Stations; The Synchronized Storm; The Station Network Blueprint; Restore the Nexus Core |
| 23 · Partitioning and sharding | Routing Crystals; The Station Network Blueprint |
| 24 · How a partition key creates a hot spot | Routing Crystals; The Station Network Blueprint; Restore the Nexus Core |
| 25 · Why automatic scaling can still limit requests | Routing Crystals |
| 26 · How warehouses read less data | Read Less, Pay Less; The Station Network Blueprint; Restore the Nexus Core |
| 27 · Combining results from several nodes | The Council of Nodes; The Station Network Blueprint |
| 28 · Why moving data can slow a query | The Council of Nodes; The Station Network Blueprint |
| 29 · Moving a live database to the cloud | The Great Migration; The Station Network Blueprint; Restore the Nexus Core |
| 30 · How long does it take to upload 1 TB? | The Great Migration; The Station Network Blueprint; Restore the Nexus Core |
| 31 · A fair local and cloud test | A Fair Trial |
| 32 · Where storage bottlenecks appear | Bottleneck Hunt |
| 33 · When many users connect at once | Bottleneck Hunt |
| 34 · What slows a full year of analysis? | Bottleneck Hunt |
| 35 · Network outages and hardware failures | Bottleneck Hunt |
| 36 · Total cost of ownership | The True Price of the Realm; Restore the Nexus Core |
| 37 · How scan volume affects the bill | Read Less, Pay Less; Restore the Nexus Core |
| 38 · How to measure database performance | The Bench of Truth; Restore the Nexus Core |
| 39 · Reading a simulated performance test | The Bench of Truth |
| 40 · Choosing an architecture for big data | The Architect's Choice; Restore the Nexus Core |

## 4. Course figures preserved

| Figure (slide) | Value in the game |
|---|---|
| Data volume (21) | 2,000 stations × one 500-byte record/min → 2.88 M records ≈ 1.44 GB per day; ≈1.05 billion records ≈ 525.6 GB per 365 days |
| Write rates (22) | ≈33.3 writes/s average; 2,000 writes/s peak = 60× the average |
| Weighted average (27) | (20 + 540) ÷ (10 + 90) = 5.6 bikes, not the naive 4 |
| Transfer time (30) | 1 TB = 8 trillion bits: 80,000 s ≈ 22.2 h at 100 Mbps; ≈2.2 h at 1 Gbps |
| RPO / RTO (19) | Failure 14:00, recovery point 13:55 → 5 min > RPO 2; back 14:18 → 18 min ≤ RTO 30 |
| Scan cost (37) | 30 × 100 GB = 3,000 GB → 30 × 5 GB = 150 GB, a 95% drop |
| Aurora (9) | Two copies in each of three AZs = six copies |
| Performance test (39) | 2,000 writes/s; p95 ≤ 300 ms; < 1% failures; local 420 ms / 0.2%, cloud 260 ms / 0.5% (run 1 reproduces these exactly) |

Values that are **not** from the slides are labelled in the game as simulated or invented for practice: latency round trips (slides 2, 17 exercises), serverless capacity units and credits (11), connection-pool timings (12), the partition throughput limit (24–25), column sizes (26), test-run credits for unit cost (38), the 4,000-station and 2 TB variants used in challenges, and the extra scenario times in the Citadel challenge.

## 5. Assessment design

- **Pre-game knowledge scan:** 20 items, two per outcome, no feedback until the end (fair baseline). A skipped scan is recorded as skipped.
- **Missions:** each concept is taught (Learn), practised in a scored interactive task (Practice), and checked (one question). Every option, right or wrong, is explained. Three missions start as incidents, with the theory one tap away.
- **Scoring:** first-try accuracy. Each extra failed attempt on a part lowers it by 25 points (10 in the exploratory final sandbox; minimum 25). A hint costs a Knowledge Crystal and caps the part at 75%. A knowledge check counts only if correct on the first try. Mission score = 70% practice + 30% check. Rewards are granted once. Answer positions are shuffled deterministically, so the right answer's position carries no pattern.
- **Region challenges:** scenario-based decision sets and simulations that combine a region's concepts.
- **Final integrated assessment:** (1) size a new load; (2) design the architecture freely in a sandbox and run it through a simulated week of bursts, a zone fire, an accidental deletion, a regional outage and nightly reports, where any design meeting all seven targets passes; (3) choose the reasons for the design and write a justification of at least 40 words, saved to the learning report; (4) calculate the migration time. Regions with a first-try average below 80% add an extra incident (an echo) to the week.
- **Post-game knowledge scan:** 20 parallel items on the same outcomes, half of them applying the concepts to numbers the game never showed. The Learning Report compares before / practice / after per outcome, lists suggested replays, shows the written justification, and exports pseudonymous playtest data as CSV.
