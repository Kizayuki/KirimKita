# KirimKita

**KirimKita** adalah prototipe aplikasi pengiriman paket berbasis Android yang dikembangkan menggunakan React Native dan Expo. Satu aplikasi ini menyediakan tiga jenis akun pengguna, yaitu **Customer (Pelanggan)**, **Admin**, dan **Courier (Kurir)**.

Repository ini berisi **prototipe UI/MVP dengan data simulasi (mock data) lokal**. Proses autentikasi, pengelolaan pengiriman, dan aktivitas administrasi masih disimulasikan di perangkat. Backend dan database persisten belum dihubungkan.

## Daftar Isi

- [Fitur Aplikasi](#fitur-aplikasi)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Persyaratan Sistem](#persyaratan-sistem)
- [Instalasi dan Persiapan](#instalasi-dan-persiapan)
- [Menjalankan di Perangkat Android](#menjalankan-di-perangkat-android)
- [Menjalankan di Emulator Android](#menjalankan-di-emulator-android)
- [Akun Demo](#akun-demo)
- [Alur Pengiriman](#alur-pengiriman)
- [Profil dan Reset Password](#profil-dan-reset-password)
- [Struktur Proyek](#struktur-proyek)
- [Aturan dan Perhitungan](#aturan-dan-perhitungan)
- [Pemeriksaan dan Pemecahan Masalah](#pemeriksaan-dan-pemecahan-masalah)
- [Batasan Saat Ini](#batasan-saat-ini)
- [Rencana Pengembangan](#rencana-pengembangan)

## Fitur Aplikasi

### Customer (Pelanggan)

- Mendaftarkan akun pelanggan dan masuk menggunakan akun demo.
- Melihat dashboard yang berisi ringkasan pengiriman dan aktivitas terbaru.
- Membuat pesanan pengiriman dengan mengisi data pengirim, penerima, paket, layanan, dan jadwal penjemputan.
- Menghitung berat volumetrik, berat yang ditagihkan, serta estimasi biaya pengiriman.
- Melacak paket menggunakan nomor resi dan melihat riwayat perubahan status.
- Membuka detail pesanan dari halaman Beranda, Lacak, dan Riwayat.
- Melihat foto bukti pengiriman untuk paket yang telah terkirim.
- Melihat riwayat pengiriman dan membatalkan pesanan yang masih memenuhi ketentuan sebelum paket dijemput, dengan menyertakan alasan pembatalan.
- Mengubah nama, email, dan nomor telepon pada profil sendiri.
- Mengatur ulang password akun demo dari halaman profil (tersimpan sementara pada sesi aplikasi).
- Menambah, mengubah, dan menghapus alamat tersimpan; formulir alamat baru dibuka dalam keadaan kosong.
- Mengajukan permintaan penghapusan akun (masih berupa simulasi lokal).

### Admin

- Melihat ringkasan operasional dan aktivitas pengiriman.
- Melihat, memfilter, dan memeriksa pesanan pengiriman.
- Memverifikasi pesanan yang memenuhi persyaratan.
- Menugaskan kurir untuk pesanan.
- Mengelola data kota, tarif, jenis layanan, dan akun kurir melalui operasi CRUD lokal.
- Mengubah profil Admin sendiri dan membuka halaman reset password.
- Memverifikasi akun kurir baru. Setelah diverifikasi, data kurir tidak dapat diubah sendiri oleh kurir.
- Memeriksa, menyetujui, atau menolak pengajuan perubahan profil kurir. Persetujuan akan menerapkan data baru pada akun kurir.
- Memeriksa serta menyetujui atau menolak permintaan penghapusan akun.
- Melihat ringkasan transaksi dan riwayat transaksi.
- Memastikan penugasan kurir terkunci setelah kurir ditetapkan. Admin tidak dapat mengganti kurir kecuali kurir yang ditugaskan membatalkan tugas yang masih memenuhi ketentuan.

### Courier (Kurir)

- Melihat daftar tugas pengiriman yang ditugaskan beserta detail tugas.
- Melihat tugas yang telah diselesaikan melalui halaman riwayat.
- Mengubah profil sendiri secara langsung sebelum akun diverifikasi Admin.
- Setelah diverifikasi, mengajukan perubahan nama, email, nomor telepon, kendaraan, atau nomor polisi untuk ditinjau Admin.
- Mengatur ulang password akun demo dari halaman profil.
- Memperbarui status pengiriman sesuai urutan proses yang ditentukan.
- Membatalkan tugas baru yang masih memenuhi ketentuan, sebelum proses penjemputan atau pengiriman berjalan.
- Mengisi data pengirim dan penerima secara manual pada formulir pesanan; teks contoh hanya menjadi placeholder dan bukan data awal.
- Mengambil foto menggunakan kamera atau memilih foto dari galeri tanpa diwajibkan melakukan pemotongan gambar (crop).
- Mengisi informasi penerima dan mengirimkan bukti pengiriman untuk menyelesaikan pesanan.
- Menambahkan maksimal lima foto bukti untuk setiap pengiriman; foto dapat diambil satu per satu melalui kamera atau dipilih sekaligus dari galeri.
- Membuka seluruh foto bukti pengiriman melalui halaman detail pesanan.

### Fitur Umum

- Satu aplikasi mobile dengan dashboard dan hak akses berbeda untuk setiap role.
- Pengelolaan state lokal bersama menggunakan React Context dan `useReducer`.
- Dialog konfirmasi dan pesan validasi menggunakan tampilan kustom aplikasi, bukan dialog bawaan Android. Prompt izin kamera dan galeri tetap mengikuti sistem operasi.
- Notifikasi popup untuk aktivitas tambah, ubah, hapus, login, dan logout yang relevan.
- Tombol Back bawaan Android mengikuti riwayat navigasi di dalam aplikasi.
- Selama tahap pengembangan, logout mengembalikan pengguna ke halaman awal yang menyediakan preview Customer, Admin, dan Kurir. Halaman preview ini bersifat sementara dan direncanakan diganti dengan alur login pada versi final.

## Teknologi yang Digunakan

| Bagian | Teknologi |
|---|---|
| Framework aplikasi mobile | React Native |
| Platform pengembangan | Expo SDK 58 |
| Bahasa pemrograman | TypeScript |
| Navigasi | Expo Router |
| Styling | NativeWind v4 dan Tailwind CSS v3 |
| Pengelolaan state lokal | React Context dan `useReducer` |
| Pengambilan dan pemilihan gambar | `expo-image-picker` |
| Package manager | npm |

Versi yang tercatat di `package.json` saat dokumentasi ini dibuat antara lain Expo `~58.1.3`, React Native `0.88.2`, React `19.3.0`, NativeWind `^4.2.7`, dan Expo Image Picker `~58.0.10`. Gunakan `package-lock.json` yang tersedia di repository saat memasang dependensi.

## Persyaratan Sistem

Untuk melakukan pengembangan di Windows, siapkan perangkat lunak berikut:

1. **Node.js** — Expo SDK 58 memerlukan Node.js 22.13.x atau versi lebih baru yang didukung. Gunakan rilis Node.js genap yang masih didukung. Lihat [dokumentasi Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/).
2. **npm** — sudah disertakan bersama instalasi Node.js.
3. **Expo Go** — dipasang di HP Android untuk menjalankan proyek selama proses pengembangan. Gunakan versi Expo Go yang kompatibel dengan SDK proyek ini.
4. **Visual Studio Code** atau editor kode lainnya — disarankan untuk membuka dan mengubah source code.

**Android Studio dan Android SDK** hanya diperlukan apabila ingin menggunakan emulator Android atau alur pengembangan native Android lokal. Keduanya tidak wajib jika aplikasi dijalankan di HP Android fisik melalui Expo Go.

## Instalasi dan Persiapan

### 1. Clone repository

Ganti `<USERNAME_GITHUB>` dengan username atau organisasi GitHub pemilik repository ini. Kamu juga dapat menyalin URL HTTPS repository langsung dari halaman GitHub.

```bash
git clone https://github.com/<USERNAME_GITHUB>/KirimKita.git
cd KirimKita
```

### 2. Instal dependensi

Jalankan perintah berikut dari direktori utama proyek (folder yang berisi `package.json`):

```bash
npm ci --legacy-peer-deps
```

Perintah `npm ci` memasang versi dependensi yang tercatat di `package-lock.json`. Opsi `--legacy-peer-deps` digunakan karena dependency tree proyek saat ini dipasang menggunakan mekanisme penyelesaian peer dependency versi lama dari npm.

### 3. Periksa proyek

Jalankan pemeriksaan TypeScript dan konfigurasi Expo:

```bash
npx tsc --noEmit
npx expo-doctor
```

Pemeriksaan TypeScript seharusnya selesai tanpa error. Expo Doctor akan menampilkan masalah konfigurasi atau dependensi yang perlu diperiksa apabila ditemukan.

## Menjalankan di Perangkat Android

1. Pasang **Expo Go** melalui Google Play Store di HP Android.
2. Hubungkan HP dan komputer ke jaringan Wi-Fi yang sama.
3. Buka terminal di direktori utama proyek, lalu jalankan:

   ```bash
   npx expo start --clear
   ```

4. Tunggu sampai QR code muncul di terminal atau antarmuka pengembang Expo.
5. Buka Expo Go di HP, kemudian pindai QR code tersebut.
6. Tunggu proses pemuatan JavaScript bundle selesai. Aplikasi KirimKita akan terbuka di HP.

Apabila HP tidak dapat terhubung, pastikan kedua perangkat berada di jaringan yang sama dan firewall komputer tidak memblokir development server.

## Menjalankan di Emulator Android

1. Pasang Android Studio dan Android SDK yang didukung oleh Expo tooling yang digunakan.
2. Buat dan jalankan Android Virtual Device (AVD) melalui Android Studio.
3. Buka terminal di direktori utama proyek, kemudian jalankan:

   ```bash
   npm run android
   ```

Kamu juga dapat menjalankan Metro terlebih dahulu dengan `npx expo start --clear`, lalu membuka aplikasi di emulator yang sedang berjalan melalui antarmuka pengembang Expo.

## Akun Demo

Akun demo berikut tersedia di mock data proyek saat ini:

| Role | Email |
|---|---|
| Customer | `budi@example.com` |
| Customer | `siti@example.com` |
| Admin | `admin@kirimkita.com` |
| Courier | `joko@kirimkita.com` |
| Courier | `agus@kirimkita.com` |

Untuk masuk menggunakan akun demo, buka tombol masuk pada halaman awal atau pilih salah satu kartu preview role. Jika password akun belum pernah diubah, masukkan kata sandi apa pun yang tidak kosong. Jika password sudah diatur ulang melalui halaman profil, gunakan password terakhir yang dibuat. Pengecekan password tersebut hanya disimpan pada state lokal selama sesi aplikasi; belum ada verifikasi server atau penyimpanan permanen.

Pendaftaran pelanggan baru juga masih berupa simulasi lokal. Data yang dibuat selama sesi penggunaan aplikasi tidak dikirim ke layanan remote atau database persisten.

## Alur Pengiriman

Alur utama pengiriman paket yang dapat didemonstrasikan pada prototipe ini adalah:

1. **Customer** membuat pesanan, memilih rute, layanan, dan jadwal penjemputan, kemudian memeriksa estimasi biaya pengiriman.
2. **Admin** memeriksa dan memverifikasi pesanan baru.
3. **Admin** menugaskan kurir. Setelah kurir ditetapkan, penugasan terkunci sampai kurir yang ditugaskan membatalkan tugas yang masih memenuhi ketentuan.
4. **Courier** membuka tugas yang diterima dan memperbarui status sesuai urutan proses pengiriman.
5. **Courier** mengambil atau memilih foto bukti pengiriman, mengisi informasi penerima, lalu mengonfirmasi penyelesaian pengiriman.
6. **Customer** membuka halaman pelacakan untuk melihat status akhir pesanan dan foto bukti pengiriman.

## Profil dan Reset Password

- Customer dan Admin dapat mengubah nama, email, dan nomor telepon melalui halaman profil masing-masing.
- Kurir baru yang belum diverifikasi Admin dapat memperbarui data profilnya sendiri.
- Setelah Admin memverifikasi akun, Kurir hanya dapat mengajukan perubahan data. Admin meninjau pengajuan tersebut pada menu **Lainnya** dan dapat menyetujui atau menolaknya. Jika disetujui, perubahan diterapkan ke profil Kurir.
- Setiap role memiliki tombol **Reset password** yang membuka halaman pengaturan password baru.
- Reset password saat ini menggunakan penyimpanan state lokal sementara. Password yang sudah diubah berlaku selama sesi aplikasi dan akan kembali ke kondisi awal jika aplikasi dimuat ulang. Implementasi autentikasi permanen membutuhkan backend.

## Struktur Proyek

```text
KirimKita/
├── app/                         # Halaman dan rute Expo Router
│   ├── admin/                   # Dashboard dan fitur operasional Admin
│   ├── auth/                    # Login, pendaftaran, lupa kata sandi, reset password
│   ├── courier/                 # Dashboard, tugas, dan riwayat Kurir
│   ├── customer/                # Dashboard dan alur pengiriman Customer
│   ├── test/                    # Halaman pengujian UI dan tema
│   ├── _layout.tsx              # Navigasi utama dan provider aplikasi
│   └── index.tsx                # Halaman awal / pemilihan role
├── assets/                      # Ikon aplikasi dan aset splash screen
├── docs/                        # Dokumentasi dan catatan implementasi
├── src/
│   ├── components/              # Komponen UI yang digunakan bersama
│   ├── mocks/                   # Data simulasi lokal
│   ├── store/                   # State global dan reducer aplikasi
│   ├── theme/                   # Warna, tipografi, dan spacing
│   └── types/                   # Model TypeScript dan tipe status
├── global.css                   # Direktif NativeWind/Tailwind
├── app.json                     # Konfigurasi Expo
├── babel.config.js              # Konfigurasi Babel
├── metro.config.js              # Konfigurasi Metro dan NativeWind
├── tailwind.config.js            # Konfigurasi Tailwind/NativeWind
├── package.json                 # Dependensi dan script proyek
├── package-lock.json            # Versi dependensi npm yang terkunci
└── tsconfig.json                # Konfigurasi TypeScript
```

## Aturan dan Perhitungan

### Berat Paket dan Estimasi Biaya

Antarmuka menggunakan perhitungan berikut untuk menentukan berat volumetrik dan berat yang ditagihkan:

```text
Berat volumetrik = (panjang × lebar × tinggi) / 6000
Berat ditagihkan = max(berat aktual, berat volumetrik)
```

Estimasi biaya dihitung berdasarkan tarif layanan yang dipilih serta konfigurasi berat minimum dan tarifnya. Tarif akhir dan aturan pembulatan perlu dikonfirmasi ketika backend dan database mulai diimplementasikan.

### Urutan Status Pengiriman

Alur pengiriman standar adalah:

```text
MENUNGGU_KONFIRMASI
        ↓
DIKONFIRMASI
        ↓
KURIR_DITUGASKAN
        ↓
MENUNGGU_PICKUP
        ↓
PAKET_DIJEMPUT
        ↓
DALAM_PENGIRIMAN
        ↓
SAMPAI_KOTA_TUJUAN
        ↓
SEDANG_DIANTAR
        ↓
TERKIRIM
```

Prototipe ini juga mendefinisikan status khusus seperti `DIBATALKAN`, `GAGAL_PICKUP`, `GAGAL_DIANTAR`, dan `DIKEMBALIKAN`. Penanganan operasional lengkap untuk status-status tersebut masih perlu disesuaikan dengan kebutuhan produk final dan aturan backend.

## Pemeriksaan dan Pemecahan Masalah

### Membersihkan cache Expo/Metro

Jika Metro menampilkan bundle lama atau error resolver, hentikan development server, lalu jalankan:

```bash
npx expo start --clear
```

### Memasang ulang dependensi

Jika ada dependensi yang hilang atau proses instalasi sebelumnya tidak lengkap, jalankan dari direktori utama proyek:

```bash
npm ci --legacy-peer-deps
```

### Memeriksa kompatibilitas dependensi

Jalankan:

```bash
npx expo-doctor
```

Untuk paket yang dikelola Expo, utamakan perintah `npx expo install <nama-paket>` daripada memasang versi paket secara manual. Periksa [dokumentasi Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) sebelum mengubah dependensi Expo atau React Native.

### Memeriksa TypeScript

```bash
npx tsc --noEmit
```

Selesaikan error TypeScript yang dilaporkan sebelum melanjutkan pengembangan.

## Batasan Saat Ini

- **Belum memiliki backend atau database:** Supabase dan PostgreSQL belum dihubungkan. Seluruh data berasal dari mock data lokal.
- **State hanya tersimpan di memori aplikasi:** perubahan data berlangsung selama aplikasi berjalan dan akan kembali ke kondisi awal ketika proses aplikasi dimulai ulang atau dimuat ulang.
- **Autentikasi masih berupa demo:** login menerima kata sandi apa pun yang tidak kosong untuk email demo yang dikenal. Belum ada verifikasi kata sandi sungguhan, keamanan sesi, atau otorisasi di sisi server.
- **Foto bukti pengiriman masih lokal:** foto menggunakan URI dari perangkat. Foto belum diunggah ke penyimpanan cloud dan mungkin tidak tersedia di perangkat lain atau setelah data lokal direset.
- **Operasi masih berupa simulasi:** pendaftaran, pemulihan kata sandi, penghapusan akun, pengelolaan pengiriman, dan CRUD administrasi masih berjalan sebagai operasi prototipe lokal.
- **Pengembangan diprioritaskan untuk Android:** target utama dan alur pengujian pengembangan adalah Android melalui Expo Go. Dukungan web dan iOS belum dapat dianggap siap untuk penggunaan produksi.

Jangan gunakan autentikasi demo atau state lokal pada versi ini sebagai mekanisme keamanan untuk aplikasi produksi.

## Rencana Pengembangan

Tahap pengembangan berikutnya yang dapat dilakukan antara lain:

- Menghubungkan Supabase Authentication dan PostgreSQL.
- Merancang serta mengimplementasikan tabel database, relasi, dan kebijakan akses, termasuk Row Level Security (RLS).
- Menyimpan data pengiriman, alamat, tarif, slot penjemputan, riwayat status, dan permintaan akun secara persisten.
- Mengunggah foto bukti pengiriman ke penyimpanan file yang persisten.
- Menambahkan validasi di sisi server untuk perubahan status pengiriman, penugasan kurir, pembatalan, dan kapasitas penjemputan.
- Menambahkan pengujian mobile otomatis dan menyiapkan build Android mandiri untuk distribusi.

---

**KirimKita** — Prototipe aplikasi pengiriman paket berbasis Android.
