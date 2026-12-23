// A stand-in for `page` from $app/state in jsdom tests. Tests set `fakePage.url` and `fakePage.data`.
export const fakePage = $state({
	url: new URL('http://localhost/browse'),
	params: {} as Record<string, string>,
	route: { id: '/(site)/browse' as string | null },
	status: 200,
	error: null,
	data: {} as App.PageData,
	state: {},
	form: null
});
