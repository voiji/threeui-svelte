import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { getReadyShader } from '../catalog/publicShaders.js';
import ShaderPreview from './ShaderPreview.svelte';

const loader = vi.hoisted(() => vi.fn());
vi.mock('../catalog/loaders.js', () => ({ COMPONENT_LOADERS: { 'predictive-arc': loader } }));

describe('the prerendered preview', () => {
	it('is the thumbnail, and the server loads no component', () => {
		const shader = getReadyShader('predictive-arc');
		const { body } = render(ShaderPreview, { props: { shader, variant: shader.variants![0], props: {} } });
		expect(body).toContain('class="preview-thumbnail"');
		expect(body).toContain(shader.variants![0].thumbnail);
		expect(body).not.toContain('preview-fps-meter');
		expect(loader).not.toHaveBeenCalled();
	});
});
