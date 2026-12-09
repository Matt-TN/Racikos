"use client";

// Context React untuk status satu sesi racik, disalin ke sessionStorage tanpa foto (PRD C2, C4).
// Memuat ulang halaman mempertahankan daftar bahan final dan hasil resep tanpa memanggil AI lagi.
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { z } from "zod";
import {
  BahanDikenali,
  JawabanRacik,
  KondisiBahan,
  NamaBahan,
  Selera,
  type BahanFinal,
} from "../kontrak";

export const KUNCI_SESSION_STORAGE = "racikos_sesi_racik_v1";
const KUNCI_PEMILIK = "racikos_pemilik_sesi";

export const SkemaItemBahanCek = z.object({
  id: z.string().min(1),
  nama: NamaBahan,
  yakin: z.boolean(),
  kondisi: KondisiBahan,
  asal: z.enum(["ai", "manual"]),
  // Menandai saran "Kurang segar, pakai duluan?" dari AI yang belum dikonfirmasi pengguna.
  busuk_butuh_cek: z.boolean().optional(),
});

export type ItemBahanCek = z.infer<typeof SkemaItemBahanCek>;

function rapikanNama(teks: string): string {
  return teks.trim().toLowerCase().replace(/\s+/g, " ");
}

export function butuhCekKurangSegar(
  item: Pick<ItemBahanCek, "kondisi" | "asal" | "busuk_butuh_cek">,
): boolean {
  return item.kondisi === "kurang_segar" && (item.busuk_butuh_cek ?? item.asal === "ai");
}

// Menandai bahan dari AI dengan kondisi kurang_segar atau busuk yang belum dipilih tindakannya di pop-up.
export function butuhCekKondisi(
  item: Pick<ItemBahanCek, "kondisi" | "asal" | "busuk_butuh_cek">,
): boolean {
  return item.kondisi !== "segar" && (item.busuk_butuh_cek ?? item.asal === "ai");
}

export const SkemaStatusSesiRacik = z.object({
  sesiId: z.string().min(1),
  jalur: z.enum(["foto", "ketik"]).nullable(),
  bahanCek: z.array(SkemaItemBahanCek),
  bahanDikenaliAwal: z.number().int().min(0),
  bahanDihapus: z.number().int().min(0),
  bahanDitambah: z.number().int().min(0),
  tandaBusukDiubah: z.number().int().min(0),
  bahanDasarDipakai: z.array(NamaBahan),
  selera: Selera.optional(), // kosong = bebas
  hasilRacik: JawabanRacik.nullable(),
  riwayatIdPerResep: z.record(z.string(), z.string()),
  sudahCatatDipilih: z.boolean(),
});

export type StatusSesiRacik = z.infer<typeof SkemaStatusSesiRacik>;

export type StorageMinimal = Pick<Storage, "getItem" | "setItem" | "removeItem">;

