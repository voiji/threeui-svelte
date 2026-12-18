// ModernToggle.tsx:5-33. Plan 3e Task 5 lists each edit.
import type { ClassValue, HTMLAttributes } from "svelte/elements";
import type { ToggleModePreference } from "./toggleMode.svelte.js";

/** The props that `splitProps` reads from `MODERN_TOGGLE_DEFAULTS`. */
export type ModernToggleOptions = {
  mode: ToggleModePreference;
  defaultOn: boolean;
  label: string;
  size: number;
  opacity: number;
  hue: number;
  saturation: number;
  brightness: number;
};

/** The React props, with `class` for `className`, a string `style`, and the root attributes. */
export type ModernToggleProps = Partial<ModernToggleOptions> & {
  onChange?: (on: boolean) => void;
  class?: ClassValue;
  style?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof ModernToggleOptions | "class" | "style">;

export const MODERN_TOGGLE_DEFAULTS = {
  mode: "auto" as ToggleModePreference,
  defaultOn: true,
  label: "Live Sync",
  size: 1,
  opacity: 1,
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const;
