/* ============================================================
 * Tipe data konten (src/lib/content/*.json) dan data hasil olahan.
 * ============================================================ */

export type CoverTheme = 'volt' | 'ink' | 'fog' | 'hot' | 'tang';
export type Visibility = 'featured' | 'archive' | 'hidden';
export type CategoryId = 'web' | 'mobile' | 'desktop' | 'ml' | 'game' | 'research' | 'other';

export interface GalleryImage {
	src: string;
	alt: string;
}

/** Satu project di projects.json. Hanya `repo` dan `visibility` yang wajib. */
export interface ProjectEntry {
	repo: string;
	visibility: Visibility;
	category?: CategoryId;
	title?: string;
	/** Kalimat pendek besar di cover. */
	tagline?: string;
	/** Ringkasan 1–2 kalimat (kartu & overview). Default: deskripsi repo GitHub. */
	description?: string;
	/** Teknologi yang dipakai. Default: bahasa dari GitHub. */
	tech?: string[];
	demo?: string;
	cover?: string;
	theme?: CoverTheme;
	gallery?: GalleryImage[];
	/* --- Studi kasus (halaman detail). Kosong = tidak tampil di website online. --- */
	problem?: string;
	solution?: string;
	features?: string[];
	role?: string;
	process?: string;
	results?: string;
}

export interface ProjectsContent {
	githubUsername: string;
	/** Status untuk repo yang belum pernah diatur di admin. */
	newRepos: 'archive' | 'hidden';
	items: ProjectEntry[];
}

export interface TeamStats {
	contributors: number;
	myCommits: number;
	totalCommits: number;
}

/** Project siap tampil (gabungan projects.json + data GitHub). */
export interface Project {
	repo: string;
	title: string;
	tagline: string;
	category: CategoryId;
	featured: boolean;
	description: string;
	url: string;
	demo: string | null;
	language: string | null;
	tech: string[];
	stars: number;
	createdAt: string | null;
	pushedAt: string | null;
	cover: string | null;
	theme: CoverTheme;
	gallery: GalleryImage[];
	team: TeamStats | null;
	problem: string;
	solution: string;
	features: string[];
	role: string;
	process: string;
	results: string;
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

export interface Social {
	label: string;
	url: string;
}

export interface Profile {
	name: string;
	initials: string;
	role: string;
	location: string;
	headline: string[];
	tag: string;
	intro: string;
	/** Minat & fokus teknis, tampil sebagai daftar pendek. */
	focus: string[];
	about: {
		title: string[];
		paragraphs: string[];
		/** Arah karier / jenis pekerjaan yang dicari. */
		careerGoal: string;
	};
	availability: string;
	email: string;
	/** Nomor WhatsApp format internasional tanpa + (mis. 6281234567890). */
	whatsapp: string;
	/** Path PDF CV, mis. /cv/cv.pdf (file di static/cv/cv.pdf). */
	cvUrl: string;
	siteUrl: string;
	socials: Social[];
	fun: {
		/** Path model .glb untuk blob di hero. Kosong = blob 3D bawaan. */
		heroModel: string;
		playground: boolean;
		keycaps: string[];
	};
}

export interface SkillGroup {
	id: string;
	label: string;
	items: string[];
}

export interface SkillsContent {
	/** Skill utama, ditonjolkan paling atas. */
	primary: string[];
	groups: SkillGroup[];
}

export type ExperienceType = 'work' | 'internship' | 'freelance' | 'organization' | 'project';

export interface Experience {
	organization: string;
	role: string;
	type: ExperienceType;
	period: string;
	location: string;
	url: string;
	responsibilities: string[];
	achievements: string[];
}

export interface Education {
	institution: string;
	program: string;
	period: string;
	achievements: string[];
	activities: string[];
}

export type CertificationKind = 'certification' | 'training' | 'award' | 'competition' | 'academic';

export interface Certification {
	title: string;
	issuer: string;
	kind: CertificationKind;
	date: string;
	url: string;
	description: string;
}

export interface JourneyStep {
	period: string;
	title: string;
	place: string;
	text: string;
}

export interface ListContent<T> {
	items: T[];
}
