/**
 * BugLensController.ts — Main Lens Studio controller for "BugLens: Spot the Bug".
 *
 * Camera compatibility:
 *   Uses screen-space AR overlay anchors over the live camera feed, so it works
 *   100% reliably in Lens Studio Preview on a laptop webcam (front OR back camera)
 *   with zero SPECS-only hardware dependencies.
 *
 * NOTE for SPECS / Spectacles Interaction Kit (SIK):
 *   After running `npx skills add challengepost/learn-specs --all -y` in your
 *   project, if you additionally want hand-pinch raycasting on SPECS glasses,
 *   wire SIK's Interactable trigger to call `this.handleBugSlotSelected(slotIndex)`.
 *   Tap / mouse-click interaction via TouchStartEvent works out of the box in Preview.
 */

import {
  computeRoundSummary,
  formatBugReportCardText,
  formatRoundSummaryText,
  generateRoundBugs,
  type BugSpec,
  type PlantedBug,
} from "./BugCatalog";
import { BugTargetItem } from "./BugTargetItem";

type GamePhase = "PLAYING" | "ROUND_COMPLETE";

@component
export class BugLensController extends BaseScriptComponent {
  @input
  @hint("Array of 5 BugTargetItem components placed under the Orthographic Camera Canvas")
  bugSlots: BugTargetItem[] = [];

  @input
  @hint("Texture for CRITICAL visual glitch bugs (bug_glitch_critical.png)")
  criticalTexture!: Texture;

  @input
  @hint("Texture for MAJOR misplaced UI bugs (bug_misplaced_major.png)")
  majorTexture!: Texture;

  @input
  @hint("Texture for MINOR wrong-label bugs (bug_label_minor.png)")
  minorTexture!: Texture;

  @input
  @hint("Top HUD status Text component (shows Round, Bugs Found, Elapsed Time)")
  hudStatusText!: Text;

  @input
  @hint("Bottom Bug Report Card container SceneObject (shown when a bug is logged or round clears)")
  bugCardRoot!: SceneObject;

  @input
  @hint("Text component inside bugCardRoot showing Severity, Expected vs Actual, and Repro steps")
  bugCardBodyText!: Text;

  @input
  @hint("Optional footer hint Text inside bugCardRoot (e.g. 'Tap next bug...' or 'Tap anywhere for Round 2')")
  bugCardFooterText?: Text;

  @input
  @hint("Number of bugs planted per round (3 to 5, default 5)")
  bugsPerRound: number = 5;

  private phase: GamePhase = "PLAYING";
  private roundNumber: number = 1;
  private activeBugs: PlantedBug[] = [];
  private roundStartTimeSec: number = 0;
  private totalTapsThisRound: number = 0;
  private bugsFoundThisRound: number = 0;
  private roundCompleteCooldownUntilSec: number = 0;

  onAwake(): void {
    // Prevent taps from passing through to default camera double-tap actions
    if (global.touchSystem) {
      global.touchSystem.touchBlocking = true;
    }

    this.createEvent("OnStartEvent").bind(() => this.onStart());
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
    this.createEvent("TouchStartEvent").bind((eventData: TouchStartEvent) => {
      this.onTouchStart(eventData);
    });
  }

  private onStart(): void {
    if (!this.bugSlots || this.bugSlots.length === 0) {
      print("[BugLens] Setup hint: Assign BugSlot_0..BugSlot_4 (BugTargetItem) in Inspector.");
      return;
    }
    this.startRound(1);
  }

  public startRound(nextRoundNumber: number): void {
    this.roundNumber = nextRoundNumber;
    this.phase = "PLAYING";
    this.roundStartTimeSec = getTime();
    this.totalTapsThisRound = 0;
    this.bugsFoundThisRound = 0;

    const count = Math.min(this.bugSlots.length, Math.max(3, Math.floor(this.bugsPerRound)));
    // Mix wall-clock time salt on rounds > 1 so re-runs always feel fresh
    const salt = 2026 + Math.floor(getTime() * 10);
    this.activeBugs = generateRoundBugs(this.roundNumber, count, salt);

    for (let i = 0; i < this.bugSlots.length; i += 1) {
      const slot = this.bugSlots[i];
      const bug = this.activeBugs[i];
      if (!slot) continue;
      if (bug) {
        slot.configure(bug, this.getTextureForBug(bug.spec));
      } else {
        slot.hide();
      }
    }

    if (this.bugCardRoot) {
      this.bugCardRoot.enabled = true;
    }
    if (this.bugCardBodyText) {
      this.bugCardBodyText.text =
        `BUGLENS QA HUNT — ROUND ${this.roundNumber}\n` +
        `Spot all ${this.activeBugs.length} planted defects in the camera view.\n` +
        `Tap each bug to inspect Severity, Expected vs. Actual, and Repro steps.`;
    }
    if (this.bugCardFooterText) {
      this.bugCardFooterText.text = "Tap any highlighted bug marker to log it.";
    }

    this.refreshHud();
    print(`[BugLens] Started Round ${this.roundNumber} with ${this.activeBugs.length} planted bugs.`);
  }

