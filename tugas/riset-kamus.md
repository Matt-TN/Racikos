# Riset M1: Kandidat Kamus Alergen dan Bahan Pantangan

Dokumen ini adalah hasil riset M1 untuk meninjau dan memperkaya draf awal `data/aturan-bahan.json` (PRD B6). Semua URL sumber di bawah sudah dibuka langsung dan dibaca isinya sebelum dikutip (HTTP 200). File `data/aturan-bahan.json` **belum diubah**; kelompok memeriksa daftar kandidat ini lebih dulu sebelum memutuskan kata kunci final.

## Acuan Regulasi Indonesia (dibuka dan diverifikasi)

1. **Peraturan Badan Pangan Nasional Nomor 1 Tahun 2023 tentang Label Pangan Segar**
   URL: https://peraturan.bpk.go.id/Download/367994/Peraturan%20Badan%20Pangan%201%20Tahun%202023%20tentang%20Label%20Pangan%20Segar.pdf
2. **Peraturan BPOM Nomor 20 Tahun 2021** (perubahan atas Peraturan BPOM Nomor 31 Tahun 2018 tentang Label Pangan Olahan)
   URL: https://peraturan.bpk.go.id/Download/175158/Peraturan%20BPOM%20Nomor%2020%20Tahun%202021.pdf
3. **Edukasi LPPOM MUI tentang istilah babi dan alkohol/khamr**
   - https://halalmui.org/kenali-istilah-babi-dalam-komposisi-produk/
   - https://halalmui.org/what-is-the-difference-between-alcohol-khamr-and-non-khamr/

Catatan regulasi: kedua regulasi Indonesia mengelompokkan alergen pangan utama menjadi serealia mengandung gluten (gandum, barli, haver/oat, dll.), krustasea, telur, ikan, kacang tanah, kedelai, susu, kacang pohon (*tree nuts*), dan sulfit. Kelompok `babi` dan `alkohol` ditambahkan khusus untuk pantangan pengguna Racikos (PRD B6).

---

## Tabel Kandidat Bahan dan Produk Kemasan Indonesia

Penanda pada kolom kata kunci: **(baru)** = belum ada di draf `data/aturan-bahan.json`; **(sudah di draf)** = sudah ada di draf dan diverifikasi dari sumber.

