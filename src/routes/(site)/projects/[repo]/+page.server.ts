import { error } from '@sveltejs/kit';
import { featuredProjects } from '#lib/data/projects.ts';
import { getProjectDetail } from '#lib/server/github.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// Halaman detail dibuat untuk setiap project pilihan.
export const entries: EntryGenerator = () => featuredProjects.map((p) => ({ repo: p.repo }));

export const load: PageServerLoad = async ({ params }) => {
	const detail = await getProjectDetail(params.repo);
	if (!detail) error(404, 'Project ini tidak ada di daftar project pilihan.');
	return detail;
};
