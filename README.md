# Profil / CV — Haerul Rahman Nuryadin

Website CV statis (SvelteKit + Tailwind CSS 4 + GSAP + three.js + cannon-es). Data project diambil langsung dari GitHub API saat build.

## Mengubah isi (tanpa koding)

1. Jalankan `bun run dev`
2. Buka **http://localhost:5173/admin**
3. Tab **Project**: tentukan tiap repo GitHub jadi *Pilihan* (tampil besar + halaman detail), *Arsip* (daftar kecil), atau *Sembunyi*. Urutkan, ubah judul/tagline/warna cover, unggah gambar cover.
4. Tab **Profil & CV**: nama, intro, kontak, sosmed, skill, perjalanan, file CV (PDF).
5. Tab **3D**: ganti blob hero dengan model `.glb` dari Blender, atur playground keycap.
6. Klik **Simpan** (atau Ctrl+S). Data tersimpan di `src/lib/content/*.json`, file unggahan di `static/uploads/`.

Panel admin hanya hidup di mode dev, jadi tidak ikut ter-publish. Setelah menyimpan, build & deploy ulang.

### Model 3D dari Blender

File → Export → glTF 2.0 → format **glTF Binary (.glb)**. Usahakan di bawah ~5 MB (pakai Decimate modifier / kompres tekstur kalau besar), lalu unggah lewat tab 3D.

## Menjalankan

```sh
bun install
bun run dev      # development
bun run build    # hasil statis di folder build/
```

Tanpa token, GitHub API dibatasi 60 request/jam. Kalau GitHub CLI (`gh`) sudah login, tokennya dipakai otomatis. Atau set manual:

```powershell
$env:GITHUB_TOKEN = (gh auth token); bun run build
```

## Online (GitHub Pages)

Website online: **https://haerul78.github.io**

- Setiap push ke `main` otomatis di-build & di-deploy oleh GitHub Actions (`.github/workflows/deploy.yml`).
- Website juga di-build ulang setiap hari, jadi data dari GitHub (deskripsi, aktivitas, repo baru) tetap segar.
- Dari panel admin: klik **Publish** untuk menyimpan lalu commit & push isi `src/lib/content/` dan `static/uploads/`. Website online ter-update sekitar 1–2 menit kemudian.
