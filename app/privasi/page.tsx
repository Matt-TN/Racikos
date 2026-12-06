// Isi mengikuti PRD C3.2. Tanggal penghapusan data belum diputuskan (D6 nomor 8).
export default function HalamanPrivasi() {
  return (
    <main>
      <h1>Pemberitahuan privasi</h1>
      <p>Akun memakai email dan kata sandi. Racikos tidak meminta nama atau nomor HP.</p>
      <p>
        Profil, riwayat masak, rating, dan catatan uji disimpan di database Supabase milik proyek ini. Isinya hanya bisa
        dibaca pemilik akun dan tim Racikos, untuk keperluan uji coba tugas kuliah. Data ini akan dihapus, dan tanggalnya
        ditulis di halaman ini sebelum uji coba dimulai.
      </p>
      <p>
        Foto dikirim ke server Racikos lalu ke Gemini milik Google untuk mengenali bahan. Racikos tidak menyimpan foto.
      </p>
      <p>
        Pada kuota gratis, Google boleh memakai data ini untuk mengembangkan produknya, dan peninjau manusia bisa
        membacanya. Potret bahan saja, jangan isi kamar atau wajah.
      </p>
    </main>
  );
}
