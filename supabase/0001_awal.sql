-- Profil: satu baris per pengguna (C3.3)
create table profil (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  alat text[] not null,
  pantangan text[] not null default '{}',
  bahan_dasar text[] not null default '{}',
  diubah_pada timestamptz not null default now()
);

-- Riwayat masak (C3.8). id dibuat halaman saat Layar 4 dibuka, jadi ketukan ganda tidak membuat baris ganda
create table riwayat (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  sesi_id uuid,
  dimasak_pada timestamptz not null default now(),
  nama_menu text not null check (char_length(nama_menu) between 1 and 80),
  bahan_utama text not null check (char_length(bahan_utama) between 1 and 40),
  jenis_masakan text not null check (char_length(jenis_masakan) <= 20),
  hampir_busuk_terpakai text[] not null default '{}',
  rating smallint check (rating between 1 and 5)
);

-- Catatan uji: satu baris per sesi racik (C5)
create table sesi_racik (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  mulai_pada timestamptz not null default now(),       -- Layar 1 dibuka
  jalur text check (jalur in ('foto', 'ketik')),
  jumlah_foto smallint,
  bahan_dikenali smallint,
  bahan_dihapus smallint,
  bahan_ditambah smallint,
  tanda_busuk_diubah smallint,
  daftar_tampil_pada timestamptz,
  cari_menu_pada timestamptz,
  resep_tampil_pada timestamptz,
  resep_tampil smallint,
  ditolak jsonb,                                       -- JawabanRacik.ditolak tanpa nama bahan (C5)
  percobaan smallint,
  ms_kenali integer,
  ms_racik integer,
  model_dipakai text,
  dipilih_pada timestamptz,                            -- resep pertama dibuka di Layar 4
  selesai_masak_pada timestamptz
);

-- Row Level Security: setiap pengguna hanya membaca dan mengubah barisnya sendiri
alter table profil enable row level security;
alter table riwayat enable row level security;
alter table sesi_racik enable row level security;

create policy "profil milik sendiri" on profil for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "riwayat milik sendiri" on riwayat for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "sesi milik sendiri" on sesi_racik for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
