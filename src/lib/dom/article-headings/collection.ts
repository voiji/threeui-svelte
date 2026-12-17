// TextAnimationCollection.tsx:1-49. The props types add the attributes of the root element.
import type { Component } from "svelte";
import AudioWordmark from "../../components/AudioWordmark.svelte";
import NeonTypography from "../../components/NeonTypography.svelte";
import ParticleWordmark from "../../components/ParticleWordmark.svelte";
import ThreeUIIntro from "../../components/ThreeUIIntro.svelte";
import type { CraftEffectComponentProps } from "../../neuform/craft.js";
import type { IsolatedEffectComponentProps } from "../../neuform/isolated.js";
import ArticleHeadings from "./ArticleHeadings.svelte";
import type { ArticleHeadingsProps } from "./articleHeadings.js";

export type TextAnimationVariant =
  | "article-headings"
  | "neon-sign"
  | "threeui-intro"
  | "particle-wordmark"
  | "audio-wordmark";

type ArticleHeadingsVariantProps = ArticleHeadingsProps & {
  variant?: "article-headings";
};

type NeonTypographyVariantProps = CraftEffectComponentProps & {
  variant: "neon-sign";
};

type IsolatedTextVariantProps = IsolatedEffectComponentProps & {
  variant: "threeui-intro" | "particle-wordmark" | "audio-wordmark";
};

export type TextAnimationCollectionProps =
  | ArticleHeadingsVariantProps
  | NeonTypographyVariantProps
  | IsolatedTextVariantProps;

// Static imports replace the five React.lazy imports of lines 31-49.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TEXT_ANIMATION_VARIANTS: Record<TextAnimationVariant, Component<any>> = {
  "article-headings": ArticleHeadings,
  "neon-sign": NeonTypography,
  "threeui-intro": ThreeUIIntro,
  "particle-wordmark": ParticleWordmark,
  "audio-wordmark": AudioWordmark,
};
