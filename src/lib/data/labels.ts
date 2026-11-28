import type { CategoryId, CertificationKind, ExperienceType } from '#lib/types.ts';

export const CATEGORIES: { id: CategoryId; label: string }[] = [
	{ id: 'web', label: 'Web development' },
	{ id: 'mobile', label: 'Mobile development' },
	{ id: 'desktop', label: 'Aplikasi desktop' },
	{ id: 'ml', label: 'Machine learning / AI' },
	{ id: 'game', label: 'Game' },
	{ id: 'research', label: 'Riset' },
	{ id: 'other', label: 'Lainnya' }
];

export const categoryLabel = (id: CategoryId) =>
	CATEGORIES.find((c) => c.id === id)?.label ?? 'Lainnya';

export const EXPERIENCE_TYPES: { id: ExperienceType; label: string }[] = [
	{ id: 'work', label: 'Kerja' },
	{ id: 'internship', label: 'Magang' },
	{ id: 'freelance', label: 'Freelance' },
	{ id: 'organization', label: 'Organisasi' },
	{ id: 'project', label: 'Project berbasis tim / klien' }
];

export const CERTIFICATION_KINDS: { id: CertificationKind; label: string }[] = [
	{ id: 'certification', label: 'Sertifikasi' },
	{ id: 'training', label: 'Pelatihan' },
	{ id: 'award', label: 'Penghargaan' },
	{ id: 'competition', label: 'Kompetisi' },
	{ id: 'academic', label: 'Prestasi akademik' }
];

export const labelOf = <T extends string>(list: { id: T; label: string }[], id: T) =>
	list.find((x) => x.id === id)?.label ?? id;
