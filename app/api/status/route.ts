// Cek server hidup, tanpa perlu masuk (B3.1). Versi = commit yang sedang terpasang di Vercel.
export function GET() {
  return Response.json({ ok: true, versi: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "lokal" });
}
