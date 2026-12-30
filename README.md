# JagaSaku

[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88.2-61DAFB?logo=react&logoColor=black)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20Ready-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Platform](https://img.shields.io/badge/Platform-Android%20First-3DDC84?logo=android&logoColor=white)](https://www.android.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## [PROJECT INFO]

* **Project Name**: `JagaSaku`
* **One Line Description**: Aplikasi pengawas keuangan pribadi Android-first berbasis Expo SDK 58 dan AI Guardian dengan sistem kantong anggaran (envelope budgeting), pencatatan berbasis chat, grafik tren pengeluaran real, dan skema backend siap Supabase.
* **Problem Statement**: Banyak orang tahu total saldonya tetapi tetap kebablasan belanja karena tidak tahu uang mana yang aman dipakai, mana yang wajib dilindungi (saldo minimum bank, dana darurat), dan berapa batas aman harian. Aplikasi pencatat tradisional juga sering terasa kaku karena mengharuskan banyak form manual.
* **Target Users**: Pengguna pribadi di Indonesia (mahasiswa, pekerja, freelancer) yang ingin mencatat transaksi secepat mengirim pesan chat, memisahkan uang belanja vs tabungan secara tegas, dan berdiskusi dengan AI sebelum melakukan pembelian.

---

## [FEATURES]

* **AI Guardian Chat (`AI`)**: Catat pemasukan/pengeluaran dari bahasa sehari-hari, tanya sisa kantong, dan diskusi keamanan belanja sebelum membeli sesuatu. Balasan AI diformat otomatis (`**tebal**`, `*tebal*`, `_miring_`, `` `kode` ``) agar tidak pernah menampilkan simbol markdown mentah.
* **Draft Transaksi Interaktif**: Setiap pernyataan transaksi menghasilkan kartu `DRAFT TRANSAKSI` dengan badge jumlah item, ikon keluar/masuk, nominal berwarna, pill **Ubah** untuk memilih kantong langsung di chat, dan konfirmasi 1-tap `Simpan`.
* **Riwayat Sesi & Lampiran Chat**: Kelola beberapa sesi percakapan seperti ChatGPT, mulai chat baru, hapus sesi lama, serta lampirkan foto bukti bayar dari kamera/galeri.
* **Multi-Provider AI Fallback**: Rantai fallback otomatis **Gemini** (utama) -> **Groq** (fallback 1) -> **OpenRouter** (fallback 2) -> **parser lokal offline** saat semua API gagal atau tanpa internet.
* **Manajemen Kantong Dinamis (`Saldo`)**: Bagi saldo total ke 3 tipe kantong (`Belum dialokasikan`, `Belanja`, `Terlindungi`). Tambah/hapus kantong bebas (uang kantong yang dihapus otomatis kembali ke `Belum dialokasikan`).
* **Grafik Tren Pengeluaran Real**: Grafik kurva SVG (`react-native-svg`) yang dihitung langsung dari transaksi `expense` aktual untuk periode `Harian` (7 hari), `Mingguan` (bulan berjalan), dan `Bulanan` (5 bulan terakhir), lengkap dengan garis batas anggaran dan pembanding periode sebelumnya.
* **Penanganan Defisit Otomatis**: Saldo kantong minus tetap bisa disimpan lalu langsung memicu banner peringatan `CRITICAL` dan sheet 1-tap `DeficitSheet` untuk menutup defisit dari kantong lain.
* **Scan Struk (`Scan`)**: Antarmuka kamera/galeri siap dihubungkan ke pipeline OCR struk dan QRIS.
* **Riwayat Transaksi (`Riwayat`)**: Daftar transaksi terkelompok per tanggal (`Hari ini`, `Kemarin`, tanggal) dengan filter tipe transaksi dan filter kantong.
* **Akun & Setelan Personal (`Akun`)**: Edit profil + foto (`expo-image-picker`), pilihan gaya bahasa AI (`Strict`, `Adaptive`, `Ringkas`), slider ambang peringatan kantong (`50%–95%`), mode tampilan (`Terang`, `Gelap`, `Sistem`), dan sembunyikan nominal saldo (`Rp••••••`).

---

## [TECH STACK]

* **Mobile Framework**: Expo SDK 58 (`~58.1.5`), React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3`
* **Navigation & UI**: Expo Router (`~58.1.2`), `@expo/ui` (`~58.2.1`), `react-native-svg`, `expo-image`, `expo-image-picker`
* **Design System**: Clean Light Sky Blue (`#F7F8FA` / `#FFFFFF` / `#0284C7`) dan Dark Mode pair (`#070B14` / `#0D1526` / `#38BDF8`)
* **AI Orchestration**: Google Gemini (`gemini-3.5-flash-lite`), Groq (`openai/gpt-oss-20b`), OpenRouter (`openrouter/free`), plus regex local fallback
* **Backend Schema (Ready)**: Supabase PostgreSQL (DDL + Row Level Security migrations di `supabase/migrations/`)
* **State & Architecture**: React Context (`use-jagasaku`, `use-auth`) + pure `.ts` service layer tanpa JSX

---

## [ARCHITECTURE]

### System Overview

Aplikasi memisahkan UI, styling, state React, dan logika bisnis murni (`src/services/*.ts`) agar backend mock lokal dapat diganti ke Supabase tanpa mengubah komponen layar.

```text
┌──────────────────────────────────────────────────────────┐
│                  JagaSaku Mobile (Android)               │
│     Expo Router Tabs: AI | Saldo | Scan | Riwayat | Akun │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────┐
│               Hooks & Reactive State Layer               │
│    use-jagasaku  ·  use-auth  ·  use-color-scheme        │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────┐
│                 Pure Service Layer (.ts)                 │
│  balance · transaction · pocket · chat · parser · auth   │
│                     ai.service.ts                        │
└──────────────┬───────────────────────────┬───────────────┘
               │                           │
               ▼                           ▼
┌────────────────────────────┐   ┌─────────────────────────┐
│      AI Fallback Chain     │   │  Supabase (Ready DDL)   │
│ 1. Gemini                  │   │ • profiles / accounts   │
│ 2. Groq                    │   │ • pockets / transactions│
│ 3. OpenRouter              │   │ • chat_sessions/messages│
│ 4. Local Parser (Offline)  │   │ • ai_prompts (RLS lock) │
└────────────────────────────┘   │ • ai_training_logs      │
                                 └─────────────────────────┘
```

### Invarian & Aturan Aliran Uang

* **Mata uang**: Seluruh nominal disimpan sebagai **integer Rupiah** (tanpa desimal).
* **Invarian saldo**: `sum(accounts.balanceInt) === sum(pockets.balanceInt)`.
* **Hero `+ Masuk` (global)**: Selalu masuk ke kantong `Belum dialokasikan`.
* **Hero `- Keluar` (global)**: Bebas memilih kantong mana pun termasuk `Belum dialokasikan`.
* **Masuk dari detail kantong**: Selalu memindahkan dana dari `Belum dialokasikan` ke kantong tersebut.
* **Keluar dari detail kantong**: Langsung memotong kantong yang dipilih.
* **Hapus kantong**: Saldo kantong yang dihapus dikembalikan ke `Belum dialokasikan`.

---

## [DATABASE SCHEMA]

Migrasi SQL (DDL kosong tanpa seed data) tersedia di `supabase/migrations/`:

| File | Tabel Utama | Fungsi |
| :--- | :--- | :--- |
| `001_ai_prompts.sql` | `ai_prompts` | Menyimpan system prompt & aturan gaya bahasa AI secara terisolasi (RLS ketat, server-only). |
| `002_core_schema.sql` | `profiles`, `accounts`, `pockets`, `transactions`, `chat_sessions`, `chat_messages`, `audit_logs`, `user_settings` | Skema inti keuangan, riwayat percakapan AI, ringkasan konteks user (`ai_context_summary`), dan preferensi pengguna. |
| `003_ai_training_logs.sql` | `ai_training_logs` | Log anonim pasangan pesan, snapshot konteks, draft prediksi AI, dan draft akhir hasil koreksi user untuk bahan fine-tuning LLM (LoRA/QLoRA) di VPS pribadi. |

> [!IMPORTANT]
> Pastikan data pribadi (nama, email, nomor HP) dihapus/dianonimkan sebelum mengekspor `ai_training_logs` ke format JSONL untuk fine-tuning.

---

## [SETUP & RUN]

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/faizulmushofa/JagaSaku.git
cd JagaSaku
npm install
```

### 2. Konfigurasi Environment

Salin `.env.example` menjadi `.env`, lalu isi API key sesuai provider yang dipakai:

```bash
cp .env.example .env
```

| Variabel | Keterangan |
| :--- | :--- |
| `EXPO_PUBLIC_GEMINI_API_KEY` | API key Gemini (provider AI utama). |
| `EXPO_PUBLIC_AI_MODEL` | Default: `gemini-3.5-flash-lite`. |
| `EXPO_PUBLIC_GROQ_API_KEY` | API key Groq (fallback 1). |
| `EXPO_PUBLIC_GROQ_MODEL` | Default: `openai/gpt-oss-20b`. |
| `EXPO_PUBLIC_OPENROUTER_API_KEY` | API key OpenRouter (fallback 2). |
| `EXPO_PUBLIC_OPENROUTER_MODEL` | Default: `openrouter/free`. |
| `EXPO_PUBLIC_SUPABASE_URL` | URL proyek Supabase (saat integrasi cloud diaktifkan). |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Anon/publishable key Supabase. |
| `EXPO_PUBLIC_AI_*` | Prompt sementara untuk pengujian lokal. |

> [!WARNING]
> Jangan pernah commit file `.env` ke Git. Variabel `EXPO_PUBLIC_*` ikut ter-bundle di aplikasi klien — untuk rilis produksi, pindahkan API key AI dan prompt ke **Supabase Edge Functions**.

### 3. Jalankan Aplikasi

```bash
npx expo start -c
```

* Tekan **`a`** untuk membuka di emulator Android.
* Atau scan QR code menggunakan **Expo Go** di perangkat fisik.

### 4. Typecheck

```bash
npx tsc --noEmit
```

---

## [PROJECT STRUCTURE]

```text
JagaSaku/
├── app.json                                 # Konfigurasi Expo (userInterfaceStyle: automatic)
├── .env.example                             # Template variabel environment
├── supabase/
│   └── migrations/
│       ├── 001_ai_prompts.sql               # Prompt AI server-only
│       ├── 002_core_schema.sql              # Skema inti keuangan & chat
│       └── 003_ai_training_logs.sql         # Log dataset fine-tuning LLM
└── src/
    ├── app/                                 # Expo Router screens
    │   ├── _layout.tsx                      # Root stack, theme & auth redirect
    │   ├── onboarding.tsx                   # Setup saldo total awal (1 input)
    │   ├── edit-profile.tsx                 # Edit profil & foto
    │   ├── (auth)/                          # login, register, forgot-password
    │   └── (tabs)/
    │       ├── index.tsx                    # Tab AI Guardian Chat
    │       ├── saldo.tsx                    # Tab Saldo, grafik real & kantong
    │       ├── scan.tsx                     # Tab Scan struk (persiapan OCR)
    │       ├── riwayat.tsx                  # Tab Riwayat transaksi + filter
    │       └── akun.tsx                     # Tab Akun, gaya AI, tema & setelan
    ├── components/                          # Komponen reusable
    │   ├── app-sheet.tsx                    # Wrapper BottomSheet @expo/ui
    │   ├── formatted-ai-text.tsx            # Parser inline markdown untuk balasan AI
    │   ├── spending-line-chart.tsx          # Grafik tren pengeluaran SVG
    │   ├── percent-slider.tsx               # Slider ambang peringatan (50–95%)
    │   ├── manual-entry-sheet.tsx           # Sheet catat manual & hapus kantong
    │   ├── deficit-sheet.tsx                # Sheet tutup defisit 1-tap
    │   ├── allocate-sheet.tsx               # Sheet alokasi Belum Dialokasikan
    │   ├── create-pocket-sheet.tsx          # Sheet tambah kantong dinamis
    │   └── reconcile-sheet.tsx              # Sheet rekonsiliasi saldo aktual
    ├── constants/
    │   └── theme.ts                         # Token warna Light & Dark (Sky Blue)
    ├── data/
    │   ├── seed.ts                          # Data awal mode lokal
    │   └── auth-seed.ts                     # Akun demo lokal
    ├── hooks/
    │   ├── use-jagasaku.tsx                 # State & actions utama aplikasi
    │   ├── use-auth.tsx                     # State autentikasi lokal
    │   └── use-color-scheme(.web).ts        # Reactive theme override (Terang/Gelap/Sistem)
    ├── services/                            # Logika bisnis murni (.ts tanpa JSX)
    │   ├── interfaces/                      # Kontrak tipe (types, state, auth)
    │   ├── ai.service.ts                    # Orchestrator LLM + fallback chain
    │   ├── balance.service.ts               # Hitung saldo, rekonsiliasi & agregasi grafik
    │   ├── transaction.service.ts           # Mutasi & transfer antar kantong
    │   ├── pocket.service.ts                # Tambah/hapus kantong
    │   ├── chat.service.ts                  # Sesi chat & konfirmasi draft
    │   ├── parser.service.ts                # Parser transaksi offline
    │   └── auth.service.ts                  # Validasi auth lokal
    ├── style/                               # Styling terpisah per layar (*.style.tsx)
    └── utils/                               # Helper global (format Rupiah, tanggal, ID)
```

---

## [NOTES / DECISIONS]

* **Clean Architecture untuk Mobile**: Seluruh aturan bisnis dan perhitungan uang berada di `src/services/*.ts` tanpa ketergantungan React/JSX sehingga mudah diuji dan siap bermigrasi ke repository Supabase.
* **AI-First Hybrid**: Tab default adalah `AI` untuk pencatatan cepat lewat percakapan, sementara kontrol manual penuh tetap tersedia di `Saldo` dan quick action chips.
* **Mode Lokal Saat Ini**: State aplikasi masih berjalan in-memory menggunakan data seed (`src/data/seed.ts`) selama integrasi Supabase cloud dan Edge Function disiapkan.

> [!TIP]
> Gunakan restart dengan cache bersih (`npx expo start -c`) setiap kali mengubah nilai `.env` agar bundle Metro memuat konfigurasi terbaru.

---

## [ROADMAP]

- [x] Desain bersih Android-first (Sky Blue Clean Light & Dark mode)
- [x] Chat AI interaktif dengan fallback chain (Gemini → Groq → OpenRouter → offline)
- [x] Inline markdown renderer untuk balasan AI
- [x] Grafik tren pengeluaran SVG berbasis transaksi aktual
- [x] Mode tampilan `Terang`, `Gelap`, dan `Sistem`
- [x] Skema DDL Supabase (`001`, `002`, `003`)
- [ ] Sambungkan `@supabase/supabase-js` untuk persistensi Auth, kantong, transaksi, dan riwayat chat
- [ ] Pindahkan pemanggilan LLM & prompt ke Supabase Edge Functions
- [ ] Integrasi Vision OCR real untuk foto struk / QRIS di tab `Scan` & chat `AI`
- [ ] Persistensi `themeMode` dan `settings` ke storage lokal / Supabase
- [ ] Pipeline ekspor anonim `ai_training_logs` → JSONL untuk fine-tuning model sendiri di VPS

---

## [LICENSE]

Didistribusikan di bawah lisensi [**MIT**](LICENSE). Silakan gunakan, modifikasi, atau bagikan secara bebas dengan tetap mencantumkan atribusi dan pemberitahuan hak cipta asli (`Faizul Mushofa`).
