import type { SyntaxLanguage } from '../code/language.js';
import { ENTRY_SOURCES, SOURCE_ASSETS, SOURCE_FILES } from './sources.generated.js';

export type SourceRole = 'component' | 'renderer' | 'page' | 'style' | 'support';

/** A text file that a component needs. */
export type SourceFile = {
	/** The repository path, such as src/lib/components/CrtBackground.svelte. */
	path: string;
	language: SyntaxLanguage;
	role: SourceRole;
	bytes: number;
	lines: number;
	sha256: string;
	/** The site path of a file in `static/`, such as /spark-badge.html. */
	url?: string;
};

/** A binary file that a component needs. */
export type SourceAsset = { path: string; mimeType: string; bytes: number; sha256: string };

const STATIC_FOLDER = 'static/';
const FILES: readonly SourceFile[] = SOURCE_FILES.map((file) =>
	file.path.startsWith(STATIC_FOLDER) ? { ...file, url: file.path.slice(STATIC_FOLDER.length - 1) } : file
);

/** The files and the assets of a visible entry. The component file is first. */
export function entrySources(id: string): { files: readonly SourceFile[]; assets: readonly SourceAsset[] } {
	const entry = ENTRY_SOURCES[id];
	if (!entry) throw new Error(`No source list for the entry ${id}`);
	return {
		files: entry.files.map((index) => FILES[index]),
		assets: entry.assets.map((index) => SOURCE_ASSETS[index])
	};
}
