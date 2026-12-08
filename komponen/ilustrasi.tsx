// Kumpulan ilustrasi SVG solid berwarna dari desain kandidat-4 (DESIGN.md).
// Bahan yang tidak dikenal memakai gambar kantong bahan netral.
import type { Alat } from "../lib/kontrak";

type KunciBahan =
  | "telur"
  | "bayam"
  | "bawang_putih"
  | "bawang_merah"
  | "nasi"
  | "tahu"
  | "tempe"
  | "ayam"
  | "tomat"
  | "cabai"
  | "wortel"
  | "mi"
  | "sosis"
  | "kentang"
  | "ikan"
  | "lainnya";

export function pilihKunciBahan(nama: string): KunciBahan {
  const kunci = nama.trim().toLowerCase().replace(/\s+/g, " ");
  if (/\b(telur|telor)\b/.test(kunci)) return "telur";
  if (/\b(bayam|kangkung|sawi|pakcoy|bokchoy|sayur|selada|brokoli|kubis|kol)\b/.test(kunci)) {
    return "bayam";
  }
  if (kunci.includes("bawang putih")) return "bawang_putih";
  if (kunci.includes("bawang merah") || kunci.includes("bombai") || kunci.includes("bombay")) {
    return "bawang_merah";
  }
  if (/\b(nasi|beras)\b/.test(kunci)) return "nasi";
  if (/\btahu\b/.test(kunci)) return "tahu";
  if (/\btempe\b/.test(kunci)) return "tempe";
  if (/\b(ayam|daging|sapi)\b/.test(kunci)) return "ayam";
  if (/\btomat\b/.test(kunci)) return "tomat";
  if (/\b(cabai|cabe)\b/.test(kunci)) return "cabai";
  if (/\bwortel\b/.test(kunci)) return "wortel";
  if (/\b(mi|mie|bihun|kwetiau)\b/.test(kunci)) return "mi";
  if (/\b(sosis|bakso|kornet|nugget)\b/.test(kunci)) return "sosis";
  if (/\bkentang\b/.test(kunci)) return "kentang";
  if (/\b(ikan|tuna|tongkol|lele|kembung|bandeng|sarden)\b/.test(kunci)) return "ikan";
  return "lainnya";
}

