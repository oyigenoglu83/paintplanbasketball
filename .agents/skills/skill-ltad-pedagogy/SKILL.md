---
name: skill-ltad-pedagogy
description: >-
  Enforces LTAD (Long-Term Athlete Development) youth basketball pedagogy for
  ages 6–16 in PaintPlan Basketball. Use when authoring, editing, auditing, or
  classifying drills, games, athletic workouts, solo routines, or curriculum copy.
---

# LTAD Youth Basketball Pedagogy (Ages 6–16)

Apply age-appropriate developmental stages whenever touching training content (`data/drills.json`, `data/games.json`, `data/athletic_workouts.json`, `data/solo_drills.json`, or `index.html` curriculum/templates).

## 1. Age Stages & Focus
- **6–8 (FUNdamentals / Active Start):** Joyful game-based movement, ball familiarity, basic balance, spatial awareness, zero elimination lines. Prefer `data/games.json` and simple `solo_drills.json` (`size 4–5` ball).
- **8–10 (FUNdamentals):** Core ABCs (agility, balance, coordination), two-hand/weak-hand comfort, basic passing/jump-stop, fun small-sided constraints (`size 5` ball).
- **10–12 (Learn to Train):** Skill consolidation, basic 1v1/2v2/3v3 spacing and reads, safe landing mechanics, bodyweight core/mobility (`size 5–6` ball).
- **12–14 (Train to Train):** Higher tempo decision-making, structured offensive/defensive concepts, reactive SAQ, progressive plyometrics with strict knee-over-toe landing cues (`size 6` ball).
- **14–16 (Train to Compete / Late Train to Train):** Game-speed execution, late-clock SSG, advanced combo footwork, ACL/ankle injury-prevention & hip/shoulder recovery (`size 6–7` ball).

## 2. Safety & Coaching Quality Gates
- Never prescribe heavy barbell/maximal loading or unsafe high-drop plyometrics for youth (`6–14`).
- Include clear **easier / harder** progressions (`prog.tr`, `prog.en`) and actionable, positive coaching cues (`cues.tr`, `cues.en`).
- Keep wait times minimal—avoid single-line drills where most kids stand idle.
- For Solo drills (`data/solo_drills.json`), always include a plain-language `parentCheck` so parents can verify safe form without coaching jargon.
- Match ball size and duration realistically to the declared `age` / `ages`.
