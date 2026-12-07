"use client";

// Navigasi bawah untuk layar kerja (PRD C6.4, DESIGN.md).
// Urutan: Riwayat | Racik (tengah) | Profil.
// Di /profil-awal disembunyikan penuh; di Layar 1 (/racik) tombol kamera tengah disembunyikan.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IkonKamera, IkonProfil, IkonRiwayat } from "./ikon";
import gaya from "./tampilan.module.css";

export function NavigasiBawah({ pathnameKhusus }: { pathnameKhusus?: string }) {
  const pathnameHook = usePathname();
  const jalur = pathnameKhusus ?? pathnameHook ?? "";

  if (jalur.startsWith("/profil-awal")) return null;

  const diLayarFoto = jalur === "/racik" || jalur === "/racik/";
  const aktifRiwayat = jalur.startsWith("/riwayat");
  const aktifRacik = jalur.startsWith("/racik");
  const aktifProfil = jalur === "/profil" || jalur.startsWith("/profil/");

  return (
    <nav className={gaya.navBawah} aria-label="Navigasi utama">
      <div className={`${gaya.navIsi} ${diLayarFoto ? gaya.navTanpaTengah : ""}`}>
        <Link
          href="/riwayat"
          className={gaya.navItem}
          aria-current={aktifRiwayat ? "page" : undefined}
        >
          <IkonRiwayat className={gaya.ikonTombol} strokeWidth={aktifRiwayat ? 2.4 : 2} />
          <span>Riwayat</span>
        </Link>

        {!diLayarFoto ? (
          <Link
            href="/racik"
            className={gaya.navTengah}
            aria-current={aktifRacik ? "page" : undefined}
          >
            <span className={gaya.navKameraBulat} aria-hidden="true">
              <IkonKamera className={gaya.navIkonKamera} strokeWidth={2.1} />
            </span>
            <span>Racik</span>
          </Link>
        ) : null}

        <Link
          href="/profil"
          className={gaya.navItem}
          aria-current={aktifProfil ? "page" : undefined}
        >
          <IkonProfil className={gaya.ikonTombol} strokeWidth={aktifProfil ? 2.4 : 2} />
          <span>Profil</span>
        </Link>
      </div>
    </nav>
  );
}
