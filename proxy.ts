import type { NextRequest } from "next/server";
import { perbaruiSesi } from "@/lib/supabase/proxy";

export function proxy(request: NextRequest) {
  return perbaruiSesi(request);
}

// Dilewati: file statis, dan /api/status supaya tetap menjawab walaupun Supabase bermasalah
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/status$|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
