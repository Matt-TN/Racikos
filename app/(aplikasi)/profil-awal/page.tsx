import { FormulirProfil } from "@/komponen/formulir-profil";
import gaya from "@/komponen/layar-polos.module.css";
import { Profil } from "@/lib/kontrak";
import { buatKlienServer } from "@/lib/supabase/server";

// Profil awal setelah daftar atau kalau profil belum diisi (PRD C3.3).
export default async function HalamanProfilAwal() {
  const supabase = await buatKlienServer();
  const { data, error } = await supabase
    .from("profil")
    .select("alat, pantangan, bahan_dasar")
    .maybeSingle();

  // Formulir kosong bisa menimpa pantangan yang sudah tersimpan, jadi jangan ditampilkan kalau gagal membaca
  if (error) {
    console.error("Gagal membaca profil:", error.code);
    return (
      <main className={gaya.halaman}>
        <p role="alert">Profil tidak bisa dibaca. Coba lagi sebentar lagi.</p>
      </main>
    );
  }

  const cek = data ? Profil.safeParse(data) : null;
  const profilAwal = cek?.success ? cek.data : null;

  return (
    <main className={`${gaya.halaman} ${gaya.halamanTanpaNav}`}>
      <header className={gaya.bagian}>
        <h1 className={gaya.judul}>Profil kos kamu</h1>
        <p>
          Pilih alat masak, pantangan, dan bahan dasar yang kamu punya supaya resep yang keluar
          sesuai kondisi kosmu.
        </p>
      </header>
      <FormulirProfil profilAwal={profilAwal} mode="awal" />
    </main>
  );
}
