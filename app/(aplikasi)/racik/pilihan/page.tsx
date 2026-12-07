import { redirect } from "next/navigation";
import gaya from "@/komponen/layar-polos.module.css";
import { LayarPilihan } from "@/komponen/layar-pilihan";
import { buatKlienServer } from "@/lib/supabase/server";

// Proses meracik dan Layar 3: Pilihan menu (PRD C3.6, C3.7).
export default async function HalamanPilihanMenu() {
  const supabase = await buatKlienServer();
  const { data: profil, error } = await supabase.from("profil").select("user_id").maybeSingle();

  if (error) {
    console.error("Gagal membaca profil:", error.code);
    return (
      <main className={gaya.halaman}>
        <p role="alert">Profil tidak bisa dibaca. Coba lagi sebentar lagi.</p>
      </main>
    );
  }

  if (!profil) redirect("/profil-awal");

  return <LayarPilihan />;
}
