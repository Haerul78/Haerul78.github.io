/**
 * Menggabungkan projects.json dengan data GitHub saat build (prerender).
 *
 * Tanpa token, GitHub membatasi 60 request/jam per IP. Di GitHub Actions token
 * bawaan dipakai otomatis; di komputer sendiri token dari `gh auth token` dipakai kalau ada.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { githubUsername, projectsContent } from '#lib/data/projects.ts';
import { profile } from '#lib/data/profile.ts';
import { skills } from '#lib/data/skills.ts';
import type {
	Activity,
	CategoryId,
	CoverTheme,
	LanguageShare,
	Project,
	ProjectEntry,
	Stat,
	TeamStats
} from '#lib/types.ts';
import { githubToken } from '../../../scripts/github-token.ts';

interface GhUser {
	avatar_url: string;
	html_url: string;
	public_repos: number;
	created_at: string;
}

interface GhRepo {
	id: number;
	name: string;
	description: string | null;
	html_url: string;
	homepage: string | null;
	language: string | null;
	stargazers_count: number;
	fork: boolean;
	has_pages: boolean;
	created_at: string;
	pushed_at: string;
	default_branch: string;
}

interface GhContributor {
	login: string;
	contributions: number;
}

const API = 'https://api.github.com';
const cache = new Map<string, Promise<unknown>>();

function gh<T>(apiPath: string, accept = 'application/vnd.github+json'): Promise<T | null> {
	const key = `${accept} ${apiPath}`;
	if (!cache.has(key)) {
		cache.set(
			key,
			(async () => {
				const headers: Record<string, string> = {
					Accept: accept,
					'X-GitHub-Api-Version': '2022-11-28',
					'User-Agent': 'portfolio-build'
				};
				const token = githubToken();
				if (token) headers.Authorization = `Bearer ${token}`;
				try {
					const res = await fetch(`${API}${apiPath}`, { headers });
					if (!res.ok) {
						if (res.status !== 404) console.warn(`[github] ${res.status} ${apiPath}`);
						return null;
					}
					return accept.includes('html') ? await res.text() : await res.json();
				} catch (err) {
					console.warn(`[github] gagal mengambil ${apiPath}:`, err);
					return null;
				}
			})()
		);
	}
	return cache.get(key) as Promise<T | null>;
}

const getUser = () => gh<GhUser>(`/users/${githubUsername}`);
const getRepos = async () =>
	(
		(await gh<GhRepo[]>(`/users/${githubUsername}/repos?per_page=100&sort=pushed&type=owner`)) ?? []
	).filter((r) => !r.fork);
const getLanguages = (repo: string) =>
	gh<Record<string, number>>(`/repos/${githubUsername}/${repo}/languages`);

const THEMES: CoverTheme[] = ['volt', 'ink', 'hot', 'fog', 'tang'];
const lc = (s: string) => s.toLowerCase();

function prettify(name: string) {
	return name
		.replace(/[-_]+/g, ' ')
		.replace(/\b\w/g, (c) => c.toUpperCase())
		.trim();
}

/** Tebakan kategori untuk repo yang belum diatur. Bisa diubah di admin. */
function guessCategory(language: string | null): CategoryId {
	switch (language) {
		case 'Kotlin':
		case 'Dart':
		case 'Swift':
			return 'mobile';
		case 'C#':
			return 'desktop';
		case 'Python':
		case 'Jupyter Notebook':
			return 'ml';
		case null:
			return 'other';
		default:
			return 'web';
	}
}

async function teamStats(repo: string): Promise<TeamStats | null> {
	const list = await gh<GhContributor[]>(
		`/repos/${githubUsername}/${repo}/contributors?per_page=100`
	);
	if (!list?.length) return null;
	return {
		contributors: list.length,
		myCommits: list.find((c) => lc(c.login) === lc(githubUsername))?.contributions ?? 0,
		totalCommits: list.reduce((sum, c) => sum + c.contributions, 0)
	};
}

