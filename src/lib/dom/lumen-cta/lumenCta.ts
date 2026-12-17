// LumenCta.tsx:1-37. Plan 3d Task 3 lists each edit.
import type { HTMLAttributes, MouseEventHandler } from "svelte/elements";

export type LumenCtaVariant = "primary" | "ghost";
export type LumenCtaMode = "light" | "dark";

/** The props that `splitProps` reads from `LUMEN_CTA_DEFAULTS`. */
export type LumenCtaOptions = {
  variant: LumenCtaVariant;
  mode: LumenCtaMode;
  label: string;
  ring: boolean;
  hue: number;
  saturation: number;
  brightness: number;
};

/** The React props, with `class` for `className`, `onclick` for `onClick`, and the root attributes. */
export type LumenCtaProps = Partial<LumenCtaOptions> & {
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onclick?: MouseEventHandler<HTMLButtonElement>;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof LumenCtaOptions | "onclick">;

export const LUMEN_CTA_DEFAULTS = {
  variant: "primary",
  mode: "dark",
  label: "Get your card",
  ring: true,
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const satisfies Required<
  Pick<LumenCtaProps, "variant" | "mode" | "label" | "ring" | "hue" | "saturation" | "brightness">
>;

export function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}
