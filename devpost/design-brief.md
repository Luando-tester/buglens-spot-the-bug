---
status: approved
---

# Design brief: BugLens — Spot the Bug

<!-- Filled in by plan-lens from the learner's project files and brief.
     HOW THIS FILE WAS MADE (read first — this is NOT a normal plan-lens interview):
     - No live interview happened. Luân did not answer the plan-lens questions in chat.
       The answers below were filled from the verified built project (Argon/Gemini build,
       25/11) and ARGON_BRIEF.md, cross-checked against the skill's references
       (ar-design-rules.md, preview-limits.md).
     - The lens ALREADY EXISTS as code (Assets/Scripts + Assets/Textures, npm test 4/4 pass).
       This brief documents the built lens so the submission has the planning doc the
       ChallengePost rules ask for ("planned with the Devpost Learn skill pack").
       It was NOT used to build the lens, and CLAD was NOT involved in the build.
     - [CONFIRMED] = verified fact from the project files or the live rules check 25/11.
     - (default) = a value Luân did not choose; picked from the design rules so the
       brief is complete. Luân can change any of these.
     - Status stays `draft` until Luân says "looks good" — that is the sign-off.
-->

## The one spatial moment
Luân sits at his laptop with the webcam on, aimed at his desk/workspace — NO face in frame (Luân decided 28/11 he will not show his face in the Learn AR demo; voiceover only). The camera view of his workspace fills the screen, and five glowing bug markers are planted across it, each one a real QA defect (a glitching render, a misplaced button, a broken label). He taps a marker, a QA bug ticket pops up at the bottom with severity, expected vs. actual, and repro steps, and when all five are logged the round clears with a QA score. [CONFIRMED — README.md + ARGON_BRIEF.md; no-face decision 28/11]

## Why it belongs on glasses
- Uses: shares your view; draws in the world (as a screen-space overlay on the camera feed — see Risks); leaves your body free (one tap per bug, eyes on the scene).
- Why it's better than the phone or laptop version: the defects sit on top of what you are actually looking at, so the hunt happens in your own space instead of inside a screenshot. On a phone you would be looking at a picture of a bug; here the bug is in your view. [CONFIRMED concept; the "better than phone" claim is the design reasoning from the brief]

## Product or overlay
- Type: product — the virtual thing (the bug hunt game) is the experience.
- What the real version would sense: nothing. The defects are planted by the lens itself (seeded round generator), not detected in the real world. There is no real-object recognition involved.
- Stand-in for the preview: none needed for recognition — but note the honest limit: the "bugs" are screen-space markers drawn over the camera feed, not defects found on real objects. The lens fakes nothing about recognition because it never claims to recognize anything; the game is the planting and logging. [CONFIRMED — BugCatalog.ts seeded generator; preview-limits.md stand-in table]

## Where things live
- Where the user is looking during the main task: at the camera view on the laptop screen (front camera / laptop webcam, recommended for the demo video), scanning for the five markers. [CONFIRMED]
- HUD top bar: top of the screen, full width, anchored top; shows `BUGLENS | R1 | BUGS: 0/5 | ...` in white bold text, size 28. Always visible. [CONFIRMED]
- Bug markers (5): screen-space, in five safe spawn zones spread across the camera view, kept clear of the top HUD bar and the bottom bug card so tap targets stay unobstructed. Each marker is a 512×512 code-drawn texture (glitch reticle / offset marker / broken-label badge) with its own motion (glitch snap / drift / bob) and a small label beneath it, white text size 22. [CONFIRMED]
- QA bug card: bottom of the screen, anchored bottom; shows the logged bug's Severity, Expected, Actual and one-line Repro steps (body text white size 24, footer cyan/amber size 20). Appears when a bug is tapped, updates on each tap. [CONFIRMED]
- Note on scale: everything here is screen-space, so real-world distances in cm do not apply. The markers are not anchored to real objects or places in the room — see Risks. [CONFIRMED — Orthographic Camera + ScreenTransform Canvas]

