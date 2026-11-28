import { cvPath } from '#lib/server/github.ts';
import type { LayoutServerLoad } from './$types';

// CV hanya ditautkan kalau file PDF-nya benar-benar ada di static/.
export const load: LayoutServerLoad = () => ({ cv: cvPath() });
