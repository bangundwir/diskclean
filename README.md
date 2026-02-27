# DiskClean (Storage/Disk Monitor)

Aplikasi pemonitor penyimpanan dan kapasitas disk lokal yang cepat, dibangun dengan arsitektur monolitik menggunakan **Bun, React, Tailwind CSS, dan Shadcn UI**.

## 🌟 Fitur Utama
- **Arsitektur Monolitik**: Frontend (React) dan backend (Bun) disajikan secara bersamaan melalui satu entry server (`src/index.ts`).
- **RESTful API**: Menyediakan endpoint `/api/disk`, `/api/list`, dan `/api/size` untuk berinteraksi langsung dengan sistem file host.
- **Integrasi Sistem Operasi Lengkap**: Memanfaatkan utilitas bawaan Unix (`df`, `du` via MinGW/Git Bash di lingkungan Windows) melalui `child_process.exec` dan `fs/promises` (`readdir`, `stat`) untuk mengambil data penggunaan disk secara real-time. Aplikasi didesain untuk menangani error *permission-denied* tanpa merusak aliran program utama.
- **Antarmuka File Explorer**: Menyediakan UI bernavigasi khusus (mengarah pada `C:/` drive) yang memungkinkan pengguna menelusuri direktori, dan menghitung ukuran setiap folder bila diperlukan (*on-demand*).
- **Desain UI Modern**: Dibangun menggunakan komponen yang dapat disesuaikan dari Shadcn UI dan di-styling menggunakan pendekatan utilitas kelas dari Tailwind CSS.

## 🛠️ Teknologi Pembuatan Proyek (Tech Stack)
- **Runtime/Backend:** [Bun](https://bun.sh/)
- **Frontend Core:** [React](https://react.dev/)
- **Styling & User Interface:** [Tailwind CSS](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)

## 📋 Prasyarat Menjalankan Proyek
- [Bun runtime](https://bun.sh/) harus sudah terinstal di komputer.
- Untuk pengguna Windows, pastikan terminal Anda memiliki akses ke ekosistem yang menyerupai Bash (Unix-like environment) seperti shell dari **MinGW** atau **Git Bash**, karena operasi *backend* bergantung pada ketersediaan command `df` dan `du`.

## 🚀 Panduan Memulai Cepat

### 1. Instalasi Dependensi
Klon repositori ini, buka terminal Anda, lalu pasang paket dependensi sistem:
```bash
bun install
```

### 2. Memulai Mode Pengembangan (Development)
Aktifkan server di mode dev (default server port 3000):
```bash
bun run dev
```

### 3. Membangun Proyek untuk Produksi (Build)
Kemas (bundle) aplikasi agar siap di-deploy dengan kinerja terbaik:
```bash
bun run build
```

### 4. Menjalankan Server Mode Produksi (Production)
Jalankan server backend yang akan otomatis meng-host aset statis milik frontend React hasil proses *build*:
```bash
bun run start
# Alternatif perintah eksekusi lainnya:
# NODE_ENV=production bun src/index.ts
```

## 📁 Gambaran Arsitektur Direktori
- `src/index.ts` - Entry point server Bun yang menangani manajemen routing API dan melayani *frontend* React (`index.html`).
- `src/App.tsx` - Mengendalikan *state* UI *frontend*, dan berfungsi sebagai kerangka program file explorer.
- `src/components/ui/` - Lokasi seluruh *reusable UI components* (Shadcn UI).
- `tailwind.config.mjs` - Berkas pengaturan penyesuaian untuk perpaduan kelas Tailwind CSS.