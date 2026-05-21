# Wallboard — Phase 1: Design Picker

This is the **design preview** for our future family wallboard. There's nothing to install. Just open one file and you can flip through 5 designs in your browser.

## How to look at it

1. In Finder, navigate to this folder.
2. **Double-click `preview.html`** — it opens in your default browser.

Some browsers (Safari especially) get fussy about local files loading other local files (iframes). If a design appears blank, use **Chrome** or **Firefox**, or right-click `preview.html` → **Open With** → Chrome.

### Controls
- **←  →**  switch between the 5 designs
- **R**  rotate between portrait and landscape
- **ESC**  see a thumbnail grid of all 5 side-by-side
- **1 – 5**  jump directly to a specific design

## The 5 designs

| # | Name | Vibe |
|---|------|------|
| 1 | **Minimal Noir** | Pure black, warm gold accent, ultra-thin typography. Premium and calm. |
| 2 | **Warm Kitchen Bulletin** | Paper texture, handwritten accents, sticky-note quote, friendly family-hub feel. |
| 3 | **Gallery Mode (Ambient)** | Art-first. This is the *ambient state* — what your wall looks like during the day when no one's actively using it. |
| 4 | **Bento Tiles** | iOS-18-style rounded tiles, color-coded, info-dense but breathable. |
| 5 | **Newspaper Front Page** | The Niemann Daily. Masthead, columns, drop caps, classifieds. Charming and dense. |

Each design renders in **portrait by default** (since that's the lean for the final hardware). Hit **R** to see the landscape variant — same content, rearranged.

## A note on the sample content

All the calendar events, weather, news headlines, "On this day" photo, and quotes you see are **made-up placeholder data** to make the designs feel real. The Niemann household, Avery, Jude, the soccer pickup, the dentist appointment — all fictional. Today's date and time are real (pulled from your computer's clock).

## What's next

Once you tell me which design (or which combination) you like best, **Phase 2** kicks in:
- I take that design and wire it up to your real calendar, real weather, real photos, etc.
- Build an admin panel so you can toggle widgets on/off and edit settings from your phone
- Add ambient-mode switching on a schedule
- Ship it to https://github.com/ShamgarBN/wallboard with full deployment docs

Then **Phase 3** is hardware: Raspberry Pi setup, monitor mounting, optional motion-sensor wiring.

## File layout (for the curious)

```
wallboard/
├── preview.html            ← open this
├── README.md
└── mockups/
    ├── 01-minimal-noir.html
    ├── 02-warm-kitchen.html
    ├── 03-gallery-ambient.html
    ├── 04-bento-tiles.html
    ├── 05-newspaper.html
    └── shared/
        ├── base.css        ← reset and shared utilities
        ├── icons.js        ← inline SVG icon set
        └── sample-data.js  ← all the placeholder content in one place
```

Each mockup is self-contained — you can open `mockups/01-minimal-noir.html` directly if you want to see one full-screen without the chrome around it.
