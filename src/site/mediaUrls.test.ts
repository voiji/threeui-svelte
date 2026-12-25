import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	DEFAULT_MEDIA_BASE_URL,
	fallbackToLocalMedia,
	isPublicMediaPath,
	localPublicMediaPath,
	resolvePublicMediaUrl,
	startResilientVideoPlayback
} from './mediaUrls.js';

// A local .env file must not change these results.
beforeEach(() => {
	vi.stubEnv('VITE_MEDIA_BASE_URL', '');
	vi.stubEnv('VITE_MEDIA_CACHE_NONCE', '');
});
afterEach(() => {
	vi.unstubAllEnvs();
});

describe('media paths', () => {
	it('knows the two public media folders', () => {
		expect(isPublicMediaPath('/thumbnails/a.jpg')).toBe(true);
		expect(isPublicMediaPath('/previews/a.webm')).toBe(true);
		expect(isPublicMediaPath('/fonts/a.woff2')).toBe(false);
		expect(isPublicMediaPath('https://threeui.com/thumbnails/a.jpg')).toBe(false);
		expect(isPublicMediaPath(undefined)).toBe(false);
	});

	it('serves a thumbnail from the site and a preview from the upstream host by default', () => {
		expect(DEFAULT_MEDIA_BASE_URL).toBe('https://threeui.com');
		expect(resolvePublicMediaUrl('/thumbnails/a.jpg')).toBe('/thumbnails/a.jpg');
		expect(resolvePublicMediaUrl('/previews/a.webm')).toBe('https://threeui.com/previews/a.webm');
	});

	it('reads the one setting VITE_MEDIA_BASE_URL', () => {
		vi.stubEnv('VITE_MEDIA_BASE_URL', 'https://env.example/');
		expect(resolvePublicMediaUrl('/thumbnails/a.jpg')).toBe('https://env.example/thumbnails/a.jpg');
		expect(localPublicMediaPath('https://env.example/previews/a.webm')).toBe('/previews/a.webm');
		vi.stubEnv('VITE_MEDIA_CACHE_NONCE', 'n1');
		expect(resolvePublicMediaUrl('/thumbnails/a.jpg')).toBe('https://env.example/thumbnails/a.jpg?cacheNonce=n1');
	});

	it('resolves a path against the base URL option and adds the cache nonce', () => {
		expect(resolvePublicMediaUrl('/previews/a.webm', { baseUrl: 'https://cdn.example/media/' })).toBe(
			'https://cdn.example/media/previews/a.webm'
		);
		expect(resolvePublicMediaUrl('/previews/a.webm', { baseUrl: 'https://cdn.example', cacheNonce: '7' })).toBe(
			'https://cdn.example/previews/a.webm?cacheNonce=7'
		);
	});

	it('keeps the local path for an empty base URL and leaves other values alone', () => {
		expect(resolvePublicMediaUrl('/thumbnails/a.jpg', { baseUrl: '' })).toBe('/thumbnails/a.jpg');
		expect(resolvePublicMediaUrl('/fonts/a.woff2')).toBe('/fonts/a.woff2');
	});

	it('turns a remote media URL back into its local path', () => {
		expect(localPublicMediaPath('https://threeui.com/thumbnails/a.jpg')).toBe('/thumbnails/a.jpg');
		expect(
			localPublicMediaPath('https://cdn.example/media/previews/a.webm', { baseUrl: 'https://cdn.example/media' })
		).toBe('/previews/a.webm');
		expect(localPublicMediaPath('/previews/a.webm')).toBe('/previews/a.webm');
		expect(localPublicMediaPath('https://other.example/a.jpg')).toBe('https://other.example/a.jpg');
	});
});

describe('fallbackToLocalMedia', () => {
	it('switches an image to the local path once', () => {
		const image = document.createElement('img');
		image.src = 'https://threeui.com/thumbnails/a.jpg';
		expect(fallbackToLocalMedia(image, '/thumbnails/a.jpg')).toBe(true);
		expect(image.getAttribute('src')).toBe('/thumbnails/a.jpg');
		expect(image.dataset.mediaFallback).toBe('local');
		expect(fallbackToLocalMedia(image, '/thumbnails/a.jpg')).toBe(false);
	});

	it('ignores a missing element and a path outside the media folders', () => {
		expect(fallbackToLocalMedia(null, '/thumbnails/a.jpg')).toBe(false);
		expect(fallbackToLocalMedia(document.createElement('img'), '/fonts/a.woff2')).toBe(false);
	});
});

describe('startResilientVideoPlayback', () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	function video() {
		const element = document.createElement('video');
		element.src = 'https://threeui.com/previews/a.webm';
		const play = vi.fn(() => Promise.resolve());
		element.play = play;
		element.load = vi.fn();
		element.pause = vi.fn();
		return { element, play };
	}

	it('plays at once and falls back to the local copy when no metadata arrives', () => {
		vi.useFakeTimers();
		const { element, play } = video();
		const stop = startResilientVideoPlayback(element, '/previews/a.webm');
		expect(play).toHaveBeenCalledTimes(1);
		expect(element.muted).toBe(true);
		vi.advanceTimersByTime(2_500);
		expect(element.getAttribute('src')).toBe('/previews/a.webm');
		expect(element.dataset.mediaFallback).toBe('local');
		stop();
		expect(element.hasAttribute('src')).toBe(false);
	});

	it('does not play while the document is hidden', () => {
		const { element, play } = video();
		const hidden = {
			visibilityState: 'hidden' as DocumentVisibilityState,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		};
		const stop = startResilientVideoPlayback(element, '/previews/a.webm', { document: hidden });
		expect(play).not.toHaveBeenCalled();
		expect(hidden.addEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
		stop();
		expect(hidden.removeEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
	});

	it('gives a no-op cleanup for a missing element', () => {
		expect(startResilientVideoPlayback(null, '/previews/a.webm')()).toBeUndefined();
	});
});
