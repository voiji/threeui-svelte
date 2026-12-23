import { createContext } from 'svelte';

/** The state of the shell that the layout, the sidebar, the search dialog and the tags share. */
export class Shell {
	searchOpen = $state(false);
	searchQuery = $state('');
	sidebarOpen = $state(false);

	/** Opens the search dialog. A tag click passes the tag as the query. */
	openSearch(query = '') {
		this.searchQuery = query;
		this.searchOpen = true;
	}

	closeSearch() {
		this.searchOpen = false;
	}

	toggleSidebar() {
		this.sidebarOpen = !this.sidebarOpen;
	}

	closeSidebar() {
		this.sidebarOpen = false;
	}
}

export const [getShell, setShell] = createContext<Shell>();
