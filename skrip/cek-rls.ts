// Cek RLS (PRD B10.2): membuktikan pengguna B dan pengunjung tanpa akun tidak bisa membaca atau mengubah data A.
// Jalankan dengan `npm run cek-rls`. Dua akun uji diisi sendiri di .env.local. Skrip tidak mencetak email atau kata sandi.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const TABEL = ["profil", "riwayat", "sesi_racik"] as const;
let adaGagal = false;

function catat(langkah: string, lolos: boolean, keterangan = "") {
  if (!lolos) adaGagal = true;
  console.log(`${lolos ? "lolos" : "GAGAL"}  ${langkah}${!lolos && keterangan ? ` (${keterangan})` : ""}`);
}

function ambilEnv(nama: string): string {
  const nilai = process.env[nama];
  if (!nilai) throw new Error(`${nama} belum diisi di .env.local`);
  return nilai;
}

function buatKlien(): SupabaseClient {
  return createClient(ambilEnv("NEXT_PUBLIC_SUPABASE_URL"), ambilEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function masuk(akun: "A" | "B") {
  const klien = buatKlien();
  const { data, error } = await klien.auth.signInWithPassword({
    email: ambilEnv(`UJI_EMAIL_${akun}`),
    password: ambilEnv(`UJI_SANDI_${akun}`),
  });
  if (error) throw new Error(`Akun uji ${akun} tidak bisa masuk: ${error.code ?? error.status}`);
  return { klien, id: data.user.id };
}

async function jalankan() {
  const a = await masuk("A");
  const b = await masuk("B");
  if (a.id === b.id) throw new Error("Akun uji A dan B harus berbeda");
  const anon = buatKlien();

  const idRiwayat = crypto.randomUUID();
  const idSesi = crypto.randomUUID();
  const idTitipan = crypto.randomUUID(); // baris yang dicoba ditulis B atas nama A
  const riwayat = { nama_menu: "Uji RLS", bahan_utama: "uji", jenis_masakan: "lainnya" };
  // Profil A yang sudah ada tidak ditimpa, dan hanya dihapus lagi kalau dibuat skrip ini
  let profilDibuat = false;

  try {
    // 1. A menulis datanya sendiri, lalu membacanya. Tanpa ini, "B tidak melihat apa-apa" tidak membuktikan apa pun.
    const profilA = await a.klien.from("profil").select("user_id");
    if (profilA.data?.length === 0) {
      const { error } = await a.klien.from("profil").insert({ alat: ["kompor"] });
      profilDibuat = !error;
    }
    await a.klien.from("riwayat").insert({ id: idRiwayat, ...riwayat });
    await a.klien.from("sesi_racik").insert({ id: idSesi });
    for (const tabel of TABEL) {
      const { data, error } = await a.klien.from(tabel).select("user_id");
      catat(`A menulis dan membaca ${tabel} miliknya`, Boolean(data?.some((baris) => baris.user_id === a.id)), error?.code);
      // 42501 = peran authenticated belum diberi hak akses ke tabel. Langkah lain jadi tidak berarti.
      if (error) throw new Error(`Tabel ${tabel} tidak bisa dibaca pemiliknya: ${error.code} ${error.message}`);
    }

    // 2. B hanya melihat barisnya sendiri
    for (const tabel of TABEL) {
      const { data, error } = await b.klien.from(tabel).select("user_id");
      catat(`B tidak melihat ${tabel} milik orang lain`, Boolean(data?.every((baris) => baris.user_id === b.id)), error?.code);
    }

    // 3. B mencoba mengubah, menghapus, dan menulis atas nama A
    await b.klien.from("profil").update({ alat: ["diubah B"] }).eq("user_id", a.id);
    await b.klien.from("riwayat").update({ nama_menu: "Diubah B" }).eq("id", idRiwayat);
    await b.klien.from("sesi_racik").update({ model_dipakai: "diubah B" }).eq("id", idSesi);
    const diubah = {
      profil: await a.klien.from("profil").select("alat").contains("alat", ["diubah B"]),
      riwayat: await a.klien.from("riwayat").select("id").eq("id", idRiwayat).eq("nama_menu", "Diubah B"),
      sesi_racik: await a.klien.from("sesi_racik").select("id").eq("id", idSesi).eq("model_dipakai", "diubah B"),
    };
    for (const tabel of TABEL) catat(`B tidak bisa mengubah ${tabel} milik A`, diubah[tabel].data?.length === 0);

    for (const tabel of TABEL) {
      const [kolom, nilai] = { profil: ["user_id", a.id], riwayat: ["id", idRiwayat], sesi_racik: ["id", idSesi] }[tabel];
      await b.klien.from(tabel).delete().eq(kolom, nilai);
      const { data } = await a.klien.from(tabel).select("user_id").eq(kolom, nilai);
      catat(`B tidak bisa menghapus ${tabel} milik A`, data?.length === 1);
    }

    const titipan = {
      riwayat: await b.klien.from("riwayat").insert({ id: idTitipan, user_id: a.id, ...riwayat }),
      sesi_racik: await b.klien.from("sesi_racik").insert({ id: idTitipan, user_id: a.id }),
    };
    // 42501 = ditolak policy. Galat lain (misalnya koneksi putus) bukan bukti.
    catat("B tidak bisa menulis riwayat atas nama A", titipan.riwayat.error?.code === "42501", titipan.riwayat.error?.code);
    catat("B tidak bisa menulis sesi_racik atas nama A", titipan.sesi_racik.error?.code === "42501", titipan.sesi_racik.error?.code);

    // 4. Tanpa masuk: kosong, atau ditolak karena tidak punya hak akses
    for (const tabel of TABEL) {
      const { data, error } = await anon.from(tabel).select("user_id");
      catat(`Tanpa masuk, ${tabel} tidak terbaca`, data?.length === 0 || error?.code === "42501", error?.code);
    }
  } finally {
    // 5. Hapus baris uji
    const hapus = [
      await a.klien.from("riwayat").delete().in("id", [idRiwayat, idTitipan]),
      await a.klien.from("sesi_racik").delete().in("id", [idSesi, idTitipan]),
      ...(profilDibuat ? [await a.klien.from("profil").delete().eq("user_id", a.id)] : []),
    ];
    catat("Baris uji dihapus", hapus.every(({ error }) => !error));
  }
}

try {
  await jalankan();
} catch (galat) {
  catat("Skrip berhenti", false, galat instanceof Error ? galat.message : "galat tidak dikenal");
}
console.log(adaGagal ? "\nAda yang GAGAL. Jangan pakai database ini untuk penguji." : "\nSemua lolos.");
process.exitCode = adaGagal ? 1 : 0;
