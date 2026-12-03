/**
 * BugTargetItem.ts — Attach to each BugSlot ScreenTransform SceneObject (BugSlot_0 .. BugSlot_4).
 * Animates each planted AR defect according to its QA archetype (glitch jitter,
 * misplaced layout drift, or blinking broken-label tag) and exposes clean hit-testing.
 */

import type { BugArchetype, PlantedBug } from "./BugCatalog";

@component
export class BugTargetItem extends BaseScriptComponent {
  @input
  @hint("Image component displaying the bug marker texture")
  markerImage!: Image;

  @input
  @hint("Optional Text component showing the short in-scene defect tag (e.g. [GLITCH: NaN])")
  tagText?: Text;

  @input
  @hint("Half-width of the bug marker in normalized screen-space anchors (default 0.13)")
  halfWidth: number = 0.13;

  @input
  @hint("Half-height of the bug marker in normalized screen-space anchors (default 0.085)")
  halfHeight: number = 0.085;

  private screenTransform: ScreenTransform | null = null;
  private planted: PlantedBug | null = null;
  private baseCenterX: number = 0;
  private baseCenterY: number = 0;
  private phaseOffset: number = 0;

  onAwake(): void {
    this.screenTransform = this.getSceneObject().getComponent("Component.ScreenTransform") as ScreenTransform | null;
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  public configure(bug: PlantedBug, texture: Texture | null): void {
    this.planted = bug;
    this.baseCenterX = bug.anchorX;
    this.baseCenterY = bug.anchorY;
    this.phaseOffset = bug.slotIndex * 1.37;

    if (this.markerImage && texture) {
      this.markerImage.mainPass.baseTex = texture;
    }
    if (this.markerImage) {
      this.markerImage.mainPass.baseColor = new vec4(1, 1, 1, 1);
    }
    if (this.tagText) {
      this.tagText.text = bug.spec.shortTag;
    }

    this.applyCenter(this.baseCenterX, this.baseCenterY);
    this.getSceneObject().enabled = true;
  }

  public getPlantedBug(): PlantedBug | null {
    return this.planted;
  }

  public isLogged(): boolean {
    return this.planted ? this.planted.logged : true;
  }

  public markLogged(timestampSec: number): void {
    if (!this.planted) return;
    this.planted.logged = true;
    this.planted.loggedAtSec = timestampSec;

    // Visual feedback: dim and hide the cleared defect cleanly
    if (this.markerImage) {
      this.markerImage.mainPass.baseColor = new vec4(0.3, 0.9, 0.5, 0.35);
    }
    if (this.tagText) {
      this.tagText.text = "LOGGED";
    }
    this.getSceneObject().enabled = false;
  }

  public hide(): void {
    this.planted = null;
    this.getSceneObject().enabled = false;
  }

  /**
   * Reliable screen-space hit test using Lens Studio's built-in ScreenTransform.containsScreenPoint.
   * Works identically with laptop mouse clicks in Lens Studio Preview and touch taps on mobile.
   */
  public hitTest(screenPoint01: vec2): boolean {
    if (!this.getSceneObject().enabled || !this.planted || this.planted.logged) {
      return false;
    }
    if (!this.screenTransform) {
      return false;
    }
    return this.screenTransform.containsScreenPoint(screenPoint01);
  }

  private applyCenter(cx: number, cy: number): void {
    if (!this.screenTransform) return;
    const anchors = this.screenTransform.anchors;
    anchors.left = cx - this.halfWidth;
    anchors.right = cx + this.halfWidth;
    anchors.bottom = cy - this.halfHeight;
    anchors.top = cy + this.halfHeight;
    this.screenTransform.anchors = anchors;
  }

  private onUpdate(): void {
    if (!this.planted || this.planted.logged) return;
    const t = getTime() + this.phaseOffset;
    const archetype: BugArchetype = this.planted.spec.archetype;

    if (archetype === "glitch") {
      // Sharp periodic horizontal glitch snap
      const pulse = Math.sin(t * 7.5) > 0.82 ? Math.sin(t * 47.0) * 0.025 : 0;
      this.applyCenter(this.baseCenterX + pulse, this.baseCenterY);
    } else if (archetype === "misplaced") {
      // Noticeable layout drift off its intended grid anchor
      const driftX = Math.sin(t * 1.9) * 0.028;
      const driftY = Math.cos(t * 1.4) * 0.018;
      this.applyCenter(this.baseCenterX + driftX, this.baseCenterY + driftY);
    } else {
      // Subtle vertical bobbing on broken-label tags
      const bobY = Math.sin(t * 2.4) * 0.014;
      this.applyCenter(this.baseCenterX, this.baseCenterY + bobY);
    }
  }
}
