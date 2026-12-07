import Link from "next/link";
import { LogoRacikos } from "@/komponen/ilustrasi";
import gayaKomponen from "@/komponen/tampilan.module.css";
import { FormulirAkun } from "./formulir-akun";
import gaya from "./masuk.module.css";

// Halaman Masuk dan Daftar (PRD C3.2, C6).
export default async function HalamanMasuk({ searchParams }: PageProps<"/masuk">) {
  const daftar = (await searchParams).mode === "daftar";

  return (
    <div className={gaya.wadahMasuk}>
      <header className={gayaKomponen.kepalaAtas}>
        <Link href="/" className={gayaKomponen.merk}>
          <span className={gayaKomponen.merkLencana} aria-hidden="true">
            <LogoRacikos className={gayaKomponen.merkIkon} />
          </span>
          <span className={gayaKomponen.merkNama}>Racikos</span>
        </Link>
        <Link href="/" className={gayaKomponen.tautanAksi}>
          Beranda
        </Link>
      </header>

      <main className={gaya.layarMasuk}>
        <nav className={gaya.tabMode} aria-label="Pilih Masuk atau Daftar">
          <Link
            href="/masuk"
            className={`${gaya.tabItem} ${!daftar ? gaya.tabAktif : ""}`}
            aria-current={!daftar ? "page" : undefined}
          >
            Masuk
          </Link>
          <Link
            href="/masuk?mode=daftar"
            className={`${gaya.tabItem} ${daftar ? gaya.tabAktif : ""}`}
            aria-current={daftar ? "page" : undefined}
          >
            Daftar
          </Link>
        </nav>

        <h1 className={gayaKomponen.judulHalaman}>
          {daftar ? "Buat akun Racikos" : "Masuk ke akunmu"}
        </h1>

        {/* key: pesan galat dan isian dikosongkan saat pindah pilihan */}
        <FormulirAkun key={String(daftar)} daftar={daftar} />

        <p className={gaya.bantuan}>
          {daftar
            ? "Setelah daftar, kamu langsung mengatur alat masak dan pantangan."
            : "Lupa kata sandi? Hubungi tim Racikos."}
        </p>
      </main>
    </div>
  );
}
