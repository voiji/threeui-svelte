import { loadRoute } from '#site/routePage.js';
import type { PageLoad } from './$types';

export const load: PageLoad = () => loadRoute('/installation', ['installation']);
