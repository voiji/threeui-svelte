<script lang="ts">
	import {
		RECTANGLE_BUTTON_VARIANTS,
		rectangleButtonProps,
		resolveRectangleButtonVariant,
		type RectangleButtonsProps
	} from '../dom/rectangle-buttons/collection.js';

	// RectangleButtons.tsx:650
	let { variant = 'dark-pill', ...props }: RectangleButtonsProps = $props();

	// An unknown name, toString included, shows the default variant.
	const safeVariant = $derived(resolveRectangleButtonVariant(variant));
	const Variant = $derived(RECTANGLE_BUTTON_VARIANTS[safeVariant]);
	const variantProps = $derived(rectangleButtonProps(safeVariant, props));
</script>

<Variant {...variantProps} />
