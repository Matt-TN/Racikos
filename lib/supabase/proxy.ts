// Memperbarui cookie sesi Supabase dan menjaga halaman yang wajib masuk (panduan resmi @supabase/ssr).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Halaman lain otomatis wajib masuk, jadi halaman baru tidak bisa lupa dijaga
const HALAMAN_UMUM = ["/", "/masuk", "/privasi"];

export async function perbaruiSesi(request: NextRequest) {
  let jawaban = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(daftar, headers) {
          daftar.forEach(({ name, value }) => request.cookies.set(name, value));
          jawaban = NextResponse.next({ request });
          daftar.forEach(({ name, value, options }) => jawaban.cookies.set(name, value, options));
          // Header anti-cache, supaya cookie sesi tidak tersimpan di CDN dan terkirim ke orang lain
          Object.entries(headers).forEach(([nama, nilai]) => jawaban.headers.set(nama, nilai));
        },
      },
    },
  );

  // Jangan menaruh kode di antara createServerClient dan getClaims (peringatan panduan resmi)
  const { data } = await supabase.auth.getClaims();
  const sudahMasuk = Boolean(data?.claims);
  const alamat = request.nextUrl.pathname;

  // API menjawab BELUM_MASUK sendiri dalam bentuk JSON
  if (alamat.startsWith("/api/")) return jawaban;
  if (!sudahMasuk && !HALAMAN_UMUM.includes(alamat)) return alihkan("/masuk");
  if (sudahMasuk && (alamat === "/" || alamat === "/masuk")) return alihkan("/racik");
  return jawaban;

  // Cookie dan header anti-cache harus ikut, kalau tidak pengguna bisa keluar sendiri
  function alihkan(tujuan: string) {
    const pengalihan = NextResponse.redirect(new URL(tujuan, request.url));
    jawaban.cookies.getAll().forEach((cookie) => pengalihan.cookies.set(cookie));
    for (const nama of ["cache-control", "expires", "pragma"]) {
      const nilai = jawaban.headers.get(nama);
      if (nilai) pengalihan.headers.set(nama, nilai);
    }
    return pengalihan;
  }
}
