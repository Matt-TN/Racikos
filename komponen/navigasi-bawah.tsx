"use client";

// Navigasi utama di bagian bawah layar: Riwayat, Racik, Profil (PRD A6, C6.4).
// Disembunyikan di /profil-awal karena profil belum selesai dibuat.
import Link from "next/link";
import { usePathname } from "next/navigation";
import gaya from "./layar-polos.module.css";

const ITEM_NAV = [
  { href: "/riwayat", label: "Riwayat", cekAktif: (p: string) => p.startsWith("/riwayat") },
  { href: "/racik", label: "Racik", cekAktif: (p: string) => p.startsWith("/racik") },
  { href: "/profil", label: "Profil", cekAktif: (p: string) => p === "/profil" },
] as const;

export function NavigasiBawah({ pathnameKhusus }: { pathnameKhusus?: string }) {
  const pathnameHook = usePathname();
  const pathname = pathnameKhusus ?? pathnameHook ?? "";

  if (pathname === "/profil-awal") {
    return null;
  }

  return (
    <nav aria-label="Navigasi utama" className={gaya.navBawah}>
      <ul className={gaya.daftarNav}>
        {ITEM_NAV.map((item) => {
          const aktif = item.cekAktif(pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={aktif ? "page" : undefined}
                className={aktif ? `${gaya.tautanNav} ${gaya.tautanNavAktif}` : gaya.tautanNav}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
