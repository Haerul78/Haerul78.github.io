import { error } from '@sveltejs/kit';
import { getProjectDetail, getProjects } from '#lib/server/github.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// Halaman detail dibuat untuk SEMUA project yang tampil (pilihan + arsip).
export const entries: EntryGenerator = async () =>
	(await getProjects()).map((p) => ({ repo: p.repo }));

export const load: PageServerLoad = async ({ params }) => {
	const detail = await getProjectDetail(params.repo);
	if (!detail) error(404, 'Project ini tidak ditampilkan di portfolio.');
	return detail;
};
