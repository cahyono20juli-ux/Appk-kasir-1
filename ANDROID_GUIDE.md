# 📱 Panduan Menjalankan Aplikasi Kasir TB. ERINA di Perangkat Android

Karena aplikasi kasir **TB. ERINA** ini dibangun menggunakan teknologi web modern yang sepenuhnya responsif, Anda memiliki **3 cara mudah** untuk menjalankannya di perangkat Android Anda (HP atau Tablet).

---

## 🔌 Cara 1: Akses Lewat Wi-Fi Lokal (Paling Mudah & Instan)
Cara ini sangat cocok jika server utama (database) tetap berjalan di Laptop/PC Toko, sementara kasir atau karyawan di lapangan ingin menginput penjualan atau mengecek stok langsung dari HP/Tablet Android mereka di area toko yang sama.

### Langkah-langkah:
1. **Hubungkan perangkat**: Pastikan Laptop/PC Anda dan HP Android Anda terhubung ke jaringan Wi-Fi yang sama (misalnya Wi-Fi Toko atau tethering hotspot HP).
2. **Jalankan aplikasi di PC dengan eksposur jaringan**:
   Buka terminal di Laptop/PC Anda dan jalankan perintah berikut (tambahkan `--host`):
   ```bash
   npm run dev -- --host
   ```
3. **Dapatkan Alamat IP**:
   Terminal akan menampilkan alamat IP lokal jaringan Anda, contoh:
   ```text
     ➜  Local:   http://localhost:3000/
     ➜  Network: http://192.168.1.15:3000/
   ```
4. **Buka di Android**:
   Buka browser (Google Chrome) di HP Android Anda, lalu ketik alamat Network tersebut, yaitu **`http://192.168.1.15:3000`** (sesuaikan dengan IP yang tertera di terminal Anda).
5. **Tambahkan ke Layar Utama**:
   Di Google Chrome Android, klik tombol **Menu (titik tiga)** di pojok kanan atas, lalu pilih **"Tambahkan ke Layar Utama" (Add to Home Screen)**. Aplikasi akan terpasang di HP Android Anda dengan ikon tersendiri layaknya aplikasi native!

---

## 📦 Cara 2: Mengubah Menjadi Aplikasi Android (.APK) Menggunakan Capacitor (Rekomendasi Terbaik untuk Aplikasi Standalone)
Jika Anda ingin aplikasi ini terpasang secara permanen di Android sebagai aplikasi mandiri (.apk) yang bisa diinstal dan berjalan offline, kita bisa memanfaatkan **Capacitor** (dari Ionic Team) yang sangat mudah dikonfigurasi.

### Langkah-langkah Pembuatan APK:
1. **Masuk ke folder proyek** di Laptop/PC Anda lewat Terminal/Command Prompt.
2. **Instal Capacitor Core & CLI**:
   ```bash
   npm install @capacitor/core @capacitor/cli
   ```
3. **Inisialisasi Capacitor**:
   ```bash
   npx cap init "TB Erina Kasir" "com.tberina.kasir" --web-dir=dist
   ```
4. **Tambahkan platform Android**:
   ```bash
   npm install @capacitor/android
   npx cap add android
   ```
5. **Kompilasi Web App Anda**:
   Setiap kali ada perubahan kode atau sebelum memindahkan ke Android, lakukan build web terlebih dahulu:
   ```bash
   npm run build
   ```
6. **Sinkronkan kode ke proyek Android**:
   ```bash
   npx cap sync
   ```
7. **Buka proyek Android di Android Studio**:
   ```bash
   npx cap open android
   ```
8. **Build APK**:
   Di dalam **Android Studio**, klik menu **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
   Android Studio akan menghasilkan file `.apk` yang bisa Anda kirimkan dan instal langsung ke HP Android Anda!

---

## 🌐 Cara 3: Hosting Gratis di Cloud (Akses dari Mana Saja via Internet)
Jika Anda ingin mengakses aplikasi ini dari luar toko (misalnya memantau laporan keuangan dari rumah), Anda bisa meng-host aplikasi ini di platform gratisan seperti **Vercel**, **Netlify**, atau **GitHub Pages**.

### Langkah-langkah (Contoh menggunakan Vercel):
1. Buat akun gratis di [vercel.com](https://vercel.com).
2. Instal Vercel CLI di komputer Anda secara global:
   ```bash
   npm install -g vercel
   ```
3. Jalankan perintah deploy di folder proyek Anda:
   ```bash
   vercel
   ```
4. Ikuti instruksi di layar (tekan Enter untuk menyetujui opsi default). Dalam 1 menit, Anda akan mendapatkan tautan website gratis (misal: `tb-erina.vercel.app`) yang sangat responsif dan bisa diakses dari HP Android mana saja selama memiliki koneksi internet.

---

## 💡 Tips Optimalisasi untuk Tablet Android (Kasir Meja)
* **Kerapatan Layar (Viewport)**: Aplikasi ini telah dioptimalkan secara bento-style dengan sistem grid responsif. Pada Tablet Android dengan mode *landscape*, visual kasir POS dan keranjang belanja akan otomatis tersusun berdampingan layaknya komputer kasir premium modern.
* **Koneksi Printer Thermal**: Jika Anda ingin mencetak struk belanja dari HP/Tablet Android, gunakan printer thermal berbasis Bluetooth (biasanya berukuran 58mm). Sambungkan bluetooth Android Anda ke printer thermal, lalu gunakan fitur print bawaan browser Chrome di Android untuk mencetak struk secara instan.
