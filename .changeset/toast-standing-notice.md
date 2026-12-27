---
"@inkorange/space-ui": minor
---

Add **Toast**: a standing notice pinned to the bottom or top of the page,
which the reader can dismiss and which slides away when they do.

For the message an application has to make once and let go of — updated terms,
a maintenance window, a cookie choice — rather than a reaction to something
the reader just did. `Message` already covered a banner in the page's own
flow, and `AlertDialog` a decision that has to be made before continuing;
nothing covered a notice that sits over the page without stopping anyone.

```tsx
const [open, setOpen] = useState(true);

<Toast open={open} onOpenChange={setOpen}>
  We've updated our terms. <Link href="/terms">Read what changed</Link>
</Toast>
```

**It owns one message, not a collection.** There is no provider to mount, no
queue, no auto-dismiss timer and no imperative `toast()` call. Showing it is a
prop, so the state lives where the rest of your application state already
lives, and whether a dismissal is remembered — a cookie, a user record,
`localStorage` — stays your decision: the library writes to no storage. To
show several, give them `placement="static"`, which leaves them in normal
flow, and stack them in a container you position. Stacking is a layout
decision, and the library does not have your layout.

- `placement` is `"bottom"` (default), `"top"` or `"static"`.
- `variant` is the same `info` / `warning` / `alert` trio Message wears, with
  the same tokens, so one meaning never arrives in two different shades. No
  glyph by default, though: a toast is usually a line of prose with somewhere
  to go, and a symbol in front of it claims a severity it does not have. Pass
  `icon` when the message has earned one.
- Its surface is **opaque**, where the rest of the library is lit glass. A
  panel sitting in the page can let the page show through it; this one sits
  over whatever happens to scroll beneath it, and a notice you can read the
  page through is a notice nobody reads. It still takes its colour from the
  glass channel tokens, so a re-pointed palette moves it.
- It renders nothing until its first open, the bargain Dialog makes, then
  stays mounted so it can transition out rather than vanish.
- It rises in from the edge it pins to and slides back out through that same
  edge when dismissed, travelling its own height rather than the shared
  reveal's eight pixels. A `static` toast keeps the small travel, having no
  edge to leave through. `prefers-reduced-motion` is honoured through the
  shared reveal as everywhere else: a short fade, no travel.
- It never takes focus and never traps it: a reader mid-task is told without
  being stopped. `alert` announces assertively, the other two politely.
- The slide is a transition rather than an endless animation, so
  `data-sp-motion="off"` correctly leaves it alone — pausing a transition
  would strand the bar mid-slide — and `prefers-reduced-motion` is honoured
  through the library's shared reveal.

New token: `--sp-toast-max-width` (46rem), so a notice on a wide display stays
a readable measure instead of running the full width of the glass.
