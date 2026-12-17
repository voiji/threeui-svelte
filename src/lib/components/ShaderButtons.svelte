<script lang="ts" module>
	import type { Component } from 'svelte';
	import {
		LEGACY_SHADER_BUTTON_VARIANTS,
		type LegacyShaderButtonVariant,
		type ShaderButtonVariant
	} from '../iframes/shader-buttons/variants.js';
	import StarPortal from '../neuform/effects/StarPortal.svelte';
	import type { IsolatedEffectComponentProps } from '../neuform/isolated.js';
	import IgnitionButton from './IgnitionButton.svelte';
	import InductionButton from './InductionButton.svelte';
	import PlasmaButton from './PlasmaButton.svelte';
	import TactileButton from './TactileButton.svelte';
	import ThinkingButton from './ThinkingButton.svelte';

	// ShaderButtons.tsx:24-43, without React.lazy.
	const SHADER_BUTTON_VARIANTS: Record<ShaderButtonVariant, Component<IsolatedEffectComponentProps>> = {
		'star-portal': StarPortal,
		'ignition-button': IgnitionButton,
		'induction-button': InductionButton,
		'plasma-button': PlasmaButton,
		'tactile-button': TactileButton,
		'thinking-button': ThinkingButton
	};
</script>

<script lang="ts">
	type Props = IsolatedEffectComponentProps & {
		variant?: ShaderButtonVariant | LegacyShaderButtonVariant;
	};

	let { variant = 'star-portal', ...props }: Props = $props();

	// ShaderButtons.tsx:46-48. React threw on an unknown name. The port shows the default variant.
	const resolved = $derived.by((): ShaderButtonVariant => {
		if (Object.hasOwn(LEGACY_SHADER_BUTTON_VARIANTS, variant)) {
			return LEGACY_SHADER_BUTTON_VARIANTS[variant as LegacyShaderButtonVariant];
		}
		if (Object.hasOwn(SHADER_BUTTON_VARIANTS, variant)) return variant as ShaderButtonVariant;
		return 'star-portal';
	});
	const Variant = $derived(SHADER_BUTTON_VARIANTS[resolved]);
</script>

<Variant {...props} />
