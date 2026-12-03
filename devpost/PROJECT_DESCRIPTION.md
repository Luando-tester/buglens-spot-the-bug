# BugLens: Spot the Bug — Devpost Project Description

> **Before submitting on Devpost (target Dec 6):** Verify every bracketed `[TO FILL]` field against your live Lens Studio Preview run and the official Learn AR with SPECS submission form. Never leave placeholder brackets in the final submission.

## Inspiration
After years working as a Manual QA engineer, hunting visual glitches, misaligned UI buttons, and leaked localization keys becomes second nature — yet most people never see what real QA triage actually looks like. **BugLens: Spot the Bug** turns that everyday QA craft into a fast, tactile AR game anyone can play in seconds directly in their camera view.

## What It Does
- **Plants real-world QA defects in AR:** Each round spawns 5 interactive defect markers across the live camera feed covering three real defect categories:
  - **CRITICAL (`glitch`):** Broken visual renders, `NaN` totals, z-index modal clipping (animated with periodic glitch snaps).
  - **MAJOR (`misplaced`):** Off-grid CTAs, overlapping icons, clipped menus (animated with subtle layout drift).
  - **MINOR (`label`):** Raw i18n keys (`btn.submit_v2`), `Lorem ipsum`, `01/01/1970` fallback dates (animated with a gentle bob).
- **Real QA Bug Ticket Logging:** Tapping a bug marker logs it and opens a structured QA report card with **Bug ID, Severity, Expected vs. Actual behavior, and a one-line Repro step**.
- **Honest QA Scoring & Replay Loop:** Every tap counts (missed taps lower accuracy). Clearing all 5 defects ends the round with a **QA Score** combining bugs logged, clear time, tap accuracy, and a QA rank (`Principal QA` / `Senior QA` / `QA Engineer`), then one tap plants a fresh round.

## How We Built It
- **Engine:** Snap Lens Studio 5 (TypeScript scripting with `BaseScriptComponent`, `ScreenTransform`, `TouchStartEvent`, `UpdateEvent`).
- **Camera Mode:** Screen-space AR overlay over the live webcam feed (tested on laptop webcam in Lens Studio Preview — works on both Front and Back cameras without requiring physical SPECS hardware).
- **Modular TypeScript Architecture:**
  - `BugCatalog.ts`: Pure TypeScript catalog of 12 Manual QA defect scenarios, seeded balanced round generator, and accuracy/speed scoring math.
  - `BugTargetItem.ts`: Per-bug defect animation and `ScreenTransform.containsScreenPoint()` hit-testing.
  - `BugLensController.ts`: End-to-end round loop, live HUD timer/counter, bug card display, and replay trigger.
- **100% Original Code-Drawn Art:** Every texture (`Assets/Textures/*.png`) was generated programmatically in Python (Pillow) via `scripts/generate_assets.py` — no stock photos, no third-party logos, no external network calls.

## Challenges & What We Learned
- Designing an AR interaction loop that feels crisp and readable on a laptop webcam preview without relying on glasses-only depth sensors.
- Keeping spawn zones safely separated from the top HUD bar and bottom QA ticket card so tap targets remain clear and accessible.

## Verification Status (Fill after running in Lens Studio Preview)
- **Public GitHub Repo:** `[TO FILL: GitHub URL]`
- **YouTube Demo Video (< 3 min, Public):** `[TO FILL: YouTube URL]`
- **Lens Studio Version Tested:** `[TO FILL: e.g. Lens Studio 5.x.x]`
- **Camera Used in Demo Video:** Front Camera (Laptop Webcam in Lens Studio Preview)
