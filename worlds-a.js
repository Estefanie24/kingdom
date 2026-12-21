/* The Sharded Kingdom – content/worlds-a.js
 * Regions 1–3: cloud architecture (slides 1–8), scaling (9–12), replication (13–17).
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var W = NEXUS.worldsData = NEXUS.worldsData || [];

  /* =================== WORLD 1 =================== */
  W.push({
    id: 1, name: "Forgotten Server Kingdom", x: 29.8, y: 70,
    theme: "Local infrastructure and cloud database foundations", slides: "2–8",
    tagline: "Where the messengers stopped arriving.",
    summary: "The kingdom's apps can no longer reach their data. Learn how an app talks to a database, who runs each part, and where copies should live.",
    preview: "worlds/w1-village-overview", scene: "worlds/w1-village-square",
    item: "fragments", component: true,
    npc: { img: "characters/npc-elder", name: "Elder Maren", role: "Keeper of the old castle server" },
    intro: [
      "Architect, thank the stars. Our shops, our ledgers, our messages: all silent.",
      "Tobin's shop app sends requests, but no answers come back. Nobody here remembers how the information network works.",
      "Learn how it works, then help me design a better home for the kingdom's records."
    ],
    missions: [
      {
        id: "w1m1", title: "The Silent Endpoint", fantasy: "Messenger Gate", term: "Endpoint", slides: [2], outcome: "O1",
        codex: ["endpoint", "latency"],
        learn: "<p>Tobin's shop app never touches the data directly. It connects to a <b>database engine</b> running on a cloud server through a network address called an <b>endpoint</b>.</p>" +
          "<p>The engine <b>checks access rights</b>, reads or changes the data, and sends the result back.</p>" +
          "<p><b>Network travel time adds to the wait</b>, even when the engine works quickly.</p>",
        visuals: [
          { type: "flow", nodes: [{ t: "Shop app", img: "objects/w1-shop" }, { t: "Endpoint", s: "network address", img: "database/join-portals", hot: true }, { t: "Database engine", s: "checks access", img: "objects/w6-tower-watch" }, { t: "Data", img: "objects/storage-cube" }], caption: "Request path (slide 2)" },
          { type: "explorer", name: "latency" }
        ],
        npcLine: "So the gate is only an address… and the road to it takes time.",
        practice: [{
          type: "order", goal: "Restore Tobin's request path: put the steps of one database request in order.",
          steps: [
            "The app sends its request to the database <b>endpoint</b> (a network address)",
            "The request travels over the network to the cloud server",
            "The database engine <b>checks access rights</b>",
            "The engine reads or changes the data",
            "The result travels back over the network to the app"
          ], start: [2, 4, 0, 3, 1],
          why: "That is the full trip from slide 2. The network is crossed twice, so travel time is added in both directions.",
          hint: "Access is checked before any data is touched, and the network is crossed on the way there and back."
        }],
        check: {
          prompt: "Tobin's query takes <b>3 ms</b> inside the engine, yet his app waits <b>153 ms</b>. What explains most of the wait?",
          options: [
            { t: "The engine is too slow and needs more memory", why: "The engine finished in 3 ms, so it is not the bottleneck." },
            { t: "Network travel time between the app and the endpoint", ok: true, why: "Network travel time adds to the wait even when the engine works quickly (slide 2): 150 of the 153 ms is the round trip." },
            { t: "The endpoint keeps a slow copy of the data", why: "An endpoint is a network address, not a copy of the data." },
            { t: "Access rights are checked twice", why: "The access check is part of the engine's quick 3 ms of work." }
          ]
        },
        outro: "The messenger gate hums again. But who keeps the towers in repair?"
      },
      {
        id: "w1m2", title: "Where It Runs, Who Runs It", fantasy: "Tower ownership", term: "Local server · Cloud VM · Managed database", slides: [3, 4, 5], outcome: "O2",
        codex: ["local-server", "cloud-vm", "managed-db"],
        learn: "<p><b>Location and management are separate choices</b> (slide 3).</p><ul>" +
          "<li><b>Where it runs:</b> a local server might sit in a lab or campus data center; in the cloud, a provider supplies the machines or a database service.</li>" +
          "<li><b>Who manages it:</b> a team can install and maintain an engine on a rented virtual machine. With a <b>managed service</b>, the provider takes over some of that work.</li></ul>" +
          "<p>Amazon RDS, for example, can run scheduled backups, apply patches and report performance metrics according to the settings you choose. The team selects a machine size, sets how long to keep backups and decides who can read or change the data (slide 5).</p>",
        visuals: [{
          type: "table", caption: "Who manages each part of the system? (slide 4)",
          head: ["Task", "Local server", "Cloud virtual machine", "Managed database"],
          rows: [
            ["Hardware failure", "Campus staff repair or replace equipment", "Provider repairs hardware", "Provider repairs hardware"],
            ["Engine updates", "Team schedules updates", "Team schedules updates", "Platform follows update settings"],
            ["Access rights", "Team sets permissions", "Team sets permissions", "Team sets permissions"],
            ["Capacity", "Add or reassign hardware", "Rent a larger machine", "Change plans or enable automatic scaling"]
          ]
        }],
        practice: [{
          type: "classify", goal: "Assign each duty to whoever is responsible for it.",
          buckets: ["Campus staff", "Provider / platform", "Our team"],
          items: [
            { t: "<i>Local server:</i> repair or replace failed equipment", answer: 0, why: "On a local server, campus staff repair or replace equipment (slide 4)." },
            { t: "<i>Cloud VM:</i> repair failed hardware", answer: 1, why: "The provider owns and repairs the hardware behind a rented VM." },
            { t: "<i>Cloud VM:</i> schedule database engine updates", answer: 2, why: "On a rented VM the team installs and maintains the engine, so the team schedules updates." },
            { t: "<i>Managed database:</i> apply engine updates and patches according to your settings", answer: 1, why: "In a managed database the platform follows the update settings." },
            { t: "<i>Managed database:</i> run scheduled backups and report performance metrics", answer: 1, why: "Provider duties for a managed service such as Amazon RDS (slide 5)." },
            { t: "<i>Managed database:</i> decide how long to keep backups", answer: 2, why: "The team sets backup retention; the provider runs the backups." },
            { t: "<i>Managed database:</i> select the machine size", answer: 2, why: "Choosing the machine size is a team duty (slide 5)." },
            { t: "<i>Any of the three:</i> decide who can read or change the data", answer: 2, why: "Access rights are always set by the team, even with a managed service (slide 4)." }
          ]
        }],
        check: {
          prompt: "A team rents a cloud virtual machine and installs a database engine on it. Which statement is true?",
          options: [
            { t: "It runs in the cloud, so it is a managed service", why: "Location and management are separate choices: a rented VM in the cloud is not automatically managed." },
            { t: "It runs locally because the team installed it", why: "Where it runs depends on the machine, which is rented in the cloud." },
            { t: "It runs in the cloud, but the team still manages the engine, including updates", ok: true, why: "Correct: cloud location, team management. On a cloud VM the team schedules engine updates (slide 4)." },
            { t: "The provider schedules its engine updates", why: "Only a managed database follows the platform's update settings." }
          ]
        }
      },
      {
        id: "w1m3", title: "The Two Planes", fantasy: "Council chamber and messenger roads", term: "Control plane · Data plane", slides: [6], outcome: "O1",
        codex: ["control-plane", "data-plane"],
        learn: "<p><b>Control plane:</b> administrators create databases, adjust capacity and schedule backups through a management console. These actions change the <b>service settings</b>.</p>" +
          "<p><b>Data plane:</b> apps connect to an endpoint to read or write data.</p>" +
          "<p>A working management console alone <b>cannot confirm</b> that apps can reach the database (slide 6).</p>",
        visuals: [{
          type: "table", caption: "Two planes (slide 6)",
          head: ["", "Control plane", "Data plane"],
          rows: [["Who", "Administrators", "Applications"], ["Through", "Management console", "Endpoint"], ["Actions", "Create databases, adjust capacity, schedule backups", "Read and write data"], ["A success proves…", "Service settings changed", "Apps can actually reach the data"]]
        }],
        practice: [
          {
            type: "classify", goal: "Sort the kingdom's activities into the plane they belong to.",
            buckets: ["Control plane", "Data plane"],
            items: [
              { t: "Create a new database for the guild", answer: 0, why: "Creating databases is an administrator action in the console." },
              { t: "Tobin's app saves a sale", answer: 1, why: "Apps writing data use the endpoint: data plane." },
              { t: "Increase the database capacity", answer: 0, why: "Adjusting capacity changes service settings: control plane." },
              { t: "Schedule nightly backups", answer: 0, why: "Scheduling backups is a console action." },
              { t: "A report reads last month's sales through the endpoint", answer: 1, why: "Reading data through the endpoint is data-plane traffic." }
            ]
          },
          {
            type: "chain", goal: "Incident: the console shows the database as <b>Available</b>, but Tobin's app loads nothing. Investigate.",
            steps: [
              { situation: "The console's status page is green. What do you do first?", options: [
                { t: "Close the incident: the console says Available", why: "A working console alone cannot confirm that apps can reach the database (slide 6)." },
                { t: "Increase capacity in the console", why: "Capacity is a control-plane setting, and nothing shows the engine is overloaded." },
                { t: "Test the data plane: send a query from the app's server to the endpoint", ok: true, why: "Test the path the app actually uses. Result: the query times out before reaching the endpoint." }
              ] },
              { situation: "The test query from the app server times out at the endpoint. What do you check next?", options: [
                { t: "The backup schedule", why: "Backups are a control-plane setting and do not block app connections." },
                { t: "Whether the network rules allow the app server to connect", ok: true, why: "The connection itself fails, so check the network path the app uses." }
              ] },
              { situation: "The app server was missing from the allowed list. After adding it, how do you confirm the fix?", options: [
                { t: "Run the app's query again through the endpoint", ok: true, why: "The query returns data: the data plane works again." },
                { t: "Check that the console still says Available", why: "It said Available all along; only a data-plane test proves the fix." }
              ] }
            ],
            doneWhy: "Control-plane health and data-plane reachability are different things."
          }
        ],
        check: {
          prompt: "Which observation proves that applications can use the database?",
          options: [
            { t: "The console shows the database as Available", why: "That is control-plane status only." },
            { t: "A test query from the app's server reaches the endpoint and returns data", ok: true, why: "Only data-plane traffic proves that apps can reach the database." },
            { t: "Nightly backups were scheduled successfully", why: "Scheduling is a control-plane action." },
            { t: "Capacity was increased without errors", why: "A settings change says nothing about app connectivity." }
          ]
        }
      },
      {
        id: "w1m4", title: "Islands of Safety", fantasy: "Protected islands", term: "Regions · Availability zones · Compute and storage", slides: [7, 8], outcome: "O1",
        codex: ["region", "az", "compute-storage"],
        learn: "<p>A <b>region</b> is a geographic area where a provider runs infrastructure. It usually contains several <b>availability zones</b> (AZs). Zones have separate infrastructure, so a fault in one facility is less likely to affect every copy.</p>" +
          "<p>A service that must survive a <b>whole region going offline</b> also needs a recovery plan in <b>another region</b> (slide 7).</p>" +
          "<p><b>Compute</b> (processors and memory) runs queries, sorts records and calculates totals; many simultaneous requests can exhaust it. <b>Storage</b> keeps data and logs. With separate layers, a team can add storage without necessarily adding compute nodes (slide 8).</p>",
        visuals: [{ type: "art", imgs: [{ img: "objects/w6-tower-watch", label: "Primary · Zone A" }, { img: "objects/w6-tower-shield", label: "Standby · Zone B" }, { img: "objects/storage-archive", label: "Backup · other region" }], caption: "Zones protect against a facility failure; another region protects against a regional outage." }],
        practice: [
          { type: "zones", goal: "Place the kingdom's database so it survives a fire in one facility <b>and</b> can be recovered if the whole region goes offline.", prompt: "Tap an item, then tap a zone. When all three are placed, run the drill.",
            hint: "Primary and standby belong in different zones of the same region; the backup belongs in the other region." },
          { type: "classify", goal: "Compute or storage? Decide which layer to grow for each problem (slide 8).", buckets: ["Add compute", "Add storage"],
            items: [
              { t: "Many simultaneous requests exhaust processors and memory", answer: 0, why: "Processors and memory are compute." },
              { t: "Data and logs fill the disks, but queries stay fast", answer: 1, why: "Data and logs live in storage; no extra compute is needed." },
              { t: "Sorting records and calculating totals is slow at 100% CPU", answer: 0, why: "Sorting and totals run on compute." },
              { t: "The kingdom must keep five more years of records", answer: 1, why: "More retained data means more storage." }
            ] }
        ],
        check: {
          prompt: "Why does a service that must survive a whole region going offline need more than several availability zones?",
          options: [
            { t: "All zones are inside one building", why: "Zones have separate infrastructure; that is why they protect against a facility failure." },
            { t: "The zones belong to the same region, so a recovery plan in another region is needed", ok: true, why: "Slide 7: surviving a regional outage needs a recovery plan in another region." },
            { t: "Availability zones can only store backups", why: "Zones run full infrastructure, not only backups." },
            { t: "A region is smaller than an availability zone", why: "A region contains several zones." }
          ]
        },
        outro: "Our records will have a safe home. Now design it properly, Architect."
      }
    ],
    challenge: {
      id: "w1c", challenge: true, title: "The Kingdom Records Hall", slides: [2, 3, 4, 5, 6, 7, 8], outcome: "O10",
      learn: "<p><b>Design the infrastructure for the kingdom's records app.</b> The requirements:</p><ul>" +
        "<li>Two volunteers run it; nobody is a database specialist.</li><li>Backups must run on a schedule.</li>" +
        "<li>It must keep working if one facility fails.</li><li>It must be recoverable if the whole region goes offline.</li>" +
        "<li>Records grow quickly, while queries stay light.</li></ul><p>Every choice must be justified by the course rules.</p>",
      visuals: [{ type: "art", imgs: [{ img: "objects/w1-town-hall", label: "Records Hall" }, { img: "objects/w6-tower-shield", label: "Standby" }, { img: "objects/storage-archive", label: "Other region" }] }],
      practice: [
        { type: "zones", goal: "First, place the Records Hall database so it survives a facility fire and can be recovered from a regional outage.", prompt: "Tap an item, then a zone. Then run the drill.",
          hint: "Primary and standby: different zones, same region. Backup: the other region." },
        {
        type: "decide", goal: "Now choose the rest of the design.",
        items: [
          { t: "Where it runs and who manages it", options: ["Local server in the castle", "Engine on a rented cloud VM", "Managed cloud database"], answer: 2, why: "With no specialist, a managed service fits: the provider runs scheduled backups, applies patches and repairs hardware; the team still sets permissions and backup retention." },
          { t: "Records grow fast, queries stay light", options: ["Add compute nodes", "Add storage (a separate layer)"], answer: 1, why: "Slide 8: with separate layers a team can add storage without adding compute." },
          { t: "Who decides who may read or change records?", options: ["The cloud provider", "Our team"], answer: 1, why: "Access rights are set by the team in all three setups (slide 4)." },
          { t: "How do you confirm the app works after launch?", options: ["The console shows Available", "Test queries from the app through the endpoint"], answer: 1, why: "Only the data plane proves apps can reach the database (slide 6)." }
        ],
        doneWhy: "A design that a two-volunteer team can actually run, and that survives facility and regional failures."
      }],
      outro: "The kingdom remembers again! Take this Architecture Component: the frontier needs you next."
    }
  });

  /* =================== WORLD 2 =================== */
  W.push({
    id: 2, name: "Scaling Frontier", x: 71.4, y: 30,
    theme: "Scaling and database capacity", slides: "9–12",
    tagline: "A kingdom growing faster than its towers.",
    summary: "More citizens connect every day and the database cannot keep up. Choose how to add capacity, absorb bursts and stop connections piling up.",
    preview: "worlds/w2-library", scene: "worlds/w2-library",
    item: "fragments", component: true,
    npc: { img: "characters/npc-king", name: "King Aldric", role: "Ruler of the growing kingdom" },
    intro: [
      "Welcome to the frontier, Architect. My kingdom grows by the day, and so does the queue at every database tower.",
      "Some advise taller towers, others more towers. I need someone who knows which fits which problem.",
      "Festival season is near. Make sure we survive the rush."
    ],
    missions: [
      {
        id: "w2m1", title: "Six Copies of the Crown Archive", fantasy: "Mirrored vaults and reading mirrors", term: "Storage copies vs read replicas", slides: [9], outcome: "O3",
        codex: ["aurora-copies", "read-replica"],
        learn: "<p><b>Amazon Aurora</b> keeps <b>two copies</b> of the data in <b>each of three availability zones</b> for each part of its shared cluster storage.</p>" +
          "<p><b>Storage copies protect data against loss.</b> To serve <b>more queries at once</b>, the team can add database instances that handle reads: <b>read replicas</b> (slide 9).</p>",
        visuals: [{ type: "art", imgs: [{ img: "rewards/crystal-11", label: "Zone A · 2 copies" }, { img: "rewards/crystal-11", label: "Zone B · 2 copies" }, { img: "rewards/crystal-11", label: "Zone C · 2 copies" }], caption: "Aurora shared cluster storage (slide 9)" }],
        practice: [
          { type: "numeric", goal: "Count the copies.", fields: [
            { label: "Copies of each part of the storage, across all zones", answer: 6, tol: 0, why: "Two copies in each of three zones: 2 × 3 = 6." },
            { label: "Copies still available if one whole zone fails", answer: 4, tol: 0, why: "One zone holds 2 copies: 6 − 2 = 4 remain." }
          ] },
          { type: "classify", goal: "Storage copies or read replicas: which one solves each problem?", buckets: ["Storage copies", "Read replicas"], items: [
            { t: "A disk failure must not lose any data", answer: 0, why: "Storage copies protect against loss." },
            { t: "Thousands of citizens browse the archive at once", answer: 1, why: "Instances that handle reads serve more queries at once." },
            { t: "A zone outage must not destroy the archive", answer: 0, why: "Copies spread over three zones survive one zone failing." },
            { t: "Long reports slow down everyone's queries", answer: 1, why: "Moving reads to replicas frees the primary." }
          ] }
        ],
        check: { prompt: "King Aldric adds three read replicas. What did that improve?", options: [
          { t: "Protection against losing data", why: "Storage copies already do that; replicas are about serving reads." },
          { t: "Capacity for writes", why: "One primary still handles writes (slide 10)." },
          { t: "Capacity to serve more read queries at once", ok: true, why: "Read replicas add nodes that handle reads (slides 9–10)." },
          { t: "Recovery from a whole-region outage", why: "That needs cross-region recovery." }
        ] }
      },
      {
        id: "w2m2", title: "The Growing Kingdom", fantasy: "Taller tower · reading mirrors · archive chambers", term: "Scale up · Read replicas · Sharding", slides: [10], outcome: "O3",
        codex: ["scale-up", "sharding"],
        learn: "<p>There are three ways to scale a cloud database. Each adds a different resource, suits a different load and has its own limit.</p>",
        visuals: [{ type: "table", caption: "Three ways to scale a cloud database (slide 10)", head: ["Method", "Resource added", "Best suited to", "Main limitation"], rows: [
          ["Scale up", "More processing power or memory", "A busy single server", "Size limits and possible downtime"],
          ["Read replicas", "More nodes for reads", "Many concurrent reads", "One primary still handles writes"],
          ["Sharding", "Nodes that hold different records", "Writes spread across keys", "Combining results takes more work"]] }],
        practice: [{
          type: "scaling", goal: "Three incidents hit the kingdom. For each, choose the method best suited to the load and watch the towers react.",
          hint: "Look at three things: is the server already at its largest size? Are most requests reads or writes? Are writes spread across many keys?",
          incidents: [
            { t: "<b>The Guild Hall</b>: one busy single server at 150% load. Reads and writes are balanced. The server is small and can still grow.", reads: 0.5, load: 150, best: "up", why: {
              up: "Scaling up doubles the server's power: 75% load. Simple, with size limits and possibly brief downtime.",
              replicas: "Replicas take only reads. Half the load is writes and one primary still handles all of them: the primary stays at 94%.",
              shard: "Sharding would work, but combining results takes more work. For a busy single server that can still grow, the course suggests scaling up." } },
            { t: "<b>The Royal Library</b>: 90% reads from thousands of readers at 240% load. The server is already the <b>largest size available</b>.", reads: 0.9, load: 240, maxSize: true, best: "replicas", why: {
              up: "Size limit reached: there is no bigger machine.",
              replicas: "Replicas share the reads and the primary keeps the writes: every node is under 80%.",
              shard: "Sharding suits writes spread across keys. This load is mostly reads, which read replicas are built for." } },
            { t: "<b>The Station Network</b>: 85% writes from thousands of stations with different keys, at 300% load. Already the largest size.", reads: 0.15, load: 300, maxSize: true, best: "shard", why: {
              up: "Size limit reached.",
              replicas: "Replicas only help reads. One primary still handles all the writes and stays far above 100%.",
              shard: "Four shards each take a quarter of the writes: 75%. Limitation: reports must combine results from all shards." } }
          ]
        }],
        check: { prompt: "A sharded system must produce a report that covers all stations. What extra cost does the course warn about?", options: [
          { t: "Shards return old data", why: "That is replication lag on read replicas." },
          { t: "Combining results from several nodes takes more work", ok: true, why: "Slide 10: sharding's main limitation." },
          { t: "Shards need downtime to grow", why: "Possible downtime is a limitation of scaling up." },
          { t: "Shards cannot accept writes", why: "Shards exist precisely to spread writes." }
        ] }
      },
      {
        id: "w2m3", title: "Serverless Tides", fantasy: "Tidal tower", term: "Serverless capacity (minimum / maximum)", slides: [11], outcome: "O3",
        codex: ["serverless"],
        learn: "<p>With <b>Aurora Serverless v2</b>, the team sets a <b>minimum</b> and <b>maximum</b> compute capacity, and the service adjusts within that range.</p>" +
          "<ul><li>The <b>minimum</b> affects baseline cost and how quickly the service responds to sudden demand.</li>" +
          "<li>Requests can still <b>queue at the upper limit</b>.</li><li><b>Load tests should include sudden bursts</b> of traffic.</li></ul>",
        visuals: [{ type: "flow", nodes: [{ t: "Minimum", s: "baseline cost · reaction speed" }, { t: "Service adjusts", s: "within the range", hot: true }, { t: "Maximum", s: "requests queue here" }], caption: "Serverless capacity range (slide 11)" }],
        practice: [{
          type: "serverless", maxLate: 8, budget: 115,
          goal: "Configure the festival database: at most <b>8% of requests delayed</b> and at most <b>115 credits</b> in the burst load test. Open <i>How the simulation works</i> to see its rules.",
          prompt: "Adjust the minimum and maximum and watch the chart update. Only pressing <b>Run burst load test</b> counts as an attempt.",
          hint: "If capacity flattens at the maximum line while demand is higher, raise the maximum. If it climbs too slowly at the start of a burst, raise the minimum, but watch the cost."
        }],
        check: { prompt: "In a burst test the service scaled up, yet requests still queued while demand stayed high. What should you check?", options: [
          { t: "Whether capacity hit the maximum: requests can still queue at the upper limit", ok: true, why: "Slide 11: requests can queue at the upper limit." },
          { t: "Lower the minimum to save money", why: "A lower minimum makes the response to bursts slower, not faster." },
          { t: "Stop testing with bursts", why: "The course says load tests should include sudden bursts." },
          { t: "Add more storage", why: "Storage does not add compute capacity." }
        ] }
      },
      {
        id: "w2m4", title: "The Pool of Messengers", fantasy: "Pool of messengers", term: "Connection pool (RDS Proxy)", slides: [12], outcome: "O3",
        codex: ["connection-pool"],
        learn: "<p><b>Opening a new connection</b> takes time and resources to set up and verify, and a database limits how many connections can stay open at once.</p>" +
          "<p><b>Reusing connections:</b> Amazon RDS Proxy lets requests share a pool of database connections. <b>Long transactions can hold those connections</b> and make other requests wait (slide 12).</p>",
        visuals: [{ type: "flow", nodes: [{ t: "300 requests", img: "objects/w1-shop" }, { t: "Connection pool", s: "shared, reused", img: "database/join-portals", hot: true }, { t: "Database", s: "max 100 connections", img: "objects/w6-tower-watch" }] }],
        practice: [{ type: "pool", maxWait: 80, goal: "Rush hour: 300 requests arrive at once. Make sure <b>no request fails</b> and the <b>average wait is at most 80 ms</b>.", prompt: "Change the settings and watch the gauges; press <b>Run rush hour</b> to test.",
          hint: "Three things matter: share connections, size the pool to the database's limit, and stop the report from holding connections." }],
        check: { prompt: "After adding a pool, requests still wait a long time whenever the monthly report runs. Why?", options: [
          { t: "The pool opens too many new connections", why: "A pool reuses connections instead of opening new ones." },
          { t: "The report's long transaction holds pooled connections", ok: true, why: "Slide 12: long transactions can hold connections and make other requests wait." },
          { t: "Replicas are returning old data", why: "Staleness does not cause waiting for connections." },
          { t: "The endpoint's DNS record changed", why: "That happens during failover, not here." }
        ] }
      }
    ],
    challenge: {
      id: "w2c", challenge: true, title: "The Harvest Festival Rush", slides: [9, 10, 11, 12], outcome: "O3",
      learn: "<p>Festival day: traffic will rise <b>tenfold</b>, mostly citizens browsing, and it arrives in <b>sudden bursts</b> during ceremonies. The app opens a <b>new connection for every page</b>. Writes stay modest. Plan the capacity so the kingdom keeps acceptable performance.</p>",
      visuals: [{ type: "art", imgs: [{ img: "characters/npc-king", label: "King Aldric" }, { img: "database/join-portals", label: "Read replicas" }, { img: "objects/storage-cube", label: "Storage copies" }] }],
      practice: [
        { type: "festival", failWeight: 0.15, goal: "Plan festival day and run it. Every target must hold.", prompt: "Set the capacity plan, then run the festival day. Exploring is free; only runs count.",
          hint: "Take one target at a time: who serves the extra readers, what absorbs bursts, what stops connections failing, what protects data, and what you do not need." },
        { type: "decide", goal: "Explain the plan: choose the reason behind each decision.", items: [
          { t: "Why read replicas rather than a bigger primary?", options: ["Many concurrent reads are what replicas are for; one primary still handles the writes", "Replicas make writes faster"], answer: 0, why: "Slide 10." },
          { t: "Why did the serverless range matter?", options: ["The minimum sets reaction speed and baseline cost; requests queue at the maximum", "Serverless removes the need for capacity limits"], answer: 0, why: "Slide 11." },
          { t: "Why not shard?", options: ["Writes are modest; sharding adds cost and the work of combining results", "Sharding cannot store festival data"], answer: 0, why: "Slide 10." },
          { t: "How do you prove the plan before the festival?", options: ["Test with average traffic", "Load test with sudden bursts"], answer: 1, why: "Slide 11." }
        ] }
      ],
      outro: "The festival roars and not one citizen waits in vain. The islands, though, report strange stale mirrors…"
    }
  });

  /* =================== WORLD 3 =================== */
  W.push({
    id: 3, name: "Replication Islands", x: 87.6, y: 52,
    theme: "Distributed databases and consistency", slides: "13–17",
    tagline: "Every island keeps a copy. Not every copy is current.",
    summary: "The islands hold copies of the kingdom's information, some of them outdated. Decide where reads go, how copies stay in sync and what happens when the network splits.",
    preview: "worlds/w3-islands", scene: "worlds/w3-islands",
    item: "artifacts", component: true,
    npc: { img: "characters/npc-merchant", name: "Tobin", role: "Island trader" },
    intro: [
      "Architect! I sailed out here to open new shops, and the copies of my price list disagree with each other.",
      "One island shows yesterday's prices, another refuses new orders whenever the sea storms cut the links.",
      "Help me understand these mirrors before my customers lose faith."
    ],
    missions: [
      {
        id: "w3m1", title: "The Stale Mirror", fantasy: "Information mirror", term: "Replication lag", slides: [13], outcome: "O4",
        codex: ["replication-lag", "read-after-write"],
        learn: "<p>With <b>asynchronous replication</b>, the primary can confirm an update <b>before</b> a replica applies it. The gap between them is <b>replication lag</b>.</p>" +
          "<p><b>Reading after a write:</b> a user who just saved a change may see an older value on a replica. <b>Route that read to the primary</b> when the latest value matters (slide 13).</p>",
        visuals: [{ type: "flow", nodes: [{ t: "Primary", s: "price = 7 ✓", img: "objects/w6-tower-watch" }, { t: "Replication lag", s: "a few seconds", hot: true }, { t: "Replica", s: "price = 5 (old)", img: "database/join-portals" }] }],
        practice: [{ type: "lag", goal: "Tobin raises a lantern's price. Save the change, then route the reads that arrive while the replica is still behind.", prompt: "Press <b>Save new price</b> to write to the primary.",
          items: [
            { t: "Tobin reloads his page to confirm the price he <b>just saved</b>", answer: 0, why: "Read-after-write: the replica may still show the old value. Route it to the primary." },
            { t: "A traveller browses the catalogue; a few seconds of old prices is acceptable", answer: 1, why: "Browsing tolerates some lag, and replicas take this read load off the primary." },
            { t: "Checkout reads the price that will be <b>charged</b>", answer: 0, why: "Charging an old price is unacceptable: the latest value matters." },
            { t: "Last week's sales summary for the king", answer: 1, why: "Historical reports tolerate lag and suit a replica." }
          ],
          doneWhy: "Reads where the latest value matters go to the primary; lag-tolerant reads go to replicas.",
          hint: "Ask for each read: does it matter if the value is a few seconds old?" }],
        check: { prompt: "With asynchronous replication, when can the primary confirm an update?", options: [
          { t: "Only after every replica has applied it", why: "That describes waiting for replicas: synchronous behaviour." },
          { t: "Before a replica applies it", ok: true, why: "Slide 13: the primary can confirm before a replica applies it; the gap is replication lag." },
          { t: "Only after a majority vote", why: "Majority voting is a different mechanism (slide 15)." },
          { t: "Never: replicas confirm writes", why: "The primary confirms writes." }
        ] }
      },
      {
        id: "w3m2", title: "Bound or Free Mirrors", fantasy: "Bound mirrors and free mirrors", term: "Synchronous vs asynchronous replication", slides: [14], outcome: "O4",
        codex: ["sync-replication", "async-replication"],
        learn: "<p>Replication can wait for copies, or not. Each choice trades write delay against the risk of losing recent changes.</p>",
        visuals: [
          { type: "table", caption: "Synchronous and asynchronous replication (slide 14)", head: ["Feature", "Synchronous", "Asynchronous"], rows: [
            ["Write confirmation", "Waits for the required replicas", "Can follow local confirmation"],
            ["Write delay", "Depends on the network and replicas", "Usually less waiting for remote copies"],
            ["Failure risk", "Too few replicas can stop writes", "Recent changes may be lost"],
            ["Typical use", "Records that need strong protection", "Remote reads that tolerate some lag"]] },
          { type: "explorer", name: "syncAsync" }
        ],
        practice: [
          { type: "classify", goal: "Choose the replication mode for each of the islands' record sets.", buckets: ["Synchronous", "Asynchronous"], items: [
            { t: "Treasury balances: no confirmed payment may ever be lost", answer: 0, why: "Records that need strong protection: wait for the required replicas." },
            { t: "A read copy on a distant island for browsing the catalogue", answer: 1, why: "Remote reads that tolerate some lag." },
            { t: "Land ownership records the court must never lose", answer: 0, why: "Strong protection is worth the write delay." },
            { t: "Weather readings shown on a dashboard in another region", answer: 1, why: "A dashboard tolerates lag; avoid slowing every write." }
          ] },
          { type: "choice", goal: "Risk check.", prompt: "The link to the remote replica fails. With <b>synchronous</b> replication, what can happen to new writes?", options: [
            { t: "They are confirmed now and copied later", why: "That is asynchronous behaviour." },
            { t: "They go to the replica instead", why: "Replicas do not take over writes on their own." },
            { t: "Writes can stop because too few replicas can confirm", ok: true, why: "Slide 14: with synchronous replication, too few replicas can stop writes." }
          ] }
        ],
        check: { prompt: "An asynchronously replicated primary crashes and the replica takes over. What may be lost?", options: [
          { t: "Recent changes the replica had not yet applied", ok: true, why: "Slide 14: with asynchronous replication, recent changes may be lost." },
          { t: "All of the data", why: "The replica holds everything except the most recent changes." },
          { t: "Nothing, ever", why: "The lag window is exactly the risk." },
          { t: "Only the read queries", why: "Reads are not stored data." }
        ] }
      },
      {
        id: "w3m3", title: "The Council of Three", fantasy: "Council of three", term: "Majority voting · Network partition", slides: [15], outcome: "O4",
        codex: ["majority", "network-partition"],
        learn: "<p>In a simplified <b>Spanner</b> group with <b>three voting replicas</b>, the leader needs a <b>majority</b> to commit a write: two votes out of three.</p>" +
          "<p><b>When the network splits</b>, two connected replicas can commit changes if they can elect a leader. The <b>isolated replica cannot approve a write on its own</b> (slide 15).</p>",
        visuals: [{ type: "flow", nodes: [{ t: "A", s: "vote" }, { t: "B", s: "vote" }, { t: "C", s: "vote" }], caption: "Commit when 2 of 3 agree" }],
        practice: [{ type: "quorum", goal: "Simulate a storm that splits a three-replica voting group, and predict what each side can do.", prompt: "Leader election and commits need 2 of 3 votes.",
          hint: "Count how many replicas each node can still reach, itself included. Two or more is a majority." }],
        check: { prompt: "A <b>five</b>-replica group splits into groups of 3 and 2 connected replicas. Which side can commit writes?", options: [
          { t: "The group of 2", why: "2 of 5 is not a majority." },
          { t: "Both sides", why: "That could create conflicting versions; a majority rule prevents it." },
          { t: "The group of 3", ok: true, why: "3 of 5 is a majority, applying the same rule as the three-replica example." },
          { t: "Neither side", why: "The majority side can elect a leader and keep committing." }
        ] }
      },
      {
        id: "w3m4", title: "Far Islands", fantasy: "Distant mirrors", term: "Distance, response time and cross-region copies", slides: [17], outcome: "O4",
        codex: ["distance-latency", "global-database"],
        learn: "<p>A <b>nearby read replica</b> can shorten the round trip between users and their data.</p>" +
          "<p>A <b>write that needs confirmation from a distant replica</b> must wait for the network round trip.</p>" +
          "<p><b>Aurora Global Database</b> copies data across regions <b>asynchronously</b>. <b>Check replica lag before switching regions</b> (slide 17).</p>",
        visuals: [{ type: "flow", nodes: [{ t: "Southmere users" }, { t: "120 ms round trip", hot: true, arrow: "⇄" }, { t: "Northreach primary", img: "objects/w6-tower-watch", arrow: "⇄" }] }],
        practice: [
          { type: "numeric", goal: "Customers in Southmere use a primary in Northreach. Round trip Southmere ⇄ Northreach: <b>120 ms</b>; within Southmere: <b>10 ms</b>. The engine needs <b>5 ms</b> per request. (Simulated values.)", fields: [
            { label: "Read time from Southmere to the Northreach primary", answer: 125, tol: 0, unit: "ms", why: "Round trip 120 ms + engine 5 ms = 125 ms." },
            { label: "Read time after adding a read replica in Southmere", answer: 15, tol: 0, unit: "ms", why: "10 ms nearby round trip + 5 ms = 15 ms: the nearby replica shortens the round trip." },
            { label: "Extra wait added to a Northreach write that must be confirmed by the Southmere replica", answer: 120, tol: 0, unit: "ms", why: "A write needing confirmation from a distant replica waits for the full 120 ms round trip." }
          ] },
          { type: "choice", goal: "Switching regions.", prompt: "Aurora Global Database copies data across regions asynchronously. Before switching the islands to the Southmere region, what must you check?", options: [
            { t: "Nothing: global copies are always identical", why: "The copies are asynchronous, so they can lag behind." },
            { t: "Replica lag", ok: true, why: "Slide 17: check replica lag before switching regions." },
            { t: "That the console theme matches", why: "Not relevant to data correctness." }
          ] }
        ],
        check: { prompt: "Why does a nearby read replica speed up reads but not writes?", options: [
          { t: "Writes still go to the primary and may need distant confirmation, so they still pay the long round trip", ok: true, why: "Slide 17: nearby replicas shorten reads; writes needing distant confirmation wait for the round trip." },
          { t: "Replicas are slower at writing", why: "Replicas do not accept the app's writes at all." },
          { t: "Writes do not cross the network", why: "Every write crosses the network to the primary." },
          { t: "Reads are always cached", why: "The gain comes from distance, not caching." }
        ] }
      }
    ],
    challenge: {
      id: "w3c", challenge: true, title: "The Council of Mirrors", slides: [13, 14, 15, 17], outcome: "O4",
      learn: "<p>Tobin's trading company spans five islands. Choose a replication strategy for each requirement, balancing <b>consistency</b> (the latest, safe value) against <b>availability</b> and speed.</p>",
      visuals: [{ type: "art", imgs: [{ img: "objects/w3-bridge-2", label: "Links between islands" }, { img: "database/join-portals", label: "Mirrors (replicas)" }] }],
      practice: [
        { type: "mirrors", failWeight: 0.15, goal: "Choose replication and read routing for each of Tobin's four data sets, then survive storm day.", prompt: "Each data set has its own requirements. Exploring is free; only runs count.",
          hint: "For each data set ask: can it lose a few seconds of changes? Must it never be blocked? Does the reader need the very latest value, or a fast nearby copy?" },
        { type: "decide", goal: "Two more decisions for the islands.", items: [
          { t: "A storm isolates replica C from A and B", options: ["Only C keeps accepting writes", "A and B can elect a leader and keep committing", "Nobody can write until repaired"], answer: 1, why: "The connected majority keeps committing; the isolated replica cannot (slide 15)." },
          { t: "Moving operations to the Southmere region", options: ["Check replica lag first", "Switch immediately"], answer: 0, why: "Cross-region copies are asynchronous: check lag before switching (slide 17)." }
        ] }
      ],
      outro: "Every mirror tells the same story now, or at least I know which one to trust. The citadel's sentinel has sent for you."
    }
  });
})();
