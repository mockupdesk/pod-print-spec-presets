import { readFileSync } from "node:fs";

const printSpecsUrl = new URL("../specs/pod-print-specs.json", import.meta.url);
const listingRatiosUrl = new URL("../specs/listing-ratios.json", import.meta.url);

/** @type {readonly import("./index.d.ts").PodPrintSpec[]} */
export const POD_PRINT_SPECS = Object.freeze(JSON.parse(readFileSync(printSpecsUrl, "utf8")));

/** @type {readonly import("./index.d.ts").ListingRatioSpec[]} */
export const LISTING_RATIOS = Object.freeze(JSON.parse(readFileSync(listingRatiosUrl, "utf8")));

const SPEC_MAP = new Map(POD_PRINT_SPECS.map((spec) => [spec.id, spec]));

/**
 * Look up a print specification preset by its canonical ID.
 * @param {string} id
 */
export function getPrintSpec(id) {
  return SPEC_MAP.get(id);
}

/**
 * Filter print specification presets by product category
 * ("apparel" | "headwear" | "drinkware" | "bags" | "wall-art" | "home-decor").
 * @param {string} category
 */
export function getPrintSpecsByCategory(category) {
  return POD_PRINT_SPECS.filter((spec) => spec.category === category);
}

/**
 * Compute maximum physical print size (in inches and cm) at a target DPI (default 300).
 * @param {number} widthPx
 * @param {number} heightPx
 * @param {number} [dpi=300]
 */
export function calculateMaxPrintDimensions(widthPx, heightPx, dpi = 300) {
  if (!Number.isFinite(widthPx) || widthPx <= 0 || !Number.isFinite(heightPx) || heightPx <= 0) {
    throw new RangeError("widthPx and heightPx must be positive finite numbers.");
  }
  if (!Number.isFinite(dpi) || dpi <= 0) {
    throw new RangeError("dpi must be a positive finite number.");
  }
  const widthInches = Math.round((widthPx / dpi) * 100) / 100;
  const heightInches = Math.round((heightPx / dpi) * 100) / 100;
  return {
    dpi,
    widthInches,
    heightInches,
    widthCm: Math.round(widthInches * 2.54 * 10) / 10,
    heightCm: Math.round(heightInches * 2.54 * 10) / 10,
  };
}

/**
 * Calculate real effective DPI when scaling an artwork (widthPx x heightPx)
 * to fit a physical print area (preset ID, spec object, or custom { widthInches, heightInches }).
 *
 * Uses proportional contain scaling so the limiting axis determines effective DPI,
 * matching real DTG, DTF, and sublimation RIP placement.
 *
 * @param {number} widthPx
 * @param {number} heightPx
 * @param {string | { id?: string; name?: string; widthInches: number; heightInches: number; minSafeDpi?: number; targetDpi?: number }} target
 */
export function calculateEffectiveDpi(widthPx, heightPx, target) {
  if (!Number.isFinite(widthPx) || widthPx <= 0 || !Number.isFinite(heightPx) || heightPx <= 0) {
    throw new RangeError("widthPx and heightPx must be positive finite numbers.");
  }

  const spec = typeof target === "string" ? getPrintSpec(target) : target;
  if (!spec || !Number.isFinite(spec.widthInches) || spec.widthInches <= 0 || !Number.isFinite(spec.heightInches) || spec.heightInches <= 0) {
    throw new Error(`Unknown or invalid print spec: ${String(target)}`);
  }

  const targetDpi = spec.targetDpi ?? 300;
  const minSafeDpi = spec.minSafeDpi ?? 200;

  // Contain-fit inside the physical print box preserves artwork aspect ratio
  const scaleToBox = Math.min(spec.widthInches / widthPx, spec.heightInches / heightPx);
  const printedWidthInches = Math.round(widthPx * scaleToBox * 100) / 100;
  const printedHeightInches = Math.round(heightPx * scaleToBox * 100) / 100;

  const widthDpi = Math.round((widthPx / spec.widthInches) * 10) / 10;
  const heightDpi = Math.round((heightPx / spec.heightInches) * 10) / 10;
  const effectiveDpi = Math.round((1 / scaleToBox) * 10) / 10;

  /** @type {"commercial_300" | "acceptable_200" | "borderline_150" | "low_res_reject"} */
  let status;
  if (effectiveDpi >= targetDpi - 15) {
    status = "commercial_300";
  } else if (effectiveDpi >= minSafeDpi) {
    status = "acceptable_200";
  } else if (effectiveDpi >= 150) {
    status = "borderline_150";
  } else {
    status = "low_res_reject";
  }

  return {
    specId: spec.id ?? "custom",
    specName: spec.name ?? `${spec.widthInches}" x ${spec.heightInches}" Custom`,
    effectiveDpi,
    widthDpi,
    heightDpi,
    printedWidthInches,
    printedHeightInches,
    targetDpi,
    minSafeDpi,
    recommendedWidthPx: Math.round(spec.widthInches * targetDpi),
    recommendedHeightPx: Math.round(spec.heightInches * targetDpi),
    pass300Dpi: status === "commercial_300",
    passCommercialMin: status === "commercial_300" || status === "acceptable_200",
    needsUpscale: status === "borderline_150" || status === "low_res_reject",
    status,
  };
}

/**
 * Evaluate an image's pixel dimensions across every verified POD print preset.
 * @param {number} widthPx
 * @param {number} heightPx
 */
export function checkAllPrintSpecs(widthPx, heightPx) {
  return POD_PRINT_SPECS.map((spec) => calculateEffectiveDpi(widthPx, heightPx, spec));
}
