/**
 * BugCatalog.ts — Pure TypeScript QA bug catalog, round planner, and scoring engine.
 * Zero external dependencies. Runs identically inside Lens Studio 5 TypeScript
 * and standalone unit tests.
 */

export type BugSeverity = "CRITICAL" | "MAJOR" | "MINOR";
export type BugArchetype = "glitch" | "misplaced" | "label";

export interface BugSpec {
  id: string;
  severity: BugSeverity;
  archetype: BugArchetype;
  shortTag: string;
  title: string;
  expected: string;
  actual: string;
  reproStep: string;
}

export interface PlantedBug {
  slotIndex: number;
  spec: BugSpec;
  /** Normalized screen-space center X in [-0.62, 0.62] */
  anchorX: number;
  /** Normalized screen-space center Y in [-0.36, 0.42] */
  anchorY: number;
  logged: boolean;
  loggedAtSec: number | null;
}

export interface RoundSummary {
  roundNumber: number;
  bugsFound: number;
  totalBugs: number;
  elapsedSec: number;
  totalTaps: number;
  accuracyPct: number;
  score: number;
  qaGrade: string;
}

/**
 * 12 authentic Manual QA bug cases covering real visual/UI defects:
 * - Visual glitches (CRITICAL)
 * - Misplaced/overlapping elements (MAJOR)
 * - Broken/untranslated labels (MINOR)
 */
export const BUG_CATALOG: readonly BugSpec[] = [
  {
    id: "QA-101",
    severity: "CRITICAL",
    archetype: "glitch",
    shortTag: "[GLITCH: NaN]",
    title: "Checkout Total Renders NaN",
    expected: "Cart subtotal displays formatted currency (e.g., $42.00).",
    actual: "Price label flickers and displays '$NaN' after applying coupon.",
    reproStep: "Repro: Add 1 item -> Apply empty promo code -> Tap Calculate.",
  },
  {
    id: "QA-102",
    severity: "CRITICAL",
    archetype: "glitch",
    shortTag: "[ERR: 500]",
    title: "Broken Render Mesh Flicker",
    expected: "Product preview card renders steadily at 60 FPS.",
    actual: "Overlay tears horizontally and flashes red debug frame.",
    reproStep: "Repro: Open item detail -> Rotate viewport -> Tap Quick Zoom.",
  },
  {
    id: "QA-103",
    severity: "CRITICAL",
    archetype: "glitch",
    shortTag: "[CRASH_LOOP]",
    title: "Infinite Spinner Blocks Submit",
    expected: "Save button resolves within 2s and returns confirmation toast.",
    actual: "Submit overlay locks input indefinitely with unhandled reject.",
    reproStep: "Repro: Disconnect network -> Tap Save -> Reconnect Wi-Fi.",
  },
  {
    id: "QA-104",
    severity: "CRITICAL",
    archetype: "glitch",
    shortTag: "[Z-FIGHT]",
    title: "Modal Bleeds Behind Header",
    expected: "Confirmation dialog sits above navigation bar on top z-index.",
    actual: "Header clips top 40% of dialog and steals tap targets.",
    reproStep: "Repro: Scroll list down -> Open Delete Modal -> Tap Confirm.",
  },
  {
    id: "QA-201",
    severity: "MAJOR",
    archetype: "misplaced",
    shortTag: "[OFFSET +48px]",
    title: "Primary CTA Pushed Off-Grid",
    expected: "Confirm button aligns centered inside bottom safe area.",
    actual: "Button drifts 48px right and clips past screen edge on mobile.",
    reproStep: "Repro: Resize viewport to 375px width -> Open Checkout step 2.",
  },
  {
    id: "QA-202",
    severity: "MAJOR",
    archetype: "misplaced",
    shortTag: "[OVERLAP]",
    title: "Badge Overlaps Close Icon",
    expected: "Notification badge sits left of the close (X) button.",
    actual: "Badge covers close icon so user cannot dismiss banner.",
    reproStep: "Repro: Trigger 2 alerts simultaneously -> Attempt to dismiss.",
  },
  {
    id: "QA-203",
    severity: "MAJOR",
    archetype: "misplaced",
    shortTag: "[CLIPPED]",
    title: "Dropdown Opens Outside Viewport",
    expected: "Country selector flips upward when near bottom edge.",
    actual: "Menu renders below fold and hides last 60 options.",
    reproStep: "Repro: Focus Country field at bottom of form -> Tap chevron.",
  },
  {
    id: "QA-204",
    severity: "MAJOR",
    archetype: "misplaced",
    shortTag: "[SHIFTED]",
    title: "Tooltip Anchored to Wrong Field",
    expected: "Password rule tooltip attaches next to Password input.",
    actual: "Tooltip floats over Email input after validation error.",
    reproStep: "Repro: Submit blank form -> Focus Password field.",
  },
  {
    id: "QA-301",
    severity: "MINOR",
    archetype: "label",
    shortTag: "btn.submit_v2",
    title: "Raw i18n Key Exposed on Button",
    expected: "Button text reads 'Save Changes' in active locale.",
    actual: "Raw localization key 'btn.submit_v2' displays to end user.",
    reproStep: "Repro: Switch language to EN-US -> Open Profile Settings.",
  },
  {
    id: "QA-302",
    severity: "MINOR",
    archetype: "label",
    shortTag: "Lorem ipsum...",
    title: "Placeholder Copy Shipped Live",
    expected: "Empty-state banner explains how to create first project.",
    actual: "Default 'Lorem ipsum dolor' text left in production build.",
    reproStep: "Repro: Sign in with fresh account -> Open Dashboard tab.",
  },
  {
    id: "QA-303",
    severity: "MINOR",
    archetype: "label",
    shortTag: "01/01/1970",
    title: "Unix Epoch Date Fallback Shown",
    expected: "Last updated field shows 'Just now' or hides when null.",
    actual: "Missing timestamp renders '01/01/1970' on newly created row.",
    reproStep: "Repro: Create draft record -> Inspect metadata footer.",
  },
  {
    id: "QA-304",
    severity: "MINOR",
    archetype: "label",
    shortTag: "[undefined]",
    title: "Greeting Interpolates 'undefined'",
    expected: "Header greets user by display name or falls back to 'there'.",
    actual: "Greeting prints 'Welcome back, undefined!' before profile loads.",
    reproStep: "Repro: Cold-load app on slow 3G -> Observe top greeting.",
  },
];

