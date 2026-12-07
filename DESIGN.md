# Racikos Design System

Source of truth for Racikos visual styling, derived from the approved `kandidat-4` prototype (`#D64800` solid orange on warm paper) and aligned with PRD C3, C6.3, C6.4, C6.5, and C6.6.

> Note on landing typography: where PRD C6.2 suggests a giant serif landing, Racikos currently follows the approved `kandidat-4` direction using Figtree bold (`800`) paired with the solid kitchen scene illustration.

## 1. Visual Principles

- **One warm light theme.** Warm paper (`#FFFDF9`) as the page canvas, pure white (`#FFFFFF`) for elevated cards, inputs, bottom navigation, and bottom sheets, and near-black (`#161412`) ink.
- **Solid orange leads sparingly.** `#D64800` is reserved for primary actions, active photo borders, unanswered `Benar?` alerts, step numbers, brand mark, rating stars, and focus rings. Never use pale tinted or translucent orange boxes behind statuses or cards.
- **No pills around statuses.** Every status keeps its clear Indonesian word as plain text (with high-contrast `--orange-text` when needing attention, never colour alone).
- **One consistent solid drawing language.** Ingredients, cooking tools, the waiting pan, and the landing kitchen scene use flat solid colourful SVG shapes with soft warm grounding shadows. Unknown ingredients fall back to a neutral folded pantry bag drawing. No letter-initial badges and no AI-generated dish photos.
- **Single readable column on laptops.** Work screens and auth/privacy screens stay centered in one readable column (`max-width: 30rem`) on wide screens with no preview bar and no decorative phone frame. The landing page (`/`) expands to a clean two-column hero + three-step strip up to `75rem`.
- **Two surface modes (PRD C6.4).** `/` is a Persuade surface (kitchen illustration, clear headline, three steps, Daftar and Masuk). All signed-in pages and `/masuk` are Operate surfaces using standard web controls, generous touch targets, and calm scannability.

## 2. Colour Tokens (`app/globals.css`)

| Token | Value | Role |
|---|---|---|
| `--paper` | `#FFFDF9` | Main warm paper canvas |
| `--white` | `#FFFFFF` | Cards, text inputs, bottom dock, bottom sheets |
| `--well` | `#F3EFE8` | Subtle warm hover surface and segmented tab tray |
| `--well-press` | `#E8E1D5` | Active/pressed row surface |
| `--disabled-bg` | `#ECEAE5` | Disabled primary button background |
| `--disabled-ink` | `#625C55` | Disabled primary button text |
| `--ink` | `#161412` | Primary text, confirmed dark ticks, checked boxes, raised `Racik` dock button |
| `--ink-muted` | `#5B554E` | Secondary metadata and helper text (contrast >= 7:1 on `#FFFDF9`) |
| `--placeholder` | `#6B655D` | Input placeholder text (contrast >= 5.4:1 on `#FFFFFF`) |
| `--line` | `#E6E0D6` | Hairline dividers and card borders |
| `--line-strong` | `#D6CFC3` | Input borders and secondary button borders |
| `--line-hover` | `#BDB5A8` | Secondary button hover border |
| `--checkbox-border` | `#A69E92` | Unchecked checkbox outline |
| `--orange` | `#D64800` | Primary button fill, brand mark, step numbers, focus ring, unanswered `Benar?` ring, stars |
| `--orange-press` | `#B83D00` | Primary button hover/pressed fill |
| `--orange-text` | `#BC3C00` | Inline alert text (`Benar?`, `Hampir busuk`, active bottom tab; contrast >= 5.5:1) |
| `--danger` | `#B91C1C` | Form errors and destructive actions (`Hapus`, `Hapus data saya`) |
| `--camera-stage` | `#1C1916` | Dark backdrop behind real photo previews on Layar 1 |
| `--scrim` | `rgba(22, 20, 18, 0.44)` | Modal bottom sheet backdrop |
| `--star-empty` | `#CFC8BC` | Unselected rating star |

