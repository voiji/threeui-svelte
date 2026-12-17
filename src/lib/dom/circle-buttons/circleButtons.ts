// CircleButtons.tsx:1-38. Plan 3d Task 2 lists each edit.
import type { HTMLAttributes, MouseEventHandler } from "svelte/elements";

export type CircleButtonVariant = "play" | "plus" | "mail";
export type CircleButtonMode = "light" | "dark";

/** The props that `splitProps` reads from `CIRCLE_BUTTON_DEFAULTS`. */
export type CircleButtonsOptions = {
  variant: CircleButtonVariant;
  mode: CircleButtonMode;
  hue: number;
  saturation: number;
  brightness: number;
};

/** The React props, with `class` for `className`, `onclick` for `onClick`, and the root attributes. */
export type CircleButtonsProps = Partial<CircleButtonsOptions> & {
  ariaLabel?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onclick?: MouseEventHandler<HTMLButtonElement>;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof CircleButtonsOptions | "onclick">;

export const CIRCLE_BUTTON_DEFAULTS = {
  variant: "play",
  mode: "dark",
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const satisfies Required<Pick<CircleButtonsProps, "variant" | "mode" | "hue" | "saturation" | "brightness">>;

export const LABELS: Record<CircleButtonVariant, string> = {
  play: "Play",
  plus: "Add",
  mail: "Send mail",
};

export function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}
