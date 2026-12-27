# SpaceUI: Dark interfaces with their own light source

<!-- badges:start -->

[![npm](https://img.shields.io/npm/v/@inkorange/space-ui)](https://www.npmjs.com/package/@inkorange/space-ui)
![coverage](https://img.shields.io/badge/coverage-93%25-brightgreen)
![minzip](https://img.shields.io/badge/minzip-42.3%20kB-blue)
![dependencies](https://img.shields.io/badge/dependencies-0-blue)
[![docs](https://img.shields.io/badge/docs-live%20gallery-0b7dd6)](https://space-components.vercel.app)

<!-- badges:end -->

Lit glass. An orbiting rim. Faint starlight across a surface. Not a theme you
configure — the way these components look out of the box, with nothing to
compose and nothing to opt into.

Then make it yours: **five palettes ship ready-made**, and a
[token generator](https://space-components.vercel.app/?story=palettes--generator)
turns three colours and two lengths into a CSS file you drop into your
application. One attribute switches the lot — no provider, no context, no
build step.

<!-- Absolute URLs on purpose: npm renders this file too, and relative paths
     resolve against the registry rather than the repository. This sheet is a
     screenshot of the real components, shot from the gallery — see
     `pnpm assets`. -->
<img alt="Stickersheet: Button, Badge, Select, TextField, Slider, Progress, IconToggle, RadioGroup, Checkbox, a bar chart, Loader, Tabs, icons, Text, TextArea, Card plain and with an image, an open Popover, Pagination, a Carousel and a Message banner on a dark ground"
     src="https://raw.githubusercontent.com/inkorange/space-ui/main/.github/assets/components.jpg"
     width="100%">

```bash
pnpm add @inkorange/space-ui
```

```tsx
import "@inkorange/space-ui/styles.css";
import { Card, Heading, Text, Badge, Button } from "@inkorange/space-ui";

export function Planet() {
  return (
    <Card>
      <Heading size="5">Kepler-442b</Heading>
      <Badge color="success">Temperate</Badge>
      <Text size="2" color="muted">
        A super-earth in the habitable zone, 1,206 light years out.
      </Text>
      <Button>Build planet</Button>
    </Card>
  );
}
```

That is the whole setup. Every component arrives already wearing the design.

## The design language is the component

Most systems hand you primitives and a theme to paint them with. This one does
not separate the two. A `Button` is a lit-glass capsule whose rim catches light
like a planet's atmosphere; a `Slider` is a glass tube with a limb-lit moon you
drag along it. There is no plain mode, because a plain mode would be a
different library.

What you *can* control is movement. Ambient motion suits a hero button and
distracts in a dense form, so one prop stills it — the look untouched, only the
loops stopped:

```tsx
<Button>Build planet</Button>                  
{/* rim orbits, stars twinkle */}
<Button animated={false}>Build planet</Button>
{/* same glass, held still */}
```

Readers who ask for reduced motion get the stilled treatment automatically,
whatever the prop says.

## Built for dense, dark UI

Forms, overlays and controls that hold up when there are a lot of them on
screen at once — the kind of interface where someone is adjusting values and
watching something respond.

```tsx
<Select value={star} onValueChange={setStar}>
  {types.map((t) => (
    <Select.Item key={t} value={t}>{t}-type star</Select.Item>
  ))}
</Select>
```

The small things are handled so you never have to notice them. That Select
sizes itself to its widest option, so it does not change width as you choose.
Dialogs ride the browser's own top layer, so focus trapping and Escape are the
platform's job rather than a library's approximation. Tabs connect to the panel
beneath them.

## Make it yours — it's all CSS variables

No component holds a value of its own. Every colour, size and duration in the
library resolves through a **CSS custom property** in the `--sp-` namespace,
and the defaults ship inside `styles.css` — so retheming is a block of
variables you write, never a fork, a config file, or a build step.

There are three tiers, from broadest to narrowest.

**Palette roles.** Named for the job the colour does, never the hue. Change one
and every component playing that role moves with it:

```css
:root {
  --sp-primary-solid: #7c5cff;   /* solid accent fill: badges, progress */
  --sp-primary-text:  #b9a6ff;   /* accent text and links               */
  --sp-gray-panel:    #14161c;   /* card and panel fills                */
  --sp-gray-border:   #d6ebfd30; /* hairlines and control borders       */
  --sp-danger-text:   #ff9592;   /* destructive, not "red"              */
}
```

**Surface channels.** The lit glass is built from layered translucency, so
those variables carry colour *channels* and let each layer pick its own alpha:

```css
:root {
  --sp-rim-rgb:   190 160 255;   /* the lit atmosphere limb    */
  --sp-glow-rgb:  150 130 255;   /* hover and focus bloom      */
  --sp-glass-rgb:  18 14 34;     /* the glass fill itself      */
}
```

Inside the components these read as `rgb(var(--sp-rim-rgb) / 0.4)`, so give
them space-separated channels — a `#hex` or a full `rgb(...)` leaves the alpha
with nothing to work on.

**Component properties.** Where one component needs a dial of its own it
exposes one, always named `--sp-[component]-[modifier]-[type]`:

```css
--sp-progress-height: 12px;
--sp-select-trigger-max-width: 24rem;
--sp-loader-moon-size: 10px;
```

A component property can carry layout, not just looks.
`--sp-carousel-view-count` sets how many slides a Carousel shows, and it
overrides the `perView` prop. So the count responds to screen width in plain
CSS, with no resize listeners and no re-render:

```css
@media (max-width: 639px) {
  .featured { --sp-carousel-view-count: 1.2; }
}
```

Every component page in the gallery lists its own in a **Custom properties**
table, saying what each one changes.

Because these are ordinary CSS variables, they cascade. Declare them on `:root`
to theme the application, or on any element to retheme just that subtree —
a warmer palette inside one panel, a tighter control in one toolbar:

```css
.launch-panel {
  --sp-glass-rgb: 30 16 14;
  --sp-rim-rgb: 255 180 130;
  --sp-control-height: 32px;
}
```

You override only what you name, and everything you leave alone keeps its
shipped value. Supply no variables at all and the library still renders exactly
as it does in the gallery.

**Palettes.** Five of those swaps ship ready-made, in an entry you import only
if you want them:

```js
import "@inkorange/space-ui/palettes.css";
```

```html
<html data-sp-palette="nebula" data-sp-ground="raised">
```

Deep Space (the default), Nebula, Verdant, Solar and Void. The attribute
cascades like any other, so put it on the document to repaint the application
or on one element to repaint one panel. A palette states six channels and an
accent; every lit sphere, wash and limb derives from them, which is why your
own palette is a dozen declarations and gets the derived chrome for free.

A palette deliberately moves neither the neutral text ramp, which carries the
contrast guarantees, nor status colour, which means something, nor the chart
series, which are the measured colour-blind ramp.

`data-sp-ground` raises `--sp-ground-color` — the dark surface the glass is lit
against — through `deep`, `raised` and `bright`, tinting toward the palette's
own light as it rises. It is a luminance axis, not a light mode: the glass
stays glass, so text on it keeps its measured contrast at every level. See them
side by side in the [palette
gallery](https://space-components.vercel.app/?story=palettes--presets).

### Stilling the motion

Every control carries ambient motion: the lit arc orbits its rim, a glint
sweeps the glass, stars twinkle inside a button. `animated={false}` turns it
off one component at a time. To calm a whole page at once, set one attribute:

```html
<html data-sp-motion="off">
```

It needs no extra import, it cascades like any other attribute — so a
scrolling list can be still while the rest of the page keeps moving — and
because it travels through the DOM rather than through React, it also reaches
panels that portal out to the end of `<body>`.

What stops is ambience, not information: a Loader keeps turning, because a
still loader claims the work has finished. `prefers-reduced-motion: reduce` is
already honoured without the attribute, and stops the same ambient motion.

**Build your own in the browser.** The [token
generator](https://space-components.vercel.app/?story=palettes--generator) asks
five questions — glass, light, accent, and the two base lengths — and writes
the file. The preview is not a rendering of that file; it *is* that file,
injected live, so what you see is what downloads.

<a href="https://space-components.vercel.app/?story=palettes--generator">
  <img alt="The SpaceUI token generator: colour wells for glass, light and accent and sliders for the spacing, radius and button-radius bases on the left; on the right the same components repainted live by those values — a card, a tab strip, the button height ladder, an input, a select, sliders, a checkbox, a switch, radios and a message banner"
       src="https://raw.githubusercontent.com/inkorange/space-ui/main/.github/assets/generator.jpg"
       width="100%">
</a>

Two lengths, because the scales derive from them. `--sp-grid-base-size` sets
the spacing rhythm: every step is a multiple of it, so 4px gives a dense
application and 10px a roomy one. `--sp-radius-base-size` does the same for
corners — `--sp-radius-sm`, `-md`, `-lg` and `-xl` are all derived, so one
value rounds the whole library or squares it off. Circles and pills sit
deliberately off that scale, so a squared-off system still has round orbs and
pill-shaped tracks.

Buttons keep a dial of their own, `--sp-control-radius-size`, because the
control family is pill-shaped by default and squaring the panels off should
not square the buttons unless that is what you meant.

```css
:root {
  --sp-grid-base-size: 10px;        /* roomier: every gap follows */
  --sp-radius-base-size: 0px;       /* squared off, orbs still round */
  --sp-control-radius-size: 6px;    /* and buttons, only if you say so */
}
```

## The components

Every one of these has a live page in the gallery — the component running, the
source behind it, its full prop table with defaults, and the custom properties
it exposes.

| | |
| --- | --- |
| **Typography** | [Text](https://space-components.vercel.app/?story=components--typography--text-sizes) · [Link](https://space-components.vercel.app/?story=components--typography--text-sizes) · [Heading](https://space-components.vercel.app/?story=components--typography--headings) · [Badge](https://space-components.vercel.app/?story=components--typography--badges) · [Separator](https://space-components.vercel.app/?story=components--typography--separator) |
| **Charts** | [Chart](https://space-components.vercel.app/?story=components--charts--bar-chart) · [BarList](https://space-components.vercel.app/?story=components--charts--bar-list) · [PieChart](https://space-components.vercel.app/?story=components--charts--pie-chart) |
| **Layout** | [Card](https://space-components.vercel.app/?story=components--layout--card) · [Carousel](https://space-components.vercel.app/?story=components--layout--carousel) · [Flex](https://space-components.vercel.app/?story=components--layout--flex-and-grid) · [Grid](https://space-components.vercel.app/?story=components--layout--flex-and-grid) · [Box](https://space-components.vercel.app/?story=components--layout--flex-and-grid) · [Pagination](https://space-components.vercel.app/?story=components--layout--pagination) |
| **Forms** | [Autocomplete](https://space-components.vercel.app/?story=components--forms--autocomplete) · [Checkbox](https://space-components.vercel.app/?story=components--forms--checkbox) · [TextField](https://space-components.vercel.app/?story=components--forms--text-field) · [TextArea](https://space-components.vercel.app/?story=components--forms--text-area) · [Select](https://space-components.vercel.app/?story=components--forms--select) · [Slider](https://space-components.vercel.app/?story=components--forms--slider) · [RadioGroup](https://space-components.vercel.app/?story=components--forms--radio-group) · [Switch](https://space-components.vercel.app/?story=components--forms--switch) |
| **Buttons** | [Button](https://space-components.vercel.app/?story=components--buttons--buttons) · [IconToggle](https://space-components.vercel.app/?story=components--buttons--icon-toggle) |
| **Feedback** | [Loader](https://space-components.vercel.app/?story=components--feedback--loader) · [Progress](https://space-components.vercel.app/?story=components--feedback--progress) · [Message](https://space-components.vercel.app/?story=components--feedback--message) · [Toast](https://space-components.vercel.app/?story=components--feedback--toast) |
| **Overlays** | [Dialog](https://space-components.vercel.app/?story=components--overlays--dialog) · [AlertDialog](https://space-components.vercel.app/?story=components--overlays--alert-dialog) · [DropdownMenu](https://space-components.vercel.app/?story=components--overlays--dropdown-menu) · [Popover](https://space-components.vercel.app/?story=components--overlays--popover) · [Tabs](https://space-components.vercel.app/?story=components--overlays--tabs) · [Tooltip](https://space-components.vercel.app/?story=components--overlays--tooltip) |
| **Icons** | [20 icons](https://space-components.vercel.app/?story=components--icons--all-icons) |
| **Foundations** | [Color](https://space-components.vercel.app/?story=foundations--color) · [Spacing](https://space-components.vercel.app/?story=foundations--spacing) · [Type scale](https://space-components.vercel.app/?story=foundations--type-scale) · [Motion](https://space-components.vercel.app/?story=foundations--motion) · [Token usage](https://space-components.vercel.app/?story=foundations--token-usage) |

<a href="https://space-components.vercel.app">
  <img alt="The SpaceUI documentation gallery: components, their props, tokens and source"
       src="https://raw.githubusercontent.com/inkorange/space-ui/main/.github/assets/doc-screen.jpg"
       width="100%">
</a>

Start at **[space-components.vercel.app](https://space-components.vercel.app)** — the
introduction covers the token system and how to theme it, and every component
page shows the code you would actually write.

## What you get

**Zero runtime dependencies**, and about 22 kB over the wire gzipped — a 16 kB
ESM bundle and a 7 kB stylesheet. React 19, precompiled CSS, no build tooling
required downstream. Both numbers are measured from the build on every CI run,
so the badges above cannot drift.

These ran in production before they became a package, so they arrived with
their edge cases already found rather than imagined.

**Requires** React 19 and a dark surface. There is deliberately no light theme;
these components assume the dark they were drawn for. They are not
dark-coloured but lit glass — a fill is a translucent plate and a rim is light
caught along its edge, so on a white page the rim has nothing to catch. Hue is
yours to change, and so is how far the ground rises out of the dark.

## For AI agents

The full API — every component, prop, data shape and design token — is
published in machine-readable form, generated from this source on every deploy
so it describes the published version exactly:

- [`llms.txt`](https://space-components.vercel.app/llms.txt) — the index:
  install, the rules below, the scales, and one line per component.
- [`llms-full.txt`](https://space-components.vercel.app/llms-full.txt) — the
  whole reference, as one file.
- [`reference.html`](https://space-components.vercel.app/reference.html) — the
  same, as a page that needs no JavaScript.
- [`AGENTS.md`](https://github.com/inkorange/space-ui/blob/main/AGENTS.md) —
  the short version, and it ships inside the package, so an agent working in a
  project that depends on SpaceUI finds it without fetching anything.

The things that are easy to get wrong because no type signature says them:

- **One stylesheet import, at the root.** No per-component CSS, no provider, no
  context, no theme wrapper, no build plugin.
- **Dark only.** The tokens can be re-pointed, but there is no supported light
  theme — these components are drawn as lit glass over a dark ground.
- **Tokens, not lengths.** `var(--spacing-md)` over `16px`; spacing is an 8pt
  grid and control heights come from a three-step ladder, so controls placed
  side by side line up without arithmetic.
- **Set a component token on a class, never in an inline `style`** — inline
  beats every media query a consumer will write afterwards.
- **Booleans default to false**, so `<Button fullWidth />` is the idiom.
  `animated` is the one exception, defaulting to true.
- **Selection is controlled through `onValueChange`.** Native text inputs keep
  React's `value` and `onChange`.
- **Keyboard behaviour and ARIA are already inside the components.** Add
  `aria-label` where there is no visible label; do not re-declare the rest.

## License

MIT
