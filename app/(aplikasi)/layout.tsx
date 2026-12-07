import { redirect } from "next/navigation";
import gaya from "@/komponen/layar-polos.module.css";
import { NavigasiBawah } from "@/komponen/navigasi-bawah";
import { ProviderSesiRacik } from "@/lib/klien/sesi-racik";
import { ambilIdPengguna } from "@/lib/supabase/server";

// Lapis kedua setelah proxy.ts. Layout tidak dijalankan ulang di setiap perpindahan halaman,
// jadi jangan mengandalkan cek ini saja.
export default async function LayoutAplikasi({ children }: { children: React.ReactNode }) {
  const idPengguna = await ambilIdPengguna();
  if (!idPengguna) redirect("/masuk");
  return (
    <ProviderSesiRacik pemilik={idPengguna}>
      <div className={gaya.wadahAplikasi}>
        {children}
        <NavigasiBawah />
      </div>
    </ProviderSesiRacik>
  );
}
