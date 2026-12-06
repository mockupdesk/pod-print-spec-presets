export type PodProductCategory =
  | "apparel"
  | "headwear"
  | "drinkware"
  | "bags"
  | "wall-art"
  | "home-decor";

export type DpiGradeStatus =
  | "commercial_300"
  | "acceptable_200"
  | "borderline_150"
  | "low_res_reject";

export interface PodPrintSpec {
  id: string;
  category: PodProductCategory;
  name: string;
  exampleBlanks: string[];
  method: string[];
  widthInches: number;
  heightInches: number;
  recommendedWidthPx: number;
  recommendedHeightPx: number;
  minSafeDpi: number;
  targetDpi: number;
  colorSpace: string;
  requiresTransparency: boolean;
  notes: string;
}

export interface ListingRatioSpec {
  id: string;
  label: string;
  widthPx: number;
  heightPx: number;
  recommendedFit: "smart_studio_pad" | "center_crop";
  notes: string;
}

export interface EffectiveDpiReport {
  specId: string;
  specName: string;
  effectiveDpi: number;
  widthDpi: number;
  heightDpi: number;
  printedWidthInches: number;
  printedHeightInches: number;
  targetDpi: number;
  minSafeDpi: number;
  recommendedWidthPx: number;
  recommendedHeightPx: number;
  pass300Dpi: boolean;
  passCommercialMin: boolean;
  needsUpscale: boolean;
  status: DpiGradeStatus;
}

export declare const POD_PRINT_SPECS: readonly PodPrintSpec[];
export declare const LISTING_RATIOS: readonly ListingRatioSpec[];

export declare function getPrintSpec(id: string): PodPrintSpec | undefined;
export declare function getPrintSpecsByCategory(category: PodProductCategory): PodPrintSpec[];
export declare function calculateMaxPrintDimensions(
  widthPx: number,
  heightPx: number,
  dpi?: number
): {
  dpi: number;
  widthInches: number;
  heightInches: number;
  widthCm: number;
  heightCm: number;
};

export declare function calculateEffectiveDpi(
  widthPx: number,
  heightPx: number,
  target:
    | string
    | {
        id?: string;
        name?: string;
        widthInches: number;
        heightInches: number;
        minSafeDpi?: number;
        targetDpi?: number;
      }
): EffectiveDpiReport;

export declare function checkAllPrintSpecs(
  widthPx: number,
  heightPx: number
): EffectiveDpiReport[];
