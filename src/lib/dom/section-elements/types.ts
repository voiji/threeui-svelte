// SectionElements.tsx:9-12 and :38. React took only className and style. The port takes every
// attribute of the root element, as the spec's public API rules say, so `class` and `style` are
// part of the attribute types.
import type { HTMLAttributes } from 'svelte/elements';

/** The React `SectionCompositionProps`, with `className` as `class`. */
export type SectionCompositionProps = Pick<HTMLAttributes<HTMLElement>, 'class' | 'style'>;

/** The two grounds of the dark glass button. Any other value goes to `data-mode` unchanged. */
export type DarkGlassButtonMode = 'light' | 'dark';

/** The root is a `<div>`. React had no click prop, so the port has none. */
export type DarkGlassButtonProps = HTMLAttributes<HTMLDivElement> & {
	mode?: DarkGlassButtonMode;
};

/** The root is a `<section>`. */
export type EditorialIntroSectionProps = HTMLAttributes<HTMLElement>;

/** The root is a `<footer>`. */
export type NewsletterFooterSectionProps = HTMLAttributes<HTMLElement>;
