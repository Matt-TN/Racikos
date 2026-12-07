// Adapter Gemini hanya untuk server (PRD B2, B3.2).
// Memakai SDK resmi @google/genai: kunci dan nama model selalu diambil dari variabel lingkungan.
import { GoogleGenAI, type ContentListUnion, type GenerateContentParameters } from "@google/genai";
import type { MasukanPanggilModel, PemanggilModel } from "./inti/ai";

export type KonfigGemini = {
  apiKey: string;
  modelUtama: string;
  modelCadangan?: string;
};

// Subset kecil dari klien GoogleGenAI supaya tes bisa menyuntikkan klien palsu tanpa kunci atau internet.
export type KlienGeminiMinimal = {
  models: {
    generateContent: (params: GenerateContentParameters) => Promise<{ text?: string }>;
  };
};

type ItemFoto = {
  data_base64: string;
  mime: "image/jpeg" | "image/png";
};

function pastikanDiServer() {
  if (typeof window !== "undefined") {
    throw new Error("lib/gemini.ts hanya boleh dijalankan di server.");
  }
}

// Membaca kunci dan nama model dari variabel lingkungan (tidak pernah diawali NEXT_PUBLIC_).
export function bacaKonfigGemini(env: Record<string, string | undefined> = process.env): KonfigGemini {
  pastikanDiServer();
  const apiKey = env.GEMINI_API_KEY?.trim();
  const modelUtama = env.GEMINI_MODEL_UTAMA?.trim();
  const modelCadangan = env.GEMINI_MODEL_CADANGAN?.trim() || undefined;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum diatur di variabel lingkungan.");
  }
  if (!modelUtama) {
    throw new Error("GEMINI_MODEL_UTAMA belum diatur di variabel lingkungan.");
  }

  return { apiKey, modelUtama, modelCadangan };
}

function adalahDaftarFoto(isi: unknown): isi is ItemFoto[] {
  if (!Array.isArray(isi) || isi.length === 0) return false;
  return isi.every(
    (item) =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as ItemFoto).data_base64 === "string" &&
      ((item as ItemFoto).mime === "image/jpeg" || (item as ItemFoto).mime === "image/png"),
  );
}

// Mengubah masukan gerbang AI menjadi format contents yang diterima @google/genai.
export function ubahIsiKeKonten(isi: unknown): ContentListUnion {
  if (adalahDaftarFoto(isi)) {
    return [
      { text: "Kenali semua bahan makanan yang terlihat pada foto berikut." },
      ...isi.map((foto) => ({
        inlineData: {
          data: foto.data_base64,
          mimeType: foto.mime,
        },
      })),
    ];
  }
  if (typeof isi === "string") {
    return isi;
  }
  return JSON.stringify(isi);
}

// Memastikan galat HTTP dari SDK selalu melempar properti numerik `status` agar panggilAI bisa membedakan
// 429, 5xx, 4xx, dan koneksi putus (tanpa status).
function lemparDenganStatusHttp(err: unknown): never {
  if (err && typeof err === "object") {
    const obj = err as { status?: unknown; statusCode?: unknown; response?: { status?: unknown } };
    if (typeof obj.status === "number") {
      throw err;
    }
    const status =
      typeof obj.statusCode === "number"
        ? obj.statusCode
        : typeof obj.response?.status === "number"
          ? obj.response.status
          : undefined;
    if (status !== undefined) {
      const salinan = err instanceof Error ? err : new Error("Galat HTTP dari Gemini.");
      (salinan as Error & { status?: number }).status = status;
      throw salinan;
    }
  }
  throw err;
}

// Membuat fungsi PemanggilModel untuk disuntikkan ke panggilAI (PRD B3.2).
// Di @google/genai 3.7.0, config.responseJsonSchema meneruskan JSON Schema utuh (termasuk $schema dari z.toJSONSchema),
// dan config.abortSignal meneruskan AbortSignal langsung ke fetch.
export function buatPemanggilGemini(opsi: { apiKey?: string; klien?: KlienGeminiMinimal } = {}): PemanggilModel {
  pastikanDiServer();
  let klienCache: KlienGeminiMinimal | undefined = opsi.klien;

  function ambilKlien(): KlienGeminiMinimal {
    if (!klienCache) {
      const apiKey = opsi.apiKey?.trim() || process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY belum diatur di variabel lingkungan.");
      }
      klienCache = new GoogleGenAI({ apiKey });
    }
    return klienCache;
  }

  return async (masukan: MasukanPanggilModel): Promise<string> => {
    const klien = ambilKlien();
    try {
      const respons = await klien.models.generateContent({
        model: masukan.model,
        contents: ubahIsiKeKonten(masukan.isi),
        config: {
          systemInstruction: masukan.instruksi,
          responseMimeType: "application/json",
          responseJsonSchema: masukan.skemaJson,
          abortSignal: masukan.signal,
        },
      });
      return respons.text ?? "";
    } catch (err) {
      lemparDenganStatusHttp(err);
    }
  };
}
