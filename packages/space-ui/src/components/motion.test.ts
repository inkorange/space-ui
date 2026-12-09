/**
 * The motion layer's permanent invariants.
 *
 * Ambient motion is the library's signature and also its biggest running cost:
 * it plays forever, on every control, whether or not anyone is looking. A
 * consumer running ~100 controls on a low-end Chromebook measured 23 fps with
 * 89% of the main thread busy and 61% of it in style recalculation, against
 * 40 fps with the motion stilled. Three rules brought that back, and each one
 * is the kind a later edit would undo by accident rather than on purpose:
 *
 *   1. The rim angle must not inherit.
 *   2. An endless animation must be reachable by the global switch.
 *   3. An endless animation must not animate layout.
 *
 * These are guards, not examples. Breaking one should fail here rather than
 * six months later in somebody's frame profile.
 */
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const SRC = path.join(__dirname, "..");

const stylesheets = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return stylesheets(p);
    return /\.(scss|css)$/.test(e.name) ? [p] : [];
  });

const files = stylesheets(SRC).map((p) => [path.relative(SRC, p), readFileSync(p, "utf8")] as const);

/**
 * Animations that run forever because the thing they report is still
 * happening — not ambience. A loader that pauses has stopped telling the
 * truth, so the global motion switch deliberately does not reach it;
 * prefers-reduced-motion still does, via each component's own media block.
 */
const FUNCTIONAL: Record<string, string> = {
  "sp-loader-planet-pulse": "a loader reports work in progress; stilling it would claim the work had stopped",
  "sp-loader-orbit": "as above — the orbit IS the progress indication",
  "sp-loader-reduced-pulse": "the reduced-motion fallback for the two above, already the calm variant",
};

/** `animation: <name> ... infinite` declarations, with the line they sit on. */
const endless = files.flatMap(([file, css]) => {
  const lines = css.split("\n");
  return lines.flatMap((line, i) => {
    const m = /animation:\s*([\w-]+)[^;]*\binfinite\b/.exec(line);
    return m ? [{ file, name: m[1], line: i + 1, lines, index: i }] : [];
  });
});

describe("ambient motion", () => {
  it("finds the endless animations it is meant to be guarding", () => {
    // A rename or refactor that empties this list would make every guard below
    // pass by vacuity, which is the one failure mode a guard cannot report.
    expect(endless.length).toBeGreaterThanOrEqual(6);
  });

  it("never lets the rim angle inherit", () => {
    // An inheriting custom property that animates invalidates the style of
    // every descendant on every frame, and custom-property animations run on
    // the main thread, never the compositor. The angle is read by exactly one
    // box in each case — the element or pseudo-element that paints the conic
    // gradient — so it has no reason to travel down the tree.
    const declarations = files.flatMap(([file, css]) =>
      [...css.matchAll(/@property\s+--_rim-angle\s*\{([^}]*)\}/g)].map((m) => [file, m[1]] as const),
    );

    expect(declarations.length, "--_rim-angle should still be a registered property").toBeGreaterThan(0);

    for (const [file, body] of declarations) {
      expect(body, `${file}: @property --_rim-angle must declare inherits: false`).toMatch(
        /inherits:\s*false/,
      );
    }
  });

  it("keeps every declaration of the rim angle in step", () => {
    // @property is global, so the last declaration parsed wins. Two files
    // declaring it differently would make the behaviour depend on stylesheet
    // order — which is to say, on the bundler.
    const bodies = files.flatMap(([, css]) =>
      [...css.matchAll(/@property\s+--_rim-angle\s*\{([^}]*)\}/g)].map((m) =>
        m[1].replace(/\s+/g, " ").trim(),
      ),
    );
    expect(new Set(bodies).size, "every @property --_rim-angle block must be identical").toBe(1);
  });

  it("lets the global switch reach every ambient animation", () => {
    // `data-sp-motion="off"` works by re-pointing one inherited token, so an
    // animation only answers to it if it reads that token. A new endless
    // animation that forgets this line is invisible to the switch, and the
    // consumer is back to `animation: none !important` on hashed class names.
    for (const { file, name, line, lines, index } of endless) {
      if (name in FUNCTIONAL) continue;
      // The play-state belongs with the animation it governs: same block,
      // stated immediately after, so the two cannot drift apart unnoticed.
      const window = lines.slice(index + 1, index + 3).join("\n");
      expect(
        window,
        `${file}:${line}: \`${name}\` runs forever, so it must declare ` +
          "`animation-play-state: var(--sp-motion, running)` — or be listed in FUNCTIONAL with a reason",
      ).toMatch(/animation-play-state:\s*var\(--sp-motion/);
    }
  });

  it("never animates layout forever", () => {
    // The glint used to animate `left`, which needs layout and paint on every
    // frame of a 7s loop, for every button on the page, including the 64% of
    // the cycle when the streak is parked out of view. transform and opacity
    // are the two the compositor can run without the main thread.
    const LAYOUT = ["left", "right", "top", "bottom", "width", "height", "margin", "padding", "inset"];

    for (const { file, name } of endless) {
      const css = files.find(([f]) => f === file)?.[1] ?? "";
      const frames = new RegExp(`@keyframes\\s+${name}\\s*\\{`).exec(css);
      if (!frames) continue;

      // Match to the closing brace of the keyframes block, counting depth so
      // the individual frame blocks inside do not end it early.
      let depth = 0;
      let end = frames.index;
      for (let i = frames.index + frames[0].length - 1; i < css.length; i++) {
        if (css[i] === "{") depth++;
        else if (css[i] === "}" && --depth === 0) {
          end = i;
          break;
        }
      }
      const body = css.slice(frames.index + frames[0].length, end);

      for (const prop of LAYOUT) {
        expect(
          new RegExp(`(^|[;{\\s])${prop}\\s*:`).test(body),
          `${file}: @keyframes ${name} runs forever and animates \`${prop}\` — ` +
            "use transform or opacity so the compositor can carry it",
        ).toBe(false);
      }
    }
  });
});

describe("the global motion switch", () => {
  const motion = readFileSync(path.join(SRC, "styles", "motion.css"), "utf8");

  it("ships with the components rather than as an opt-in import", () => {
    // The reason to reach for the switch is a page that is already too busy.
    // Requiring a second stylesheet first would make it a feature you need to
    // have planned for, which is exactly when nobody has.
    const entry = readFileSync(path.join(SRC, "index.ts"), "utf8");
    expect(entry).toMatch(/import\s+["']\.\/styles\/motion\.css["']/);
  });

  it("switches motion off with an attribute, not a provider", () => {
    // AGENTS.md rule 2: no provider, context or theme wrapper. An attribute
    // also reaches panels that portal out to the end of <body>, which a React
    // provider around the page would miss.
    expect(motion).toMatch(/\[data-sp-motion="off"\]\s*\{[^}]*--sp-motion:\s*paused/);
    expect(motion, "the switch must not require a component").not.toMatch(/Provider|createContext/);
  });

  it("re-points nothing but the motion token", () => {
    // Calming a page is not permission to restyle it.
    const declared = [...motion.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)].map((m) => m[1]);
    expect(new Set(declared)).toEqual(new Set(["--sp-motion"]));
  });
});