export function IlustrasiBahan({ nama, className }: { nama: string; className?: string }) {
  const jenis = pilihKunciBahan(nama);
  switch (jenis) {
    case "telur":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="40.5" rx="15" ry="3" fill="#E3DBD0" />
          <ellipse cx="30" cy="26" rx="11.5" ry="14" transform="rotate(10 30 26)" fill="#B56E34" />
          <ellipse cx="29.5" cy="25" rx="9.5" ry="12" transform="rotate(10 29.5 25)" fill="#D68E4E" />
          <ellipse cx="18.5" cy="24.5" rx="12" ry="15" transform="rotate(-10 18.5 24.5)" fill="#C67B3E" />
          <ellipse cx="18" cy="23.5" rx="10.4" ry="13.2" transform="rotate(-10 18 23.5)" fill="#E7A563" />
          <ellipse cx="14.5" cy="18" rx="2.8" ry="4.8" transform="rotate(-20 14.5 18)" fill="#FAD9B2" />
        </svg>
      );
    case "bayam":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="13" ry="2.8" fill="#E3DBD0" />
          <path d="M19 39c0-5 2-10 4-14" stroke="#1E5631" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M29 40c-1-5-3-9-4-13" stroke="#1E5631" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24 31C11 30 6 17 16 8c8-5 16 2 15 13-1 6-3 9-7 10z" fill="#23723D" />
          <path d="M27 32c10-1 16-11 11-20-4-7-12-3-14 6-2 6 0 12 3 14z" fill="#379950" />
          <path d="M17.5 13.5c2 5.5 4.2 11 5.2 16.5" stroke="#8EE09E" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M33.5 16c-2 4.5-4.2 9.5-5.2 14" stroke="#A6EBAD" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "bawang_putih":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <path d="M24 7c1 3 1.5 5 1 7h-2c-.5-2 0-4 1-7z" fill="#468C4A" />
          <path d="M21 12h6l1.2 4.5h-8.4L21 12z" fill="#B59B7D" />
          <path
            d="M24 14c-9 1-15.5 8.5-15.5 17 0 6.5 5.5 9.5 15.5 9.5s15.5-3 15.5-9.5c0-8.5-6.5-16-15.5-17z"
            fill="#D9CCB9"
            stroke="#B6A58F"
            strokeWidth="1.2"
          />
          <path
            d="M24 14c-5 2-8.2 8.5-8.2 17 0 5.5 2.8 9 8.2 9.5 5.4-.5 8.2-4 8.2-9.5 0-8.5-3.2-15-8.2-17z"
            fill="#F7F1E6"
            stroke="#CBBBA4"
            strokeWidth="1.1"
          />
          <path d="M19 40.5h10" stroke="#967E63" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "bawang_merah":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="13" ry="2.8" fill="#E3DBD0" />
          <path d="M24 9c-2 4.2-11 8.5-11 19 0 6.5 4.8 11 11 11s11-4.5 11-11c0-10.5-9-14.8-11-19z" fill="#8A2B55" />
          <path d="M24 12.5c-3.2 4.2-6 9.5-6 16 0 4.8 2.2 8.5 6 10 3.8-1.5 6-5.2 6-10 0-6.5-2.8-11.8-6-16z" fill="#B84776" />
        </svg>
      );
    case "nasi":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <path d="M9 24c0-8.5 6.8-14.5 15-14.5S39 15.5 39 24H9z" fill="#FFFFFF" stroke="#CFC6B8" strokeWidth="1.3" />
          <path d="M13 24c1-5.5 5.2-9.5 11-9.5s10 4 11 9.5" fill="#F2EDE4" />
          <circle cx="19" cy="17.5" r="1.4" fill="#CFC7BA" />
          <circle cx="25.5" cy="15.5" r="1.4" fill="#CFC7BA" />
          <circle cx="29.5" cy="19.5" r="1.4" fill="#CFC7BA" />
          <circle cx="22.5" cy="20.5" r="1.3" fill="#CFC7BA" />
          <path d="M6.5 24h35c0 9.2-7 15-17.5 15S6.5 33.2 6.5 24z" fill="#2A4A66" />
          <path d="M6.5 24h35v3.2h-35z" fill="#3E678A" />
          <rect x="16" y="38" width="16" height="2.8" rx="1.2" fill="#1C3347" />
        </svg>
      );
    case "tahu":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <polygon points="8,19 24,10 40,19 24,28" fill="#FFF3D1" stroke="#D1BA8A" strokeWidth="1.1" />
          <polygon points="8,19 24,28 24,39 8,30" fill="#E9CE99" />
          <polygon points="40,19 24,28 24,39 40,30" fill="#C9A86A" />
        </svg>
      );
    case "tempe":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="15" ry="2.8" fill="#E3DBD0" />
          <rect x="7" y="13" width="34" height="22" rx="4.5" fill="#BD803E" />
          <rect x="9.5" y="15.5" width="29" height="17" rx="3" fill="#DFAA68" />
          <circle cx="15" cy="21" r="2.4" fill="#F8E7C6" />
          <circle cx="23" cy="20" r="2.6" fill="#F8E7C6" />
          <circle cx="31.5" cy="21" r="2.3" fill="#F8E7C6" />
          <circle cx="18.5" cy="28" r="2.5" fill="#F8E7C6" />
          <circle cx="27.5" cy="27.5" r="2.4" fill="#F8E7C6" />
          <circle cx="34" cy="27" r="2" fill="#F8E7C6" />
        </svg>
      );
    case "ayam":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <path d="M31 30l6.5 6.5" stroke="#DED6C8" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="39" cy="35.5" r="2.8" fill="#EAE3D7" />
          <circle cx="36" cy="38.5" r="2.8" fill="#EAE3D7" />
          <path d="M11 15c4.5-5.5 13-5.5 18.5 0l5.5 6.5c3 3.2 2 8.5-1.2 11.5s-8.5 4-11.8 1l-7.5-6.5c-5-4.2-6.5-8.5-3.5-12.5z" fill="#C96524" />
          <path d="M14.5 16c3-3.2 8.5-3.2 12.8 1l4.2 4.2c1.2 1.2 1 3.2-1 4.2s-5.2 0-8.4-2.2l-5.4-4.2c-2-1.2-3-2.2-2.2-3z" fill="#E48844" />
        </svg>
      );
    case "tomat":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <circle cx="24" cy="26.5" r="14" fill="#D93223" />
          <ellipse cx="18.5" cy="22" rx="3.4" ry="5.4" transform="rotate(-24 18.5 22)" fill="#F56E5E" />
          <path d="M24 13.5l-6.5-2.2 4.2 4.4-5.5 2.2 7.8-1.2 7.8 1.2-5.5-2.2 4.2-4.4-6.5 2.2z" fill="#23723D" />
          <path d="M24 8.5v5" stroke="#23723D" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "cabai":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <path d="M33 9c2.2 2.2 3.2 5.2 2.2 8.5" stroke="#23723D" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M33 14.5c4.5 5.5 3.5 17-5.5 22.5-6.5 4-13 3-17.5 1 5.5-1 10-4.2 13-10.5 2.2-4.2 3.2-9.5 4.2-13h5.8z" fill="#D12121" />
          <path d="M30.5 18c1.2 4.2 0 10.5-4.2 14.8" stroke="#F4715F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "wortel":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <path d="M32 14l5.5-6.5M34 16.5l7.5-2M29.5 13l1-6.5" stroke="#23723D" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M29.5 13c4.2 3.2 5.5 7.5 2.2 12L15.5 38.5c-2.2 2.2-5.5 0-4.2-3.2L22 16.2c2.2-3.2 4.5-4.2 7.5-3.2z" fill="#E66412" />
          <path d="M23 19.5l4.2 3.2M19 26l3.2 2.8" stroke="#AD4505" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "mi":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <rect x="8" y="12" width="32" height="24" rx="6" fill="#E09F1F" />
          <path d="M12 18.5c2.2-2.2 4.2 2.2 6.5 0s4.2 2.2 6.5 0 4.2 2.2 6.5 0 3.2 2.2 4.5 0" stroke="#FFF1BE" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M12 24c2.2-2.2 4.2 2.2 6.5 0s4.2 2.2 6.5 0 4.2 2.2 6.5 0 3.2 2.2 4.5 0" stroke="#FFF1BE" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M12 29.5c2.2-2.2 4.2 2.2 6.5 0s4.2 2.2 6.5 0 4.2 2.2 6.5 0 3.2 2.2 4.5 0" stroke="#FFF1BE" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "sosis":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <rect x="8.5" y="17.5" width="31" height="13" rx="6.5" transform="rotate(-24 24 24)" fill="#B53D27" />
          <path d="M18.5 20.5l3.2 5.2M24.5 17.5l3.2 5.2M30 15.5l2.8 4.8" stroke="#782213" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "kentang":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <path d="M9.5 24.5c0-8.5 6.5-14 16-13 7.5 1 13 6.5 12 14-1 7.5-6.5 12-15 12-7.5 0-13-5.2-13-13z" fill="#C49654" />
          <circle cx="18.5" cy="20.5" r="1.5" fill="#8A6431" />
          <circle cx="29.5" cy="25.5" r="1.6" fill="#8A6431" />
          <circle cx="22" cy="30.5" r="1.3" fill="#8A6431" />
        </svg>
      );
    case "ikan":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="14" ry="2.8" fill="#E3DBD0" />
          <path d="M35.5 24l7.5-7.5v15L35.5 24z" fill="#2E6F94" />
          <path d="M7.5 24c4.5-7.5 13-10.8 21.5-8.5 4.2 1 7.5 4.2 9.5 8.5-2 4.2-5.3 7.5-9.5 8.5-8.5 2.3-17-1-21.5-8.5z" fill="#438DB5" />
          <circle cx="15" cy="22" r="2.2" fill="#FFFFFF" />
          <circle cx="14.5" cy="22" r="1.1" fill="#161412" />
        </svg>
      );
    default:
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="13" ry="2.8" fill="#E3DBD0" />
          <path d="M14 14h20l2.5 24.5a2.5 2.5 0 0 1-2.5 2.5H14a2.5 2.5 0 0 1-2.5-2.5L14 14z" fill="#9E978D" />
          <path d="M13 10.5h22l-1 6.5H14l-1-6.5z" fill="#BEB7AC" />
          <path d="M13.5 17h21" stroke="#7E776E" strokeWidth="1.6" />
          <rect x="19" y="23" width="10" height="7" rx="1.8" fill="#DCD6CC" />
        </svg>
      );
  }
}

