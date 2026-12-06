import Link from "next/link";
import { FormulirAkun } from "./formulir-akun";

// Tampilan sementara; desainnya dibuat di M4 (C3.2, C6)
export default async function HalamanMasuk({ searchParams }: PageProps<"/masuk">) {
  const daftar = (await searchParams).mode === "daftar";
  return (
    <main>
      <h1>{daftar ? "Daftar" : "Masuk"}</h1>
      {/* key: pesan galat dan isian dikosongkan saat pindah pilihan */}
      <FormulirAkun key={String(daftar)} daftar={daftar} />
      {daftar ? (
        <p>
          Sudah punya akun? <Link href="/masuk">Masuk</Link>
        </p>
      ) : (
        <p>
          Belum punya akun? <Link href="/masuk?mode=daftar">Daftar</Link>
        </p>
      )}
      <p>Lupa kata sandi? Hubungi tim Racikos.</p>
    </main>
  );
}