/**
 * 5 well-separated safe screen-space spawn zones (kept clear of top HUD bar and bottom Bug Card)
 * so targets never overlap each other or edge chrome on laptop webcam / phone preview.
 */
const SAFE_SPAWN_ZONES: readonly { cx: number; cy: number; jitterX: number; jitterY: number }[] = [
  { cx: -0.52, cy: 0.36, jitterX: 0.08, jitterY: 0.06 },
  { cx: 0.50, cy: 0.36, jitterX: 0.08, jitterY: 0.06 },
  { cx: 0.0, cy: 0.16, jitterX: 0.12, jitterY: 0.06 },
  { cx: -0.46, cy: -0.14, jitterX: 0.08, jitterY: 0.06 },
  { cx: 0.46, cy: -0.14, jitterX: 0.08, jitterY: 0.06 },
];

export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    const swap = arr[j];
    if (tmp !== undefined && swap !== undefined) {
      arr[i] = swap;
      arr[j] = tmp;
    }
  }
  return arr;
}

/**
 * Build a balanced round of planted AR bugs (default 5 bugs: guaranteed at least
 * 1 CRITICAL glitch, 1 MAJOR misplaced UI bug, and 1 MINOR wrong-label bug).
 */
export function generateRoundBugs(roundNumber: number, bugCount: number = 5, seedSalt: number = 2026): PlantedBug[] {
  const clampedCount = Math.max(3, Math.min(SAFE_SPAWN_ZONES.length, Math.floor(bugCount)));
  const rng = createSeededRng((roundNumber * 2654435761 + seedSalt) >>> 0);

  const criticals = shuffleWithRng(BUG_CATALOG.filter((b) => b.severity === "CRITICAL"), rng);
  const majors = shuffleWithRng(BUG_CATALOG.filter((b) => b.severity === "MAJOR"), rng);
  const minors = shuffleWithRng(BUG_CATALOG.filter((b) => b.severity === "MINOR"), rng);

  const picked: BugSpec[] = [];
  if (criticals[0]) picked.push(criticals[0]);
  if (majors[0]) picked.push(majors[0]);
  if (minors[0]) picked.push(minors[0]);

  const remainingPool = shuffleWithRng(
    [...criticals.slice(1), ...majors.slice(1), ...minors.slice(1)],
    rng,
  );

  for (const candidate of remainingPool) {
    if (picked.length >= clampedCount) break;
    picked.push(candidate);
  }

  const orderedBugs = shuffleWithRng(picked, rng);
  const zones = shuffleWithRng(SAFE_SPAWN_ZONES, rng);

  return orderedBugs.map((spec, idx) => {
    const z = zones[idx] ?? SAFE_SPAWN_ZONES[idx % SAFE_SPAWN_ZONES.length]!;
    const dx = (rng() * 2 - 1) * z.jitterX;
    const dy = (rng() * 2 - 1) * z.jitterY;
    return {
      slotIndex: idx,
      spec,
      anchorX: Math.round((z.cx + dx) * 1000) / 1000,
      anchorY: Math.round((z.cy + dy) * 1000) / 1000,
      logged: false,
      loggedAtSec: null,
    };
  });
}

