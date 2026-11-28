/** Data profil dari src/lib/content/profile.json. Edit lewat /admin saat `bun run dev`. */
import data from '#lib/content/profile.json';
import type { Profile } from '#lib/types.ts';

export const profile = data as Profile;
