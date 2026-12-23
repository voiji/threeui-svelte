import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Toast, TOAST_MILLISECONDS } from './toast.svelte.js';
import ToastMessage from './ToastMessage.svelte';

function setClipboard(clipboard: Partial<Clipboard> | undefined) {
	Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
}

describe('Toast', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('shows a message for 1600 ms', () => {
		const toast = new Toast();
		toast.notify('Copied');
		vi.advanceTimersByTime(1599);
		expect(toast.message).toBe('Copied');
		vi.advanceTimersByTime(1);
		expect(toast.message).toBe('');
	});

	it('restarts the time for a new message', () => {
		const toast = new Toast();
		toast.notify('First');
		vi.advanceTimersByTime(1000);
		toast.notify('Second');
		vi.advanceTimersByTime(1000);
		expect(toast.message).toBe('Second');
		vi.advanceTimersByTime(TOAST_MILLISECONDS - 1000);
		expect(toast.message).toBe('');
	});

	it('copies a text and shows the message', async () => {
		const writeText = vi.fn(() => Promise.resolve());
		setClipboard({ writeText });
		const toast = new Toast();
		await expect(toast.copy('npm install', 'Copied')).resolves.toBe(true);
		expect(writeText).toHaveBeenCalledExactlyOnceWith('npm install');
		expect(toast.message).toBe('Copied');
	});

	it('says that the copy failed if the browser refuses it', async () => {
		setClipboard({ writeText: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) });
		const toast = new Toast();
		await expect(toast.copy('text', 'Copied')).resolves.toBe(false);
		expect(toast.message).toBe('Copy failed');
	});

	it('says that the copy failed if the page has no clipboard', async () => {
		setClipboard(undefined);
		const toast = new Toast();
		await expect(toast.copy('text', 'Copied')).resolves.toBe(false);
		expect(toast.message).toBe('Copy failed');
	});

	it('announces the message in a status element that stays on the page', () => {
		const toast = new Toast();
		const app = mount(ToastMessage, { target: document.body, props: { toast } });
		flushSync();
		const status = document.querySelector('.toast')!;
		expect(status.getAttribute('role')).toBe('status');
		expect(status.classList.contains('show')).toBe(false);
		toast.notify('Copied');
		flushSync();
		expect(document.querySelector('.toast.show')).toBe(status);
		expect(status.textContent).toBe('Copied');
		vi.advanceTimersByTime(TOAST_MILLISECONDS);
		flushSync();
		expect(status.classList.contains('show')).toBe(false);
		expect(status.textContent).toBe('');
		unmount(app);
	});
});
