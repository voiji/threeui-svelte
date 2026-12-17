import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import { observeVisibility } from './observeVisibility.js';

describe('observeVisibility', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('reports false when the element leaves the viewport and true when it returns', () => {
		const onChange = vi.fn();
		observeVisibility(document.createElement('div'), onChange);
		const observer = FakeIntersectionObserver.instances[0];

		observer.emit(false);
		observer.emit(true);

		expect(onChange.mock.calls).toEqual([[false], [true]]);
	});

	test('does not report a value that did not change', () => {
		const onChange = vi.fn();
		observeVisibility(document.createElement('div'), onChange);

		FakeIntersectionObserver.instances[0].emit(true);
		FakeIntersectionObserver.instances[0].emit(true);

		expect(onChange).not.toHaveBeenCalled();
	});

	test('uses the last entry when one callback batches several entries', () => {
		const onChange = vi.fn();
		const element = document.createElement('div');
		observeVisibility(element, onChange);

		FakeIntersectionObserver.instances[0].callback([
			{ isIntersecting: false, target: element },
			{ isIntersecting: true, target: element }
		]);

		expect(onChange).not.toHaveBeenCalled();
	});

	test('reports false while the document is hidden', () => {
		const onChange = vi.fn();
		observeVisibility(document.createElement('div'), onChange);

		setDocumentHidden(true);
		setDocumentHidden(false);

		expect(onChange.mock.calls).toEqual([[false], [true]]);
	});

	test('passes the root margin to IntersectionObserver', () => {
		observeVisibility(document.createElement('div'), vi.fn(), { rootMargin: '80px' });

		expect(FakeIntersectionObserver.instances[0].options).toEqual({ rootMargin: '80px' });
	});

	test('stops observing after cleanup', () => {
		const onChange = vi.fn();
		const stop = observeVisibility(document.createElement('div'), onChange);

		stop();
		setDocumentHidden(true);

		expect(FakeIntersectionObserver.instances[0].disconnected).toBe(true);
		expect(onChange).not.toHaveBeenCalled();
	});
});
