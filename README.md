# BugLens: Spot the Bug

**Built for Learn AR with SPECS (ChallengePost)**

**BugLens: Spot the Bug** turns any camera view into an interactive **Manual QA bug hunt**. Five realistic software defects — visual glitches (`CRITICAL`), misplaced UI elements (`MAJOR`), and broken/placeholder labels (`MINOR`) — spawn live across the camera view with subtle defect motion. Tapping each defect logs a real QA ticket showing **Severity, Expected vs. Actual, and 1-line Repro Steps**. Clearing all 5 defects finishes the round, displays a **QA Score** (bugs found, elapsed time, tap accuracy, and QA rank), and lets you tap to plant a fresh round immediately.

- **No SPECS glasses required:** Designed with screen-space AR overlays over the live camera feed, so the entire game runs reliably in **Lens Studio Preview on a laptop webcam** (Front Camera or Back Camera — Front Camera / laptop webcam is recommended for the demo video).
- **100% original code-drawn art:** All 6 transparent PNG textures in `Assets/Textures/` are generated programmatically by `scripts/generate_assets.py` (zero stock photos, zero third-party logos, zero runtime network calls).

---

## Repository Contents

```text
buglens-spot-the-bug/
├── Assets/
│   ├── Scripts/
│   │   ├── BugCatalog.ts          # 12 real QA bug specs, balanced round generator, scoring engine
│   │   ├── BugTargetItem.ts       # Per-bug marker animation (glitch/drift/bob) + ScreenTransform hit-test
│   │   └── BugLensController.ts   # Main round loop, tap logging, QA bug card UI, HUD timer & accuracy
│   └── Textures/
│       ├── bug_glitch_critical.png   # 512x512 code-drawn CRITICAL glitch reticle
│       ├── bug_misplaced_major.png   # 512x512 code-drawn MAJOR offset marker
│       ├── bug_label_minor.png       # 512x512 code-drawn MINOR broken-label badge
│       ├── hud_card_bg.png           # 1024x540 QA Bug Ticket card frame
│       ├── hud_topbar_bg.png         # 1024x168 top HUD status frame
│       └── buglens_logo.png          # 512x512 original app emblem
├── devpost/
│   ├── PROJECT_DESCRIPTION.md     # Submission copy (verify & fill live links before submitting)
│   ├── DEMO_VIDEO_SCRIPT.md       # <3 min Lens Studio preview recording script
│   └── PRE_SUBMIT_CHECKLIST.md    # Dec 6 verification checklist before Dec 8 deadline
├── scripts/
│   └── generate_assets.py         # Reproducible Python Pillow generator for all PNG assets
├── tests/
│   └── bugCatalog.test.mjs        # Standalone Node unit tests for catalog, round gen & scoring
├── package.json
└── README.md
```

---

## Why the `.esproj` / `Scene.scene` File Is Created Directly in Lens Studio

Lens Studio 5 generates project files (`.esproj`) and serialized `Scene.scene` graphs with editor-specific internal GUIDs and version headers. Rather than hand-forging an untested project file that could fail to deserialize, follow the 10-minute setup below inside Snap's official **Lens Studio** so the `.esproj` and `Scene.scene` are 100% native and verified on your machine.

---

## Step-by-Step Setup & Run Guide (Windows Laptop — Written for Non-Developers)

### Step 1: Install Required Free Tools
1. **Install Lens Studio** (free from Snap): download the latest Lens Studio 5 from `https://ar.snap.com/download`.
2. **Install Node.js** (LTS / Node 22+) and **Git** if not already installed.
3. **Install the Challenge Skill Pack** (source of truth for SPECS/Lens Studio APIs):
   ```bash
   npx skills add challengepost/learn-specs --all -y
   ```
4. **Run the standalone logic tests** inside this folder to verify `BugCatalog.ts`:
   ```bash
   cd buglens-spot-the-bug
   npm test
   ```

### Step 2: Create a Clean Lens Studio Project & Import Assets
1. Open **Lens Studio** → click **New Project** (choose a blank/empty project — do NOT copy a sample template lens).
2. Save the project inside this repository folder as `BugLens.esproj` (or let Lens Studio save its project files cleanly alongside `Assets/`).
3. In the **Asset Browser** panel (bottom-left), drag and drop:
   - The `Assets/Scripts/` folder (`BugCatalog.ts`, `BugTargetItem.ts`, `BugLensController.ts`).
   - The `Assets/Textures/` folder (all 6 `.png` files).
