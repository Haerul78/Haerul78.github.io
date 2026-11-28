import type {
	Certification,
	Education,
	Experience,
	JourneyStep,
	ListContent,
	Profile,
	ProjectsContent,
	SkillsContent
} from '#lib/types.ts';

const HEADERS = { 'x-cv-admin': '1' };

export interface Content {
	profile: Profile;
	projects: ProjectsContent;
	skills: SkillsContent;
	experience: ListContent<Experience>;
	education: ListContent<Education>;
	certifications: ListContent<Certification>;
	journey: ListContent<JourneyStep>;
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

export type UploadDest = 'cv' | 'model' | 'model-fallback';

/**
 * Tanpa `dest`: static/uploads/. `cv` -> static/cv/cv.pdf,
 * `model` -> static/models/retro-workshop.glb, `model-fallback` -> ...-fallback.webp.
 */
export async function uploadFile(file: File, dest?: UploadDest): Promise<string> {
	const params = new URLSearchParams({ name: file.name });
	if (dest) params.set('dest', dest);
	const res = await fetch(`/__admin/upload?${params}`, {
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

/** Textarea "satu baris = satu item" <-> array string. */
export const toLines = (list: string[] | undefined) => (list ?? []).join('\n');
export const fromLines = (text: string) =>
	text
		.split('\n')
		.map((s) => s.trim())
		.filter(Boolean);
export const fromCommas = (text: string) =>
	text
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);

/** Definisi kolom untuk ListEditor. */
export interface Field {
	key: string;
	label: string;
	type: 'text' | 'url' | 'textarea' | 'lines' | 'select';
	placeholder?: string;
	hint?: string;
	options?: { id: string; label: string }[];
	wide?: boolean;
}

/** Ukuran (byte) aset hero 3D di disk, null = belum ada. */
export async function workshopAssets(): Promise<{ model: number | null; fallback: number | null }> {
	return check(await fetch('/__admin/assets', { headers: HEADERS }));
}
