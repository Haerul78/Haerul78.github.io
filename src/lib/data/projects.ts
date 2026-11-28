/** Daftar project dari src/lib/content/projects.json. Edit lewat /admin saat `bun run dev`. */
import data from '#lib/content/projects.json';
import type { ProjectsContent } from '#lib/types.ts';

export const projectsContent = data as ProjectsContent;
export const githubUsername = projectsContent.githubUsername;