// crypto.randomUUID tidak ada di HP yang membuka alamat laptop lewat http (C2), jadi ada cadangannya.
export function buatId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const byte = crypto.getRandomValues(new Uint8Array(16));
  byte[6] = (byte[6] & 0x0f) | 0x40; // UUID versi 4
  byte[8] = (byte[8] & 0x3f) | 0x80;
  const hex = Array.from(byte, (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
}

export function buatSesiKosong(sesiId = buatId()): StatusSesiRacik {
  return {
    sesiId,
    jalur: null,
    bahanCek: [],
    bahanDikenaliAwal: 0,
    bahanDihapus: 0,
    bahanDitambah: 0,
    tandaBusukDiubah: 0,
    bahanDasarDipakai: [],
    hasilRacik: null,
    riwayatIdPerResep: {},
    sudahCatatDipilih: false,
  };
}

// Snapshot tetap untuk SSR (useSyncExternalStore mensyaratkan referensi yang sama saat render server).
// Id-nya kosong supaya catatan uji dilewati sampai sesi di browser termuat (simpanCatatanSesi menolak id kosong).
const SESI_SERVER_KOSONG: StatusSesiRacik = buatSesiKosong("");

// Menyalin hanya field resmi ke objek polos sehingga properti asing (misalnya foto) tidak pernah tersimpan.
function salinTanpaFoto(sesi: StatusSesiRacik): StatusSesiRacik {
  return {
    sesiId: sesi.sesiId,
    jalur: sesi.jalur,
    bahanCek: sesi.bahanCek.map((item) => ({
      id: item.id,
      nama: item.nama,
      yakin: item.yakin,
      kondisi: item.kondisi,
      asal: item.asal,
      ...(item.busuk_butuh_cek !== undefined ? { busuk_butuh_cek: item.busuk_butuh_cek } : {}),
    })),
    bahanDikenaliAwal: sesi.bahanDikenaliAwal,
    bahanDihapus: sesi.bahanDihapus,
    bahanDitambah: sesi.bahanDitambah,
    tandaBusukDiubah: sesi.tandaBusukDiubah,
    bahanDasarDipakai: [...sesi.bahanDasarDipakai],
    ...(sesi.selera ? { selera: sesi.selera } : {}),
    hasilRacik: sesi.hasilRacik,
    riwayatIdPerResep: { ...sesi.riwayatIdPerResep },
    sudahCatatDipilih: sesi.sudahCatatDipilih,
  };
}

export function bacaSesiDariStorage(storage?: Pick<Storage, "getItem"> | null): StatusSesiRacik | null {
  if (!storage) return null;
  try {
    const mentah = storage.getItem(KUNCI_SESSION_STORAGE);
    if (!mentah) return null;
    const valid = SkemaStatusSesiRacik.safeParse(JSON.parse(mentah));
    return valid.success ? salinTanpaFoto(valid.data) : null;
  } catch {
    return null;
  }
}

export function simpanSesiKeStorage(
  sesi: StatusSesiRacik,
  storage?: Pick<Storage, "setItem"> | null,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(KUNCI_SESSION_STORAGE, JSON.stringify(salinTanpaFoto(sesi)));
    return true;
  } catch {
    return false;
  }
}

export function hapusSesiDariStorage(storage?: Pick<Storage, "removeItem"> | null): void {
  if (!storage) return;
  try {
    storage.removeItem(KUNCI_SESSION_STORAGE);
  } catch {
    // Abaikan kalau browser memblokir akses sessionStorage.
  }
}

// Login bisa kedaluwarsa tanpa tombol Keluar, lalu orang lain masuk di tab yang sama.
// Bahan dan resep pengguna sebelumnya dibuang; pengguna yang sama tetap bisa melanjutkan.
function buangSesiPenggunaLain(storage: StorageMinimal | null, pemilik: string): void {
  try {
    if (!storage || storage.getItem(KUNCI_PEMILIK) === pemilik) return;
    storage.removeItem(KUNCI_SESSION_STORAGE);
    storage.setItem(KUNCI_PEMILIK, pemilik);
  } catch {
    // Abaikan kalau browser memblokir akses sessionStorage.
  }
}

export type AksiSesiRacik =
  | { tipe: "MULAI_BARU"; sesiId?: string; bahanDasarDipakai?: string[] }
  | { tipe: "ATUR_JALUR"; jalur: "foto" | "ketik" }
  | { tipe: "SET_HASIL_KENALI"; bahan: BahanDikenali[] }
  | { tipe: "KONFIRMASI_BAHAN"; id: string }
  | { tipe: "UBAH_KONDISI"; id: string; kondisi: KondisiBahan }
  | { tipe: "TAMBAH_BAHAN"; nama: string; hampirBusuk?: boolean; id?: string }
  | { tipe: "HAPUS_BAHAN"; id: string }
  | { tipe: "ATUR_BAHAN_DASAR"; bahanDasar: string[] }
  | { tipe: "ATUR_SELERA"; selera?: Selera }
  | { tipe: "SET_HASIL_RACIK"; hasil: JawabanRacik | null }
  | { tipe: "PASTIKAN_ID_RIWAYAT"; nomorResep: number; riwayatId?: string };

