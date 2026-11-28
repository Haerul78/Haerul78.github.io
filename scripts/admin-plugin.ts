/**
 * API kecil untuk halaman /admin. Hanya aktif saat `bun run dev`
 * (apply: 'serve'), jadi tidak ikut ke website hasil build.
 *
 *   GET  /__admin/content   -> isi semua file di src/lib/content
 *   PUT  /__admin/content   -> simpan file konten yang dikirim
 *   POST /__admin/upload    -> simpan file ke static/uploads (atau lokasi tetap: CV, model 3D)
 *   GET  /__admin/assets    -> ukuran file model 3D & fallback (null = belum ada)
 *   GET  /__admin/repos     -> daftar repo GitHub (pakai token kalau ada)
 *   POST /__admin/publish   -> commit & push konten (memicu deploy GitHub Pages)
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';
import { githubToken } from './github-token.ts';

const FILES = {
	profile: 'src/lib/content/profile.json',
	projects: 'src/lib/content/projects.json',
	skills: 'src/lib/content/skills.json',
	experience: 'src/lib/content/experience.json',
	education: 'src/lib/content/education.json',
	certifications: 'src/lib/content/certifications.json',
	journey: 'src/lib/content/journey.json'
} as const;
const UPLOAD_DIR = 'static/uploads';
const ALLOWED_EXT = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif', 'svg', 'glb', 'pdf']);
const MAX_BYTES = 40 * 1024 * 1024;
/** Hanya folder ini yang ikut di-commit oleh tombol Publish. */
const PUBLISH_PATHS = ['src/lib/content', 'static/uploads', 'static/cv', 'static/models'];
/** Lokasi tetap aset hero 3D (lihat README). */
const WORKSHOP = {
	model: 'static/models/retro-workshop.glb',
	fallback: 'static/models/retro-workshop-fallback.webp'
};
const exec = promisify(execFile);

function readBody(req: IncomingMessage, limit = MAX_BYTES): Promise<Buffer> {
	return new Promise((resolve, reject) => {
		const chunks: Buffer[] = [];
		let size = 0;
		req.on('data', (chunk: Buffer) => {
			size += chunk.length;
			if (size > limit) {
				reject(new Error('File terlalu besar (maks 40 MB).'));
				req.destroy();
				return;
			}
			chunks.push(chunk);
		});
		req.on('end', () => resolve(Buffer.concat(chunks)));
		req.on('error', reject);
	});
}

function send(res: ServerResponse, status: number, body: unknown) {
	res.statusCode = status;
	res.setHeader('content-type', 'application/json; charset=utf-8');
	res.end(JSON.stringify(body));
}

function slug(name: string) {
	return (
		name
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 40) || 'file'
	);
}

