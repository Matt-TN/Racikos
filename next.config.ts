import type { NextConfig } from "next";

// cacheComponents dan partialPrefetching sengaja tidak dinyalakan (Matthew, 6 Desember 2026):
// keduanya menahan halaman lama di memori, termasuk foto di Layar 1 yang wajib dilepas (PRD C3.4).
const nextConfig: NextConfig = {};

export default nextConfig;