| Kelompok | Kata kunci | Produk atau bahan | URL sumber | Keyakinan |
|---|---|---|---|---|
| `telur` | `mayones` (sudah di draf), `mayonais` (baru) | Mayones / Kewpie Mayonaise (label: `EGG Yolk 15%`) | https://world.openfoodfacts.org/product/8719189240177 | Tinggi (tercantum langsung di label komposisi) |
| `telur` | `mayones` (sudah di draf) | Mayones umum (minyak nabati, telur ayam, cuka) | https://id.wikipedia.org/wiki/Mayones | Tinggi (bahan utama mayones standar) |
| `telur` | `telur asin` (baru) | Telur asin (telur itik yang diasinkan; sudah tercakup kata `telur`) | https://id.wikipedia.org/wiki/Telur_asin | Tinggi |
| `telur` | `telur puyuh` (baru) | Telur puyuh (sudah tercakup kata `telur`) | https://id.wikipedia.org/wiki/Telur_puyuh | Tinggi |
| `telur` | `pempek` (baru) | Pempek (adonan ikan tenggiri/gabus, tapioka, dan telur) | https://id.wikipedia.org/wiki/Pempek | Sedang (sebagian pempek dos tanpa ikan, tetapi umumnya memakai telur) |
| `telur` | `indomie` / `mi instan` (baru, perlu pertimbangan) | Indomie Mi Goreng Original (label ID: `perisa sintetik (mengandung telur, susu)`) | https://id.openfoodfacts.org/produk/0089686010947/indomie-mi-goreng-original-indofood | Tinggi untuk Indomie Mi Goreng Original; Sedang untuk merek/varian mi instan lain |
| `telur` | `indomie` (baru, perlu pertimbangan) | Indomie Mi Goreng Aceh (label ID: `Perisa Sintetik Sapi (Udang, Ikan, Telur, Susu)`) | https://world.openfoodfacts.org/product/0089686043204 | Tinggi untuk varian ini; berbeda antarvarian |
| `telur` | `energen` / `telur bubuk` (baru) | Energen Vanilla 34g (label ID: `Telur Bubuk (0,01%)`) | https://world.openfoodfacts.org/product/8996001440124 | Tinggi (tercantum langsung di label komposisi) |
| `ikan` | `sarden` (sudah di draf) | ABC Sarden Saus Cabai (label ID: `Ikan Sarden (51%)`) | https://world.openfoodfacts.org/product/0711844330115 | Tinggi |
| `ikan` | `kecap ikan` (sudah di draf), `nam pla` (baru), `patis` (baru) | Kecap ikan / *fish sauce* (fermentasi ikan dengan garam) | https://id.wikipedia.org/wiki/Kecap_ikan | Tinggi |
| `ikan` | `kecap inggris` (baru), `worcestershire` (baru) | Kecap Inggris / Lea & Perrins Worcestershire Sauce (label: `Anchovies (Fish)`) | https://world.openfoodfacts.org/product/5000111041836 | Tinggi untuk versi autentik; Sedang untuk kecap Inggris lokal tertentu yang tanpa teri |
| `ikan` | `kecap inggris` (baru) | Kecap Inggris (umumnya mengandung ikan teri) | https://id.wikipedia.org/wiki/Kecap_inggris | Tinggi (aman untuk ditolak bagi alergi ikan) |
| `ikan` | `katsuobushi` (baru), `bonito` (baru) | Katsuobushi (serutan ikan cakalang kering untuk kaldu/topping) | https://id.wikipedia.org/wiki/Katsuobushi | Tinggi |
| `ikan` | `dashi` (baru) | Kaldu dashi Jepang (sari kombu dan katsuobushi/ikan kering) | https://id.wikipedia.org/wiki/Dasyi | Tinggi (kecuali dashi vegetarian khusus) |
| `ikan` | `pindang` (baru) | Ikan pindang / pindang tongkol / cue (olahan ikan rebus bergaram) | https://id.wikipedia.org/wiki/Pindang | Tinggi |
| `ikan` | `pempek` (baru) | Pempek (berbahan daging ikan tenggiri atau gabus) | https://id.wikipedia.org/wiki/Pempek | Tinggi |
| `ikan` | `otak-otak` (baru) | Otak-otak (berbahan daging ikan tenggiri cincang) | https://id.wikipedia.org/wiki/Otak-otak | Tinggi |
| `ikan` | `bakso ikan` (baru), `surimi` (baru) | Bakso ikan / olahan pasta ikan (*surimi*) | https://id.wikipedia.org/wiki/Bakso_ikan | Tinggi |
| `ikan` | `tenggiri` (baru) | Ikan tenggiri (bahan siomay, pempek, otak-otak, kerupuk) | https://id.wikipedia.org/wiki/Tenggiri | Tinggi |
| `ikan` | `cakalang` (baru) | Ikan cakalang (sering jadi lauk suwir/fufu dan bahan katsuobushi) | https://id.wikipedia.org/wiki/Cakalang | Tinggi |
| `ikan` | `kembung` (baru) | Ikan kembung (lauk ikan harian kos) | https://id.wikipedia.org/wiki/Ikan_kembung | Tinggi |
| `ikan` | `bandeng` (baru) | Ikan bandeng (sering dijumpai sebagai bandeng presto) | https://id.wikipedia.org/wiki/Bandeng | Tinggi |
| `ikan` | `lele` (baru) | Ikan lele | https://id.wikipedia.org/wiki/Lele | Tinggi |
| `ikan` | `patin` (baru) | Ikan patin | https://id.wikipedia.org/wiki/Patin | Tinggi |
| `ikan` | `ikan roa` / `roa` (baru) | BonCabe Rasa Ikan Roa (label ID: `Ikan Roa 11.11%`) | https://world.openfoodfacts.org/product/8995899209141 | Tinggi (tercantum langsung di label) |
| `ikan` | `terasi` (baru untuk `ikan`), `belacan` (baru) | Terasi / belacan (fermentasi ikan atau udang rebon) | https://id.wikipedia.org/wiki/Terasi | Sedang-Tinggi (bisa berbahan ikan atau udang rebon; aman ditolak) |
| `ikan` | `petis` (baru untuk `ikan`) | Petis (kuah pindang ikan, kupang, atau udang) | https://id.wikipedia.org/wiki/Petis | Sedang-Tinggi (petis ikan/pindang banyak dipakai di Jawa) |
| `ikan` | `royco` (catatan jejak) | Royco Bumbu Ekstrak Daging Sapi (UFS ID: fasilitas bersama `gluten, ikan, krustasea, moluska, kacang`) | https://www.unileverfoodsolutions.co.id/id/product/royco-bumbu-ekstrak-daging-sapi-1-5kg-43-ID-694838.html | Rendah (hanya peringatan kontaminasi silang, bukan bahan utama) |
| `seafood` | `terasi` (sudah di draf), `belacan` (baru) | Terasi / belacan (fermentasi udang rebon atau ikan) | https://id.wikipedia.org/wiki/Terasi | Tinggi |
| `seafood` | `sambal terasi` (baru, tercakup `terasi`) | ABC Sambal Nusantara Terasi (label: `shrimp paste 6%`, alergen `crustaceans`) | https://world.openfoodfacts.org/product/0711844120396 | Tinggi |
| `seafood` | `saus tiram` (sudah di draf), `saori saus tiram` (baru) | Saori Saus Tiram (label ID: `ekstrak tiram 12,8%`) | https://world.openfoodfacts.org/product/8992770096135 | Tinggi |
| `seafood` | `petis` (sudah di draf), `kupang` (baru) | Petis udang / petis kupang (kuah udang, kupang, atau pindang ikan) | https://id.wikipedia.org/wiki/Petis | Tinggi |
| `seafood` | `ebi` (sudah di draf) | Ebi (udang kecil kering untuk tumisan dan sambal) | https://id.wikipedia.org/wiki/Ebi | Tinggi |
| `seafood` | `kerupuk udang` (baru, tercakup `udang`) | Kerupuk udang (adonan tapioka dan udang) | https://id.wikipedia.org/wiki/Kerupuk_udang | Tinggi |
| `seafood` | `cincalok` (baru), `cencaluk` (baru) | Cincalok (fermentasi udang kecil khas Kalbar dan Kepri untuk sambal) | https://id.wikipedia.org/wiki/Cincalok | Tinggi |
| `seafood` | `saus xo` (baru), `kapis` (baru), `scallop` (baru) | Saus XO (kapis/kerang kering, udang kering, ikan kering) | https://id.wikipedia.org/wiki/Saus_XO | Tinggi |
| `seafood` | `indomie mi goreng aceh` (catatan varian) | Indomie Mi Goreng Aceh (label ID: `Perisa Sintetik Sapi (Udang, Ikan, Telur, Susu)`) | https://world.openfoodfacts.org/product/0089686043204 | Sedang (hanya varian tertentu, tidak semua mi instan) |
| `kacang_tanah` | `bumbu kacang` (sudah di draf), `saus kacang` (baru), `sambal kacang` (baru), `bumbu pecel` (sudah di draf) | Bumbu kacang / saus kacang / sambal kacang / bumbu pecel (dari kacang tanah goreng) | https://id.wikipedia.org/wiki/Bumbu_kacang | Tinggi |
| `kacang_tanah` | `selai kacang` (sudah di draf), `mentega kacang` (baru), `peanut butter` (baru) | Selai kacang / Skippy Creamy Peanut Butter (label: `roasted peanuts`) | https://world.openfoodfacts.org/product/0037600110754 | Tinggi |
| `kacang_tanah` | `selai kacang` (sudah di draf) | Morin Selai Coklat Kacang (label ID: `kacang tanah (26%)`) | https://world.openfoodfacts.org/product/8995952008230 | Tinggi |
| `kacang_tanah` | `minyak kacang` (baru) | Minyak kacang tanah (*peanut oil*, sering dipakai di masakan Asia/Tionghoa) | https://id.wikipedia.org/wiki/Minyak_kacang | Tinggi |
| `kacang_tanah` | `pecel` (baru) | Pecel (sayuran rebus disiram sambal kacang tanah) | https://id.wikipedia.org/wiki/Pecel | Tinggi |
| `kacang_tanah` | `gado-gado` (baru) | Gado-gado (disiram bumbu sambal kacang) | https://id.wikipedia.org/wiki/Gado-gado | Tinggi |
| `kacang_tanah` | `ketoprak` (baru) | Ketoprak (disiram saus kacang) | https://id.wikipedia.org/wiki/Ketoprak_(makanan) | Tinggi |
| `kacang_lain` | `mete` (sudah di draf), `mede` (sudah di draf) | Kacang mete / kacang mede (biji jambu mete) | https://id.wikipedia.org/wiki/Jambu_mete | Tinggi |
| `kacang_lain` | `almond` (sudah di draf), `badam` (baru), `almon` (baru) | Kacang almond / badam | https://id.wikipedia.org/wiki/Badam | Tinggi |
| `kacang_lain` | `susu almond` (tercakup `almond`) | Minuman / susu almond (label: `2,3% almonds`, alergen `nuts`) | https://world.openfoodfacts.org/product/4056489346357 | Tinggi |
| `kacang_lain` | `kenari` (sudah di draf) | Kacang kenari Maluku | https://id.wikipedia.org/wiki/Kenari_biasa | Tinggi |
| `kacang_lain` | `kemiri` (sudah di draf) | Kemiri (*candlenut*; sangat umum di bumbu halus masakan Indonesia) | https://id.wikipedia.org/wiki/Kemiri | Tinggi (catatan botani: bukan famili *Juglandaceae*, tetapi secara praktis di Indonesia masuk daftar waspada kacang pohon/biji pohon) |
| `kacang_lain` | `pistachio` (sudah di draf), `pistasio` (baru) | Pistachio / badam hijau | https://id.wikipedia.org/wiki/Badam_hijau | Tinggi |
| `kacang_lain` | `hazelnut` (baru), `nutella` (baru) | Hazelnut / Nutella (label: `NOISETTES 13%`, alergen `nuts`) | https://world.openfoodfacts.org/product/3017620425035 | Tinggi |
| `kacang_lain` | `walnut` (baru) | Walnut / kacang kamiling (termasuk daftar kacang pohon BPOM) | https://id.wikipedia.org/wiki/Kacang_kamiling | Tinggi |
| `kacang_lain` | `macadamia` (baru), `makadamia` (baru) | Macadamia / perande (termasuk daftar kacang pohon BPOM) | https://id.wikipedia.org/wiki/Perande | Tinggi |
| `kedelai` | `kecap` (sudah di draf), `kecap manis` (tercakup `kecap`) | Bango Kecap Manis (label ID: `Kedelai Hitam (3%)`) | https://world.openfoodfacts.org/product/8999999002503 | Tinggi |
| `kedelai` | `kecap` (sudah di draf) | ABC Kecap Manis (label: `Soybean (2.1%), Wheat`) | https://world.openfoodfacts.org/product/0711844110182 | Tinggi |
| `kedelai` | `kecap` (sudah di draf) | ABC Kecap Asin (label: ekstrak kedelai + gandum) | https://world.openfoodfacts.org/product/0711844115026 | Tinggi |
| `kedelai` | `shoyu` (baru), `soy sauce` (baru) | Kikkoman Soy Sauce / Shoyu (label: `water, soybeans, wheat, salt`) | https://world.openfoodfacts.org/product/8715035110106 | Tinggi |
| `kedelai` | `saus tiram` (baru untuk `kedelai`) | Saori Saus Tiram (label ID: `protein kedelai terhidrolisa`, `minyak kedelai`) | https://world.openfoodfacts.org/product/8992770096135 | Tinggi (banyak merek saus tiram di Indonesia memakai protein/kecap kedelai) |
| `kedelai` | `saus teriyaki` (baru), `teriyaki` (baru) | Saori Saus Teriyaki (label ID: `kecap asin`, `protein kedelai terhidrolisa`) | https://world.openfoodfacts.org/product/8992770096234 | Tinggi |
| `kedelai` | `tahu` (sudah di draf), `tofu` (baru) | Tahu / tofu (endapan sari kedelai) | https://id.wikipedia.org/wiki/Tahu | Tinggi |
| `kedelai` | `tempe` (sudah di draf) | Tempe (fermentasi kedelai) | https://id.wikipedia.org/wiki/Tempe | Tinggi |
| `kedelai` | `kembang tahu` (baru), `kulit tahu` (baru) | Kembang tahu / *tofu skin* (lapisan perebusan kedelai) | https://id.wikipedia.org/wiki/Kembang_tahu | Tinggi |
| `kedelai` | `tauco` (sudah di draf), `taoco` (baru) | Tauco (fermentasi biji kedelai dan tepung terigu) | https://id.wikipedia.org/wiki/Tauco | Tinggi |
| `kedelai` | `miso` (baru) | Miso / sup miso instan (label: `graines de SOJA`, `tofu`) | https://world.openfoodfacts.org/product/4902663010197 | Tinggi |
| `kedelai` | `edamame` (baru) | Edamame (kacang kedelai muda dalam polong) | https://id.wikipedia.org/wiki/Edamame | Tinggi |
| `kedelai` | `natto` (baru) | Natto (fermentasi kedelai Jepang) | https://id.wikipedia.org/wiki/Natt%C5%8D | Tinggi |
| `kedelai` | `saus hoisin` (baru), `hoisin` (baru) | Saus hoisin (umumnya berbahan kedelai fermentasi) | https://en.wikipedia.org/wiki/Hoisin_sauce | Tinggi |
| `kedelai` | `gochujang` (baru) | Gochujang (mengandung *meju*/bubuk kedelai fermentasi) | https://en.wikipedia.org/wiki/Gochujang | Tinggi |
| `kedelai` | `lesitin kedelai` (tercakup `kedelai`) | Energen Vanilla (label ID: `Lesitin Kedelai`); juga ada di banyak bumbu instan seperti Sajiku Bumbu Ikan Goreng (`bumbu bawang putih (mengandung kedelai)`) | https://world.openfoodfacts.org/product/8992770074027 | Tinggi untuk produk ini; Sedang untuk bumbu instan generik |
| `kedelai` | `indomie` (baru, perlu pertimbangan) | Indomie Mi Goreng Original (label ID: `kecap manis (mengandung kedelai dan gandum)`) | https://id.openfoodfacts.org/produk/0089686010947/indomie-mi-goreng-original-indofood | Tinggi (hampir semua mi goreng instan memakai kecap kedelai) |
| `susu` | `susu` (sudah di draf), `susu bubuk` (tercakup `susu`) | Indomilk UHT (label: `Recombined milk, skimmed milk powder, milk fat, Fresh milk`) | https://world.openfoodfacts.org/product/8993007000239 | Tinggi |
| `susu` | `susu kental manis` (sudah di draf), `kental manis` (baru), `skm` (baru) | Susu kental manis / SKM | https://id.wikipedia.org/wiki/Susu_kental_manis | Tinggi |
| `susu` | `susu evaporasi` (tercakup `susu`) | Susu evaporasi | https://id.wikipedia.org/wiki/Susu_evaporasi | Tinggi |
| `susu` | `keju` (sudah di draf), `cheddar` (baru), `mozzarella` (baru), `parmesan` (baru) | Keju (penggumpalan protein susu/kasein) | https://id.wikipedia.org/wiki/Keju | Tinggi |
| `susu` | `mentega` (sudah di draf), `butter` (sudah di draf) | Mentega / butter (produk krim susu) | https://id.wikipedia.org/wiki/Mentega | Tinggi (bedakan dengan margarin nabati murni) |
| `susu` | `krim` (sudah di draf), `cream` (baru) | Krim / kepala susu (*whipping cream*, *cooking cream*) | https://id.wikipedia.org/wiki/Krim | Tinggi |
| `susu` | `yogurt` (sudah di draf), `yoghurt` (baru) | Yoghurt / yogurt (fermentasi susu) | https://id.wikipedia.org/wiki/Yoghurt | Tinggi |
| `susu` | `minyak samin` (baru), `ghee` (baru) | Minyak samin / ghee (mentega dari lemak susu yang dimurnikan) | https://id.wikipedia.org/wiki/Minyak_samin | Tinggi |
| `susu` | `whey` (baru), `kasein` (baru), `laktosa` (baru) | Whey / air dadih (turunan susu di keju, krimer, minuman serbuk) | https://id.wikipedia.org/wiki/Air_dadih | Tinggi |
| `susu` | `krimer` (baru, perlu pertimbangan) | Energen Coklat (label: `Non-dairy Creamer (...Sodium Caseinate...)`, `Whey Powder`, `Milk Powder`) | https://world.openfoodfacts.org/product/8996001440049 | Tinggi (banyak krimer "nabati" di Indonesia memakai natrium kaseinat dari susu) |
| `susu` | `roti tawar` (catatan risiko) | Sari Roti Roti Tawar (label ID: `pengemulsi (mengandung susu)`) | https://world.openfoodfacts.org/product/8992907110017 | Sedang (tergantung merek roti, tapi Sari Roti sangat umum di kos) |
| `susu` | `indomie` (catatan risiko) | Indomie Mi Goreng Original (label ID: `perisa sintetik (mengandung telur, susu)`) | https://id.openfoodfacts.org/produk/0089686010947/indomie-mi-goreng-original-indofood | Sedang-Tinggi (tergantung varian mi instan) |
| `susu` | `nutella` / `selai coklat` (catatan risiko) | Nutella (label: `LAIT écrémé en poudre 8,7%`) & Morin Selai Coklat Kacang (`susu skim bubuk`) | https://world.openfoodfacts.org/product/8995952008230 | Tinggi untuk produk cokelat susu kemasan ini |
| `gandum` | `tepung terigu` (sudah di draf), `terigu` (baru), `gandum` (baru) | Tepung Terigu Segitiga Biru (label: `Wheat Flour`, mengandung alergen gluten) | https://world.openfoodfacts.org/product/8993296201119 | Tinggi |
| `gandum` | `roti` (sudah di draf) | Sari Roti Roti Tawar (label ID: `Tepung terigu (mengandung gluten)`) | https://world.openfoodfacts.org/product/8992907110017 | Tinggi |
| `gandum` | `mi` (sudah di draf, hati-hati substring!), `mie` (baru), `mi instan` (baru), `indomie` (baru) | Mi instan / Indomie Mi Goreng Original (label ID: `Tepung terigu` dan `kecap manis (mengandung kedelai dan gandum)`) | https://id.openfoodfacts.org/produk/0089686010947/indomie-mi-goreng-original-indofood | Tinggi (catatan: bihun, kwetiau, dan soun berbahan beras/pati, bukan gandum) |
| `gandum` | `kecap` (sudah di draf) | ABC Kecap Manis (label: `Soybean (2.1%), Wheat`) & ABC Kecap Asin (`gluten, soybeans`) | https://world.openfoodfacts.org/product/0711844110182 | Tinggi untuk ABC/Kikkoman (catatan: Bango Kecap Manis tidak mencantumkan gandum; tetap aman menolak `kecap` generik) |
| `gandum` | `shoyu` (baru), `soy sauce` (baru) | Kikkoman Soy Sauce (label: `water, soybeans, wheat, salt`) | https://world.openfoodfacts.org/product/8715035110106 | Tinggi |
| `gandum` | `tepung panir` (sudah di draf), `tepung roti` (baru), `panko` (baru) | Tepung roti / tepung panir / panko (dari roti kering) | https://id.wikipedia.org/wiki/Tepung_roti | Tinggi |
| `gandum` | `nugget` (baru), `nuget` (baru), `tepung bumbu` (baru) | Fiesta Schnitzel / nugget ayam (label ID: `Tepung Roti (mengandung Gluten)`, `Tepung Batter (mengandung Gluten)`) | https://world.openfoodfacts.org/product/8993207125008 | Tinggi (hampir semua nugget & tepung bumbu goreng komersial memakai terigu) |
| `gandum` | `pasta` (sudah di draf), `spaghetti` (sudah di draf), `makaroni` (baru), `fusilli` (baru) | Makaroni / pasta gandum (dari tepung terigu/gandum durum) | https://id.wikipedia.org/wiki/Makaroni | Tinggi |
| `gandum` | `pangsit` (baru), `kulit pangsit` (tercakup `pangsit`), `wonton` (baru) | Pangsit / kulit pangsit (lembaran tepung terigu) | https://id.wikipedia.org/wiki/Pangsit | Tinggi |
| `gandum` | `tauco` (baru untuk `gandum`) | Tauco (kedelai rebus diaduk dengan tepung terigu lalu difermentasi) | https://id.wikipedia.org/wiki/Tauco | Tinggi |
| `gandum` | `kecap inggris` (baru untuk `gandum`) | Lea & Perrins Worcestershire Sauce (label: `Malt Vinegar (from Barley)`, alergen `gluten`) | https://world.openfoodfacts.org/product/5000111041836 | Sedang-Tinggi (tergantung apakah memakai cuka malt/barli) |
| `gandum` | `barli` (baru), `barley` (baru), `oat` (baru), `havermut` (baru), `malt` (baru) | Barli & haver/oat (masuk kategori serealia mengandung gluten pada Perbadan Bapanas & PerBPOM; juga di Energen `Oat`, `Ekstrak Malt`) | https://id.wikipedia.org/wiki/Barli | Tinggi untuk barli/malt; Sedang untuk oat (sering kontaminasi silang gluten & disebut di regulasi RI) |
| `babi` | `babi` (sudah di draf), `pork` (baru), `pig` (baru), `swine` (baru), `hog` (baru), `boar` (baru), `porcine` (baru), `b2` (baru), `khinzir` (baru) | Istilah babi pada label kemasan dan menu menurut edukasi LPPOM MUI | https://halalmui.org/kenali-istilah-babi-dalam-komposisi-produk/ | Tinggi (sumber resmi edukasi LPPOM MUI) |
| `babi` | `bacon` (sudah di draf), `ham` (sudah di draf) | Bacon & ham (produk irisan/paha daging babi; contoh label: `Filet de porc`) | https://world.openfoodfacts.org/product/3154230040286 | Tinggi (meski ada *beef bacon*, aman menolak `bacon` dan `ham` generik) |
| `babi` | `lard` (sudah di draf), `minyak babi` (sudah di draf), `lemak babi` (tercakup `babi`) | Lemak babi / lard | https://id.wikipedia.org/wiki/Lemak_babi | Tinggi |
| `babi` | `samcan` (sudah di draf), `pork belly` (baru) | Samcan / daging perut babi | https://id.wikipedia.org/wiki/Samcan | Tinggi |
| `babi` | `char siu` (sudah di draf), `chashu` (baru) | Char siu / babi panggang merah | https://id.wikipedia.org/wiki/Babi_panggang_merah | Tinggi |
| `babi` | `lapchiong` (baru), `lap cheong` (baru) | Lapchiong (sosis Tionghoa tradisional berbahan babi) | https://id.wikipedia.org/wiki/Lapchiong | Tinggi |
| `babi` | `maling` (baru), `luncheon` (baru) | Maling Pork Luncheon Meat (label ID: `daging babi`; label EN: `Pork Meat 72%, Ham Meat 10%`) | https://world.openfoodfacts.org/product/6902131110181 | Tinggi (sangat umum sebagai lauk kaleng babi di Indonesia; `luncheon` merek lain bisa ayam/sapi) |
| `babi` | `tonkotsu` (baru), `tonkatsu` (baru), `yakibuta` (baru), `kakuni` (baru), `cu nyuk` (baru), `dwaeji` (baru) | Istilah masakan Jepang/Tionghoa/Korea berbahan babi (kaldu tulang babi, irisan babi goreng, dll.) | https://halalmui.org/kenali-istilah-babi-dalam-komposisi-produk/ | Tinggi |
| `babi` | `bak kut teh` (baru) | Bak kut teh (sup iga/tulang babi khas Tionghoa; hindari kata pendek `bak` sendirian) | https://id.wikipedia.org/wiki/Bak_kut_teh | Tinggi |
| `babi` | `bipang` (baru) | Bipang / babi panggang (mis. bipang Ambawang) | https://id.wikipedia.org/wiki/Babi_panggang_(Indonesia) | Sedang-Tinggi (catatan: di Jawa "bipang/jipang" juga bisa berarti jajanan beras, tetapi aman dicegah di konteks lauk) |
| `babi` | `prosciutto` (baru) | Prosciutto (ham kering kaki babi) | https://id.wikipedia.org/wiki/Prosciutto | Tinggi |
| `babi` | `pepperoni` (baru), `salami` (baru) | Pepperoni / salami (tradisional memakai daging babi atau campuran babi-sapi) | https://id.wikipedia.org/wiki/Pepperoni | Sedang (di Indonesia ada versi sapi halal, tetapi generik berisiko babi) |
| `babi` | `saus xo` (baru untuk `babi`) | Saus XO (resep tradisional Kantonis memakai ham Jinhua) | https://id.wikipedia.org/wiki/Saus_XO | Sedang (tergantung apakah saus XO memakai ham atau versi halal) |
| `alkohol` | `angciu` (sudah di draf), `shaoxing` (baru), `arak masak` (sudah di draf) | Angciu / Shaoxing Cooking Wine (label: `Rice Wine 98.5%`, fermentasi beras ketan) | https://world.openfoodfacts.org/product/6908873000322 | Tinggi |
| `alkohol` | `angciu` (sudah di draf), `shaoxing` (baru) | Shaoxing wine / huangjiu (arak masak masakan Tionghoa) | https://en.wikipedia.org/wiki/Shaoxing_wine | Tinggi |
| `alkohol` | `mirin` (sudah di draf) | Mirin / Yutaka Mirin (label: `Fermented rice alcohol (2%)`; tradisional 10–14% alkohol) | https://world.openfoodfacts.org/product/5014276512018 | Tinggi |
| `alkohol` | `mirin` (sudah di draf) | Mirin (bumbu masak Jepang beralkohol 10–14%) | https://id.wikipedia.org/wiki/Mirin | Tinggi |
| `alkohol` | `sake` (sudah di draf), `arak beras` (baru), `rice wine` (baru) | Sake / arak beras (fermentasi beras beralkohol) | https://id.wikipedia.org/wiki/Sake | Tinggi |
| `alkohol` | `rum` (baru), `rhum` (baru) | Rum (distilasi molase beralkohol; sering dipakai di kue, puding, vla) | https://id.wikipedia.org/wiki/Rum | Tinggi |
| `alkohol` | `tuak` (baru) | Tuak (fermentasi nira/beras beralkohol Nusantara) | https://id.wikipedia.org/wiki/Tuak | Tinggi |
| `alkohol` | `anggur masak` (sudah di draf), `wine` (baru), `red wine` (baru), `white wine` (baru), `bir` (baru), `beer` (baru) | Minuman/bahan beralkohol (*khamr*) yang sering muncul di resep barat/marinasi | https://halalmui.org/what-is-the-difference-between-alcohol-khamr-and-non-khamr/ | Tinggi |
| `alkohol` | `saus teriyaki` (catatan risiko) | Teriyaki tradisional (glaze dari kecap asin, mirin, dan gula) | https://en.wikipedia.org/wiki/Teriyaki | Rendah-Sedang (versi halal kemasan Indonesia seperti Saori Teriyaki tidak mengandung alkohol, tetapi resep teriyaki buatan sendiri sering memakai mirin) |
| `alkohol` | `miso` (catatan risiko) | Pasta miso impor tertentu (label Hikari Miso: mengandung `alcool`) | https://world.openfoodfacts.org/product/4902663010197 | Rendah-Sedang (tidak semua miso mengandung alkohol tambahan; tergantung merek impor) |
| `alkohol` | `tape` / `tapai` (catatan opsional) | Tapai singkong / ketan (fermentasi ragi menghasilkan sedikit alkohol) | https://id.wikipedia.org/wiki/Tapai | Rendah (secara budaya Indonesia umum dikonsumsi, perlu keputusan kelompok apakah masuk pantangan alkohol masak) |

