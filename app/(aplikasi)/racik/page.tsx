import { redirect } from "next/navigation";
import { buatKlienServer } from "@/lib/supabase/server";

// Halaman sementara; Layar 1 dibuat di M4 (C3.4)
export default async function HalamanRacik() {
  const supabase = await buatKlienServer();
  // RLS hanya mengembalikan baris milik pengguna ini
  const { data: profil, error } = await supabase.from("profil").select("user_id").maybeSingle();
  if (error) {
    console.error("Gagal membaca profil:", error.code);
    return <main>Profil tidak bisa dibaca. Coba lagi sebentar lagi.</main>;
  }
  if (!profil) redirect("/profil-awal");
  return <main>Kamu sudah masuk. Halaman Racik sedang dibangun.</main>;
}
