# JagaSaku

Asisten pengawas keuangan pribadi berbasis AI untuk Android (Expo SDK 58 + React Native + Supabase-ready).

Membantu kamu membagi saldo ke kantong anggaran (belanja, terlindungi, belum dialokasikan), mencatat transaksi lewat chat atau input manual, memantau tren pengeluaran harian/mingguan/bulanan, dan berdiskusi sebelum belanja.

## Fitur Utama

- **Chat AI Guardian (`AI`)**: catat pengeluaran/pemasukan dari bahasa sehari-hari, diskusi keamanan belanja, draft transaksi interaktif dengan pilihan ubah kantong, riwayat sesi chat, dan lampiran foto.
- **Kantong & Saldo (`Saldo`)**: saldo total, alokasi dinamis (tambah/hapus kantong), pemisahan **Siap Pakai**, **Terlindungi**, dan **Belum Dibagi**, rekonsiliasi saldo aktual, penanganan defisit, serta grafik tren pengeluaran real dari riwayat transaksi.
- **Scan Struk (`Scan`)**: antarmuka kamera/galeri untuk persiapan OCR struk.
- **Riwayat (`Riwayat`)**: daftar transaksi terkelompok per tanggal dengan filter tipe dan kantong.
- **Akun & Setelan (`Akun`)**: edit profil & foto, gaya bahasa AI (`Strict`, `Adaptive`, `Ringkas`), ambang peringatan kantong (slider 50–95%), mode tampilan (`Terang`, `Gelap`, `Sistem`), dan sembunyikan saldo.

## Tech Stack

- **Mobile**: Expo SDK 58, React Native 0.88, React 19, Expo Router, `@expo/ui`, `react-native-svg`, `expo-image`, `expo-image-picker`
- **AI Provider Chain**: Gemini (utama) → Groq (fallback 1) → OpenRouter (fallback 2) → parser lokal offline
- **Backend Schema**: Supabase PostgreSQL migrations (`supabase/migrations/`) — mode state lokal aktif selama integrasi cloud disiapkan

## Struktur Proyek

```text
src/
  app/                 # Expo Router screens ((tabs), (auth), onboarding, edit-profile)
  components/          # Komponen UI reusable (sheet, chart, formatted AI text, icon)
  constants/           # Token warna Light/Dark, radius, spacing
  data/                # Data seed awal untuk mode lokal
  hooks/               # React Context & hooks (use-jagasaku, use-auth, use-color-scheme)
  services/            # Logika murni (.ts tanpa JSX): balance, transaction, pocket, chat, ai, parser, auth
    interfaces/        # Kontrak tipe TypeScript
  style/               # Styling per halaman (*.style.tsx)
  utils/               # Helper global (format Rupiah, tanggal, ID)
supabase/
  migrations/          # Skema DDL PostgreSQL (ai_prompts, core schema, ai_training_logs)
```

## Menjalankan Secara Lokal

1. **Install dependency**

   ```bash
   npm install
   ```

2. **Siapkan environment**

   Salin `.env.example` menjadi `.env`, lalu isi API key sesuai provider yang digunakan:

   ```bash
   cp .env.example .env
   ```

   Jangan pernah commit file `.env` ke Git. Untuk rilis produksi, pindahkan API key AI dan prompt ke Supabase Edge Functions (`supabase/migrations/001_ai_prompts.sql`).

3. **Jalankan Expo**

   ```bash
   npx expo start -c
   ```

   Tekan `a` untuk emulator Android, atau scan QR dengan Expo Go.

4. **Typecheck**

   ```bash
   npx tsc --noEmit
   ```

## Migrasi Database (Supabase)

File DDL tersedia di `supabase/migrations/`:

- `001_ai_prompts.sql` — tabel prompt AI (server-only via RLS)
- `002_core_schema.sql` — `profiles`, `accounts`, `pockets`, `transactions`, `chat_sessions`, `chat_messages`, `audit_logs`, `user_settings`
- `003_ai_training_logs.sql` — log anonim chat & koreksi draft untuk bahan fine-tuning LLM di masa depan

## Lisensi

Belum ditentukan.
