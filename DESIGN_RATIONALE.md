# Design rationale: The Sharded Kingdom

## 1. Purpose and audience

**Assignment:** design a game that helps students learn about databases or big data, using the Week 13 material *Cloud Databases: Big data on local servers and in the cloud*.

**Target learner:** undergraduate students in a databases course who already know what a table, a query and a server are, but have not yet reasoned about where a database runs, how it scales, how copies stay consistent, how it recovers, or how large data is processed and evaluated. Prior cloud experience is not assumed.

**Play time:** about 2–3 hours over several sessions. Progress saves automatically, so the game fits weekly study.

**Learning outcomes:** ten outcomes (O1–O10) derived from the slide sections, listed in `ACADEMIC_MAPPING.md`. Each is taught by at least one mission, practised in a scored activity, and measured twice in each knowledge scan.

## 2. Core design idea

Week 13 is about **trade-offs between architectures**: every option adds a resource, suits a workload and has a limitation (slides 10, 14, 18, 36, 40). A list of facts teaches this poorly. A world where the learner chooses and then sees the consequence teaches it well.

So every concept becomes a **problem in a failing world** (*an app can't reach its data*, *the festival burst overloads the towers*, *a replica shows yesterday's price*, *a region goes dark*). The learner acts in a **simulation driven by the course's rules** and sees the result: towers overload, partitions overheat, timelines show lost minutes.

The fantasy layer supports this in three ways: it makes abstract infrastructure visible (servers as towers, availability zones as protected islands, replicas as mirrors, partition keys as routing crystals); it gives a reason to care (a world to restore); and it always shows the **real technical term beside the fantasy name**, so nothing has to be translated back for the exam.

## 3. Mechanics mapped to learning (LM-GM)

Based on the Learning Mechanics–Game Mechanics model (Arnab et al., 2015):

| Learning mechanic | Game mechanic | Where |
|---|---|---|
| Explanation, demonstration | NPC dialogue, slide-referenced *Learn* step, interactive explorers | Every mission; latency, sync/async, spike and shuffle explorers |
| Experimentation, discovery | Simulations with live gauges; free exploration before submitting | Scaling, serverless, pool, partitions, scan builder, sandbox |
| Action → consequence → feedback | Towers overload, red partitions, timelines of loss and downtime, companion reaction | All simulations; region backdrops regain colour |
| Hypothesis, prediction | "Predict, then observe" before a write is attempted | Majority voting (slide 15) |
| Problem solving under constraints | Targets and budget; any valid design passes | Serverless, pool, slide-34 job, final sandbox |
| Retrieval practice | Knowledge checks; pre/post scans; echoes of weak regions in the finale; Codex review links after mistakes; lesson replay from the Codex | Every mission; final mission; Codex |
| Analysis, calculation | Numeric tasks with the course's own figures, then new numbers | Data volume, weighted average, RPO/RTO, transfer time, unit cost, TCO |
| Reflection, explanation | Choosing reasons and writing a justification of one's own design | Final mission, saved to the report |
| Incremental challenge | Region order follows the slide order; challenges combine a region's concepts (placement drill, festival-day simulation, recovery timeline); the finale combines all regions | Map progression |
| Scaffolding that fades | Companion guidance changes with level: tips and full explanations → review links after mistakes → a free first hint as the reward for mastery | Companion stages |
| Narrative closure | Epilogue in which each guide restates what the learner fixed in course terms; the world and menu change | End of the game |

## 4. Learning theory behind the main choices

- **Experiential learning (Kolb).** Missions follow the cycle: concrete experience (the incident or the simulation), reflective observation (feedback that explains *why*), abstract conceptualisation (the slide rule in the Learn step and the Codex), and active experimentation (the next simulation or the sandbox).
- **Cognitive load (Sweller).** One concept per mission, with only the controls that concept needs. Course tables are reproduced verbatim to give learners a worked reference. Simulation rules are written out ("How the simulation works") so working memory goes to reasoning, not guessing the model.
- **Worked examples, then fading.** The course's examples come first with their exact numbers (2,000 stations, 13:55/14:18, 5.6 not 4). Region challenges and the final mission then change the numbers (4,000 stations × 250 bytes, 2 TB), so learners must transfer the method rather than recall a result.
- **Retrieval practice and spacing (Roediger & Karpicke).** Every mission ends with a check. Concepts return in region challenges, again in the final mission, and in the post-scan. *Echoes* deliberately bring back the regions a learner found hardest.
- **Feedback for misconceptions (Hattie & Timperley).** Every wrong option has its own explanation that names the misconception (for example "a standby copies the deletion") and cites the slide, rather than a bare "incorrect".
- **Desirable difficulty and honest scoring.** Scores reward first-try accuracy. Hints are available but cost something (a crystal, and the part counts for at most 75%). Exploration inside simulations is free; only submitted attempts count. This encourages thinking before clicking without punishing curiosity.
- **Elaboration and self-explanation (Chi).** The final mission asks learners to explain their own design in writing, which is where understanding is consolidated and where a teacher can see it.

## 5. Why these mechanics, not others

- **No SQL engine.** Week 13 does not teach SQL syntax; adding it would spend learners' time outside the course.
- **Simulations rather than real cloud services.** They are free, safe, reproducible and fast. They are always labelled as simulations, and values that are not from the slides are flagged as invented.
- **Open final design.** A single correct architecture would teach the game's answer key. The sandbox accepts **any** design that meets the targets, which mirrors slide 40: choose by workload, then verify.
- **Rewards that mean something.** XP and items are earned once, scaled by first-try accuracy, so they reflect learning rather than time spent clicking.

## 6. Evaluation plan

1. **Built-in measures:** a 20-item pre-scan and post-scan (two items per outcome), first-try mission scores, time on task, hints used, and the written justification. All of these can be exported as CSV from the Learning Report.
2. **Playtest:** follow `PLAYTEST_PROTOCOL.md` with 5–8 classmates. Report pre/post gains per outcome, where players got stuck, and the changes made in response.
3. **Limitations:** small sample, no control group, and the post-scan is taken right after the final mission (short-term). A delayed re-test a week later would strengthen the evidence.

## References

- Arnab, S. et al. (2015). Mapping learning and game mechanics for serious games analysis. *British Journal of Educational Technology*, 46(2), 391–411.
- Chi, M. T. H. et al. (1994). Eliciting self-explanations improves understanding. *Cognitive Science*, 18(3), 439–477.
- Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research*, 77(1), 81–112.
- Kolb, D. A. (1984). *Experiential Learning: Experience as the Source of Learning and Development*. Prentice Hall.
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science*, 17(3), 249–255.
- Sweller, J. (1988). Cognitive load during problem solving. *Cognitive Science*, 12(2), 257–285.
