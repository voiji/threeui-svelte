// AnimatedTopDock.tsx:4-50. Plan 3e Task 7 lists each edit.
import type { HTMLAttributes } from "svelte/elements";

export const ANIMATED_TOP_DOCK_VARIANTS = ["sable", "modern", "retro", "glass"] as const;
export type AnimatedTopDockVariant = (typeof ANIMATED_TOP_DOCK_VARIANTS)[number];

/** The props that `splitProps` reads from `ANIMATED_TOP_DOCK_DEFAULTS`. */
export type AnimatedTopDockOptions = {
  variant: AnimatedTopDockVariant;
  proximity: number;
  spring: number;
  damping: number;
  widthGrowth: number;
  heightGrowth: number;
  drop: number;
  /* retro field */
  pixelSize: number;
  speed: number;
  noise: number;
  levels: number;
  scanlines: number;
  /* glass field */
  particles: number;
  thickness: number;
  dispersion: number;
  specular: number;
  rim: number;
  drift: number;
};

/** The React props, with `class` for `className`, and the attributes of the root element. */
export type AnimatedTopDockProps = Partial<AnimatedTopDockOptions> &
  Omit<HTMLAttributes<HTMLDivElement>, keyof AnimatedTopDockOptions>;

export const ANIMATED_TOP_DOCK_DEFAULTS = {
  variant: "sable" as AnimatedTopDockVariant,
  proximity: 122,
  spring: 0.19,
  damping: 0.7,
  widthGrowth: 17,
  heightGrowth: 16,
  drop: 3.5,
  pixelSize: 4,
  speed: 1,
  noise: 1,
  levels: 7,
  scanlines: 0.32,
  particles: 22,
  thickness: 0.115,
  dispersion: 0.05,
  specular: 0.85,
  rim: 0.5,
  drift: 1,
} as const;
