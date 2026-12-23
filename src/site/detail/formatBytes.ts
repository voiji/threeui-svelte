/** A size for people: whole bytes and kilobytes, and one decimal for less than 10 megabytes. */
export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	const kilobytes = Math.round(bytes / 1024);
	if (kilobytes < 1024) return `${kilobytes} KB`;
	const megabytes = bytes / 1024 / 1024;
	return `${megabytes < 9.95 ? megabytes.toFixed(1) : Math.round(megabytes)} MB`;
}
