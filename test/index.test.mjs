import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  LISTING_RATIOS,
  POD_PRINT_SPECS,
  calculateEffectiveDpi,
  calculateMaxPrintDimensions,
  checkAllPrintSpecs,
  getPrintSpec,
  getPrintSpecsByCategory,
} from "../src/index.mjs";

test("all POD print specs satisfy exact 300 DPI pixel math (widthInches * 300 === recommendedWidthPx)", () => {
  assert.ok(POD_PRINT_SPECS.length >= 16);
  const ids = new Set();
  for (const spec of POD_PRINT_SPECS) {
    assert.ok(!ids.has(spec.id), `duplicate spec id: ${spec.id}`);
    ids.add(spec.id);
    assert.equal(Math.round(spec.widthInches * spec.targetDpi), spec.recommendedWidthPx, spec.id);
    assert.equal(Math.round(spec.heightInches * spec.targetDpi), spec.recommendedHeightPx, spec.id);
    assert.equal(spec.colorSpace, "sRGB");
  }
});

test("LISTING_RATIOS exposes standard HD multi-ratio dimensions", () => {
  assert.equal(LISTING_RATIOS.length, 5);
  assert.deepEqual(
    LISTING_RATIOS.map((r) => `${r.id}:${r.widthPx}x${r.heightPx}`),
    ["1:1:2000x2000", "4:5:1600x2000", "3:4:1800x2400", "4:3:2400x1800", "9:16:1440x2560"]
  );
});

test("calculateEffectiveDpi accurately flags 1024x1024 AI artwork on a 15x18 shirt as low-res (~68 DPI)", () => {
  const report = calculateEffectiveDpi(1024, 1024, "adult-tee-front-15x18");
  assert.equal(report.status, "low_res_reject");
  assert.equal(report.passCommercialMin, false);
  assert.equal(report.needsUpscale, true);
  assert.ok(report.effectiveDpi >= 68 && report.effectiveDpi <= 69);
});

test("calculateEffectiveDpi passes 4500x5400 Merch tee and 2790x2460 20oz tumbler at 300 DPI", () => {
  const tee = calculateEffectiveDpi(4500, 5400, "adult-tee-front-15x18");
  assert.equal(tee.status, "commercial_300");
  assert.equal(tee.effectiveDpi, 300);
  assert.equal(tee.pass300Dpi, true);
  assert.equal(tee.needsUpscale, false);

  const tumbler = calculateEffectiveDpi(2790, 2460, "tumbler-20oz-skinny-wrap");
  assert.equal(tumbler.status, "commercial_300");
  assert.equal(tumbler.effectiveDpi, 300);
  assert.equal(tumbler.printedWidthInches, 9.3);
  assert.equal(tumbler.printedHeightInches, 8.2);
});

test("calculateMaxPrintDimensions and category helpers behave deterministically", () => {
  const dims = calculateMaxPrintDimensions(4500, 5400, 300);
  assert.equal(dims.widthInches, 15);
  assert.equal(dims.heightInches, 18);
  assert.equal(dims.widthCm, 38.1);
  assert.equal(dims.heightCm, 45.7);

  assert.equal(getPrintSpec("mug-11oz-wrap")?.recommendedWidthPx, 2550);
  assert.ok(getPrintSpecsByCategory("drinkware").length >= 3);
  assert.equal(checkAllPrintSpecs(3600, 4800).length, POD_PRINT_SPECS.length);
});

test("CLI outputs structured JSON report cleanly", () => {
  const cliPath = fileURLToPath(new URL("../bin/pod-dpi.mjs", import.meta.url));
  const stdout = execFileSync(process.execPath, [
    cliPath,
    "4500",
    "5400",
    "--preset",
    "adult-tee-front-15x18",
    "--json",
  ], { encoding: "utf8" });
  const parsed = JSON.parse(stdout);
  assert.equal(parsed.reports.length, 1);
  assert.equal(parsed.reports[0].effectiveDpi, 300);
  assert.equal(parsed.reports[0].status, "commercial_300");
});
