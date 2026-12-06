# POD Print Spec Presets (`pod-print-spec-presets`)

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-indigo.svg)](./package.json)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](./package.json)

Verified **2026 Print-on-Demand (POD) 300 DPI print area pixel specifications**, **multi-ratio listing dimensions**, and a **zero-dependency JavaScript/TypeScript DPI calculator + CLI** covering Printify, Printful, Amazon Merch on Demand, and Gelato.

Maintained by the pre-press engineering team at **[MockupDesk](https://mockupdesk.com)** — the zero-PSD bulk POD mockup studio & 4K 300 DPI pre-press workbench.

> **Prefer a zero-install visual checker in your browser?**
> - **Free 300 DPI Print Size & Resolution Calculator**: https://mockupdesk.com/tools/pod-print-size-dpi-calculator
> - **Free Transparent PNG White Halo & Stray Fringe Cleaner (Black-Shirt QA)**: https://mockupdesk.com/tools/png-white-halo-checker
> - **Free Multi-Ratio HD Image Resizer (Smart Studio Pad)**: https://mockupdesk.com/tools/ecommerce-image-resizer
> - **Full 2026 POD Print File Resolution Cheat Sheet**: https://mockupdesk.com/guides/pod-print-file-resolution-cheat-sheet

---

## Why This Dataset Exists

Print-on-demand factories calculate print sharpness strictly from **`Effective DPI = Artwork Pixels ÷ Physical Print Inches`** — **not** from the DPI metadata header saved by Photoshop or Canva.

For example:
- A raw **`1024 × 1024 px`** AI image scaled onto a **`15" × 18"`** adult T-shirt prints at only **`68.3 DPI`** (visibly pixelated and rejected by commercial QA).
- A **`4500 × 5400 px`** sRGB transparent PNG prints at **`300 DPI`** across the full 15" × 18" platen.

This open-source repository provides machine-readable JSON presets and deterministic math so POD developers, storefront pipelines, and fulfillment scripts can validate artwork dimensions automatically before production.

---

## 2026 Verified POD 300 DPI Reference Table

Source: [`specs/pod-print-specs.json`](./specs/pod-print-specs.json)

| Preset ID | Product / Placement | Physical Size | Exact 300 DPI Pixels | Print Method | Color Space |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `adult-tee-front-15x18` | Adult T-Shirt Full Front (Amazon Merch / Printify) | `15" × 18"` | `4500 × 5400 px` | DTG / DTF | sRGB RGBA |
| `adult-tee-platen-12x16` | Adult Tee Standard Platen (Bella 3001 / CC 1717 / NL 3600) | `12" × 16"` | `3600 × 4800 px` | DTG / DTF | sRGB RGBA |
| `oversized-tee-back-16x20` | Oversized Tee / Heavyweight Hoodie Back | `16" × 20"` | `4800 × 6000 px` | DTG / DTF | sRGB RGBA |
| `hoodie-front-14x14` | Pullover Hoodie Front (Gildan 18500, Above Pocket) | `14" × 14"` | `4200 × 4200 px` | DTG / DTF | sRGB RGBA |
| `merch-hoodie-front-15x13.5` | Amazon Merch Pullover Hoodie Front | `15" × 13.5"` | `4500 × 4050 px` | DTG | sRGB RGBA |
| `crewneck-sweatshirt-12x15` | Crewneck Sweatshirt (Gildan 18000 / CC 1566) | `12" × 15"` | `3600 × 4500 px` | DTG / DTF | sRGB RGBA |
| `baby-onesie-6x7` | Infant Bodysuit / Baby Onesie (Rabbit Skins 4400) | `6" × 7"` | `1800 × 2100 px` | DTG | sRGB RGBA |
| `left-chest-4x4` | Left Chest Pocket Emblem | `4" × 4"` | `1200 × 1200 px` | DTG / DTF / Emb. | sRGB RGBA |
| `dad-hat-front-4.5x2.25` | Washed Cotton Dad Hat / Cap Front Crown | `4.5" × 2.25"` | `1350 × 675 px` | Emb. / DTF | sRGB RGBA |
| `mug-11oz-wrap` | 11oz Ceramic Mug Full Wrap | `8.5" × 3.5"` | `2550 × 1050 px` | Sublimation | sRGB |
| `mug-15oz-wrap` | 15oz Ceramic Mug Full Wrap | `9" × 4"` | `2700 × 1200 px` | Sublimation | sRGB |
| `tumbler-20oz-skinny-wrap` | 20oz Skinny Sublimation Tumbler Full Wrap | `9.3" × 8.2"` | `2790 × 2460 px` | Sublimation | sRGB |
| `canvas-tote-bag-12x14` | Heavy Cotton Canvas Tote Bag | `12" × 14"` | `3600 × 4200 px` | DTG / DTF | sRGB RGBA |
| `framed-poster-12x16` | Framed Poster / Wall Art (`12" × 16"`) | `12" × 16"` | `3600 × 4800 px` | Giclée | sRGB |
| `framed-poster-18x24` | Framed Poster / Wall Art (`18" × 24"`) | `18" × 24"` | `5400 × 7200 px` | Giclée | sRGB |
| `throw-pillow-18x18` | Square Throw Pillow (`18" × 18"`) | `18" × 18"` | `5400 × 5400 px` | Sublimation | sRGB |

---

## Multi-Ratio HD Listing Image Presets

Source: [`specs/listing-ratios.json`](./specs/listing-ratios.json)

| Ratio | HD Resolution | Recommended Framing |
| :---: | :---: | :--- |
| `1:1` | `2000 × 2000 px` | Smart Studio Pad (preserves full garment sleeves & collar) |
| `4:5` | `1600 × 2000 px` | Smart Studio Pad or gentle Center Crop |
| `3:4` | `1800 × 2400 px` | Editorial apparel portrait grid |
| `4:3` | `2400 × 1800 px` | Smart Studio Pad (prevents cropping top/bottom of vertical shots) |
| `9:16` | `1440 × 2560 px` | Vertical video cover, Story, Reel & Pin card |

---

## JavaScript / TypeScript Usage

Zero runtime dependencies. Works directly in Node.js 18+ (ESM):

```js
import {
  calculateEffectiveDpi,
  calculateMaxPrintDimensions,
  checkAllPrintSpecs,
} from "./src/index.mjs";

// Check a raw 1024x1024 AI graphic against a standard 15"x18" adult T-shirt
const teeCheck = calculateEffectiveDpi(1024, 1024, "adult-tee-front-15x18");
console.log(teeCheck);
// {
//   specId: "adult-tee-front-15x18",
//   effectiveDpi: 68.3,
//   status: "low_res_reject",
//   pass300Dpi: false,
//   needsUpscale: true,
//   recommendedWidthPx: 4500,
//   recommendedHeightPx: 5400
// }

// Check maximum physical print size at 300 DPI
console.log(calculateMaxPrintDimensions(4500, 5400, 300));
// { dpi: 300, widthInches: 15, heightInches: 18, widthCm: 38.1, heightCm: 45.7 }

// Audit an artwork across all 16 POD presets
const allReports = checkAllPrintSpecs(3600, 4800);
```

## CLI Usage

```bash
# List all 16 verified POD presets
node bin/pod-dpi.mjs --list

# Check an artwork against every POD product preset
node bin/pod-dpi.mjs 4500 5400

# Check against a specific preset and emit JSON (for CI / upload validators)
node bin/pod-dpi.mjs 1024 1024 --preset adult-tee-front-15x18 --json
```

## Run Tests

```bash
npm test
```

---

## Pre-Press Best Practices (DTG & DTF)

1. **Always export in `sRGB` color space**: Modern DTG (Kornit, Brother GTX), DTF, and sublimation RIP pipelines expect sRGB PNG inputs and handle ink-gamut separation internally.
2. **Eliminate semi-transparent white halos on dark garments**: Pixels with `10%–75%` alpha opacity trigger an opaque white underbase layer on black DTG/DTF shirts, producing visible chalky borders. See our technical breakdown in **[DTG vs DTF Artwork Preparation Guide](https://mockupdesk.com/guides/dtg-vs-dtf-artwork-preparation-guide)** or inspect PNGs locally over jet-black cotton using the free **[PNG White Halo Cleaner](https://mockupdesk.com/tools/png-white-halo-checker)**.
3. **Avoid pure AI mockup distortions**: When showcasing listings on Etsy, TikTok Shop, or Shopify, use deterministic real-blank compositing to keep typography and garment fit 100% pixel-exact ([Why Pure AI Mockups Fail on TikTok Shop & Etsy](https://mockupdesk.com/guides/why-pure-ai-mockups-fail-tiktok-shop-etsy)).

---

## License

MIT © 2026 [MockupDesk](https://mockupdesk.com)