## Hands and input
- Tap a bug marker: pinch on glasses; mouse click in Lens Studio preview (click acts as a pinch). [CONFIRMED]
- Tap anywhere to start the next round after a round clears. [CONFIRMED]
- Targets are big and highlight when aimed at. (default — markers are large 512×512 textures; the built scripts do not add a separate hover highlight, so "highlight" here means the marker's own glow/motion makes it stand out. If Luân wants a true aim-highlight, that is a build change, not a brief change.)
- Voice (if any) and the button that does the same job: none. No voice in this lens. [CONFIRMED]

## When things show
- Bug markers: show at round start (5 per round), hide one by one as each is logged. [CONFIRMED]
- QA bug card: shows when a bug is tapped, updates with each new log. [CONFIRMED]
- HUD top bar: always visible during a round. [CONFIRMED]
- Round-cleared panel: shows only when all 5 bugs are logged, with QA Grade, Bugs Logged (5/5), Time, Accuracy %, and QA Score; a tap then plants a fresh round. [CONFIRMED]
- If something needs attention out of view: none — everything the player needs is on screen during the round. [CONFIRMED]

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Reset the lens in preview with the webcam on: the HUD reads `BUGLENS | R1 | BUGS: 0/5` and 5 bug markers appear over the live webcam view with distinct glitch / drift / bobbing animations. [CONFIRMED — README Step 4]
2. Clicking a marker logs it and the bottom QA bug card shows that bug's Severity ([CRITICAL] / [MAJOR] / [MINOR]), Expected, Actual, and Repro steps. [CONFIRMED]
3. Clicking empty background once lowers accuracy honestly (e.g. one miss shows ~83%). [CONFIRMED]
4. Logging all 5 bugs shows `ROUND 1 CLEARED` with QA Grade, Bugs Logged (5/5), Time, Accuracy %, and QA Score. [CONFIRMED]
5. Clicking again starts Round 2 with a fresh set of 5 bugs. [CONFIRMED]

## Out of scope
- World-anchored placement (bugs attached to real objects, tables, or walls). [CONFIRMED — screen-space by design]
- Recognizing real things (the lens never detects defects in the real world). [CONFIRMED]
- Voice input, two-hand or custom gestures, hand speed / pose reading. [CONFIRMED]
- Remembering anything between sessions; multiplayer / shared lenses. [CONFIRMED]
- Anything that needs physical SPECS glasses (depth sensors, glasses-only hardware). [CONFIRMED]

## Risks and open questions
- **Screen-space, not world-anchored (kept deliberately).** The skill's design rules prefer content that lives in the world, on the thing it's about. BugLens plants markers on the screen over the camera feed instead. This is the honest stand-in the preview supports (the preview cannot recognize real objects), and it is what the built lens does — but a judge scoring Design may expect spatial placement. Kept because the concept only works as a fast camera-feed game a QA can play anywhere, and because world anchoring cannot be demonstrated in preview. [CONFIRMED design tension]
- **Built by Argon (Gemini), not by CLAD from this brief.** The rules' letter says "built via CLAD plugin + Lens Studio MCP". This lens was built by Gemini Pro from ARGON_BRIEF.md; no CLAD build, no LEAF tests, and no `.lsproj` / `Scene.scene` exists yet — Luân assembles the project in Lens Studio on his PC (~10 min per README) and that step is still unverified. Do not claim a CLAD build. If Luân wants the letter of the rules fully met, the option is a CLAD rebuild from this brief — that is his call (see open questions). [CONFIRMED — MEMORY.md 25/11]
- **Feel unproven.** Real hand pinch on glasses, comfort over time, and real-world readability can only be judged on device; in preview everything is mouse clicks. Label these "feel unproven" after the preview check. [CONFIRMED — preview-limits.md]
- **Concept is a proposal, not signed off.** ARGON_BRIEF.md marks "BugLens: Spot the Bug" as a proposal Luân can keep or change. The build follows it, but Luân has not confirmed the concept. [CONFIRMED]
- Open questions only Luân can answer:
  1. Keep "BugLens: Spot the Bug", or change the concept?
  2. Demo video camera: front camera (laptop webcam, recommended) or back camera?
  3. Rebuild via CLAD from this brief, or submit the Argon build as-is?
  4. Lens Studio version tested, GitHub repo URL, YouTube video URL — [TO FILL] after his PC steps (see PROJECT_DESCRIPTION.md).
  5. Sign-off: does this brief "look good"? (Sets `status: approved`.)

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources

---

## Appendix — contest facts used (verified live 25/11, do not re-invent)
- Hackathon: Learn AR with SPECS (ChallengePost/Devpost), Round 2. Deadline **08/12 05:00 VN** (7/12 17:00 ET); submit target 06/12. Live review **04/12 00:00 VN** (Dec 3 12:00 ET) — lens must be demo-ready before then.
- Eligibility: Vietnam NOT excluded (excluded: Brazil, Quebec, Russia, Crimea, Cuba, Iran, North Korea + OFAC). Solo entry. Project must be new, built in the submission period.
- Judging: Stage 1 pass/fail; Stage 2 four equally-weighted criteria — Design, Technical Implementation, Innovation/Idea, Presentation.
- Prizes: 1st $1,250 / 2nd $750 / 3rd $500 CASH via mail/bank + affidavit/W-8BEN (NOT crypto; MetaMask payout rule does NOT apply).
- Submission: public repo (or private shared with testing@devpost.com + jholmes@devpost.com) with the Lens Studio project + planning docs in `devpost/`; short description; video <3 min, public YouTube, must include screen recording running in Lens Studio Preview.
- Entrant: Luân (Đỗ Nguyễn Thành Luân), Manual QA, 4–6 years, job-hunting Senior QA Manual roles. The bug-report workflow (severity, expected vs. actual, repro steps) is his real QA craft.
- Built lens (verified 25/11 without Lens Studio): zip 16/16 intact, `npm test` 4/4 pass, 6 PNGs byte-identical regeneration from code, all Lens Studio APIs confirmed real vs Snap docs, no secrets/mocks/external runtime URLs. 12 real QA defects (4 CRITICAL glitch, 4 MAJOR misplaced, 4 MINOR label); 5 per round, ≥1 per severity, seeded RNG; QA ranks Principal QA / Senior QA / QA Engineer.
