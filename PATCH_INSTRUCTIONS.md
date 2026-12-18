# Patch KirimKita — Reset Password, Kurir, dan Expo Router

Patch ini dibuat berdasarkan arsip proyek KirimKita yang diterima pada 18 Desember 2026.

## File yang diganti
- `app/auth/reset-password.tsx` — Reset Password tampil sebagai bottom sheet transparan dari bawah, dengan latar halaman profil tetap terlihat.
- `app/courier/dashboard.tsx` — menambahkan import `ChoiceChips` yang sebelumnya dipakai tetapi belum diimpor, penyebab crash saat membuka akun Kurir.
- `app/_layout.tsx` — menghapus nama rute folder yang tidak tersedia dan membiarkan Expo Router mendaftarkan rute file secara otomatis.
- `app.json` — menambahkan `scheme: "kirimkita"` untuk konfigurasi deep link.

## Cara memasang
1. Tutup Metro/Expo yang sedang berjalan.
2. Ekstrak seluruh isi ZIP ini ke folder utama proyek `C:\Users\User\Documents\KirimKita`.
3. Pilih **Replace** saat Windows meminta konfirmasi penggantian file.
4. Buka PowerShell pada folder proyek, lalu jalankan:

   ```powershell
   npx expo start -c
   ```

5. Uji login sebagai Kurir dan buka tab Profil. Tekan Reset password, pastikan sheet muncul dari bawah; coba tutup melalui tombol Tutup, area gelap di luar sheet, dan tombol Back Android.
6. Jalankan pemeriksaan versi paket:

   ```powershell
   npx expo install --check
   ```

## Catatan pemeriksaan
- Pemeriksaan sintaks TypeScript/JSX dan JSON `app.json` lulus di lingkungan pembuatan patch.
- Pemeriksaan penuh `tsc`, `expo-doctor`, dan bundling Android belum dapat dijalankan di sini karena arsip sumber tidak menyertakan `node_modules` dan lingkungan ini tidak memiliki dependensi proyek KirimKita.
- Peringatan `ImageBackground is deprecated` tidak dapat ditautkan ke kode `app/` atau `src/` pada arsip yang diperiksa karena tidak ditemukan penggunaan `ImageBackground` di sana. Bila peringatan masih muncul setelah cache dibersihkan, kirim log lengkap terbaru agar sumbernya dapat ditelusuri.
- `npx expo install --check` akan menunjukkan dua paket yang perlu diselaraskan, jika peringatannya masih berlaku pada instalasi lokal.

Patch ini tidak mengubah fitur bisnis lain, data mock, dependensi, maupun konfigurasi proyek di luar empat file yang disebutkan.
