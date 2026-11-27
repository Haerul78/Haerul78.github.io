/**
 * Mengambil data dari GitHub API saat build (prerender).
 *
 * Tanpa token, GitHub membatasi 60 request/jam per IP. Itu cukup untuk
 * beberapa project, tapi kalau build sering gagal karena limit, jalankan
 * build dengan env GITHUB_TOKEN (di GitHub Actions sudah tersedia otomatis).
 * Di komputer sendiri, token dari `gh auth token` dipakai otomatis kalau ada.
 */
import { featuredProjects, githubUsername, projectsContent } from '#lib/data/projects.ts';
import { githubToken } from '../../../scripts/github-token.ts';
import type {
	Activity,
	ArchiveRepo,
	FeaturedProjectConfig,
	LanguageShare,
	Project,
	Stat
} from '#lib/types.ts';

interface GhUser {
	login: string;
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
	topics?: string[];
	stargazers_count: number;
	forks_count: number;
	fork: boolean;
	archived: boolean;
	has_pages: boolean;
	created_at: string;
	pushed_at: string;
	default_branch: string;
}

const API = 'https://api.github.com';
const cache = new Map<string, Promise<unknown>>();

function gh<T>(path: string, accept = 'application/vnd.github+json'): Promise<T | null> {
	const key = `${accept} ${path}`;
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
					const res = await fetch(`${API}${path}`, { headers });
					if (!res.ok) {
						if (res.status !== 404) console.warn(`[github] ${res.status} ${path}`);
						return null;
					}
					return accept.includes('html') ? await res.text() : await res.json();
				} catch (err) {
					console.warn(`[github] gagal mengambil ${path}:`, err);
					return null;
				}
			})()
		);
	}
	return cache.get(key) as Promise<T | null>;
}

const getUser = () => gh<GhUser>(`/users/${githubUsername}`);
const getRepos = () =>
	gh<GhRepo[]>(`/users/${githubUsername}/repos?per_page=100&sort=pushed&type=owner`);

function prettify(name: string) {
	return name
		.replace(/[-_]+/g, ' ')
		.replace(/\b\w/g, (c) => c.toUpperCase())
		.trim();
}

function demoUrl(config: FeaturedProjectConfig, repo: GhRepo | undefined) {
	if (config.demo) return config.demo;
	if (repo?.homepage) return repo.homepage;
	if (repo?.has_pages) return `https://${githubUsername.toLowerCase()}.github.io/${repo.name}/`;
	return null;
}

function toProject(config: FeaturedProjectConfig, repo: GhRepo | undefined): Project {
	const title = config.title || prettify(config.repo);
	return {
		repo: config.repo,
		title,
		tagline: config.tagline || title,
		category: config.category || repo?.language || 'Project',
		description:
			config.description || repo?.description || 'Deskripsi belum ditulis. Cek repo-nya di GitHub.',
		url: repo?.html_url ?? `https://github.com/${githubUsername}/${config.repo}`,
		demo: demoUrl(config, repo),
		language: repo?.language ?? null,
		topics: repo?.topics ?? [],
		stars: repo?.stargazers_count ?? 0,
		forks: repo?.forks_count ?? 0,
		createdAt: repo?.created_at ?? null,
		pushedAt: repo?.pushed_at ?? null,
		cover: config.cover || null,
		theme: config.theme || 'ink'
	};
}

export async function getFeaturedProjects(): Promise<Project[]> {
	const repos = (await getRepos()) ?? [];
	return featuredProjects.map((config) =>
		toProject(
			config,
			repos.find((r) => r.name.toLowerCase() === config.repo.toLowerCase())
		)
	);
}

