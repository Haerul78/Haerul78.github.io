# Profil / CV — Haerul Rahman Nuryadin

Website CV & portfolio statis (SvelteKit + Tailwind CSS 4 + GSAP + three.js + cannon-es).
Data project digabung dari `src/lib/content/projects.json` dan GitHub API saat build.

Online: **https://haerul78.github.io**

## Mengubah isi (tanpa koding)

1. Jalankan `bun run dev`, lalu buka **http://localhost:5173/admin**
2. Edit lewat tab:

| Tab                     | Isi                                                           | File                                    |
| ----------------------- | ------------------------------------------------------------- | --------------------------------------- |
| Project                 | Status repo, urutan, kategori, cover, galeri, studi kasus     | `projects.json`                         |
| Profil & CV             | Nama, intro, fokus, bio, arah karier, kontak, sosmed, file CV | `profile.json`                          |
| Skill                   | Skill utama & kategori skill                                  | `skills.json`                           |
| Pengalaman              | Kerja, magang, freelance, organisasi                          | `experience.json`                       |
| Pendidikan & Sertifikat | Pendidikan, sertifikat, pelatihan, penghargaan, kompetisi     | `education.json`, `certifications.json` |
| Perjalanan              | Timeline perkembangan teknis                                  | `journey.json`                          |
| 3D                      | Model `.glb` hero, playground keycap                          | `profile.json`                          |

3. Klik **Simpan** (Ctrl+S) untuk melihat hasilnya di website lokal, lalu **Publish** supaya website online ikut berubah.

Semua file konten ada di `src/lib/content/`. Selama `bun run dev`, bagian yang belum diisi ditandai kotak **TODO**.
Kotak itu tidak pernah muncul di website online: bagian yang kosong (pengalaman, sertifikat, studi kasus, dll.) otomatis disembunyikan.

### Menambah project baru

1. Push repo-nya ke GitHub.
2. Di tab **Project**, klik **Pilihan** (tampil besar, disarankan 3–4) atau **Semua project** pada repo tersebut.
3. Klik **Edit**: pilih kategori, isi ringkasan, teknologi, cover/galeri, dan studi kasus (masalah, solusi, fitur, peran, hasil).
4. Simpan → Publish.

Tidak perlu mengubah komponen apa pun: kartu, filter kategori, "Muat lebih banyak", dan halaman detail
(`/projects/<nama-repo>`) dibuat otomatis. Jumlah commit dan kontributor diambil dari GitHub.

### Mengganti CV (PDF)

Tab **Profil & CV** → **File CV (PDF)** → pilih file. File disimpan sebagai `static/cv/cv.pdf`
(atau taruh manual di lokasi itu dan isi `"cvUrl": "/cv/cv.pdf"` di `profile.json`).
Tombol **Download CV** hanya muncul kalau file tersebut benar-benar ada saat build.

### Model 3D dari Blender

File → Export → glTF 2.0 → format **glTF Binary (.glb)**. Usahakan di bawah ~5 MB, lalu unggah lewat tab 3D.

## Struktur

```
src/lib/content/      Data (JSON) yang diedit lewat admin
src/lib/data/         Modul TypeScript yang membaca data + label kategori
src/lib/server/       Penggabungan data + GitHub API (hanya saat build)
src/lib/components/   Komponen UI (Hero, About, Skills, ProjectCard, AllProjects, Resume, ...)
src/lib/three/        Scene three.js (blob hero, playground keycap)
src/routes/(site)/    Halaman publik: beranda & detail project
src/routes/admin/     Panel admin (hanya aktif di dev)
scripts/              API admin (Vite plugin) & helper token GitHub
```

## Menjalankan

```sh
bun install
bun run dev      # development + admin
bun run check    # cek TypeScript
bun run lint     # Prettier + ESLint
bun run build    # hasil statis di folder build/
```

Tanpa token, GitHub API dibatasi 60 request/jam. Kalau GitHub CLI (`gh`) sudah login, tokennya dipakai otomatis. Atau set manual:

```powershell
$env:GITHUB_TOKEN = (gh auth token); bun run build
```

## Deploy

- Setiap push ke `main` otomatis di-build & di-deploy ke GitHub Pages (`.github/workflows/deploy.yml`).
- Website juga di-build ulang setiap hari supaya data GitHub tetap segar.
- Tombol **Publish** di admin hanya meng-commit `src/lib/content/`, `static/uploads/`, dan `static/cv/`.
