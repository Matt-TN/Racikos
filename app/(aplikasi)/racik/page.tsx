import { redirect } from "next/navigation";
import gaya from "@/komponen/tampilan.module.css";
import { LayarFoto } from "@/komponen/layar-foto";
import { Profil } from "@/lib/kontrak";
import { buatKlienServer } from "@/lib/supabase/server";

// Layar 1: Foto bahan (PRD C3.4). Hanya bisa dibuka kalau profil sudah ada.
export default async function HalamanRacik() {
  const supabase = await buatKlienServer();
  // RLS hanya mengembalikan baris milik pengguna ini
  const { data: profil, error } = await supabase
    .from("profil")
    .select("alat, alat_lain, pantangan, pantangan_lain, bahan_dasar")
    .maybeSingle();

  if (error) {
    console.error("Gagal membaca profil:", error.code);
    return (
      <main className={gaya.halaman}>
        <p role="alert">Profil tidak bisa dibaca. Coba lagi sebentar lagi.</p>
      </main>
    );
  }

  if (!profil) redirect("/profil-awal");

  const valid = Profil.safeParse(profil);
  const bahanDasarProfil = valid.success ? valid.data.bahan_dasar : [];

  return <LayarFoto bahanDasarProfil={bahanDasarProfil} />;
}