async function toProject(
	entry: ProjectEntry,
	repo: GhRepo | undefined,
	index: number
): Promise<Project> {
	const title = entry.title || prettify(entry.repo);
	let tech = entry.tech?.filter(Boolean) ?? [];
	if (!tech.length) {
		const langs = await getLanguages(entry.repo);
		tech = Object.entries(langs ?? {})
			.sort((a, b) => b[1] - a[1])
			.slice(0, 4)
			.map(([name]) => name);
	}
	const demo =
		entry.demo ||
		repo?.homepage ||
		(repo?.has_pages ? `https://${lc(githubUsername)}.github.io/${repo.name}/` : '') ||
		null;

	return {
		repo: entry.repo,
		title,
		tagline: entry.tagline || title,
		category: entry.category || guessCategory(repo?.language ?? null),
		featured: entry.visibility === 'featured',
		description: entry.description || repo?.description || '',
		url: repo?.html_url ?? `https://github.com/${githubUsername}/${entry.repo}`,
		demo,
		language: repo?.language ?? null,
		tech,
		stars: repo?.stargazers_count ?? 0,
		createdAt: repo?.created_at ?? null,
		pushedAt: repo?.pushed_at ?? null,
		cover: entry.cover || null,
		theme: entry.theme || THEMES[index % THEMES.length],
		gallery: (entry.gallery ?? []).filter((g) => g.src),
		team: await teamStats(entry.repo),
		problem: entry.problem ?? '',
		solution: entry.solution ?? '',
		features: (entry.features ?? []).filter(Boolean),
		role: entry.role ?? '',
		process: entry.process ?? '',
		results: entry.results ?? ''
	};
}

/**
 * Semua project yang tampil (pilihan + arsip), urut sesuai projects.json.
 * Repo baru yang belum diatur ikut aturan `newRepos`.
 */
let projectsPromise: Promise<Project[]> | null = null;
export function getProjects(): Promise<Project[]> {
	projectsPromise ??= (async () => {
		const repos = await getRepos();
		const byName = new Map(repos.map((r) => [lc(r.name), r]));
		const known = new Set(projectsContent.items.map((i) => lc(i.repo)));

		const entries: ProjectEntry[] = projectsContent.items.filter((i) => i.visibility !== 'hidden');
		if (projectsContent.newRepos === 'archive') {
			for (const r of repos) {
				if (!known.has(lc(r.name))) entries.push({ repo: r.name, visibility: 'archive' });
			}
		}

		const list = await Promise.all(entries.map((e, i) => toProject(e, byName.get(lc(e.repo)), i)));
		// Repo yang sudah dihapus dari GitHub tidak ditampilkan (kecuali GitHub tidak bisa diakses).
		return list.filter((p) => byName.size === 0 || byName.has(lc(p.repo)));
	})();
	return projectsPromise;
}

