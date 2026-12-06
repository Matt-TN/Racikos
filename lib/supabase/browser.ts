// Klien Supabase untuk komponen yang berjalan di browser (panduan resmi @supabase/ssr).
import { createBrowserClient } from "@supabase/ssr";

export function buatKlienBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