export function IlustrasiAlat({ kode, className }: { kode: Alat | "lainnya"; className?: string }) {
  switch (kode) {
    case "lainnya":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41.5" rx="14" ry="2.8" fill="#E3DBD0" />
          <rect x="10" y="16" width="28" height="22" rx="6" fill="#E4DDD2" stroke="#C5BDB1" strokeWidth="1.2" />
          <path d="M18 16v-3a6 6 0 0 1 12 0v3" stroke="#5B554E" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M24 22v10M19 27h10" stroke="#5B554E" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "rice_cooker":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="42" rx="15" ry="2.8" fill="#E3DBD0" />
          <rect x="10" y="18" width="28" height="21" rx="6" fill="#EFEAE0" stroke="#CFC7BA" strokeWidth="1.2" />
          <path d="M11 18c0-5 5-8 13-8s13 3 13 8H11z" fill="#2E4E6B" />
          <rect x="19" y="7" width="10" height="3.5" rx="1.7" fill="#1C3347" />
          <rect x="10" y="18" width="28" height="3" fill="#3E678A" />
          <rect x="18" y="25" width="12" height="7" rx="2" fill="#24211E" />
          <circle cx="22" cy="28.5" r="1.8" fill="#D64800" />
          <circle cx="26.5" cy="28.5" r="1.4" fill="#46A057" />
          <rect x="14" y="38.5" width="5" height="3" rx="1" fill="#3B3733" />
          <rect x="29" y="38.5" width="5" height="3" rx="1" fill="#3B3733" />
        </svg>
      );
    case "kompor":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="42" rx="17" ry="2.8" fill="#E3DBD0" />
          <rect x="7" y="24" width="34" height="15" rx="4" fill="#3D464E" />
          <rect x="9" y="26" width="30" height="4" rx="2" fill="#55616B" />
          <rect x="12" y="19" width="24" height="5" rx="2" fill="#24292E" />
          <path d="M17 19c1-4 3-6 4-7 1 2 2 3 3 1 1-2 2-3 3-1 1 2 3 4 4 7H17z" fill="#D64800" />
          <path d="M20 19c1-2.5 2.5-3.5 4-4.5 1.5 1 3 2 4 4.5h-8z" fill="#F4B740" />
          <circle cx="34" cy="34" r="3" fill="#D64800" />
          <rect x="12" y="33" width="10" height="2.6" rx="1.3" fill="#909CA6" />
        </svg>
      );
    case "teflon":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="22" cy="41" rx="15" ry="2.8" fill="#E3DBD0" />
          <rect x="31" y="22" width="14" height="5.5" rx="2.7" transform="rotate(-12 31 22)" fill="#B36E38" />
          <rect x="28" y="23" width="6" height="4.5" rx="1.5" fill="#46413C" />
          <path d="M6 21h26v7c0 6-5 10-13 10S6 34 6 28v-7z" fill="#262422" />
          <ellipse cx="19" cy="21" rx="13" ry="4.5" fill="#47433E" />
          <ellipse cx="19" cy="21" rx="10" ry="3" fill="#322F2C" />
        </svg>
      );
    case "panci":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41.5" rx="15" ry="2.8" fill="#E3DBD0" />
          <path d="M7 22h5v4H7a2 2 0 0 1 0-4zM36 22h5a2 2 0 0 1 0 4h-5v-4z" fill="#3B3733" />
          <path d="M11 20h26v13c0 5-5 7-13 7s-13-2-13-7V20z" fill="#C95324" />
          <path d="M11 20h26v4H11z" fill="#DF6B3B" />
          <path d="M10 18c0-3.5 6-6 14-6s14 2.5 14 6H10z" fill="#DED8CE" />
          <rect x="20" y="9" width="8" height="3.5" rx="1.7" fill="#3B3733" />
        </svg>
      );
    case "air_fryer":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="42" rx="14" ry="2.8" fill="#E3DBD0" />
          <rect x="11" y="8" width="26" height="32" rx="8" fill="#2D3136" />
          <path d="M13 14c0-3 4-5 11-5s11 2 11 5H13z" fill="#474D54" />
          <rect x="13" y="25" width="22" height="13" rx="4" fill="#3E444B" />
          <rect x="21" y="27" width="6" height="9" rx="2.5" fill="#D5CEC3" />
          <circle cx="20" cy="17.5" r="2.2" fill="#D64800" />
          <circle cx="28" cy="17.5" r="2.2" fill="#95A0AA" />
        </svg>
      );
    case "microwave":
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="41" rx="17" ry="2.8" fill="#E3DBD0" />
          <rect x="6" y="13" width="36" height="24" rx="4.5" fill="#EAE4DA" stroke="#CBC3B6" strokeWidth="1.2" />
          <rect x="9.5" y="16.5" width="22" height="17" rx="2.5" fill="#292D32" />
          <rect x="12" y="19" width="17" height="12" rx="1.5" fill="#3C424A" />
          <rect x="34" y="17" width="5" height="4" rx="1" fill="#23723D" />
          <circle cx="36.5" cy="26" r="2.2" fill="#5B554E" />
          <circle cx="36.5" cy="31.5" r="1.8" fill="#D64800" />
          <rect x="10" y="37" width="5" height="2.5" rx="1" fill="#3B3733" />
          <rect x="33" y="37" width="5" height="2.5" rx="1" fill="#3B3733" />
        </svg>
      );
  }
}

