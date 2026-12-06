// Klien Supabase untuk halaman server dan API route (panduan resmi @supabase/ssr).
// Memakai sesi pengguna dari cookie, jadi RLS tetap berlaku.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function buatKlienServer() {
  const toples = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => toples.getAll(),
        setAll(daftar) {
          try {
            daftar.forEach(({ name, value, options }) => toples.set(name, value, options));
          } catch {
            // Halaman server tidak boleh menulis cookie; proxy.ts yang memperbarui sesi
          }
        },
      },
    },
  );
}

// Id pengguna yang sedang masuk, atau null. Setiap API route kecuali /api/status wajib memanggil ini
// dan menjawab BELUM_MASUK kalau null (B8). getClaims memeriksa tanda tangan token;
// getSession hanya membaca cookie yang bisa dipalsukan, jadi jangan dipakai di server.
export async function ambilIdPengguna(): Promise<string | null> {
  const supabase = await buatKlienServer();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
}
