---
name: 'OmniBuf'
description: 'Fast, self-describing binary wire format for .proto schemas and plain structs'
colors:
  ground-carbon: '#0A0A0A'
  surface-charcoal: '#11100F'
  hairline-ash: '#23211E'
  bone-ink: '#F2EFE9'
  muted-ink: '#949087'
  dim-ink: '#635F58'
  signal-orange: '#FF4F18'
  acid-green: '#D4FF33'
typography:
  wordmark:
    fontFamily: 'Anton, Impact, Arial Narrow Bold, sans-serif'
    fontSize: 'clamp(60px, 11vw, 114px)'
    fontWeight: 400
    lineHeight: 0.88
    letterSpacing: '0.015em'
  body:
    fontFamily: 'IBM Plex Mono, ui-monospace, SF Mono, Menlo, monospace'
    fontSize: '15px'
    fontWeight: 400
    lineHeight: 1.68
spacing:
  rail: '260px'
  col-gap: 'clamp(32px, 4.5vw, 64px)'
  band-gap: 'clamp(64px, 8vw, 116px)'
---

# Design System: OmniBuf

## Overview

**Creative North Star: "Matte Carbon Ink Sheet"**

OmniBuf's visual identity puts everything onto one dark matte carbon sheet (`#0A0A0A`) with subtle screen-print grain, SVG ink-stamp displacement on key Signal Orange (`#FF4F18`) highlights, and zero boxed-card chrome. Prose, raw hex bytes, interactive wire tools, and syntax-highlighted code sit directly on the page rather than inside rounded containers or sticky toolbars.

**Key Characteristics:**

- Single matte carbon ground (`#0A0A0A`), subtle `#11100F` lift only for dropdowns/dialogs/active lens reveals, and `#23211E` hairlines.
- Condensed `Anton` poster wordmark (`OMNIBUF`) paired with `IBM Plex Mono` (`15px`) across headings, prose, navigation, tables, and code.
- Hierarchy driven by ink luminance (`#F2EFE9`, `#949087`, `#635F58`), whitespace, Signal Orange (`#FF4F18`) for interactive controls, links, wire metadata, and OmniBuf benchmark bars, and Acid Green (`#D4FF33` on dark / `#3F6B00` on light) strictly for the favicon/wordmark square, decoded values and code strings, and patched/copied confirmation states.
- Quiet un-sticky single-row top navigation with icon-backed dropdowns for `20 runtimes` and `tooling`, plus a one-line colophon footer.
- All links clearly underlined (`#4D4942` -> `#FF4F18` on hover), with no inline `<code>` pill boxes.

## Layout

- Centered `max-w-6xl` reading grid (`260px` left rail + wide open stage on desktop) separated by vertical space rather than heavy boxes.
- Data-heavy reference pages (`/benchmarks`, `/spec/v1`, `/how-it-works`, `/languages`, and all 20 runtime guides) use open hairline tables and borderless code blocks on the same matte sheet.

## Do's and Don'ts

### Do

- Keep prose tight, concrete, and direct (`65ch` max measure).
- Use real `buf` workflows (`buf.gen.yaml` and `buf generate`) in code generation examples.
- Make interactive controls (toggles, sliders, links, dropdowns) unmistakably interactive.
- State honest tradeoffs alongside every benchmark or comparison.

### Don't

- Don't wrap content in rounded card grids, fake OS window titlebars, or sticky boxed navbars.
- Don't add gray pill backgrounds behind inline `<code>` tags.
- Don't use em-dashes, `"We're still paying for..."` (or variations), kickers/eyebrows above headings, or AI-filler copy.