---

## Catatan Risiko Pencocokan & Temuan Penting untuk Kelompok (M1)

1. **Risiko *false positive* pada pencocokan substring di pemeriksa (`lib/inti/pemeriksa.ts`):**
   - Kata pendek seperti `mi` (sudah ada di draf `gandum`) akan ikut mencocokkan kata `minyak`, `kemiri`, `tumis`, `samin`, dan `cumi` jika pencocokan tidak memakai batas kata (*word boundary*).
   - Kata `bak` (dari daftar LPPOM MUI) jangan dimasukkan sendirian ke `babi` karena akan menolak `bakso`, `bakwan`, `bakar`, dan `bakmi`. Pakai frasa lengkap seperti `bak kut teh`.
   - Kata `rum` di `alkohol` berisiko mencocokkan `harum` atau `serumpun` jika tidak memakai batas kata!
   - Kata `ham` (sudah ada di draf `babi`) berisiko mencocokkan `hampir` atau `paham` jika tidak memakai batas kata!
   - Kata `oat` di `gandum` berisiko mencocokkan `coat` (meski teks Indonesia jarang).
   - **Saran:** Pastikan pemeriksa memakai pencocokan batas kata (`\b` / pemisah non-huruf) saat mencocokkan `kata_kunci`, dan kelompok tetap meninjau kata pendek sebelum memasukkan ke `data/aturan-bahan.json`.
