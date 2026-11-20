# 🏪 Aplikasi Kasir & Inventaris Toko Bahan Bangunan (TB. ERINA)

Selamat! Aplikasi Kasir (POS), Inventaris, Beli Titip, dan Otorisasi Multi-User untuk **TB. ERINA** telah siap sepenuhnya. Aplikasi ini dirancang menggunakan arsitektur modern berbasis **React (v19)**, **TypeScript**, dan **Tailwind CSS (v4)** yang sangat responsif, cepat, serta dapat beroperasi secara penuh secara offline/lokal dengan penyimpanan otomatis di browser (**Local Storage**).

---

## ✨ Fitur Utama Sistem

1. **Kasir POS (Point of Sales)**:
   - Pencarian bahan bangunan dengan cepat.
   - Pilihan transaksi Konsumen Umum atau Konsumen Terdaftar.
   - Fitur Cetak Nota Kasir (Format Thermal 58mm/80mm) & Surat Jalan Pengiriman Barang.
   - Pilihan pembayaran Tunai, Transfer Bank, atau Piutang (Kredit).
   - Integrasi langsung dengan modul **Beli Titip**.

2. **Manajemen Inventaris**:
   - Pencatatan stok material lengkap dengan satuan (Sak, Batang, Lembar, Kg, dll).
   - Pengingat stok menipis (Low Stock Warning) otomatis untuk menghindari kehabisan stok.
   - Riwayat mutasi stok (Stok Masuk & Keluar) yang transparan.

3. **Layanan "Beli Titip" (Ambil Bertahap)**:
   - Fitur khusus toko bangunan di mana konsumen membeli barang dalam jumlah besar (misal: 100 sak semen) tetapi mengambilnya secara bertahap menggunakan armada pribadi atau pengiriman toko.
   - Melacak sisa saldo titipan barang konsumen secara akurat dengan riwayat pengambilan yang terdokumentasi (termasuk nomor kendaraan & nama sopir).

4. **Multi-User & Hak Akses Berbasis PIN**:
   - Keamanan berlapis dengan akun pengguna terpisah (Owner, Admin Toko, Kasir).
   - Pembatasan menu sesuai hak akses yang diatur oleh Owner.
   - Pergantian akun secara cepat lewat tombol profil di pojok kanan atas dengan verifikasi PIN 4 digit yang taktil.

5. **Laporan Keuangan & Pengeluaran**:
   - Statistik keuntungan, total omset, transaksi piutang, dan pencatatan pengeluaran operasional toko.
   - Chart interaktif perkembangan keuangan toko.

6. **Backup Data**:
   - Ekspor database toko menjadi satu file JSON dalam sekali klik.
   - Fitur Impor/Restore data untuk memulihkan data jika berganti perangkat.
   - Panduan sinkronisasi backup ke Gmail/Cloud.

---

## 💻 Persyaratan Sistem

Sebelum menjalankan aplikasi di komputer lokal Anda, pastikan Anda telah menginstal software berikut:
- **Node.js** (Versi 18 atau yang lebih baru). Unduh di [nodejs.org](https://nodejs.org/).
- **Web Browser** modern seperti Google Chrome, Microsoft Edge, Mozilla Firefox, atau Opera.

---

## 🛠️ Cara Mengunduh dan Menginstal Secara Lokal

Ikuti langkah-langkah mudah di bawah ini untuk memindahkan aplikasi ini dari platform ke komputer Anda:

### Langkah 1: Unduh Kode Sumber (Source Code)
1. Buka menu **Settings** (ikon roda gigi) di pojok kiri bawah Google AI Studio.
2. Pilih opsi **Export to ZIP** untuk mengunduh seluruh proyek dalam format file `.zip`.
3. Setelah unduhan selesai, ekstrak file `.zip` tersebut ke folder pilihan Anda di komputer (misalnya: `C:\AplikasiKasirErina\`).

### Langkah 2: Buka Terminal atau Command Prompt
- **Windows**: Buka folder hasil ekstrak, tekan tombol `Shift` + klik kanan pada area kosong di dalam folder, lalu pilih **Open PowerShell window here** atau **Open Command Prompt here**. Alternatif lain, buka `cmd` dan arahkan ke folder tersebut menggunakan perintah `cd <path-folder>`.
- **macOS / Linux**: Buka aplikasi **Terminal** dan arahkan ke folder proyek menggunakan perintah:
  ```bash
  cd /jalur/ke/folder/AplikasiKasirErina
  ```

### Langkah 3: Instal Dependensi
Jalankan perintah berikut di terminal untuk mengunduh dan menginstal semua library pendukung yang diperlukan secara otomatis:
```bash
npm install
```
*Tunggu hingga proses instalasi selesai (biasanya memerlukan waktu 1–2 menit tergantung koneksi internet Anda).*

### Langkah 4: Jalankan Aplikasi di Komputer Anda
Untuk memulai server lokal dan menjalankan aplikasi, ketik perintah berikut:
```bash
npm run dev
```

Setelah perintah dijalankan, terminal akan menampilkan tautan server lokal Anda, biasanya:
```text
  VITE v6.2.3  ready in 300 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```
Buka web browser Anda dan akses alamat **`http://localhost:3000`**. Aplikasi kasir **TB. ERINA** sekarang berjalan secara penuh di komputer lokal Anda!

---

## 🚀 Panduan Menjalankan untuk Produksi (Opsional)
Jika Anda ingin mengompilasi kode menjadi versi produksi yang dioptimalkan untuk kecepatan maksimal:
1. Jalankan proses build:
   ```bash
   npm run build
   ```
2. Jalankan server pratinjau hasil kompilasi:
   ```bash
   npm run preview -- --port 3000
   ```

---

## 🔑 Akun Default Awal (Untuk Login Pertama Kali)

Saat pertama kali membuka aplikasi secara lokal, Anda dapat masuk menggunakan akun default berikut:

| Nama Pengguna | Peran / Role | PIN Keamanan | Hak Akses Fitur |
| :--- | :--- | :--- | :--- |
| **Owner Erina** | Owner | `1234` | Semua Fitur Terbuka (Kasir, Inventaris, Konsumen, Beli Titip, Laporan, Pengeluaran, Backup/Settings) |
| **Kasir Utama** | Kasir | `2026` | Kasir POS dan Layanan Beli Titip saja |

> **⚠️ Tips Keamanan:** Sebagai Owner, Anda dapat masuk ke menu **"Backup Cloud"** untuk menambah pengguna baru, mengubah nama, mengubah peran, atau memperbarui PIN keamanan sesuai keinginan Anda demi kerahasiaan data toko.

---

*Terima kasih telah mempercayakan pembuatan sistem kasir pintar ini kepada kami. Selamat bertransaksi di TB. ERINA!* 🧱🚚🛒
