---
"@inkorange/space-ui": minor
---

Stop the ambient motion from costing a frame it does not need, and add one
switch that turns it all off.

A consumer profiling a page of ~100 controls on a low-end Chromebook measured
23 fps with 89% of the main thread busy, 61% of that in style recalculation,
and ~295 elements restyled on every frame of an idle page. Three things were
responsible, and all three were in how the motion was written rather than in
how much of it there is:

- **The rim angle inherited.** `--_rim-angle` was registered with
  `inherits: true` and animated on the control itself, so every frame
  invalidated the style of every descendant — labels, icons and stars that
  never read the angle — and custom-property animations run on the main
  thread, never the compositor. It is now `inherits: false`, animated on the
  one box that paints the conic gradient: Button's `::before`, and the control
  classes' own element.
- **The glint animated `left`**, which needs layout and paint on every frame of
  a 7s loop, including the 64% of the cycle when the streak is parked out of
  view. It now animates `transform`, which the compositor carries on its own
  thread. The layer is sized to the button so a wide button still gets the
  sweep end to end.
- **There was no way to turn it off wholesale.** `animated={false}` is per
  component, so a page of a hundred controls meant a hundred props, and an app
  that wanted the library calm had to reach for `animation: none !important`
  against class names the bundler hashes.

Nothing changes visually: same rim, same orbit, same glint, same stars.

New: **`data-sp-motion="off"`** on any ancestor stills the ambient motion of
everything inside it. It needs no extra import, it cascades — so a long
scrolling list can be still inside a page that keeps moving — and because it
travels through the DOM rather than through React, it also reaches panels that
portal to the end of `<body>`. `--sp-motion` is the token underneath, for
reaching a subtree from CSS you already own. A Loader is exempt by design: its
motion reports progress, and a still loader claims the work has finished.
`prefers-reduced-motion: reduce` is honoured as before.

The gallery's sidebar now carries a Motion switch, so the two states can be
compared on any page.