2. **Produk kemasan umum kos dengan alergen tersembunyi:**
   - **Indomie Mi Goreng Original** ternyata memuat **4 kelompok alergen sekaligus**: `gandum` (tepung terigu + kecap), `kedelai` (kecap manis), `telur` (perisa sintetik), dan `susu` (perisa sintetik). Varian **Indomie Mi Goreng Aceh** bahkan menambahkan `udang` dan `ikan` di perisanya.
   - **Saori Saus Tiram** mengandung `seafood` (ekstrak tiram) **dan** `kedelai` (protein kedelai terhidrolisa + minyak kedelai).
   - **Kecap Manis ABC** dan **Kikkoman** mengandung `kedelai` **dan** `gandum`, sedangkan **Kecap Bango** tidak mencantumkan gandum (tetap aman mempertahankan `kecap` di `gandum` demi kehati-hatian, sesuai PRD B4).
   - **Sari Roti Roti Tawar** mengandung `gandum` **dan** `susu` (di pengemulsi).
   - **Energen** mengandung `gandum`, `susu` (susu bubuk + natrium kaseinat/whey), `kedelai` (lesitin kedelai), dan `telur` (telur bubuk).
3. **Bihun, kwetiau, dan soun BUKAN gandum:** Sumber Wikipedia memverifikasi bahwa bihun dan kwetiau dibuat dari tepung beras, sedangkan soun dari pati (kacang hijau/tapioka/sagu). Jangan masukkan ke `gandum` (justru bisa jadi alternatif aman pengganti mi gandum).

