import { describe, expect, test } from 'vitest';
import * as root from '../../index.js';
import * as three from '../../three.js';

// ModernToggle and ShaderToggle are internal. Only SkeuomorphicToggleCollection (Task 8) uses them.
describe('the toggle companions', () => {
	test.each(['ModernToggle', 'ShaderToggle'])('%s is not exported by the root or three entry', (name) => {
		expect(name in root).toBe(false);
		expect(name in three).toBe(false);
	});
});
