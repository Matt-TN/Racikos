// Uji kedua endpoint di laptop dengan akun uji A dan Gemini sungguhan (B11). Memakai kuota: 1 pengenalan bahan
// ditambah 1 sampai 3 permintaan resep. Jalankan server dulu, lalu `npm run uji-api -- <foto.jpg> [foto2.jpg]`.
// Login dibaca dari .env.local seperti cek-rls. Skrip tidak mencetak email, kata sandi, atau cookie.
import { readFile } from "node:fs/promises";
import { createServerClient } from "@supabase/ssr";

// Cookie sesi hanya pernah dikirim ke laptop ini
const SERVER = "http://localhost:3000";
const BAHAN_DASAR = ["garam", "gula", "minyak goreng", "kecap manis", "bawang merah", "bawang putih"];

function ambilEnv(nama: string): string {
  const nilai = process.env[nama];
  if (!nilai) throw new Error(`${nama} belum diisi di .env.local`);
  return nilai;
}

// Klien @supabase/ssr menulis cookie sesi dalam bentuk yang sama dengan browser
const cookie = new Map<string, string>();
const supabase = createServerClient(
  ambilEnv("NEXT_PUBLIC_SUPABASE_URL"),
  ambilEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
  {
    cookies: {
      getAll: () => [...cookie].map(([name, value]) => ({ name, value })),
      setAll: (daftar) => daftar.forEach(({ name, value }) => cookie.set(name, value)),
    },
  },
);

async function kirim(rute: string, isi: unknown) {
  const mulai = Date.now();
  const res = await fetch(`${SERVER}${rute}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: [...cookie].map(([nama, nilai]) => `${nama}=${encodeURIComponent(nilai)}`).join("; "),
    },
    body: JSON.stringify(isi),
  });
  const jawaban = await res.json();
  console.log(`\n${rute}: ${res.status}, ${((Date.now() - mulai) / 1000).toFixed(1)} detik`);
  console.log(JSON.stringify(jawaban, null, 2));
  if (!res.ok) throw new Error(`${rute} gagal`);
  return jawaban;
}

try {
  const foto = process.argv.slice(2);
  if (foto.length === 0) throw new Error("Sertakan minimal satu foto JPEG");

  const { error } = await supabase.auth.signInWithPassword({
    email: ambilEnv("UJI_EMAIL_A"),
    password: ambilEnv("UJI_SANDI_A"),
  });
  if (error) throw new Error(`Akun uji A tidak bisa masuk: ${error.code ?? error.status}`);

  const profil = await supabase.from("profil").select("alat, pantangan").maybeSingle();
  if (profil.error) throw new Error(`Profil tidak bisa dibaca: ${profil.error.code}`);
  if (!profil.data) {
    const baru = { alat: ["rice_cooker", "kompor", "teflon"], pantangan: ["seafood"], bahan_dasar: BAHAN_DASAR };
    const { error: gagal } = await supabase.from("profil").insert(baru);
    if (gagal) throw new Error(`Profil uji tidak bisa dibuat: ${gagal.code}`);
  }
  console.log(profil.data ? `Profil A: ${JSON.stringify(profil.data)}` : "Profil uji A dibuat");

  const { bahan } = await kirim("/api/kenali-bahan", {
    foto: await Promise.all(
      foto.map(async (jalur) => ({ data_base64: (await readFile(jalur)).toString("base64"), mime: "image/jpeg" })),
    ),
  });
  await kirim("/api/racik-resep", {
    bahan: bahan
      .filter((b: { kondisi: string }) => b.kondisi !== "busuk")
      .map((b: { nama: string; kondisi: string }) => ({
        nama: b.nama,
        hampir_busuk: b.kondisi === "kurang_segar",
      })),
    bahan_dasar: BAHAN_DASAR,
  });
} catch (galat) {
  console.error(galat instanceof Error ? galat.message : "Uji API gagal.");
  process.exitCode = 1;
} finally {
  await supabase.auth.signOut({ scope: "local" });
}