---

## Catatan Serah Terima (tidak ditulis ke `tugas/CATATAN.md` karena sedang dipakai Claude Code)

### 2026-12-06, Gemini (Antigravity), M1-riset-kamus

- **Dibuat:** `tugas/riset-kamus.md` berisi acuan regulasi RI (Perbadan Bapanas No. 1/2023, PerBPOM No. 20/2021 jo. 31/2018, edukasi LPPOM MUI) dan tabel kandidat bahan serta produk kemasan Indonesia untuk seluruh 10 kelompok `PANTANGAN` di `data/aturan-bahan.json`.
- **Gagal atau diblokir:** beberapa kueri pencarian awal ke `world.openfoodfacts.org` terkena rate-limit HTTP 503 dan beberapa tebakan URL manual ke `peraturan.bpk.go.id` serta `halalmui.org` menghasilkan halaman berbeda/404; semuanya tidak dikutip. Hanya URL kanonik yang berhasil dibuka langsung (HTTP 200) dan dibaca isinya yang dimasukkan ke tabel.
- **Belum yakin:** (1) apakah kelompok ingin memasukkan produk kemasan generik seperti `indomie` atau `roti tawar` ke kelompok `telur`/`susu` (karena berbeda antarvarian/merek), atau cukup ke `gandum`/`kedelai`; (2) apakah `tape`/`tapai` dimasukkan ke `alkohol`; (3) apakah pemeriksa di `lib/inti/pemeriksa.ts` sudah memakai *word boundary* untuk kata pendek seperti `mi`, `ham`, `rum`.
- **File yang diubah:** hanya membuat `tugas/riset-kamus.md`. Tidak menyentuh `data/aturan-bahan.json`, `tugas/CATATAN.md`, paket, atau commit git.
- **Untuk agen / kelompok berikutnya:** kelompok meninjau kandidat di tabel atas (termasuk catatan *false positive* kata pendek `mi`, `ham`, `rum`, dan variasi merek kecap/mi instan/teriyaki), memilih kata kunci final, lalu memperbarui `data/aturan-bahan.json` dan mengganti `status` dari `"belum dicek kelompok"`.
