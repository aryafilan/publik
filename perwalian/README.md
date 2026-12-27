# Perwalian

Dashboard statis mandiri untuk prototipe sistem perwalian akademik. Buka `index.html` melalui browser atau GitHub Pages.

## Status

Data seluruhnya **sintetis**, termasuk katalog, target total SKS, penempatan semester, kode, nilai dan riwayat pengulangan. Tidak ada data mahasiswa SIAKAD/Notion asli di repositori ini. UI bukan sumber akademik yang berwenang.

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

## Integrasi masa depan

Notion/SIAKAD tetap privat. Jangan commit nama, NIM, nilai, transkrip, data per individu yang dapat diidentifikasi, ekspor Notion, atau token akses ke repositori publik ini. GitHub Pages adalah static hosting, bukan kontrol akses data. Untuk dashboard mahasiswa asli, gunakan aplikasi/endpoint privat dengan autentikasi dan otorisasi server, akses sesuai peran, serta backend yang menyimpan token dan menjalankan sinkronisasi. Frontend publik ini tidak boleh menerima data pribadi tanpa otorisasi. Untuk tampilan benar-benar publik, gunakan contoh sintetis atau agregat yang tidak mengungkap individu.

## Verifikasi

JavaScript diuji dengan pemeriksaan sintaks dan harness DOM minimal: render sembilan data demo, deduplikasi percobaan dengan kode berubah, D dan MK belum diambil, enam tab detail, riwayat MK, pencarian, mode daftar. Pengujian visual browser dan integrasi produksi belum dilakukan.