export function reducerSesiRacik(state: StatusSesiRacik, aksi: AksiSesiRacik): StatusSesiRacik {
  switch (aksi.tipe) {
    case "MULAI_BARU": {
      const baru = buatSesiKosong(aksi.sesiId ?? buatId());
      if (aksi.bahanDasarDipakai) {
        baru.bahanDasarDipakai = aksi.bahanDasarDipakai.flatMap((n) => {
          const cek = NamaBahan.safeParse(n);
          return cek.success ? [cek.data] : [];
        });
      }
      return baru;
    }

    case "ATUR_JALUR":
      if (aksi.jalur === "foto") return { ...state, jalur: "foto" };
      // "Ketik bahan saja" selalu mulai dari daftar kosong (C3.4), juga setelah mencoba foto
      return { ...reducerSesiRacik(state, { tipe: "SET_HASIL_KENALI", bahan: [] }), jalur: "ketik" };

    case "SET_HASIL_KENALI":
      return {
        ...state,
        jalur: "foto",
        bahanCek: aksi.bahan.map((b, indeks) => ({
          id: `ai-${indeks}-${b.nama}`,
          nama: b.nama,
          yakin: b.yakin,
          kondisi: b.kondisi,
          asal: "ai",
          busuk_butuh_cek: b.kondisi !== "segar",
        })),
        bahanDikenaliAwal: aksi.bahan.length,
        bahanDihapus: 0,
        bahanDitambah: 0,
        tandaBusukDiubah: 0,
        hasilRacik: null,
        riwayatIdPerResep: {},
      };

    case "KONFIRMASI_BAHAN":
      return {
        ...state,
        bahanCek: state.bahanCek.map((item) =>
          item.id === aksi.id && item.kondisi !== "busuk" ? { ...item, yakin: true } : item,
        ),
      };

    case "UBAH_KONDISI": {
      let berubahNilai = false;
      let berubahStatus = false;
      const bahanCek = state.bahanCek.map((item) => {
        if (item.id !== aksi.id) return item;
        const butuhCekLama = butuhCekKondisi(item);
        const nilaiBerubah = aksi.kondisi !== item.kondisi;
        if (!nilaiBerubah && !butuhCekLama) return item;
        if (nilaiBerubah) berubahNilai = true;
        berubahStatus = true;
        return { ...item, kondisi: aksi.kondisi, busuk_butuh_cek: false };
      });
      if (!berubahStatus) return state;
      return {
        ...state,
        bahanCek,
        tandaBusukDiubah: berubahNilai ? state.tandaBusukDiubah + 1 : state.tandaBusukDiubah,
      };
    }

    case "TAMBAH_BAHAN": {
      const valid = NamaBahan.safeParse(aksi.nama);
      if (!valid.success) return state;
      const namaRapih = valid.data.replace(/\s+/g, " ");
      const kunciBaru = rapikanNama(namaRapih);
      if (state.bahanCek.some((item) => rapikanNama(item.nama) === kunciBaru)) {
        return state;
      }
      const baru: ItemBahanCek = {
        id: aksi.id ?? buatId(),
        nama: namaRapih,
        yakin: true,
        kondisi: aksi.hampirBusuk ? "kurang_segar" : "segar",
        asal: "manual",
        busuk_butuh_cek: false,
      };
      return {
        ...state,
        bahanCek: [...state.bahanCek, baru],
        bahanDitambah: state.bahanDitambah + 1,
      };
    }

    case "HAPUS_BAHAN": {
      const sisa = state.bahanCek.filter((item) => item.id !== aksi.id);
      if (sisa.length === state.bahanCek.length) return state;
      return {
        ...state,
        bahanCek: sisa,
        bahanDihapus: state.bahanDihapus + 1,
      };
    }

    case "ATUR_BAHAN_DASAR": {
      const sah = aksi.bahanDasar.flatMap((n) => {
        const cek = NamaBahan.safeParse(n);
        return cek.success ? [cek.data] : [];
      });
      return { ...state, bahanDasarDipakai: sah };
    }

    case "ATUR_SELERA":
      return { ...state, selera: aksi.selera };

    case "SET_HASIL_RACIK":
      return {
        ...state,
        hasilRacik: aksi.hasil,
        riwayatIdPerResep: {},
        // sudahCatatDipilih tidak direset: dipilih_pada adalah resep pertama yang dibuka di sesi ini (C5)
      };

    case "PASTIKAN_ID_RIWAYAT": {
      const kunci = String(aksi.nomorResep);
      if (state.riwayatIdPerResep[kunci] && state.sudahCatatDipilih) {
        return state;
      }
      return {
        ...state,
        riwayatIdPerResep: state.riwayatIdPerResep[kunci]
          ? state.riwayatIdPerResep
          : {
              ...state.riwayatIdPerResep,
              [kunci]: aksi.riwayatId ?? buatId(),
            },
        sudahCatatDipilih: true,
      };
    }
  }
}

