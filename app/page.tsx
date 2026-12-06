import Link from "next/link";

// Tampilan sementara; landing dibuat di M4 (C3.1)
export default function Home() {
  return (
    <main>
      <h1>Racikos</h1>
      <p>Racikos sedang dibangun.</p>
      <p>
        <Link href="/masuk?mode=daftar">Daftar</Link> atau <Link href="/masuk">Masuk</Link>
      </p>
    </main>
  );
}
