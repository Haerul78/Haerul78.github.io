import type { Profile, ProjectsContent } from '#lib/types.ts';

const HEADERS = { 'x-cv-admin': '1' };

export interface Content {
	profile: Profile;
	projects: ProjectsContent;
}

export interface GhRepoLite {
	name: string;
	description: string | null;
	language: string | null;
	pushed_at: string;
	fork: boolean;
	html_url: string;
}

async function check(res: Response) {
	if (res.ok) return res.json();
	let message = `${res.status} ${res.statusText}`;
	try {
		message = (await res.json()).error ?? message;
	} catch {
		/* bukan JSON */
	}
	throw new Error(message);
}

export async function loadContent(): Promise<Content> {
	return check(await fetch('/__admin/content', { headers: HEADERS }));
}

export async function saveContent(content: Content): Promise<void> {
	await check(
		await fetch('/__admin/content', {
			method: 'PUT',
			headers: { ...HEADERS, 'content-type': 'application/json' },
			body: JSON.stringify(content)
		})
	);
}

export async function publishContent(): Promise<{ message: string; actionsUrl: string | null }> {
	return check(await fetch('/__admin/publish', { method: 'POST', headers: HEADERS }));
}

export async function uploadFile(file: File): Promise<string> {
	const res = await fetch(`/__admin/upload?name=${encodeURIComponent(file.name)}`, {
		method: 'POST',
		headers: HEADERS,
		body: file
	});
	return (await check(res)).path;
}

export async function fetchRepos(): Promise<GhRepoLite[]> {
	const repos: GhRepoLite[] = await check(await fetch('/__admin/repos', { headers: HEADERS }));
	return repos.filter((r) => !r.fork);
}
