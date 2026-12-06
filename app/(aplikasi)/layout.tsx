import { redirect } from "next/navigation";
import { TombolKeluar } from "@/komponen/tombol-keluar";
import { ambilIdPengguna } from "@/lib/supabase/server";

// Lapis kedua setelah proxy.ts. Layout tidak dijalankan ulang di setiap perpindahan halaman,
// jadi jangan mengandalkan cek ini saja.
export default async function LayoutAplikasi({ children }: { children: React.ReactNode }) {
  if (!(await ambilIdPengguna())) redirect("/masuk");
  return (
    <>
      {children}
      <TombolKeluar />
    </>
  );
}