export function IlustrasiDapur({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 560 360"
      role="img"
      aria-label="Ilustrasi meja dapur berisi rice cooker, kompor portable, teflon, telur, bayam, bawang putih, nasi, dan kecap"
    >
      <rect width="560" height="360" fill="#F6F1E7" />
      <path d="M0 198h560M0 132h560M0 66h560M112 0v224M224 0v224M336 0v224M448 0v224" stroke="#E9E1D4" strokeWidth="1.5" />
      <rect x="36" y="88" width="166" height="10" rx="3" fill="#B68B5E" />
      <rect x="52" y="98" width="8" height="14" rx="2" fill="#8C663F" />
      <rect x="176" y="98" width="8" height="14" rx="2" fill="#8C663F" />
      <rect x="64" y="42" width="22" height="46" rx="5" fill="#2F2119" />
      <rect x="70" y="30" width="10" height="14" rx="2" fill="#2F2119" />
      <rect x="69" y="26" width="12" height="6" rx="2" fill="#D64800" />
      <rect x="66" y="54" width="18" height="18" rx="2" fill="#F4EFE6" />
      <rect x="104" y="56" width="26" height="32" rx="5" fill="#FFFFFF" stroke="#D5CCC0" strokeWidth="1.5" />
      <rect x="102" y="50" width="30" height="8" rx="3" fill="#3E678A" />
      <rect x="148" y="44" width="26" height="44" rx="6" fill="#E6A92E" />
      <rect x="155" y="34" width="12" height="12" rx="2" fill="#E6A92E" />
      <rect x="154" y="30" width="14" height="5" rx="2" fill="#FFFFFF" />
      <rect y="220" width="560" height="140" fill="#C79F74" />
      <rect y="220" width="560" height="10" fill="#B58C60" />
      <line x1="0" y1="286" x2="560" y2="286" stroke="#A67D52" strokeOpacity="0.35" strokeWidth="2" />
      <ellipse cx="96" cy="264" rx="58" ry="12" fill="#7D5A37" fillOpacity="0.28" />
      <rect x="44" y="168" width="104" height="90" rx="20" fill="#FCF9F2" stroke="#D8D0C4" strokeWidth="2" />
      <path d="M48 168c0-18 17-28 48-28s48 10 48 28H48z" fill="#2A4A66" />
      <rect x="76" y="130" width="40" height="12" rx="6" fill="#1C3347" />
      <rect x="44" y="168" width="104" height="10" fill="#3E678A" />
      <rect x="74" y="198" width="44" height="24" rx="6" fill="#24211E" />
      <circle cx="89" cy="210" r="5" fill="#D64800" />
      <circle cx="104" cy="210" r="4" fill="#46A057" />
      <ellipse cx="456" cy="266" rx="70" ry="12" fill="#7D5A37" fillOpacity="0.28" />
      <rect x="392" y="218" width="132" height="44" rx="10" fill="#3C454D" />
      <rect x="400" y="224" width="116" height="10" rx="4" fill="#535F69" />
      <circle cx="502" cy="248" r="8" fill="#D64800" />
      <rect x="408" y="244" width="36" height="7" rx="3.5" fill="#8C97A1" />
      <rect x="498" y="192" width="48" height="14" rx="7" transform="rotate(-10 498 192)" fill="#9E6031" />
      <path d="M408 188h94v16c0 12-15 18-47 18s-47-6-47-18v-16z" fill="#242220" />
      <ellipse cx="455" cy="188" rx="47" ry="11" fill="#45413C" />
      <ellipse cx="455" cy="188" rx="37" ry="7.5" fill="#2F2C29" />
      <ellipse cx="454" cy="188" rx="21" ry="5.5" fill="#FFFFFF" />
      <ellipse cx="457" cy="187" rx="8.5" ry="3.5" fill="#E69B1E" />
      <rect x="180" y="242" width="204" height="90" rx="16" fill="#8C663F" fillOpacity="0.24" />
      <rect x="176" y="236" width="204" height="88" rx="16" fill="#E6CEA8" />
      <rect x="184" y="244" width="188" height="72" rx="12" fill="#EED9B8" />
      <g transform="translate(192, 224) scale(1.55)">
        <path d="M19 39c0-5 2-10 4-14" stroke="#1E5631" strokeWidth="3" strokeLinecap="round" />
        <path d="M24 31C11 30 6 17 16 8c8-5 16 2 15 13-1 6-3 9-7 10z" fill="#23723D" />
        <path d="M27 32c10-1 16-11 11-20-4-7-12-3-14 6-2 6 0 12 3 14z" fill="#379950" />
        <path d="M17.5 13.5c2 5.5 4.2 11 5.2 16.5" stroke="#8EE09E" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g transform="translate(254, 232) scale(1.38)">
        <ellipse cx="29" cy="26" rx="11" ry="13.5" transform="rotate(10 29 26)" fill="#B56E34" />
        <ellipse cx="28.5" cy="25" rx="9" ry="11.5" transform="rotate(10 28.5 25)" fill="#D68E4E" />
        <ellipse cx="18" cy="24.5" rx="11.5" ry="14" transform="rotate(-10 18 24.5)" fill="#C67B3E" />
        <ellipse cx="17.5" cy="23.5" rx="9.8" ry="12.4" transform="rotate(-10 17.5 23.5)" fill="#E7A563" />
        <ellipse cx="14" cy="18" rx="2.5" ry="4.4" transform="rotate(-20 14 18)" fill="#FAD9B2" />
      </g>
      <g transform="translate(310, 240) scale(1.22)">
        <path d="M21 12h6l1.2 4.5h-8.4L21 12z" fill="#B59B7D" />
        <path
          d="M24 14c-9 1-15.5 8.5-15.5 17 0 6.5 5.5 9.5 15.5 9.5s15.5-3 15.5-9.5c0-8.5-6.5-16-15.5-17z"
          fill="#D9CCB9"
          stroke="#B6A58F"
          strokeWidth="1.2"
        />
        <path
          d="M24 14c-5 2-8.2 8.5-8.2 17 0 5.5 2.8 9 8.2 9.5 5.4-.5 8.2-4 8.2-9.5 0-8.5-3.2-15-8.2-17z"
          fill="#F7F1E6"
          stroke="#CBBBA4"
          strokeWidth="1.1"
        />
      </g>
      <g transform="translate(32, 252) scale(1.7)">
        <path d="M9 24c0-8.5 6.8-14.5 15-14.5S39 15.5 39 24H9z" fill="#FFFFFF" stroke="#CFC6B8" strokeWidth="1.2" />
        <path d="M13 24c1-5.5 5.2-9.5 11-9.5s10 4 11 9.5" fill="#F2EDE4" />
        <path d="M6.5 24h35c0 9.2-7 15-17.5 15S6.5 33.2 6.5 24z" fill="#D64800" />
        <rect x="16" y="38" width="16" height="2.8" rx="1.2" fill="#9E3300" />
      </g>
      <path d="M168 250v-20h20M388 250v-20h-20M168 312v20h20M388 312v20h-20" stroke="#D64800" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function IlustrasiPiringBahan({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 144" aria-hidden="true">
      <ellipse cx="110" cy="120" rx="88" ry="13" fill="#EBE5DA" />
      <ellipse cx="110" cy="111" rx="80" ry="20" fill="#FFFFFF" stroke="#DED6C9" strokeWidth="1.5" />
      <ellipse cx="110" cy="111" rx="58" ry="13" fill="#F7F3EC" />
      <g transform="translate(36, 36) scale(1.48)">
        <path d="M19 39c0-5 2-10 4-14" stroke="#1E5631" strokeWidth="3" strokeLinecap="round" />
        <path d="M24 31C11 30 6 17 16 8c8-5 16 2 15 13-1 6-3 9-7 10z" fill="#23723D" />
        <path d="M27 32c10-1 16-11 11-20-4-7-12-3-14 6-2 6 0 12 3 14z" fill="#379950" />
        <path d="M17.5 13.5c2 5.5 4.2 11 5.2 16.5" stroke="#8EE09E" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g transform="translate(86, 44) scale(1.4)">
        <ellipse cx="29" cy="26" rx="11" ry="13.5" transform="rotate(10 29 26)" fill="#B56E34" />
        <ellipse cx="28.5" cy="25" rx="9" ry="11.5" transform="rotate(10 28.5 25)" fill="#D68E4E" />
        <ellipse cx="18" cy="24.5" rx="11.5" ry="14" transform="rotate(-10 18 24.5)" fill="#C67B3E" />
        <ellipse cx="17.5" cy="23.5" rx="9.8" ry="12.4" transform="rotate(-10 17.5 23.5)" fill="#E7A563" />
        <ellipse cx="14" cy="18" rx="2.5" ry="4.4" transform="rotate(-20 14 18)" fill="#FAD9B2" />
      </g>
      <g transform="translate(132, 56) scale(1.18)">
        <path d="M21 12h6l1.2 4.5h-8.4L21 12z" fill="#B59B7D" />
        <path
          d="M24 14c-9 1-15.5 8.5-15.5 17 0 6.5 5.5 9.5 15.5 9.5s15.5-3 15.5-9.5c0-8.5-6.5-16-15.5-17z"
          fill="#D9CCB9"
          stroke="#B6A58F"
          strokeWidth="1.2"
        />
        <path
          d="M24 14c-5 2-8.2 8.5-8.2 17 0 5.5 2.8 9 8.2 9.5 5.4-.5 8.2-4 8.2-9.5 0-8.5-3.2-15-8.2-17z"
          fill="#F7F1E6"
          stroke="#CBBBA4"
          strokeWidth="1.1"
        />
      </g>
    </svg>
  );
}

export function IlustrasiWajan({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="56" cy="96" rx="34" ry="7" fill="#E3DBD0" />
      <path d="M40 36c0-6 4-8 4-14M56 32c0-6 4-8 4-14M72 36c0-6 4-8 4-14" stroke="#C4BCAE" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <rect x="82" y="64" width="30" height="10" rx="5" fill="#9E6334" />
      <rect x="78" y="65" width="12" height="8" rx="2" fill="#3B3733" />
      <path d="M20 56h68v16c0 12-10 20-34 20S20 84 20 72V56z" fill="#292623" />
      <ellipse cx="54" cy="56" rx="34" ry="8" fill="#46413C" />
      <ellipse cx="54" cy="56" rx="27" ry="5.5" fill="#D64800" />
      <circle cx="46" cy="56" r="4" fill="#F2B950" />
      <circle cx="62" cy="55" r="3.5" fill="#489E57" />
    </svg>
  );
}

export function LogoRacikos({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="9" y="4" width="6" height="2.4" rx="1.2" />
      <path d="M5 10.5c0-2.6 3.1-4.3 7-4.3s7 1.7 7 4.3H5z" />
      <path d="M4 12.2h16v2.3c0 3.2-2.6 5.5-8 5.5s-8-2.3-8-5.5v-2.3z" />
    </svg>
  );
}
