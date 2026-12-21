# Playtest protocol

A small, low-risk study that shows the design was tried on real learners. Plan for 5–8 classmates and about 2–3 hours each, which can be split across sessions because the game saves automatically.

## Before you start
- Ask each participant for verbal or written consent. Explain that the game is a class project, that participation is voluntary, and that they can stop at any time.
- Give each participant a **code name** (P1, P2, …) and ask them to use it as their Architect name. The exported data then contains no real names.
- Use a fresh browser profile or a private window per participant, or use **Settings → Reset progress** between participants on a shared machine.
- Leave **Presentation mode** off.

## Procedure
1. Open the game, choose **New Game**, enter the code name, watch the prologue.
2. Take the **20-question knowledge scan** without help. This is the baseline.
3. Play from Region 1 through the final mission. Observe silently, and note any moment where the participant:
   - is confused by the interface;
   - is unsure what to do next;
   - explains a concept aloud (correctly or not);
   - uses a hint.
4. Take the **final 20-question knowledge scan** (offered automatically after the final mission).
5. Open **Learning Report → Export playtest data (CSV)** and save the file.
6. Ask the three interview questions below (about 5 minutes) and write the answers down.

**Optional:** repeat only the knowledge scan one week later, using a copy of the game, to check how much was retained.

## Interview questions
1. Which part helped you understand something you didn't understand from the slides? Why?
2. Where did you get stuck or feel the game was unfair?
3. Explain in your own words why the final design you built meets its targets.

## What the CSV contains
One row per mission attempt: region, learning outcome, timestamp, seconds, failed attempts per part, hints, check correct on first try, score, and whether it was a replay. It also has one row per scan item (correct = 1/0) for both scans, and the written justification from the final mission.

## Analysis (a spreadsheet is enough)
- **Learning gain per participant:** post-scan % − pre-scan %. Report the mean and range.
- **Per outcome:** the share of participants with 0/2, 1/2 and 2/2 correct, before vs after.
- **Hardest missions:** the lowest mean first-try score and the highest failed attempts.
- **Time on task:** median minutes per region.
- **Qualitative:** recurring themes from observations and interviews.

## Results template (fill in with your data)

| Participant | Pre % | Post % | Gain | Total minutes | Hints | Final mission % |
|---|---|---|---|---|---|---|
| P1 | | | | | | |
| P2 | | | | | | |
| … | | | | | | |
| **Mean** | | | | | | |

| Outcome | Before: share fully correct | After: share fully correct |
|---|---|---|
| O1 … O10 | | |

**Main difficulties observed:**

**Changes made because of the playtest:**

**Limitations:** small convenience sample, no control group, post-scan taken immediately after play, and testers who are classmates may be more motivated than typical learners.
