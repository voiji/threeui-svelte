// See https://svelte.dev/docs/kit/types#app.d.ts
import type { AppRoute } from '#site/routes.js';
import type { RouteKind } from '#site/routePage.js';

declare global {
	namespace App {
		// Every page of the (site) group returns { route, kind } from its load. The shell reads them
		// from page.data. The /dev/ pages and the error page have neither.
		interface PageData {
			route?: AppRoute;
			kind?: RouteKind;
		}
	}
}

export {};
