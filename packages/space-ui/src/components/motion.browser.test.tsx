/**
 * The motion switch, in a browser that actually runs the animations.
 *
 * The CSS guards in motion.test.ts prove the stylesheets say the right thing.
 * They cannot prove the plumbing works: `animation-play-state:
 * var(--sp-motion, running)` passes through a registered custom property, a
 * CSS-modules build and an attribute on an ancestor, and any one of those
 * could swallow it silently — leaving a switch that reads correctly and does
 * nothing. happy-dom has no animation timeline to ask, so this runs here.
 *
 * The questions are the consumer's own acceptance criteria: an idle page
 * should hold no *running* ambient animation once the switch is off, and the
 * rim should still be a pseudo-element's animation rather than the control's.
 */
import { describe, it, expect, afterEach } from "vitest";
import { render } from "vitest-browser-react";
// These tests import the components directly, so nothing has pulled in the
// global stylesheet that carries the switch. A consumer gets it from
// styles.css; here it has to be asked for, or `--sp-motion` never resolves to
// anything but its `running` fallback and the attribute does nothing.
import "../styles/motion.css";
import { Button } from "./Button";
import { TextField } from "./TextField";

const settle = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/** Every animation the document is running, with the ones that have been
 *  paused or finished excluded — `document.getAnimations()` lists those too. */
const running = () => document.getAnimations().filter((a) => a.playState === "running");

const named = (a: Animation) => (a as CSSAnimation).animationName ?? "";

afterEach(() => {
  delete document.documentElement.dataset.spMotion;
});

describe("the global motion switch", () => {
  it("runs the ambient motion by default", async () => {
    render(
      <>
        <Button>Build planet</Button>
        <TextField aria-label="Name" />
      </>,
    );
    await settle();

    // The rim on the button and on the field, the glint, and three stars.
    const names = running().map(named);
    expect(names.some((n) => /rimRotate/.test(n)), `saw: ${names.join(", ")}`).toBe(true);
    expect(names.some((n) => /glintSweep/.test(n)), `saw: ${names.join(", ")}`).toBe(true);
    expect(names.some((n) => /twinkle/.test(n)), `saw: ${names.join(", ")}`).toBe(true);
  });

  it("animates the button's rim on the pseudo-element, not the button", async () => {
    // This is the performance fix itself. On the button, the inheriting angle
    // invalidated every descendant's style on every frame; ::before is the
    // only box that paints the conic gradient.
    render(<Button>Build planet</Button>);
    await settle();

    const button = document.querySelector("button")!;
    const rims = button
      .getAnimations({ subtree: true })
      .filter((a) => /rimRotate/.test(named(a)));

    expect(rims.length, "the rim should still be animating").toBe(1);
    // `target` and `pseudoElement` are KeyframeEffect's, not the base
    // AnimationEffect's, which is all `Animation.effect` promises.
    const effect = rims[0].effect as KeyframeEffect;
    expect(effect.target).toBe(button);
    expect(
      effect.pseudoElement,
      "the rim animation must target ::before, not the button itself",
    ).toBe("::before");
  });

  it("stills everything ambient when an ancestor says so", async () => {
    render(
      <>
        <Button>Build planet</Button>
        <TextField aria-label="Name" />
      </>,
    );
    await settle();
    expect(running().length).toBeGreaterThan(0);

    document.documentElement.dataset.spMotion = "off";
    await settle();

    const left = running().map(named);
    expect(left, `still running: ${left.join(", ")}`).toHaveLength(0);
  });

  it("stills one subtree without stilling the page", async () => {
    // The attribute cascades, which is the whole reason it is an attribute:
    // a long scrolling list can be calm inside a page that still moves.
    render(
      <>
        <div data-sp-motion="off" data-testid="calm">
          <Button>Inside the still list</Button>
        </div>
        <div data-testid="lively">
          <Button>Elsewhere on the page</Button>
        </div>
      </>,
    );
    await settle();

    const stillRunning = (testid: string) =>
      document
        .querySelector(`[data-testid="${testid}"]`)!
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === "running");

    expect(stillRunning("calm")).toHaveLength(0);
    expect(stillRunning("lively").length).toBeGreaterThan(0);
  });

  it("keeps the still rim at the angle it was drawn for", async () => {
    // Paused before its first frame holds 0%, which is the designed sunlit
    // angle — so "off" looks like the intended static rim rather than a
    // control frozen mid-orbit.
    document.documentElement.dataset.spMotion = "off";
    render(<Button>Build planet</Button>);
    await settle();

    const button = document.querySelector("button")!;
    expect(getComputedStyle(button, "::before").getPropertyValue("--_rim-angle").trim()).toBe(
      "210deg",
    );
  });
});
