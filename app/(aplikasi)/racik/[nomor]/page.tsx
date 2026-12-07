import { redirect } from "next/navigation";
import gaya from "@/komponen/layar-polos.module.css";
import { LayarDetailResep } from "@/komponen/layar-detail-resep";
import { buatKlienServer } from "@/lib/supabase/server";

// Layar 4: Detail resep dan "Selesai masak" (PRD C3.8).
export default async function HalamanDetailResep({
  params,
}: {
  params: Promise<{ nomor: string }>;
}) {
  const { nomor } = await params;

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

  const nomorResep = /^[1-3]$/.test(nomor) ? Number(nomor) : null;

  return <LayarDetailResep nomorResep={nomorResep} />;
}
