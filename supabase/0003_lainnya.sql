-- Menambahkan kolom isian "Lainnya" untuk alat masak dan pantangan di tabel profil (PRD A10, C3.3).
alter table profil
  add column if not exists alat_lain text[] not null default '{}',
  add column if not exists pantangan_lain text[] not null default '{}';