export function formatBugReportCardText(bug: BugSpec): string {
  return [
    `[${bug.severity}] ${bug.id}: ${bug.title}`,
    `Expected: ${bug.expected}`,
    `Actual: ${bug.actual}`,
    `${bug.reproStep}`,
  ].join("\n");
}

export function computeRoundSummary(params: {
  roundNumber: number;
  bugsFound: number;
  totalBugs: number;
  elapsedSec: number;
  totalTaps: number;
}): RoundSummary {
  const safeElapsed = Math.max(0.1, params.elapsedSec);
  const safeTaps = Math.max(params.bugsFound, params.totalTaps);
  const accuracyPct = safeTaps > 0 ? Math.round((params.bugsFound / safeTaps) * 100) : 0;

  // Score = 100 pts per bug found + speed bonus (up to 250 pts for clearing under 30s) + accuracy bonus (up to 150 pts)
  const basePoints = params.bugsFound * 100;
  const speedRatio = Math.max(0, Math.min(1, 1 - safeElapsed / 30));
  const speedBonus = Math.round(speedRatio * 250);
  const accuracyBonus = Math.round((accuracyPct / 100) * 150);
  const score = basePoints + speedBonus + accuracyBonus;

  let qaGrade = "QA Trainee";
  if (params.bugsFound === params.totalBugs && accuracyPct >= 90 && safeElapsed <= 18) {
    qaGrade = "Principal QA";
  } else if (params.bugsFound === params.totalBugs && accuracyPct >= 75) {
    qaGrade = "Senior QA";
  } else if (params.bugsFound === params.totalBugs) {
    qaGrade = "QA Engineer";
  }

  return {
    roundNumber: params.roundNumber,
    bugsFound: params.bugsFound,
    totalBugs: params.totalBugs,
    elapsedSec: Math.round(safeElapsed * 10) / 10,
    totalTaps: safeTaps,
    accuracyPct,
    score,
    qaGrade,
  };
}

export function formatRoundSummaryText(summary: RoundSummary): string {
  return [
    `ROUND ${summary.roundNumber} CLEARED — ${summary.qaGrade}`,
    `Bugs Logged: ${summary.bugsFound}/${summary.totalBugs}   |   Time: ${summary.elapsedSec.toFixed(1)}s`,
    `Accuracy: ${summary.accuracyPct}% (${summary.bugsFound}/${summary.totalTaps} taps)   |   QA Score: ${summary.score}`,
    `Tap anywhere to plant a fresh set of bugs (Round ${summary.roundNumber + 1}).`,
  ].join("\n");
}
