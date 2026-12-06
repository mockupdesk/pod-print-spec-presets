#!/usr/bin/env node
import {
  POD_PRINT_SPECS,
  calculateEffectiveDpi,
  calculateMaxPrintDimensions,
  checkAllPrintSpecs,
} from "../src/index.mjs";

const args = process.argv.slice(2);

function printUsage() {
  console.log(`Usage:
  pod-dpi <widthPx> <heightPx> [--preset <specId>] [--json]
  pod-dpi --list

Examples:
  pod-dpi 4500 5400
  pod-dpi 1024 1024 --preset adult-tee-front-15x18
  pod-dpi 2790 2460 --preset tumbler-20oz-skinny-wrap --json
`);
}

if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
  printUsage();
  process.exit(0);
}

if (args.includes("--list")) {
  for (const spec of POD_PRINT_SPECS) {
    console.log(
      `${spec.id.padEnd(28)} ${String(spec.widthInches + '"x' + spec.heightInches + '"').padEnd(12)} ${spec.recommendedWidthPx}x${spec.recommendedHeightPx}px  ${spec.name}`
    );
  }
  process.exit(0);
}

const widthPx = Number(args[0]);
const heightPx = Number(args[1]);
const jsonMode = args.includes("--json");
const presetIdx = args.indexOf("--preset");
const presetId = presetIdx >= 0 ? args[presetIdx + 1] : null;

if (!Number.isFinite(widthPx) || widthPx <= 0 || !Number.isFinite(heightPx) || heightPx <= 0) {
  console.error("Error: widthPx and heightPx must be positive numbers.");
  printUsage();
  process.exit(1);
}

const max300 = calculateMaxPrintDimensions(widthPx, heightPx, 300);
const reports = presetId
  ? [calculateEffectiveDpi(widthPx, heightPx, presetId)]
  : checkAllPrintSpecs(widthPx, heightPx);

if (jsonMode) {
  console.log(JSON.stringify({ input: { widthPx, heightPx }, maxAt300Dpi: max300, reports }, null, 2));
  process.exit(0);
}

console.log(
  `Artwork: ${widthPx} x ${heightPx} px | Max @ 300 DPI: ${max300.widthInches}" x ${max300.heightInches}" (${max300.widthCm} x ${max300.heightCm} cm)\n`
);

for (const r of reports) {
  const badge =
    r.status === "commercial_300"
      ? "[PASS 300 DPI]"
      : r.status === "acceptable_200"
        ? "[OK 200+ DPI] "
        : r.status === "borderline_150"
          ? "[WARN <200]   "
          : "[FAIL LOW-RES]";
  console.log(
    `${badge} ${String(r.effectiveDpi + " DPI").padEnd(11)} ${r.specId.padEnd(28)} ${r.specName} (300 DPI target: ${r.recommendedWidthPx}x${r.recommendedHeightPx}px)`
  );
}
