import { redirect } from "next/navigation";
import gaya from "@/komponen/tampilan.module.css";
import { LayarCekBahan } from "@/komponen/layar-cek-bahan";
import { Profil } from "@/lib/kontrak";
import { buatKlienServer } from "@/lib/supabase/server";

// Layar 2: Cek bahan / HITL (PRD C3.5).
export default async function HalamanCekBahan() {
  const supabase = await buatKlienServer();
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

  return <LayarCekBahan bahanDasarProfil={bahanDasarProfil} />;
}