/** Normalisasi nama teknologi untuk mencocokkan skill dengan project. */
const norm = (s: string) => lc(s).replace(/[^a-z0-9#+]/g, '');

/** URL file di folder static/, hanya kalau filenya benar-benar ada saat build. */
export function staticAsset(url: string): string | null {
	if (!url) return null;
	const file = path.join(process.cwd(), 'static', url.replace(/^\/+/, ''));
	return existsSync(file) ? url : null;
}

/** Path PDF CV hanya dipakai kalau filenya benar-benar ada di folder static. */
export const cvPath = () => staticAsset(profile.cvUrl);

/** Lokasi tetap aset hero "Retro CRT Workshop" (lihat README). */
export const WORKSHOP_MODEL = '/models/retro-workshop.glb';
export const WORKSHOP_FALLBACK = '/models/retro-workshop-fallback.webp';

export async function getSiteData() {
	const [user, repos, projects] = await Promise.all([getUser(), getRepos(), getProjects()]);
	const visibleNames = new Set(projects.map((p) => lc(p.repo)));

	const activity: Activity[] = repos
		.filter((r) => visibleNames.has(lc(r.name)))
		.sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
		.slice(0, 5)
		.map((r) => ({
			repo: r.name,
			hash: (r.id * 2654435761).toString(16).slice(-7),
			pushedAt: r.pushed_at
		}));

	// Bukti untuk tiap skill: project mana saja yang memakainya.
	const skillProjects: Record<string, string[]> = {};
	const allSkills = new Set([...skills.primary, ...skills.groups.flatMap((g) => g.items)]);
	for (const skill of allSkills) {
		const key = norm(skill);
		skillProjects[skill] = projects
			.filter(
				(p) => p.tech.some((t) => norm(t) === key) || (p.language && norm(p.language) === key)
			)
			.map((p) => p.title);
	}

	const languages = new Set(repos.map((r) => r.language).filter(Boolean));
	const since = user ? new Date(user.created_at).getFullYear() : null;
	const stats: Stat[] = [
		{ value: user?.public_repos ?? repos.length, label: 'Repo publik' },
		{ value: languages.size, label: 'Bahasa dipakai' },
		{
			value: since ? Math.max(1, new Date().getFullYear() - since) : 0,
			suffix: '+',
			label: 'Tahun di GitHub'
		},
		{ value: projects.length, label: 'Project ditampilkan' }
	].filter((s) => s.value > 0);

	return {
		avatar: user?.avatar_url ?? `https://github.com/${githubUsername}.png`,
		githubUrl: user?.html_url ?? `https://github.com/${githubUsername}`,
		cv: cvPath(),
		workshop: {
			model: staticAsset(WORKSHOP_MODEL),
			fallback: staticAsset(WORKSHOP_FALLBACK),
			// Layar kedua menampilkan screenshot asli project pilihan pertama yang punya cover.
			preview: (() => {
				const p = projects.find((x) => x.featured && x.cover);
				return p?.cover ? { src: p.cover, title: p.title } : null;
			})()
		},
		projects,
		activity,
		stats,
		skillProjects
	};
}

/** Ubah link relatif di README (gambar, file) jadi absolut ke GitHub. */
function absolutizeReadme(html: string, repo: string, branch: string) {
	const raw = `https://raw.githubusercontent.com/${githubUsername}/${repo}/${branch}/`;
	const blob = `https://github.com/${githubUsername}/${repo}/blob/${branch}/`;
	return (
		html
			// GitHub memberi prefix "user-content-" pada id heading; link "#..." butuh id aslinya.
			.replace(/\sid="user-content-/g, ' id="')
			.replace(/(<img[^>]*\ssrc=")(?!https?:|data:|\/\/)\.?\/?([^"]+)"/g, `$1${raw}$2"`)
			.replace(/(<a[^>]*\shref=")(?!https?:|mailto:|#|\/\/)\.?\/?([^"]+)"/g, `$1${blob}$2"`)
			.replace(/<img /g, '<img loading="lazy" ')
			// Turunkan level heading (h1 -> h3, dst.) supaya halaman tetap punya satu h1.
			.replace(/<(\/?)h([1-6])\b/g, (_, slash, n) => `<${slash}h${Math.min(6, Number(n) + 2)}`)
	);
}

export async function getProjectDetail(repoName: string) {
	const projects = await getProjects();
	const index = projects.findIndex((p) => lc(p.repo) === lc(repoName));
	if (index === -1) return null;
	const project = projects[index];

	const repos = await getRepos();
	const branch = repos.find((r) => r.name === project.repo)?.default_branch ?? 'main';

	const [langBytes, readme] = await Promise.all([
		getLanguages(project.repo),
		gh<string>(
			`/repos/${githubUsername}/${project.repo}/readme`,
			'application/vnd.github.html+json'
		)
	]);

	const total = Object.values(langBytes ?? {}).reduce((a, b) => a + b, 0);
	const languages: LanguageShare[] = Object.entries(langBytes ?? {})
		.map(([name, bytes]) => ({ name, percent: total ? (bytes / total) * 100 : 0 }))
		.sort((a, b) => b.percent - a.percent);

	return {
		project,
		languages,
		readme: readme ? absolutizeReadme(readme, project.repo, branch) : null,
		prev: projects[(index - 1 + projects.length) % projects.length],
		next: projects[(index + 1) % projects.length]
	};
}
