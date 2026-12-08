import { afterEach, describe, expect, it, vi } from "vitest";
import { bacaKonfigGroq, buatPemanggilGroq } from "../lib/groq";

const masukan = {
  model: "m",
  instruksi: "aturan",
  isi: { bahan: ["telur"] },
  skemaJson: { $schema: "x", type: "object", properties: { a: { type: "array", maxItems: 3, items: { enum: ["b"] } } } },
  signal: new AbortController().signal,
};
const balas = (status: number, isi: unknown) => {
  const palsu = vi.fn<(url: string, opsi: RequestInit) => Promise<Response>>(async () => Response.json(isi, { status }));
  vi.stubGlobal("fetch", palsu);
  return palsu;
};

describe("adapter Groq", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("cukup kunci saja; nama model punya nilai bawaan", () => {
    expect(() => bacaKonfigGroq({})).toThrow(/GROQ_API_KEY/);
    expect(bacaKonfigGroq({ GROQ_API_KEY: " k " })).toEqual({
      apiKey: "k",
      modelUtama: "openai/gpt-oss-120b",
      modelCadangan: "openai/gpt-oss-20b",
    });
  });

  it("mengirim skema strict tanpa batas panjang, dan data pengguna terpisah dari instruksi", async () => {
    const palsu = balas(200, { choices: [{ message: { content: "{}" } }] });
    expect(await buatPemanggilGroq({ apiKey: "k" })(masukan)).toBe("{}");
    const isi = JSON.parse(String(palsu.mock.calls[0][1].body));
    expect(isi.response_format.json_schema).toEqual({
      name: "resep",
      strict: true,
      schema: { type: "object", properties: { a: { type: "array", items: { enum: ["b"] } } } },
    });
    expect(isi.messages).toEqual([
      { role: "system", content: "aturan" },
      { role: "user", content: '{"bahan":["telur"]}' },
    ]);
  });

  it.each([[429, 429], [413, 429], [503, 503], [401, 401]])("status %i diteruskan sebagai %i", async (asli, hasil) => {
    balas(asli, { error: { message: "rahasia" } });
    await expect(buatPemanggilGroq({ apiKey: "k" })(masukan)).rejects.toMatchObject({
      status: hasil,
      message: "Galat HTTP dari Groq.",
    });
  });

  it("JSON rusak dari Groq dianggap jawaban rusak, supaya dicoba ulang", async () => {
    balas(400, { error: { code: "json_validate_failed" } });
    expect(await buatPemanggilGroq({ apiKey: "k" })(masukan)).toBe("");
  });
});
