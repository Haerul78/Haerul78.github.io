/**
 * Data CV diambil dari src/lib/content/profile.json.
 * Cara paling gampang mengubahnya: jalankan `bun run dev` lalu buka /admin.
 */
import data from '#lib/content/profile.json';
import type { Profile } from '#lib/types.ts';

export const profile: Profile = data;