  private getTextureForBug(spec: BugSpec): Texture | null {
    if (spec.archetype === "glitch") return this.criticalTexture ?? null;
    if (spec.archetype === "misplaced") return this.majorTexture ?? null;
    return this.minorTexture ?? null;
  }

  private onTouchStart(eventData: TouchStartEvent): void {
    const nowSec = getTime();

    if (this.phase === "ROUND_COMPLETE") {
      // Short 0.6s guard prevents accidental immediate skip on the final bug tap
      if (nowSec >= this.roundCompleteCooldownUntilSec) {
        this.startRound(this.roundNumber + 1);
      }
      return;
    }

    const touchPos = eventData.getTouchPosition();
    this.totalTapsThisRound += 1;

    for (let i = 0; i < this.bugSlots.length; i += 1) {
      const slot = this.bugSlots[i];
      if (slot && slot.hitTest(touchPos)) {
        this.handleBugSlotSelected(i);
        return;
      }
    }

    // Missed tap (tapped empty scene) — lowers QA accuracy honestly
    this.refreshHud();
    if (this.bugCardFooterText) {
      const acc = Math.round((this.bugsFoundThisRound / Math.max(1, this.totalTapsThisRound)) * 100);
      this.bugCardFooterText.text = `No bug at tap point. Accuracy: ${acc}% — aim for the glowing markers.`;
    }
  }

  public handleBugSlotSelected(slotIndex: number): void {
    if (this.phase !== "PLAYING") return;
    const slot = this.bugSlots[slotIndex];
    if (!slot || slot.isLogged()) return;

    const planted = slot.getPlantedBug();
    if (!planted) return;

    const nowSec = getTime();
    slot.markLogged(nowSec);
    this.bugsFoundThisRound += 1;

    // Show the real QA bug ticket card (Severity, Expected vs Actual, 1-line Repro)
    if (this.bugCardRoot) {
      this.bugCardRoot.enabled = true;
    }
    if (this.bugCardBodyText) {
      this.bugCardBodyText.text = formatBugReportCardText(planted.spec);
    }

    const remaining = this.activeBugs.length - this.bugsFoundThisRound;
    if (remaining > 0) {
      if (this.bugCardFooterText) {
        this.bugCardFooterText.text =
          `Logged ${planted.spec.id}! ${remaining} bug${remaining === 1 ? "" : "s"} remaining in scene.`;
      }
      this.refreshHud();
      return;
    }

    // All bugs logged -> Clear round and display final QA Score
    this.phase = "ROUND_COMPLETE";
    this.roundCompleteCooldownUntilSec = nowSec + 0.6;
    const elapsedSec = Math.max(0.1, nowSec - this.roundStartTimeSec);
    const summary = computeRoundSummary({
      roundNumber: this.roundNumber,
      bugsFound: this.bugsFoundThisRound,
      totalBugs: this.activeBugs.length,
      elapsedSec,
      totalTaps: this.totalTapsThisRound,
    });

    if (this.bugCardBodyText) {
      this.bugCardBodyText.text = formatRoundSummaryText(summary);
    }
    if (this.bugCardFooterText) {
      this.bugCardFooterText.text = `Last logged: ${planted.spec.id} (${planted.spec.severity}) — Tap anywhere for Round ${this.roundNumber + 1}`;
    }

    this.refreshHud(elapsedSec);
    print(
      `[BugLens] Round ${summary.roundNumber} cleared | score=${summary.score} | time=${summary.elapsedSec}s | acc=${summary.accuracyPct}%`,
    );
  }

  private onUpdate(): void {
    if (this.phase === "PLAYING") {
      this.refreshHud();
    }
  }

  private refreshHud(overrideElapsedSec?: number): void {
    if (!this.hudStatusText) return;
    const elapsed =
      overrideElapsedSec !== undefined
        ? overrideElapsedSec
        : Math.max(0, getTime() - this.roundStartTimeSec);
    const total = this.activeBugs.length;
    const acc =
      this.totalTapsThisRound > 0
        ? Math.round((this.bugsFoundThisRound / this.totalTapsThisRound) * 100)
        : 100;

    this.hudStatusText.text =
      `BUGLENS  |  R${this.roundNumber}  |  BUGS: ${this.bugsFoundThisRound}/${total}  |  ${elapsed.toFixed(1)}s  |  ACC: ${acc}%`;
  }
}
