// ArticleHeadings.tsx:4-21. React took no HTML attributes, so its props type had only the
// options and `className`. The port adds the attributes of the root element, `class` included.
import type { HTMLAttributes } from "svelte/elements";

export type ArticleHeadingsOptions = {
  mode: "dark" | "light";
  duration: number;
  stagger: number;
  scrambleLength: number;
  preserveChance: number;
  tailChance: number;
};

export type ArticleHeadingsProps = Partial<ArticleHeadingsOptions> &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ArticleHeadingsOptions>;

export const ARTICLE_HEADINGS_DEFAULTS = {
  mode: "dark",
  duration: 560,
  stagger: 140,
  scrambleLength: 10,
  preserveChance: 0.3,
  tailChance: 0.18,
} as const;
