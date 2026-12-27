# Perwalian

Dashboard perwalian akademik statis. Akses melalui GitHub Pages dengan kode khusus dosen.

## Status

Snapshot Notion 27 Desember 2026 mencakup 16 mahasiswa aktif angkatan 2022–2026, 848 slot. Data sebenarnya hanya berada dalam payload terenkripsi AES-256-GCM dengan nonce acak dan autentikasi; data dikompresi sebelum dienkripsi. Kode akses acak 256-bit tidak tersimpan di repositori. Tidak ada kode mahasiswa. Halaman dapat diakses publik, tetapi isi hanya dibuka di browser dengan kode dosen.

## Fitur

- Dashboard yang dapat diklik, filter angkatan, konsorsium, status, pencarian, kartu/daftar.
- Detail siswa: ringkasan, MK pilihan (SKS konsorsium sendiri dan lain), tanggungan, KRS berjalan, rencana semester, transkrip.
- Detail MK dan riwayat pengambilan; identitas MK kanonis mencegah SKS lulus ganda.
- Tema terang/gelap, tanpa library eksternal.

## Aturan perwalian yang harus dipertahankan

- Nama mahasiswa Title Case (data asli hanya di akses privat).
- Fokus angkatan 2022 ke atas; 2019/2021 tidak menjadi fokus tracking MK.
- Status KRS Lulus atau Non_Aktif dikecualikan dari monitoring aktif.
- Nilai D atau lebih rendah belum lulus; KRS berjalan bukan nilai lulus.
- Perubahan kode mata kuliah, khususnya MK universitas, harus dipetakan pada identitas MK kanonis; Bahasa Arab dianggap sama. Riwayat semua percobaan tetap tersedia, tetapi SKS kelulusan tidak dihitung ganda. Jangan otomatis menyamakan MK berbeda hanya karena judul serupa.
- Peminatan harus di konsorsium sendiri; Kapita Selekta termasuk 15 SKS tersebut. Konsorsium lain tidak wajib, boleh diganti konsorsium sendiri; Entrepreneurship diperbolehkan.
- Bedakan SKS lulus, SKS berjalan, tanggungan semester sebelumnya, dan rencana.
- Jadwal rencana harus mengikuti pemasaran mata kuliah, termasuk versi geser dan kurikulum yang sesuai. Jadwal contoh sekarang belum menggunakan spreadsheet sesungguhnya.
- Ringkasan tetap minimal; detail baru ditampilkan ketika dipilih. Tidak perlu menampilkan semua properti Notion.

## Pembaruan dan batas keamanan

- Notion/SIAKAD tetap sumber privat; data sebenarnya tidak di-commit dalam plaintext. Jangan upload kode akses, ekspor Notion, file HTML privat atau token ke repositori ini, termasuk riwayat commit.
- Untuk memperbarui snapshot, agent mengakses sumber secara privat, memverifikasi hasil, lalu membuat payload gzip + AES-256-GCM dengan nonce 12 byte baru. AAD `perwalian:v1`; payload menyimpan versi, IV dan ciphertext+tag dalam base64. Kode akses adalah kunci 32 byte base64url. Pertahankan kunci hanya jika pengguna dapat menyediakan kode melalui kanal privat; jika tidak, minta persetujuan untuk mengganti kode.
- Kode hanya dipakai lokal di browser; tidak dikirim ke server dan tidak disimpan oleh aplikasi. CSP memblokir koneksi eksternal. Tombol Kunci memuat ulang halaman.
- GitHub Pages publik tetap dapat menyalin payload terenkripsi. Kode yang bocor dapat membuka snapshot lama dalam riwayat GitHub. Tidak ada pencabutan akses penuh atau autentikasi server-side. Untuk penggunaan berkelanjutan, pertimbangkan hosting privat dengan autentikasi server.
- Jangan memuat library atau script pihak ketiga pada dashboard ini. Jangan jadikan plaintext atau kunci sebagai artefak build/log.

## Verifikasi

Uji sintaks, dekripsi AES-GCM (termasuk WebCrypto browser), penolakan kode salah, render 16 mahasiswa, 848 slot dan kecocokan seluruh total SKS lulus Notion. Uji akses dilakukan pada harness DOM lokal. Tidak menyimpan kode akses di repo.