export async function getHomeData() {
	const [user, repos] = await Promise.all([getUser(), getRepos()]);
	const own = (repos ?? []).filter((r) => !r.fork);
	const projects = await getFeaturedProjects();

	const lower = (names: string[]) => new Set(names.map((n) => n.toLowerCase()));
	const featuredNames = lower(projects.map((p) => p.repo));
	const archiveNames = lower(projectsContent.archive);
	const hiddenNames = lower(projectsContent.hidden);

	// Repo yang belum pernah diatur di admin ikut aturan `newRepos`.
	const inArchive = (name: string) => {
		const n = name.toLowerCase();
		if (featuredNames.has(n) || hiddenNames.has(n)) return false;
		return archiveNames.has(n) || projectsContent.newRepos === 'archive';
	};

	const archive: ArchiveRepo[] = own
		.filter((r) => inArchive(r.name))
		.map((r) => ({
			name: r.name,
			description: r.description,
			url: r.html_url,
			language: r.language,
			pushedAt: r.pushed_at
		}));

	// Terminal di hero hanya menampilkan repo yang memang kamu tampilkan.
	const visible = own.filter((r) => featuredNames.has(r.name.toLowerCase()) || inArchive(r.name));
	const activity: Activity[] = [...visible]
		.sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
		.slice(0, 5)
		.map((r) => ({
			repo: r.name,
			hash: (r.id * 2654435761).toString(16).slice(-7),
			pushedAt: r.pushed_at
		}));

	const list = own;
	const languages = new Set(list.map((r) => r.language).filter(Boolean));
	const since = user ? new Date(user.created_at).getFullYear() : null;

	const stats: Stat[] = [
		{ value: user?.public_repos ?? list.length, label: 'Repo publik' },
		{ value: languages.size, label: 'Bahasa dipakai' },
		{
			value: since ? Math.max(1, new Date().getFullYear() - since) : 0,
			suffix: '+',
			label: 'Tahun di GitHub'
		},
		{ value: projects.length, label: 'Project pilihan' }
	].filter((s) => s.value > 0);

	return {
		avatar: user?.avatar_url ?? `https://github.com/${githubUsername}.png`,
		githubUrl: user?.html_url ?? `https://github.com/${githubUsername}`,
		projects,
		archive,
		activity,
		stats
	};
}

/** Ubah link relatif di README (gambar, file) jadi absolut ke GitHub. */
function absolutizeReadme(html: string, repo: string, branch: string) {
	const raw = `https://raw.githubusercontent.com/${githubUsername}/${repo}/${branch}/`;
	const blob = `https://github.com/${githubUsername}/${repo}/blob/${branch}/`;
	return html
		// GitHub memberi prefix "user-content-" pada id heading; link "#..." butuh id aslinya.
		.replace(/\sid="user-content-/g, ' id="')
		.replace(/(<img[^>]*\ssrc=")(?!https?:|data:|\/\/)\.?\/?([^"]+)"/g, `$1${raw}$2"`)
		.replace(/(<a[^>]*\shref=")(?!https?:|mailto:|#|\/\/)\.?\/?([^"]+)"/g, `$1${blob}$2"`);
}

export async function getProjectDetail(repoName: string) {
	const projects = await getFeaturedProjects();
	const index = projects.findIndex((p) => p.repo.toLowerCase() === repoName.toLowerCase());
	if (index === -1) return null;
	const project = projects[index];

	const repos = (await getRepos()) ?? [];
	const branch = repos.find((r) => r.name === project.repo)?.default_branch ?? 'main';

	const [langBytes, readme] = await Promise.all([
		gh<Record<string, number>>(`/repos/${githubUsername}/${project.repo}/languages`),
		gh<string>(`/repos/${githubUsername}/${project.repo}/readme`, 'application/vnd.github.html+json')
	]);

	const total = Object.values(langBytes ?? {}).reduce((a, b) => a + b, 0);
	const languages: LanguageShare[] = Object.entries(langBytes ?? {})
		.map(([name, bytes]) => ({ name, percent: total ? (bytes / total) * 100 : 0 }))
		.sort((a, b) => b.percent - a.percent);

	return {
		project,
		languages,
		readme: readme ? absolutizeReadme(readme, project.repo, branch) : null,
		next: projects[(index + 1) % projects.length]
	};
}