// Bahan dengan kondisi "busuk" tidak pernah dikirim ke penulisan resep.
// Kondisi "kurang_segar" dikirim sebagai hampir_busuk: true agar diutamakan di resep.
export function ambilBahanFinal(sesi: StatusSesiRacik): BahanFinal[] {
  return sesi.bahanCek
    .filter((item) => item.kondisi !== "busuk")
    .map((item) => ({
      nama: item.nama,
      hampir_busuk: item.kondisi === "kurang_segar",
    }));
}

export function jumlahBelumYakin(sesi: StatusSesiRacik): number {
  return sesi.bahanCek.filter((item) => item.kondisi !== "busuk" && !item.yakin).length;
}

// Setelah resep tampil atau dibuka, memulai lagi dari Layar 1 adalah sesi baru dengan baris catatan uji sendiri (C5).
// sudahCatatDipilih ikut dicek karena menyimpan profil mengosongkan hasilRacik.
export function perluSesiBaru(sesi: StatusSesiRacik): boolean {
  return !sesi.sesiId || sesi.hasilRacik !== null || sesi.sudahCatatDipilih;
}

export type TokoSesiRacik = {
  langganan: (pendengar: () => void) => () => void;
  ambilSnapshot: () => StatusSesiRacik;
  ambilSnapshotServer: () => StatusSesiRacik;
  kirim: (aksi: AksiSesiRacik) => StatusSesiRacik;
  resetTotal: () => void;
};

// Toko sesi ringan yang langsung sinkron ke sessionStorage (tidak pernah localStorage).
export function buatTokoSesiRacik(storage?: StorageMinimal | null, pemilik?: string): TokoSesiRacik {
  const ambilStorage = (): StorageMinimal | null => {
    if (storage !== undefined) return storage;
    if (typeof window === "undefined") return null;
    try {
      return window.sessionStorage;
    } catch {
      return null;
    }
  };

  let state: StatusSesiRacik | null = null;
  const pendengar = new Set<() => void>();

  function muatAwal(): StatusSesiRacik {
    if (state) return state;
    const s = ambilStorage();
    if (pemilik) buangSesiPenggunaLain(s, pemilik);
    const tersimpan = bacaSesiDariStorage(s);
    if (tersimpan) {
      state = tersimpan;
    } else {
      state = buatSesiKosong();
      simpanSesiKeStorage(state, s);
    }
    return state;
  }

  function beriTahu() {
    for (const p of pendengar) p();
  }

  return {
    langganan(p) {
      pendengar.add(p);
      return () => pendengar.delete(p);
    },
    ambilSnapshot() {
      return muatAwal();
    },
    ambilSnapshotServer() {
      return SESI_SERVER_KOSONG;
    },
    kirim(aksi) {
      const sekarang = muatAwal();
      const berikut = reducerSesiRacik(sekarang, aksi);
      if (berikut !== sekarang) {
        state = berikut;
        simpanSesiKeStorage(state, ambilStorage());
        beriTahu();
      }
      return state ?? berikut;
    },
    resetTotal() {
      const s = ambilStorage();
      hapusSesiDariStorage(s);
      state = buatSesiKosong();
      simpanSesiKeStorage(state, s);
      beriTahu();
    },
  };
}

