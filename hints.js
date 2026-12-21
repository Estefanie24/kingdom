/* The Sharded Kingdom – content/hints.js
 * Knowledge Spirit hints for missions whose parts have no part-specific hint.
 * A hint points at the rule to apply; it never states the answer.
 * Using one costs a Knowledge Crystal and caps that part at 75%.
 */
(function () {
  "use strict";
  var H = {
    w1m2: "Ask two questions for each duty: who owns the machine, and who installed the engine? Permissions are a special case in every column of slide 4.",
    w1m3: "Did the action change a service setting through the console, or did data travel through the endpoint? In the incident, test the path the app itself uses.",
    w1m4: "Processors and memory are compute; data and logs are storage. Which one is the problem actually running out of?",
    w1c: "Read each requirement again: no specialist, a facility failure, a regional outage, fast-growing data, and proving that apps work.",
    w2m1: "Count copies per zone, then zones. For the problems: is the risk losing data, or serving too many reads at once?",
    w2c: "Match each festival problem to the resource it needs: more readers, sudden bursts, too many connections, data safety, proof before the day.",
    w3m2: "Would losing the last few seconds of changes be acceptable for this data? If not, the write must wait for its replicas.",
    w3m4: "A read pays one round trip to wherever it goes, plus the engine time. A confirmation from a distant replica adds that replica's round trip.",
    w3c: "Two questions for each row: does it need the very latest value, and may it slow down writes?",
    w4m1: "Think about the order of a real recovery: something must take over, apps must find it, broken connections must recover, and lost replies must not be doubled.",
    w4m2: "Ask where the damage lives: a broken server, bad data that has already been copied, or a whole region gone.",
    w4m3: "Data loss is measured from the recovery point to the failure; downtime from the failure to the service coming back.",
    w5m2: "Time to clear = writes waiting ÷ writes per second the server can process.",
    w5m3: "Partitioning keeps all parts on one machine; sharding spreads records across nodes.",
    w5m4: "Only three columns answer the question, and only three months are needed. What lets the engine skip the rest?",
    w5m5: "An average of averages ignores how many reports each node had. Rebuild the totals: sum = count × average.",
    w5m6: "1 TB = 8,000,000,000,000 bits; 100 Mbps = 100,000,000 bits per second; 3,600 seconds per hour. A live source keeps changing while you copy.",
    w5c: "Re-use your slide-21 method with the new numbers, then check each design choice against the slide that introduced it.",
    w6m1: "A fair test changes one thing at a time and reports both gains and costs.",
    w6m2: "Match each symptom to the resource that ran out: disk, connections, fresh data on replicas, memory, network, or a recovery that was never prepared.",
    w6m3: "Read every card against both targets, not just one. Unit cost divides by successful requests only.",
    w6m4: "Fixed costs are paid whatever the traffic; usage costs grow with it; staff time is hours × rate.",
    w6m5: "Look at the workload's shape: steady and local, variable, write-heavy, or years of history.",
    w6c: "Use your earlier methods: records per day, writes per second, and bits ÷ bandwidth. For your reasons, recall the slide that introduced each choice."
  };
  NEXUS.worldsData.forEach(function (w) {
    w.missions.concat([w.challenge]).forEach(function (m) { if (!m.hint && H[m.id]) m.hint = H[m.id]; });
  });
})();
