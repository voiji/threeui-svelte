// ShaderToggle.tsx:6-36. Plan 3e Task 5 lists each edit.
import type { ClassValue, HTMLAttributes } from "svelte/elements";
import type { ToggleModePreference } from "./toggleMode.svelte.js";

/** The props that `splitProps` reads from `SHADER_TOGGLE_DEFAULTS`. */
export type ShaderToggleOptions = {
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

/**
 * The React props, with `class` for `className`, a string `style`, and the root attributes.
 * The root handles its own click and pointer events, so these three are not props.
 */
export type ShaderToggleProps = Partial<ShaderToggleOptions> & {
  onChange?: (on: boolean) => void;
  class?: ClassValue;
  style?: string;
} & Omit<
    HTMLAttributes<HTMLDivElement>,
    keyof ShaderToggleOptions | "class" | "style" | "onclick" | "onpointermove" | "onpointerleave"
  >;

export const SHADER_TOGGLE_DEFAULTS = {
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
