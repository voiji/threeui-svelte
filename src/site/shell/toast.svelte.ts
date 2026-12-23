/** The time that a message stays on the page. */
export const TOAST_MILLISECONDS = 1600;

/** The short message at the bottom of a page. A page makes one, and its parts share it. */
export class Toast {
	message = $state('');
	#timer: ReturnType<typeof setTimeout> | undefined;

	/** Shows the message. A new message restarts the time. */
	notify(message: string): void {
		clearTimeout(this.#timer);
		this.message = message;
		this.#timer = setTimeout(() => (this.message = ''), TOAST_MILLISECONDS);
	}

	/** Copies the text and shows the message. If the browser refuses the clipboard, it gives false. */
	async copy(text: string, message: string): Promise<boolean> {
		try {
			// A page without HTTPS has no navigator.clipboard, so this line can throw at once.
			await navigator.clipboard.writeText(text);
		} catch {
			this.notify('Copy failed');
			return false;
		}
		this.notify(message);
		return true;
	}
}
