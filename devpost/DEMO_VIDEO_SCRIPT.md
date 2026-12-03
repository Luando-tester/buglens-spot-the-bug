# BugLens: Spot the Bug — Demo Video Script (< 3 Minutes)

- **Target length:** 2:00 – 2:45 (strictly under 3:00)
- **Format:** Live screen recording of **Lens Studio Preview** with **Webcam (Front Camera)** active — no slideshows, no stock footage.
- **Recording tool:** OBS Studio (1280x720 or 1920x1080, 30 fps) or Windows Game Bar (`Win + G`).

---

## Shot-by-Shot Plan

1. **0:00 – 0:25 | Intro & Live Preview Opening**
   - Show Lens Studio open with the **Preview panel** enlarged and your live webcam feed running.
   - Voiceover: *"Hi, I'm Luân, a Manual QA engineer. This is BugLens: Spot the Bug — an AR lens built in Lens Studio that turns your camera view into a real Manual QA bug hunt."*

2. **0:25 – 1:35 | Full Round Played Live (Round 1)**
   - Point out the top HUD (`R1 | BUGS: 0/5 | Timer | ACC: 100%`) and the 5 animated bug markers (red Critical glitch, amber Major misplaced UI, cyan Minor broken label).
   - Tap Bug #1 → pause 3 seconds so judges can read the QA ticket card (**Severity, Expected vs. Actual, 1-line Repro step**).
   - Tap Bugs #2, #3, #4 (optionally show 1 intentional miss tap so judges see Accuracy update honestly).
   - Tap Bug #5 → pause on the **ROUND 1 CLEARED** summary card showing **Bugs Logged: 5/5, Time, Accuracy %, QA Score, and QA Grade**.

3. **1:35 – 2:05 | Replayability (Round 2)**
   - Tap once to start **Round 2** and show a brand-new set of 5 bugs spawning in fresh positions. Tap 1 new bug to prove the new round is live.

4. **2:05 – 2:30 | Under the Hood (30-Second Code & Original Assets Tour)**
   - Briefly highlight `Assets/Scripts/BugCatalog.ts`, `BugTargetItem.ts`, `BugLensController.ts`, and `Assets/Textures/` in Lens Studio's Asset Browser.
   - Voiceover: *"Everything is written in TypeScript using Lens Studio's official scripting API, with 100% original code-drawn textures and zero external dependencies. Thanks for watching!"*
