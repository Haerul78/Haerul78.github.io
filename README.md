# Profil / CV — Haerul Rahman Nuryadin

Website CV & portfolio statis (SvelteKit + Tailwind CSS 4 + GSAP + three.js + cannon-es).
Data project digabung dari `src/lib/content/projects.json` dan GitHub API saat build.

Online: **https://haerul78.github.io**

## Mengubah isi (tanpa koding)

1. Jalankan `bun run dev`, lalu buka **http://localhost:5173/admin**
2. Edit lewat tab:

| Tab                     | Isi                                                                   | File                                    |
| ----------------------- | --------------------------------------------------------------------- | --------------------------------------- |
| Project                 | Status repo, urutan, kategori, cover, galeri, studi kasus             | `projects.json`                         |
| Profil & CV             | Nama, intro, fokus, bio, arah karier, kontak, sosmed, file CV         | `profile.json`                          |
| Skill                   | Skill utama & kategori skill                                          | `skills.json`                           |
| Pengalaman              | Kerja, magang, freelance, organisasi                                  | `experience.json`                       |
| Pendidikan & Sertifikat | Pendidikan, sertifikat, pelatihan, penghargaan, kompetisi             | `education.json`, `certifications.json` |
| Perjalanan              | Timeline perkembangan teknis                                          | `journey.json`                          |
| 3D                      | Model blob hero, model & fallback section Workshop, playground keycap | `profile.json`                          |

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

### Section Retro CRT Workshop (Blender)

Section Workshop (di bawah Skill, `src/lib/components/WorkshopSection.svelte`) memakai scene Threlte (three.js untuk Svelte) di `src/lib/components/3d/`. Hero tetap memakai blob 3D (`src/lib/three/hero.ts`).
**Selama model belum ada, yang tampil adalah placeholder sementara** dari bentuk sederhana
(`src/lib/three/crt/placeholder.ts`). Begitu file model ada, placeholder otomatis diganti.

| File                                         | Wajib      | Keterangan                                                                 |
| -------------------------------------------- | ---------- | -------------------------------------------------------------------------- |
| `static/models/retro-workshop.glb`           | ya         | Model komposisi CRT dari Blender                                           |
| `static/models/retro-workshop-fallback.webp` | disarankan | Gambar statis untuk tanpa-WebGL / hemat data (kalau kosong: ilustrasi SVG) |

Cara mengganti: unggah lewat **/admin → tab 3D**, atau taruh file manual di lokasi di atas, lalu build/Publish.
Keberadaan file dicek saat build, jadi website tidak pernah menautkan file yang tidak ada.

Syarat model Blender:

- Export: **File → Export → glTF 2.0**, format **glTF Binary (.glb)**, centang _Apply Modifiers_.
  Kompresi **Draco** atau **Meshopt** didukung (decoder dimuat otomatis).
- Ukuran: idealnya < 3 MB (maks ~6 MB). Tekstur maks 1024–2048 px, sebisanya WebP/KTX2.
  Total poligon ± 50–150 ribu segitiga.
- **Nama mesh layar** (mesh atau material diawali `Screen`):
  - `Screen_Main` → terminal dengan aktivitas GitHub asli
  - `Screen_Secondary` → screenshot project pilihan
  - `Screen_<apa saja>` → pola layar CRT
    Layar sebaiknya punya UV yang memenuhi area 0–1 (rasio ±4:3).
- Skala & posisi bebas: model otomatis dipusatkan, diskalakan, dan dasarnya diletakkan di "lantai";
  kamera membingkai ulang sesuai ukuran layar.
- Material: Principled BSDF (MeshStandardMaterial). Tidak perlu lampu/kamera di file (dipakai dari scene).
  Hindari shadow baked yang berat; bayangan kontak cukup digambar di tekstur.
- Gambar fallback: render dari Blender (atau screenshot scene) ±1200×1000 px, export WebP kualitas ±80.

Perilaku: desktop = interaktif (miring ±7° mengikuti kursor) + melayang; tablet/ponsel = resolusi lebih
rendah, tanpa interaksi pointer; `prefers-reduced-motion` = statis; tanpa WebGL / hemat data = gambar statis.

## Struktur

```
src/lib/content/      Data (JSON) yang diedit lewat admin
src/lib/data/         Modul TypeScript yang membaca data + label kategori
src/lib/server/       Penggabungan data + GitHub API (hanya saat build)
src/lib/components/   Komponen UI (Hero, About, Skills, ProjectCard, AllProjects, Resume, ...)
src/lib/components/3d/ Scene Threlte section Workshop (RetroWorkshop, CRTScene, CRTModel, lighting, fallback)
src/lib/three/        Kode three.js murni (blob hero, layar CRT, placeholder, playground keycap)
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