## 3. Typography (`Figtree`)

Loaded with `next/font/google` (`--font-figtree`, weights `400, 500, 600, 700, 800`, `display: "swap"`). Fallback: `system-ui, -apple-system, BlinkMacSystemFont, sans-serif`.

All sizes use `rem` so browser text scaling works seamlessly. Never disable browser zoom.

| Role | Size (`rem`) | Weight | Line Height | Tracking |
|---|---:|---:|---:|---:|
| Landing H1 (desktop) | `3rem` | 800 | `1.08` | `-0.035em` |
| Landing H1 (mobile) | `1.6875rem` | 800 | `1.14` | `-0.03em` |
| Recipe detail title (Layar 4) | `1.4375rem` | 800 | `1.18` | `-0.025em` |
| App screen title (`h1`) | `1.375rem` | 800 | `1.2` | `-0.025em` |
| Recipe card title & cooking steps | `1.1875rem` | 800 / 500 | `1.2` / `1.5` | `-0.015em` / `0` |
| Primary CTA button | `1.125rem` | 700 | `1.25` | `0` |
| Ingredient & history row title | `1.0625rem` | 700 | `1.25` | `0` |
| Body, statuses, metadata, inputs | `1rem` | 400–600 | `1.4–1.5` | `0` |
| Bottom dock / compact camera labels | `0.875rem` | 600–800 | `1.15` | `0` |

Use `font-variant-numeric: tabular-nums` on counts, timers, step numbers, and ratings.

## 4. Spacing, Layout & Corners

- **Spacing scale:** `--space-1: 0.25rem` (4 px), `--space-2: 0.5rem` (8 px), `--space-3: 0.75rem` (12 px), `--space-4: 1rem` (16 px), `--space-5: 1.25rem` (20 px), `--space-6: 1.5rem` (24 px), `--space-8: 2rem` (32 px), `--space-10: 2.5rem` (40 px), `--space-12: 3rem` (48 px).
- **Columns:** `--col-app: 30rem` (480 px single centered column for all app, auth, and privacy screens), `--col-landing: 75rem` (1200 px max container for landing).
- **Radii:** `--r-sm: 8px`, `--r-md: 12px`, `--r-lg: 18px`, `--r-sheet: 20px`, `--r-full: 999px`.
- **Touch targets:** Minimum `3rem × 3rem` (`48 × 48 px`) for every interactive button, checkbox row, tab, close control, and link. Primary CTAs use `min-height: 3.375rem` (`54 px`).
- **Motion:** `--ease: cubic-bezier(0.22, 1, 0.36, 1)` for subtle `120–200ms` transitions; fully disabled under `@media (prefers-reduced-motion: reduce)`.

## 5. Components & Interaction Patterns

### Buttons & Controls
- **Primary button:** Solid `--orange` background, `--white` text, `min-height: 3.375rem`, `--r-md`. Disabled state uses `--disabled-bg` + `--disabled-ink` paired with a visible explanation line (`--orange-text`) whenever action is blocked.
- **Secondary button:** `--white` fill, `1.5px solid --line-strong`, `--ink` text, `min-height: 3rem`.
- **Plain text link action:** Underlined `--ink` text (`min-height: 3rem`), used for `"Ketik bahan saja"`, `"Kembali ke cek bahan"`, and secondary skip links.
- **Focus indicator:** `2.5px solid var(--orange)` with `2px` offset on `:focus-visible`. Modal sheet panels suppress outline on the outer dialog container (`outline: none`) while inner buttons keep full `:focus-visible` rings.

