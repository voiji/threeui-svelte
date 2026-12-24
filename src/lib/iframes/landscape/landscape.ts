// Copied without changes from react-reference:src/shaders/landscape/LandscapeScene.tsx.
// Lines 3-14: the variants and their states. Only `export` is new on LANDSCAPE_STATES.
export const LANDSCAPE_VARIANTS = ["sunrise", "noon", "sunset", "night", "rain", "storm", "snow"] as const;
export type LandscapeVariant = (typeof LANDSCAPE_VARIANTS)[number];

export const LANDSCAPE_STATES: Record<LandscapeVariant, { time: string; weather: string; label: string }> = {
  sunrise: { time: "morning", weather: "clear", label: "sunrise" },
  noon: { time: "noon", weather: "clear", label: "noon" },
  sunset: { time: "sunset", weather: "clear", label: "sunset" },
  night: { time: "night", weather: "clear", label: "night" },
  rain: { time: "noon", weather: "rain", label: "rain" },
  storm: { time: "sunset", weather: "storm", label: "storm" },
  snow: { time: "noon", weather: "snow", label: "snow" },
};

/** Lines 29-34: the body of the React `frameSource` memo. */
export function buildLandscapeSource(sourceUrl: string, variant: LandscapeVariant): string {
    const state = LANDSCAPE_STATES[variant];
    const hashIndex = sourceUrl.indexOf("#");
    const base = hashIndex >= 0 ? sourceUrl.slice(0, hashIndex) : sourceUrl;
    const hash = hashIndex >= 0 ? sourceUrl.slice(hashIndex) : "";
    const separator = base.includes("?") ? "&" : "?";
    return `${base}${separator}variant=${variant}&time=${state.time}&weather=${state.weather}${hash}`;
}
