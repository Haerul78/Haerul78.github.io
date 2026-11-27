/**
 * Pilihan project diambil dari src/lib/content/projects.json.
 * Cara paling gampang mengubahnya: jalankan `bun run dev` lalu buka /admin.
 */
import data from '#lib/content/projects.json';
import type { ProjectsContent } from '#lib/types.ts';

export const projectsContent = data as ProjectsContent;
export const githubUsername = projectsContent.githubUsername;
export const featuredProjects = projectsContent.featured;
