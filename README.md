# Racikos

Aplikasi web untuk mahasiswa BINUS yang tinggal di kos. Foto bahan yang ada, cek daftarnya, lalu dapatkan tiga resep satu porsi yang cocok dengan alat masak dan pantangan makananmu.

Prototype tugas akhir Intelligent Automation, Kelompok 1. Resep dibuat AI, lalu dicek dengan aturan alat, bahan, pantangan, dan kematangan. Kamus alergennya masih draf, jadi jangan diandalkan kalau kamu punya alergi.

## Menjalankan di laptop

Butuh Node.js 22.18 atau lebih baru.

1. `npm ci`
2. Salin `.env.example` menjadi `.env.local`, lalu isi sendiri nilainya. File ini tidak masuk Git.
3. `npm run dev`, lalu buka http://localhost:3000

| Perintah | Guna |
|---|---|
| `npm test` | Tes aturan dan kontrak, tanpa internet |
| `npm run build` | Cek build produksi |
| `npm run lint` | Cek gaya kode |
| `npm run cek-rls` | Cek bahwa pengguna tidak bisa membaca data pengguna lain (butuh dua akun uji, PRD B10.2) |

## Sebelum mengubah kode

Baca [PRD.md](PRD.md) untuk cakupan, kontrak, dan database, dan [AGENTS.md](AGENTS.md) untuk aturan kerja. Serah terima antaragen ada di [tugas/CATATAN.md](tugas/CATATAN.md).
