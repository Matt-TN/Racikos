import Link from "next/link";
import { IlustrasiDapur, LogoRacikos } from "@/komponen/ilustrasi";
import gayaKomponen from "@/komponen/tampilan.module.css";
import gaya from "./landing.module.css";

// Halaman depan publik (PRD C3.1, C6.3, C6.4) mengikuti arah desain kandidat-4.
export default function HalamanDepan() {
  return (
    <div className={gaya.halamanLanding}>
      <header className={gaya.kepalaNav}>
        <div className={gaya.kepalaNavIsi}>
          <Link href="/" className={gayaKomponen.merk}>
            <span className={gayaKomponen.merkLencana} aria-hidden="true">
              <LogoRacikos className={gayaKomponen.merkIkon} />
            </span>
            <span className={gayaKomponen.merkNama}>Racikos</span>
          </Link>
          <Link href="/masuk" className={gayaKomponen.tautanAksi}>
            Masuk
          </Link>
        </div>
      </header>

      <main className={gaya.utama}>
        <section className={gaya.hero} aria-labelledby="judul-landing">
          <h1 id="judul-landing" className={gaya.judul}>
            Ada bahan, tapi bingung mau masak apa?
          </h1>

          <div className={gaya.ilustrasiWadah}>
            <IlustrasiDapur className={gaya.ilustrasiSvg} />
          </div>

          <div className={gaya.isiHero}>
            <p className={gaya.pengantar}>
              Foto bahan yang kamu punya, cek daftarnya, lalu pilih dari sampai tiga resep satu
              porsi.
            </p>
            <div className={gaya.barisCta}>
              <Link href="/masuk?mode=daftar" className={gayaKomponen.tombolUtama}>
                Daftar
              </Link>
              <Link href="/masuk" className={gayaKomponen.tombolSekunder}>
                Masuk
              </Link>
            </div>
            <p className={gaya.catatanJujur}>
              Resep dibuat AI, lalu dicek dengan aturan alat dan pantangan. Foto diproses Google
              untuk kenali bahan, tidak disimpan Racikos.
            </p>
          </div>
        </section>

        <section className={gaya.pitaLangkah} aria-label="Tiga langkah memakai Racikos">
          <div className={gaya.pitaLangkahIsi}>
            <div className={gaya.langkah}>
              <span className={gaya.nomorLangkah} aria-hidden="true">
                1
              </span>
              <div>
                <h2 className={gaya.judulLangkah}>Foto bahan</h2>
                <p className={gaya.ketLangkah}>Sampai 5 foto, atau ketik langsung.</p>
              </div>
            </div>

            <div className={gaya.langkah}>
              <span className={gaya.nomorLangkah} aria-hidden="true">
                2
              </span>
              <div>
                <h2 className={gaya.judulLangkah}>Cek daftar</h2>
                <p className={gaya.ketLangkah}>
                  Jawab tanda &ldquo;Benar?&rdquo; dan tandai bahan yang kurang segar supaya dipakai
                  duluan.
                </p>
              </div>
            </div>

            <div className={gaya.langkah}>
              <span className={gaya.nomorLangkah} aria-hidden="true">
                3
              </span>
              <div>
                <h2 className={gaya.judulLangkah}>Pilih resep</h2>
                <p className={gaya.ketLangkah}>
                  Pilih dari sampai tiga resep satu porsi yang sesuai alat masak dan pantanganmu.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={gaya.kaki}>
        <div className={gaya.kakiIsi}>
          <span>Racikos untuk resep satu porsi dari bahan yang kamu punya.</span>
          <Link href="/privasi" className={gaya.tautanPrivasi}>
            Pemberitahuan privasi
          </Link>
        </div>
      </footer>
    </div>
  );
}
