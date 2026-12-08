// Adapter Groq untuk pembuat resep, hanya untuk server (PRD B2, B3.2). Pengenalan foto tetap di lib/gemini.ts.
import type { PemanggilModel } from "./inti/ai";

const URL_GROQ = "https://api.groq.com/openai/v1/chat/completions";

// Kuota Groq dihitung per model, jadi cadangannya model lain dengan kunci yang sama.
export function bacaKonfigGroq(env: Record<string, string | undefined> = process.env) {
  const apiKey = env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("GROQ_API_KEY belum diatur di variabel lingkungan.");
  return {
    apiKey,
    modelUtama: env.GROQ_MODEL_UTAMA?.trim() || "openai/gpt-oss-120b",
    modelCadangan: env.GROQ_MODEL_CADANGAN?.trim() || "openai/gpt-oss-20b",
  };
}

// Mode strict hanya menjamin bentuk JSON. Batas panjang dan jumlah dibuang dari skema, lalu tetap dicek Zod di panggilAI.
const BATAS_SKEMA = new Set(["$schema", "minLength", "maxLength", "minimum", "maximum", "minItems", "maxItems"]);

function skemaStrict(skema: unknown): unknown {
  return JSON.parse(JSON.stringify(skema, (kunci, nilai) => (BATAS_SKEMA.has(kunci) ? undefined : nilai)));
}

export function buatPemanggilGroq({ apiKey }: { apiKey: string }): PemanggilModel {
  return async ({ model, instruksi, isi, skemaJson, signal }) => {
    const res = await fetch(URL_GROQ, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: instruksi },
          { role: "user", content: JSON.stringify(isi) },
        ],
        response_format: { type: "json_schema", json_schema: { name: "resep", strict: true, schema: skemaStrict(skemaJson) } },
        reasoning_effort: "medium",
        include_reasoning: false,
        // shortcut: kuota gratis 8.000 token per menit per model, naikkan kalau kuotanya lebih besar
        max_completion_tokens: 5000,
      }),
      signal,
    });
    const jawaban = await res.json().catch(() => null);
    if (res.ok) return jawaban?.choices?.[0]?.message?.content ?? "";
    // JSON terpotong atau rusak: panggilAI mencoba ulang sekali
    if (jawaban?.error?.code === "json_validate_failed") return "";
    // 413 berarti permintaan melebihi kuota token per menit. Isi galat tidak ikut dilempar (B8).
    throw Object.assign(new Error("Galat HTTP dari Groq."), { status: res.status === 413 ? 429 : res.status });
  };
}