export type NilaiContextSesiRacik = {
  sesi: StatusSesiRacik;
  bahanFinal: BahanFinal[];
  belumYakin: number;
  mulaiSesiBaru: (bahanDasarDipakai?: string[]) => string;
  aturJalur: (jalur: "foto" | "ketik") => void;
  setHasilKenali: (bahan: BahanDikenali[]) => void;
  konfirmasiBahan: (id: string) => void;
  ubahKondisi: (id: string, kondisi: KondisiBahan) => void;
  tambahBahan: (nama: string, hampirBusuk?: boolean) => void;
  hapusBahan: (id: string) => void;
  aturBahanDasar: (bahanDasar: string[]) => void;
  aturSelera: (selera?: Selera) => void;
  setHasilRacik: (hasil: JawabanRacik | null) => void;
  pastikanIdRiwayat: (nomorResep: number) => string;
  resetSesi: () => void;
};

const ContextSesiRacik = createContext<NilaiContextSesiRacik | null>(null);

export function ProviderSesiRacik({
  children,
  pemilik,
  toko: tokoKhusus,
}: {
  children?: ReactNode;
  pemilik?: string; // id pengguna yang sedang masuk
  toko?: TokoSesiRacik;
}) {
  const toko = useMemo(() => tokoKhusus ?? buatTokoSesiRacik(undefined, pemilik), [tokoKhusus, pemilik]);
  const sesi = useSyncExternalStore(toko.langganan, toko.ambilSnapshot, toko.ambilSnapshotServer);

  const nilai = useMemo<NilaiContextSesiRacik>(
    () => ({
      sesi,
      bahanFinal: ambilBahanFinal(sesi),
      belumYakin: jumlahBelumYakin(sesi),
      mulaiSesiBaru(bahanDasarDipakai) {
        const baru = toko.kirim({ tipe: "MULAI_BARU", bahanDasarDipakai });
        return baru.sesiId;
      },
      aturJalur(jalur) {
        toko.kirim({ tipe: "ATUR_JALUR", jalur });
      },
      setHasilKenali(bahan) {
        toko.kirim({ tipe: "SET_HASIL_KENALI", bahan });
      },
      konfirmasiBahan(id) {
        toko.kirim({ tipe: "KONFIRMASI_BAHAN", id });
      },
      ubahKondisi(id, kondisi) {
        toko.kirim({ tipe: "UBAH_KONDISI", id, kondisi });
      },
      tambahBahan(nama, hampirBusuk) {
        toko.kirim({ tipe: "TAMBAH_BAHAN", nama, hampirBusuk });
      },
      hapusBahan(id) {
        toko.kirim({ tipe: "HAPUS_BAHAN", id });
      },
      aturBahanDasar(bahanDasar) {
        toko.kirim({ tipe: "ATUR_BAHAN_DASAR", bahanDasar });
      },
      aturSelera(selera) {
        toko.kirim({ tipe: "ATUR_SELERA", selera });
      },
      setHasilRacik(hasil) {
        toko.kirim({ tipe: "SET_HASIL_RACIK", hasil });
      },
      pastikanIdRiwayat(nomorResep) {
        const sesudah = toko.kirim({ tipe: "PASTIKAN_ID_RIWAYAT", nomorResep });
        return sesudah.riwayatIdPerResep[String(nomorResep)];
      },
      resetSesi() {
        toko.resetTotal();
      },
    }),
    [sesi, toko],
  );

  return <ContextSesiRacik.Provider value={nilai}>{children}</ContextSesiRacik.Provider>;
}

export function useSesiRacik(): NilaiContextSesiRacik {
  const ctx = useContext(ContextSesiRacik);
  if (!ctx) {
    throw new Error("useSesiRacik harus dipakai di dalam ProviderSesiRacik.");
  }
  return ctx;
}
