-- Hak akses tabel: RLS menentukan baris mana, hak akses menentukan siapa yang boleh menyentuh tabelnya.
-- Pengunjung tanpa akun (anon) tidak mendapat apa pun.
revoke all on profil, riwayat, sesi_racik from anon, authenticated;
grant select, insert, update, delete on profil, riwayat, sesi_racik to authenticated;
