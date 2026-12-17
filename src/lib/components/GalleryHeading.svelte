<script lang="ts">
	import {
		EFFECTS,
		GALLERY_HEADING_DEFAULTS,
		GALLERY_HEADING_FONTS,
		GALLERY_HEADING_VARIANTS,
		GALLERY_HEADING_WEIGHTS,
		clamp,
		transformGalleryHeadingSource,
		type EffectDefinition,
		type GalleryHeadingFont,
		type GalleryHeadingVariant,
		type GalleryHeadingWeight,
		type IsolatedEffectComponentProps
	} from '../neuform/isolated.js';
	import NeuformIsolatedEffect from '../neuform/NeuformIsolatedEffect.svelte';

	type Props = IsolatedEffectComponentProps & {
		variant?: GalleryHeadingVariant;
		font?: GalleryHeadingFont;
		weight?: GalleryHeadingWeight;
		headlineSize?: number;
	};

	let {
		variant = GALLERY_HEADING_DEFAULTS.variant,
		font,
		weight,
		headlineSize,
		...props
	}: Props = $props();

	const configuration = $derived(
		GALLERY_HEADING_VARIANTS[variant] ?? GALLERY_HEADING_VARIANTS[GALLERY_HEADING_DEFAULTS.variant]
	);

	const definition = $derived<EffectDefinition>({
		...EFFECTS.galleryHeading,
		title: `${configuration.title} canvas animation`,
		transformSource: (source, mode) => transformGalleryHeadingSource(source, mode, configuration)
	});

	// Typography goes by message. A rebuilt page would paint every tile again and restart the
	// ring. A prop that is not set keeps the typography of its gallery, not a global default.
	const runtime = $derived.by(() => {
		const type = configuration.type;
		const resolvedWeight =
			weight && GALLERY_HEADING_WEIGHTS.includes(weight) ? weight : type.weight;
		return {
			font: (font && GALLERY_HEADING_FONTS[font]) ?? GALLERY_HEADING_FONTS[type.font],
			weight: resolvedWeight,
			headlineSize: clamp(headlineSize ?? type.headlineSize, 0.6, 1.8)
		};
	});
</script>

<NeuformIsolatedEffect {...props} {definition} {runtime} trackPointerHover />
