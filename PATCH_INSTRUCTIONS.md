# KirimKita – Back Navigation, Logout, Confirmation & Courier Assignment Fixes

Tanggal: 16 Desember 2026

## Cara menerapkan

1. Buat salinan cadangan folder proyek `C:\Users\User\Documents\KirimKita`.
2. Ekstrak isi ZIP ini langsung ke root folder proyek tersebut.
3. Pilih **Replace** ketika Windows meminta konfirmasi penggantian file.
4. Tidak ada dependensi baru dan tidak perlu menjalankan `npm install` untuk patch ini.
5. Jalankan dari PowerShell:

   ```powershell
   cd C:\Users\User\Documents\KirimKita
   npx tsc --noEmit
   npx expo-doctor
   npx expo start --clear
   ```

## File yang diperbarui

- `app/index.tsx`: pemberitahuan berhasil masuk pada pilihan preview role.
- `app/auth/login.tsx`: notifikasi berhasil login.
- `app/customer/dashboard.tsx`: tombol Back Android mengikuti riwayat tab/detail, konfirmasi logout, logout menuju `/auth/login`, dialog hapus alamat modern.
- `app/admin/dashboard.tsx`: tombol Back Android mengikuti riwayat tab/detail, konfirmasi logout dan penugasan kurir, pilihan kurir yang sudah ditugaskan dikunci, dialog hapus data modern.
- `app/courier/dashboard.tsx`: tombol Back Android mengikuti riwayat tab/detail, konfirmasi logout, fitur membatalkan tugas yang baru ditugaskan.
- `src/store/AppContext.tsx`: validasi penguncian penugasan dan aksi `CANCEL_COURIER_ASSIGNMENT`.
- `src/components/ui.tsx`: komponen `ConfirmDialog` modern dan reusable.
- `src/components/feedback/ConfirmationDialog.tsx`: kompatibilitas komponen konfirmasi lama dengan desain baru.

## Aturan pembatalan penugasan kurir

Admin hanya dapat memilih kurir untuk pesanan berstatus `DIKONFIRMASI` yang belum memiliki kurir. Setelah dipilih dan dikonfirmasi, Admin tidak dapat mengganti kurir. Kurir yang ditugaskan dapat membatalkan tugas hanya sebelum paket dijemput (status `KURIR_DITUGASKAN` atau `MENUNGGU_PICKUP`). Jika dibatalkan, pesanan kembali ke `DIKONFIRMASI`, data kurir ditugaskan dikosongkan, riwayat mencatat pembatalan, dan Admin dapat memilih kurir baru. Setelah paket dijemput, pembatalan melalui fitur ini tidak tersedia.

## Verifikasi

Pemeriksaan parser TypeScript 5.8.3 pada 24 file TS/TSX: tidak ditemukan syntax error. Import relatif diperiksa: tidak ditemukan target yang hilang. `node_modules` tidak tersedia pada lingkungan pembuatan patch, sehingga type-check penuh, Expo Doctor, dan Android runtime perlu dijalankan di komputer proyek.
