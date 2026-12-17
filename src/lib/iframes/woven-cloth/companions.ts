import atelierSource from "./sources/woven-cloth-atelier.html?raw";
import iridescentSource from "./sources/woven-cloth-iridescent.html?raw";
import washiSource from "./sources/woven-cloth-washi.html?raw";

export const WOVEN_CLOTH_VARIANTS = ["woven-cloth", "iridescent", "atelier", "washi"] as const;
export type WovenClothVariant = (typeof WOVEN_CLOTH_VARIANTS)[number];

/* "woven-cloth" is the packaged Neuform export, rendered by its own isolated
   host so the authored document stays exactly as supplied. The other three are
   complete first-party documents: each keeps the parent's Verlet sheet and its
   habit of printing the wordmark into the textile, and rebuilds the material,
   the construction and the light around a different cloth. */
export type CompanionDefinition = {
  title: string;
  background: string;
  source: string;
};

export const COMPANIONS: Record<Exclude<WovenClothVariant, "woven-cloth">, CompanionDefinition> = {
  iridescent: {
    title: "Woven Cloth iridescent silk",
    background: "#05060d",
    source: iridescentSource,
  },
  atelier: {
    title: "Woven Cloth atelier flag",
    background: "#12100d",
    source: atelierSource,
  },
  washi: {
    title: "Woven Cloth washi noren",
    background: "#0d0a07",
    source: washiSource,
  },
};