4. Confirm there are **zero red errors** in the **Logger** panel after Lens Studio compiles the TypeScript scripts.

### Step 3: Wire the Scene Hierarchy (Takes ~10 Minutes)
In the **Scene Hierarchy** panel (top-left), create an **Orthographic Camera** (`+` → **Camera** → **Orthographic Camera**, with a **Canvas** / **Screen Transform** root) and build this exact tree:

```text
Orthographic Camera
└── BugLens_Canvas (ScreenTransform — Full Frame)
    ├── HUD_TopBar (ScreenImage, texture: hud_topbar_bg.png, top anchor)
    │   └── HUD_StatusText (ScreenText, centered, white, bold, size 28)
    ├── BugSlot_0 (ScreenImage, attach script: BugTargetItem.ts)
    │   └── TagText_0 (ScreenText, below icon, white, size 22)
    ├── BugSlot_1 (ScreenImage, attach script: BugTargetItem.ts)
    │   └── TagText_1 (ScreenText)
    ├── BugSlot_2 (ScreenImage, attach script: BugTargetItem.ts)
    │   └── TagText_2 (ScreenText)
    ├── BugSlot_3 (ScreenImage, attach script: BugTargetItem.ts)
    │   └── TagText_3 (ScreenText)
    ├── BugSlot_4 (ScreenImage, attach script: BugTargetItem.ts)
    │   └── TagText_4 (ScreenText)
    ├── BugCard_Root (ScreenImage, texture: hud_card_bg.png, bottom anchor)
    │   ├── BugCard_BodyText (ScreenText, left-aligned, white, size 24, wrapping enabled)
    │   └── BugCard_FooterText (ScreenText, bottom-left, cyan/amber, size 20)
    └── BugLens_Controller (Empty SceneObject, attach script: BugLensController.ts)
```

Now click each object and link its Inspector fields:
1. On **each `BugSlot_0` … `BugSlot_4`** (`BugTargetItem` component):
   - **Marker Image** → drag that slot's own `Image` component.
   - **Tag Text** → drag its child `TagText_X` `Text` component.
2. On **`BugLens_Controller`** (`BugLensController` component):
   - **Bug Slots** (array, size 5) → drag `BugSlot_0` through `BugSlot_4`.
   - **Critical Texture** → `bug_glitch_critical.png`
   - **Major Texture** → `bug_misplaced_major.png`
   - **Minor Texture** → `bug_label_minor.png`
   - **Hud Status Text** → `HUD_StatusText`
   - **Bug Card Root** → `BugCard_Root`
   - **Bug Card Body Text** → `BugCard_BodyText`
   - **Bug Card Footer Text** → `BugCard_FooterText`
   - **Bugs Per Round** → `5`

### Step 4: Test Live in Preview with Laptop Webcam
1. In the **Preview** panel (right side of Lens Studio), switch the input dropdown from the default simulated person to **Webcam** (Front Camera).
2. Click **Reset Lens** in Preview:
   - Confirm the top HUD bar displays `BUGLENS | R1 | BUGS: 0/5 | ...`.
   - Confirm 5 glowing bug markers appear over your live webcam view with distinct glitch/drift/bobbing animations.
3. Click each of the 5 markers one by one:
   - Confirm the bottom QA Bug Card updates with **Severity (`[CRITICAL]` / `[MAJOR]` / `[MINOR]`), Expected, Actual, and Repro steps**.
   - Click empty background once on purpose to verify accuracy drops honestly (e.g., `83%`).
4. Click the 5th bug:
   - Confirm `ROUND 1 CLEARED` appears with your **QA Grade, Bugs Logged (5/5), Time, Accuracy %, and QA Score**.
5. Click anywhere to verify **Round 2** spawns a fresh set of 5 bugs.
6. **Save Project (`Ctrl + S`)**, close Lens Studio, reopen the project fresh, and play one more full round to confirm everything persists cleanly before committing to Git.

### Step 5: Record Demo Video (< 3 Minutes)
Follow `devpost/DEMO_VIDEO_SCRIPT.md` using OBS Studio or Windows Game Bar (`Win + G`) to capture the live Lens Studio Preview window (webcam active, full round played end-to-end), upload to YouTube as **Public**, and submit on ChallengePost/Devpost before **Dec 8, 2026 05:00 VN** (target: **Dec 6**).
