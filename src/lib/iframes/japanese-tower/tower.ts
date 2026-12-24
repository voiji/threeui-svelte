// Copied without changes from react-reference:src/shaders/japanese-tower/JapaneseTowerLandscape.tsx.
// Lines 3-13: the countries and their labels. Only `export` is new on COUNTRY_LABELS.
export const TOWER_COUNTRIES = ["japan", "china", "vietnam", "thailand", "cambodia", "turkey"] as const;
export type TowerCountry = (typeof TOWER_COUNTRIES)[number];

export const COUNTRY_LABELS: Record<TowerCountry, string> = {
  japan: "Japanese tenshu",
  china: "Chinese pagoda",
  vietnam: "Vietnamese tháp",
  thailand: "Thai prang",
  cambodia: "Khmer prasat",
  turkey: "Ottoman mosque",
};

/** Lines 28-31: the body of the React `frameSource` memo. */
export function buildTowerSource(sourceUrl: string, country: TowerCountry): string {
    const hashIndex = sourceUrl.indexOf("#");
    const base = hashIndex >= 0 ? sourceUrl.slice(0, hashIndex) : sourceUrl;
    const hash = hashIndex >= 0 ? sourceUrl.slice(hashIndex) : "";
    return `${base}${base.includes("?") ? "&" : "?"}country=${country}${hash}`;
}
