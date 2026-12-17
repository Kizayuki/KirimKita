# KirimKita – Dialog, Halaman Preview, Multi Foto Bukti, dan Form Kurir

Tanggal: 17 Desember 2026

## Cara menerapkan

1. Buat salinan cadangan folder proyek KirimKita.
2. Ekstrak isi ZIP patch ini langsung ke root proyek, yaitu folder yang berisi `package.json`.
3. Pilih **Replace** jika diminta mengganti file.
4. Patch ini tidak menambahkan dependensi baru dan tidak mengubah `package.json` atau `package-lock.json`.
5. Jalankan pemeriksaan di PowerShell:

   ```powershell
   cd C:\Users\User\Documents\KirimKita
   npx tsc --noEmit
   npx expo-doctor
   npx expo start --clear
   ```

## Perubahan

- Semua pesan aplikasi yang sebelumnya menggunakan `Alert.alert` diganti dengan `MessageDialog` kustom. `ConfirmDialog` tetap menggunakan modal kustom. Dialog izin kamera/galeri yang ditampilkan Android tetap dikelola oleh sistem operasi.
- Logout dari Customer, Admin, dan Kurir sekarang kembali ke halaman awal preview role (`/`). Ini adalah perilaku sementara selama pengembangan; belum menghapus halaman preview.
- Kurir dapat memilih beberapa foto sekaligus dari galeri atau mengambil foto satu per satu melalui kamera. Maksimal 5 foto per pengiriman. Foto terpilih dapat dihapus sebelum disimpan.
- Bukti pengiriman menyimpan `photoUris` (array) dan tetap mempertahankan `photoUri` pertama untuk kompatibilitas dengan data mock lama.
- Customer, Admin, dan Kurir dapat melihat seluruh foto bukti dari detail pengiriman.
- Nama pengirim tidak lagi terisi otomatis dengan nama Customer. `Contoh: Budi Santoso` hanya menjadi placeholder yang hilang ketika pengguna mulai mengetik.
- Tombol **Tambah akun kurir** selalu mereset form serta state edit agar data kurir sebelumnya tidak terbawa.
- README dan handoff implementasi diperbarui dalam bahasa Indonesia.

## Catatan

Data dan URI foto tetap berada pada state lokal/memori aplikasi. Foto tidak diunggah ke cloud dan data dapat kembali ke mock awal saat aplikasi dimuat ulang. Halaman preview role tetap dipertahankan untuk pengujian selama tahap pengembangan.
