// LaserCollection.tsx:3-10. The props type adds the attributes of the root element.
import type { BatchEffectComponentProps } from "../../neuform/batch.js";
import type { ThreeUILaserVariant } from "./laserVariantsRenderer.js";

export type LaserVariant = "matrix-field" | ThreeUILaserVariant;

export type LaserCollectionProps = Omit<BatchEffectComponentProps, "mode" | "gap" | "strokeWidth"> & {
  variant?: LaserVariant;
};
