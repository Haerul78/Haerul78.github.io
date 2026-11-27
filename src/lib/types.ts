export type CoverTheme = 'volt' | 'ink' | 'fog' | 'hot' | 'tang';

export interface FeaturedProjectConfig {
	/** Nama repo persis seperti di GitHub. */
	repo: string;
	/** Judul tampilan. Default: nama repo dirapikan. */
	title?: string;
	/** Kalimat pendek besar di cover. Default: judul. */
	tagline?: string;
	/** Teks kecil di bawah judul, mis. "Web app / CRM". Default: bahasa utama. */
	category?: string;
	/** Override deskripsi GitHub. */
	description?: string;
	/** Link demo. Default: homepage repo, atau GitHub Pages kalau aktif. */
	demo?: string;
	/** Gambar cover di /static. Kalau kosong pakai cover tipografi. */
	cover?: string;
	theme?: CoverTheme;
}

export interface Project {
	repo: string;
	title: string;
	tagline: string;
	category: string;
	description: string;
	url: string;
	demo: string | null;
	language: string | null;
	topics: string[];
	stars: number;
	forks: number;
	createdAt: string | null;
	pushedAt: string | null;
	cover: string | null;
	theme: CoverTheme;
}

export interface ArchiveRepo {
	name: string;
	description: string | null;
	url: string;
	language: string | null;
	pushedAt: string;
}

export interface Activity {
	repo: string;
	hash: string;
	pushedAt: string;
}

export interface Stat {
	value: number;
	suffix?: string;
	label: string;
}

export interface LanguageShare {
	name: string;
	percent: number;
}

export type RepoStatus = 'featured' | 'archive' | 'hidden';

export interface ProjectsContent {
	githubUsername: string;
	/** Status untuk repo yang belum pernah kamu atur di admin. */
	newRepos: 'archive' | 'hidden';
	featured: FeaturedProjectConfig[];
	/** Nama repo yang tampil di bagian Arsip. */
	archive: string[];
	/** Nama repo yang sengaja disembunyikan. */
	hidden: string[];
}

export interface Profile {
	name: string;
	initials: string;
	role: string;
	location: string;
	headline: string[];
	tag: string;
	intro: string;
	about: { title: string[]; text: string };
	availability: string;
	email: string;
	phone: string;
	cvUrl: string;
	socials: { label: string; url: string }[];
	skills: { group: string; items: string[] }[];
	journey: { period: string; title: string; place: string; text: string }[];
	fun: {
		/** Path model .glb (mis. hasil export Blender) untuk hero. Kosong = blob 3D bawaan. */
		heroModel: string;
		/** Tampilkan bagian playground keycap 3D. */
		playground: boolean;
		/** Tulisan di tiap keycap. */
		keycaps: string[];
	};
}
