import { execSync } from 'node:child_process';

let cached: string | null | undefined;

/**
 * Token GitHub untuk menghindari batas 60 request/jam.
 * Urutan: env GITHUB_TOKEN, lalu `gh auth token` (kalau GitHub CLI terpasang & login).
 */
export function githubToken(): string | null {
	if (cached !== undefined) return cached;
	cached = process.env.GITHUB_TOKEN || null;
	if (!cached) {
		try {
			cached =
				execSync('gh auth token', { stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 })
					.toString()
					.trim() || null;
		} catch {
			cached = null;
		}
	}
	return cached;
}
