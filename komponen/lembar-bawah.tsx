"use client";

// Lembar bawah (bottom sheet) yang aman terhadap long press:
// hanya menutup saat klik latar kalau pointerdown juga dimulai di latar.
import { useEffect, useId, useRef, type ReactNode } from "react";
import { IkonSilang } from "./ikon";
import gaya from "./lembar-bawah.module.css";

export type PropertiLembarBawah = {
  terbuka: boolean;
  judul: string;
  subjudul?: string;
  subjudulPeringatan?: boolean;
  subjudulBahaya?: boolean;
  ilustrasi?: ReactNode;
  labelTutup: string;
  bisaTutup?: boolean;
  fokusDariKeyboard?: boolean;
  onTutup: () => void;
  children: ReactNode;
};

export function LembarBawah({
  terbuka,
  judul,
  subjudul,
  subjudulPeringatan = false,
  subjudulBahaya = false,
  ilustrasi,
  labelTutup,
  bisaTutup = true,
  fokusDariKeyboard = false,
  onTutup,
  children,
}: PropertiLembarBawah) {
  const idJudul = useId();
  const refPanel = useRef<HTMLDivElement | null>(null);
  const refPointerMulaiDiLatar = useRef(false);
  const refPemicuSebelum = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!terbuka) return;

    refPemicuSebelum.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflowSebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (fokusDariKeyboard) {
      const tombolPertama = refPanel.current?.querySelector<HTMLElement>(
        "button:not([data-tutup-lembar]), a[href]",
      );
      (tombolPertama ?? refPanel.current)?.focus();
    } else {
      refPanel.current?.focus();
    }

    function saatKeydown(acara: KeyboardEvent) {
      if (acara.key === "Escape" && bisaTutup) {
        acara.preventDefault();
        onTutup();
      }
    }

    window.addEventListener("keydown", saatKeydown);
    return () => {
      window.removeEventListener("keydown", saatKeydown);
      document.body.style.overflow = overflowSebelumnya;
      const pemicu = refPemicuSebelum.current;
      if (pemicu && document.contains(pemicu)) {
        pemicu.focus();
      }
    };
  }, [terbuka, bisaTutup, fokusDariKeyboard, onTutup]);

  if (!terbuka) return null;

  return (
    <div
      className={gaya.latar}
      onPointerDown={(acara) => {
        refPointerMulaiDiLatar.current = acara.target === acara.currentTarget;
      }}
      onClick={(acara) => {
        if (bisaTutup && acara.target === acara.currentTarget && refPointerMulaiDiLatar.current) {
          onTutup();
        }
        refPointerMulaiDiLatar.current = false;
      }}
    >
      <div
        ref={refPanel}
        className={gaya.panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
      >
        <div className={gaya.pegangan} aria-hidden="true" />
        <div className={gaya.kepala}>
          {ilustrasi ?? null}
          <div className={gaya.kepalaTeks}>
            <h2 id={idJudul} className={gaya.judul}>
              {judul}
            </h2>
            {subjudul ? (
              <p
                className={`${gaya.subjudul} ${
                  subjudulBahaya
                    ? gaya.subjudulBahaya
                    : subjudulPeringatan
                      ? gaya.subjudulPeringatan
                      : ""
                }`}
              >
                {subjudul}
              </p>
            ) : null}
          </div>
          {bisaTutup ? (
            <button
              type="button"
              data-tutup-lembar="true"
              className={gaya.tombolTutup}
              aria-label={labelTutup}
              onClick={onTutup}
            >
              <IkonSilang className={gaya.ikonTutup} strokeWidth={2.2} />
            </button>
          ) : null}
        </div>
        <div className={gaya.isi}>{children}</div>
      </div>
    </div>
  );
}
