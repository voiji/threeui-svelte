// GlassToggle.tsx:7-32. Plan 3e Task 6 lists each edit.
import type { HTMLAttributes } from "svelte/elements";

import type { ToggleModePreference } from "./toggleMode.svelte.js";

/** The props that `splitProps` reads from `GLASS_TOGGLE_DEFAULTS`. */
export type GlassToggleOptions = {
  mode: ToggleModePreference;
  defaultOn: boolean;
  label: string;
  speed: number;
  size: number;
  opacity: number;
  hue: number;
  saturation: number;
  brightness: number;
};

/** The React props, with `class` for `className` and the root attributes. */
export type GlassToggleProps = Partial<GlassToggleOptions> & {
  onChange?: (on: boolean) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof GlassToggleOptions>;

export const GLASS_TOGGLE_DEFAULTS = {
  mode: "auto" as ToggleModePreference,
  defaultOn: true,
  label: "Live Sync",
  speed: 1,
  size: 1,
  opacity: 1,
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const;