### Bottom Navigation Dock (`komponen/navigasi-bawah.tsx`)
- Fixed/sticky at the bottom of the signed-in app column on `--white` with `1px solid --line` top border and `env(safe-area-inset-bottom)` padding.
- **Order (PRD C6.4):** `Riwayat` | raised circular dark `Racik` camera button | `Profil`.
- **Layar 1 (`/racik`) exception:** Hide the centre `Racik` button (`Riwayat` and `Profil` in a 2-column grid), because `Ambil foto` / `Kamera` is already the hero action on screen.
- **Profil awal (`/profil-awal`) exception:** Hide the bottom dock completely until the initial profile is saved.

### Bottom Sheets (`komponen/lembar-bawah.tsx`)
- Slides up from the bottom inside the viewport, capped to `--col-app` width on laptops, with top drag handle (`2.25rem × 0.25rem`), header + `48 × 48 px` close button, and `min-height: 3.375rem` action rows.
- **Keyboard & touch safety:** Closes on `Escape` and restores focus to the trigger. Closes on backdrop click **only** when `pointerdown` also started on the backdrop, preventing sheets opened by long press from closing when the finger lifts.

### Layar 1: Camera-First Photo Screen (`komponen/layar-foto.tsx`)
- **0 photos:** Open viewfinder frame with corner marks, solid plate-of-ingredients illustration, `"Foto bahan yang kamu punya"`, honest Google processing line, big solid `#D64800` `Ambil foto` button beside compact `Galeri` button, and plain `"Ketik bahan saja"` link.
- **1–5 photos:** Real photo preview (`object-fit: contain`/`cover` on `--camera-stage`) with `48 × 48 px` remove control, horizontal thumbnail filmstrip with `Kamera` and `Galeri` add buttons, Google processing line, and solid `#D64800` `Kenali bahan` primary CTA.

### Layar 2: Spotify-Style Ingredient Check (`komponen/layar-cek-bahan.tsx`)
- Helper line directly above list: `"Ketuk atau tekan lama bahan untuk ubah."`
- Each row (`min-height: 3.875rem`) has one solid ingredient drawing (`48 × 48 px`), ingredient name (`1.0625rem` bold), one plain status line (`Benar?`, `Hampir busuk?`, `Hampir busuk`, `Dari foto`, or `Ditambah manual`), and one right circular control (`48 × 48 px` hit target):
  - Unanswered `Benar?`: orange outline circle with cross `×`. Opens sheet with `"Ya, benar"` and `"Hapus"`.
  - Confirmed item: solid near-black circle with white tick.
- Tapping or long-pressing (`450 ms`, native text selection & context menu disabled) a row opens the edit sheet:
  - Row marked `"Hampir busuk?"`: `"Ya, hampir busuk"`, `"Hapus tanda"`, and `"Hapus"`.
  - Row marked confirmed `"Hampir busuk"`: `"Hapus tanda hampir busuk"` and `"Hapus"`.
  - Normal row: `"Tandai hampir busuk"` and `"Hapus"`.
- Typing an ingredient already in the list (case- and extra-space-insensitive) blocks addition and displays `"<Nama> sudah ada di daftar."` (e.g. `"Telur sudah ada di daftar."`).
- Any ingredient currently in the main list is hidden from `"Bahan dasar yang biasa kamu punya"` below so an item never appears in both places.

### Proses & Layar 3 (`komponen/layar-pilihan.tsx`)
- **Waiting screen:** Solid pan illustration, `"Sebentar, lagi diracik"`, and **only** the single active stage label from the hook (`"Meracik resep"` or `"Mengecek alat dan pantangan"`) next to an orange spinner. No checkmarks for completed stages because the label runs on a timer.
- **Recipe cards:** Pure white cards (`1px solid --line`, `--r-lg`) leading with dish name (`1.1875rem` bold) and cooking time (`1rem` bold) beside up to 3 overlapping solid ingredient drawings, followed by tools + ingredient status line, optional orange-text `"Pakai ... yang hampir busuk"` or plain `"Mirip menu minggu ini"`, and plain `"dibuat AI"` at the bottom.

