import Link from "next/link";
import { LogoRacikos } from "@/komponen/ilustrasi";
import gayaKomponen from "@/komponen/tampilan.module.css";
import gaya from "./privasi.module.css";

// Isi mengikuti PRD C3.2. Tanggal penghapusan data belum diputuskan (D6 nomor 8).
export default function HalamanPrivasi() {
  return (
    <div className={gaya.wadahPrivasi}>
      <header className={gayaKomponen.kepalaAtas}>
        <Link href="/" className={gayaKomponen.merk}>
          <span className={gayaKomponen.merkLencana} aria-hidden="true">
            <LogoRacikos className={gayaKomponen.merkIkon} />
          </span>
          <span className={gayaKomponen.merkNama}>Racikos</span>
        </Link>
        <Link href="/" className={gayaKomponen.tautanAksi}>
          Beranda
        </Link>
      </header>

      <main className={gaya.isi}>
        <h1 className={gayaKomponen.judulHalaman}>Pemberitahuan privasi</h1>
        <ul className={gaya.daftarPoin}>
          <li className={gaya.poin}>
            Akun memakai email dan kata sandi. Racikos tidak meminta nama atau nomor HP.
          </li>
          <li className={gaya.poin}>
            Profil, riwayat masak, rating, dan catatan uji disimpan di database Supabase milik
            proyek ini. Isinya hanya bisa dibaca pemilik akun dan tim Racikos, untuk keperluan uji
            coba tugas kuliah. Data ini akan dihapus, dan tanggalnya ditulis di halaman ini sebelum
            uji coba dimulai.
          </li>
          <li className={gaya.poin}>
            Foto dikirim ke server Racikos lalu ke Gemini milik Google untuk mengenali bahan.
            Racikos tidak menyimpan foto.
          </li>
          <li className={gaya.poin}>
            Pada kuota gratis, Google boleh memakai data ini untuk mengembangkan produknya, dan
            peninjau manusia bisa membacanya. Potret bahan saja, jangan isi kamar atau wajah.
          </li>
          <li className={gaya.poin}>
            Untuk membuat resep, daftar bahan, alat masak, pantangan, dan nama menu yang baru kamu
            masak dikirim ke Groq, tanpa foto dan tanpa email. Groq biasanya tidak menyimpan data
            ini, tetapi bisa mencatatnya sampai 30 hari untuk mengatasi gangguan atau
            penyalahgunaan. Resep yang jadi lalu dinilai Gemini milik Google sebelum ditampilkan.
          </li>
        </ul>
      </main>
    </div>
  );
}