export function adminPlugin(): Plugin {
	return {
		name: 'cv-admin',
		apply: 'serve',
		configureServer(server) {
			const root = server.config.root;
			const abs = (p: string) => path.join(root, p);

			server.middlewares.use('/__admin', async (req, res) => {
				try {
					// Header khusus memaksa browser melakukan preflight CORS, jadi situs lain
					// tidak bisa diam-diam mengirim request ke API ini.
					const site = req.headers['sec-fetch-site'];
					if (req.headers['x-cv-admin'] !== '1' || (site && site !== 'same-origin')) {
						return send(res, 403, { error: 'Ditolak.' });
					}

					const url = new URL(req.url ?? '/', 'http://localhost');

					if (url.pathname === '/content' && req.method === 'GET') {
						const entries = await Promise.all(
							Object.entries(FILES).map(async ([key, file]) => [
								key,
								JSON.parse(await readFile(abs(file), 'utf8'))
							])
						);
						return send(res, 200, Object.fromEntries(entries));
					}

					if (url.pathname === '/content' && req.method === 'PUT') {
						const body = JSON.parse((await readBody(req, 2 * 1024 * 1024)).toString('utf8'));
						for (const key of Object.keys(FILES) as (keyof typeof FILES)[]) {
							const value = body[key];
							if (value === undefined) continue;
							if (typeof value !== 'object' || value === null || Array.isArray(value)) {
								return send(res, 400, { error: `Format ${key} tidak valid.` });
							}
							await writeFile(abs(FILES[key]), JSON.stringify(value, null, '\t') + '\n', 'utf8');
						}
						return send(res, 200, { ok: true });
					}

					if (url.pathname === '/assets' && req.method === 'GET') {
						const info = async (file: string) => {
							try {
								return (await stat(abs(file))).size;
							} catch {
								return null;
							}
						};
						return send(res, 200, {
							model: await info(WORKSHOP.model),
							fallback: await info(WORKSHOP.fallback)
						});
					}

					if (url.pathname === '/repos' && req.method === 'GET') {
						const projects = JSON.parse(await readFile(abs(FILES.projects), 'utf8'));
						const headers: Record<string, string> = {
							Accept: 'application/vnd.github+json',
							'User-Agent': 'cv-admin'
						};
						const token = githubToken();
						if (token) headers.Authorization = `Bearer ${token}`;
						const gh = await fetch(
							`https://api.github.com/users/${encodeURIComponent(projects.githubUsername)}/repos?per_page=100&sort=pushed&type=owner`,
							{ headers }
						);
						if (!gh.ok) {
							const limited = gh.status === 403 || gh.status === 429;
							return send(res, gh.status, {
								error: limited
									? 'Batas request GitHub habis. Login GitHub CLI (gh auth login) atau set GITHUB_TOKEN, lalu restart dev server.'
									: `GitHub menjawab ${gh.status}.`
							});
						}
						return send(res, 200, await gh.json());
					}

					if (url.pathname === '/publish' && req.method === 'POST') {
						const git = async (...args: string[]) =>
							(await exec('git', args, { cwd: root, timeout: 60_000 })).stdout.trim();

						const changed = await git('status', '--porcelain', '--', ...PUBLISH_PATHS);
						if (!changed) {
							const ahead = await git('rev-list', '--count', '@{u}..HEAD').catch(() => '0');
							if (ahead === '0') {
								return send(res, 200, {
									ok: true,
									message: 'Tidak ada perubahan baru. Website online sudah versi terbaru.'
								});
							}
						} else {
							await git('add', '--', ...PUBLISH_PATHS);
							await git('commit', '-m', 'Update konten CV lewat admin', '--', ...PUBLISH_PATHS);
						}
						await git('push');
						const remote = await git('remote', 'get-url', 'origin').catch(() => '');
						const repo = remote.match(/github\.com[:/](.+?)(\.git)?$/)?.[1];
						return send(res, 200, {
							ok: true,
							message: 'Terkirim! Website online ter-update sekitar 1–2 menit lagi.',
							actionsUrl: repo ? `https://github.com/${repo}/actions` : null
						});
					}

					if (url.pathname === '/upload' && req.method === 'POST') {
						const original = url.searchParams.get('name') ?? '';
						const ext = path.extname(original).slice(1).toLowerCase();
						if (!ALLOWED_EXT.has(ext)) {
							return send(res, 400, {
								error: `Tipe file .${ext || '?'} tidak didukung. Pakai: ${[...ALLOWED_EXT].join(', ')}.`
							});
						}
						const data = await readBody(req);
						// Model 3D & gambar fallback hero selalu di lokasi tetap.
						const dest = url.searchParams.get('dest');
						if (dest === 'model' || dest === 'model-fallback') {
							const want = dest === 'model' ? 'glb' : 'webp';
							if (ext !== want) return send(res, 400, { error: `File harus berformat .${want}.` });
							await mkdir(abs('static/models'), { recursive: true });
							await writeFile(abs(WORKSHOP[dest === 'model' ? 'model' : 'fallback']), data);
							return send(res, 200, {
								path:
									'/' + WORKSHOP[dest === 'model' ? 'model' : 'fallback'].replace(/^static\//, '')
							});
						}
						// CV selalu disimpan di static/cv/cv.pdf supaya gampang diganti.
						if (url.searchParams.get('dest') === 'cv') {
							if (ext !== 'pdf') return send(res, 400, { error: 'CV harus berupa file PDF.' });
							await mkdir(abs('static/cv'), { recursive: true });
							await writeFile(abs('static/cv/cv.pdf'), data);
							return send(res, 200, { path: '/cv/cv.pdf' });
						}
						const name = `${slug(path.basename(original, path.extname(original)))}-${Date.now().toString(36)}.${ext}`;
						await mkdir(abs(UPLOAD_DIR), { recursive: true });
						await writeFile(path.join(abs(UPLOAD_DIR), name), data);
						return send(res, 200, { path: `/uploads/${name}` });
					}

					send(res, 404, { error: 'Tidak ditemukan.' });
				} catch (err) {
					send(res, 500, { error: err instanceof Error ? err.message : String(err) });
				}
			});
		}
	};
}