### Layar 4 (`komponen/layar-detail-resep.tsx`)
- Top bar with back link to `/racik/pilihan` and plain `"dibuat AI"`.
- Dish title, time/portions/tools metadata, ingredient drawings, and full-width `"Lolos cek pantangan: ..."` (or `"Profil tanpa pantangan"`).
- Clean two-column ingredient table with plain `"Pengganti untuk ..."` note.
- Large one-hand tappable cooking steps (`1.1875rem`, `line-height: 1.5`) with orange step numbers; tapping dims and strikes through finished steps locally.
- Sticky `"Selesai masak"` CTA opens a 1–5 star rating bottom sheet with `"Simpan ke riwayat"` and `"Lewati rating, simpan ke riwayat"`.

### Profil (`komponen/formulir-profil.tsx`, `komponen/layar-profil.tsx`) & Riwayat (`komponen/layar-riwayat.tsx`)
- **Profil dapur:** 3×2 Gojek-style solid cooking tool grid (`aria-pressed`, near-black border + top-right check badge when selected), Pantangan checklist (full A9 descriptions), `"Bahan dasar yang biasa kamu punya"` 2-column checklist, and account links (`Pemberitahuan privasi`, `Keluar`, destructive `Hapus data saya` with confirmation sheet).
- **Riwayat masak:** Chronological Spotify-style rows showing primary ingredient drawing, dish name, formatted date, and numeric rating (`5/5` or `Tanpa rating`).

## 6. Copy & Safety Rules

- **Indonesian only.** Never use em dashes (`—`).
- **No `"kos"` or `"anak kos"`** in any user-visible or accessible text (keep only the brand name `Racikos`).
- **Food honesty:** Never call food `"Segar"` or `"aman"`.
- **AI & checker honesty:** Write `"Resep dibuat AI, lalu dicek dengan aturan alat dan pantangan."`, `"Mengecek alat dan pantangan"`, and `"sampai tiga resep"`. Never write `"bebas seafood"`, `"memastikan"`, `"selalu dicek aturan pasti"`, or `"langsung dapat tiga resep"`.
- **Privacy honesty:** Never say `"Foto tidak disimpan"` alone; always explain that Google processes photos to recognize ingredients and Racikos does not store them.

## 7. Required UI States (PRD C6.6)

Every screen implements all required states:
- **Masuk & Daftar:** validation errors, wrong credentials, duplicate email, sign-ups closed, loading (`Memproses...`), offline/server errors via `pesanAkun`.
- **Profil & Profil awal:** empty/no-tool validation blocking save, saving state, saved feedback, load error + retry, delete confirmation sheet, deleting state, deleted state (`Isi profil lagi`).
- **Layar 1:** 0 photos, 1–5 photos, unreadable photo warning (`fotoGagal`), size/count limit warning, recognizing (`Sedang mengenali bahan dari foto...`), API errors, `KUOTA_HABIS` with `"Ketik bahan saja"` shortcut, resume link when an active list/recipe exists.
- **Layar 2:** session loading, empty list, all confirmed, unanswered `Benar?` blocking `"Cari menu"`, unconfirmed `Hampir busuk?`, invalid/duplicate/max ingredient error, >15 items smooth scroll, pantry deduplication.
- **Proses & Layar 3:** session loading, ingredients not ready, processing (single active stage), error + `"Coba lagi"`, expired session (`/masuk`), 3 recipes, fewer than 3 recipes (`Menampilkan X dari 3 resep`), 0 recipes passing checker, checker rejection notes (`ditolak`), `"Mirip menu minggu ini"`.
- **Layar 4:** session loading, recipe unavailable/expired, reading, rating sheet (optional 1–5 stars + error handling), saving, already saved (`Sudah tersimpan di riwayat` + navigation links).
- **Riwayat:** loading, load error + `"Coba lagi"`, empty (`"Masak menu pertamamu dari bahan yang kamu punya."` + `"Mulai racik"`), 1 or many rows with/without rating.
