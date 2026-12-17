# Kue Kering PO Lebaran 2027

Aplikasi web untuk membantu usaha rumahan merencanakan dan mengelola pesanan kue kering menjelang Lebaran. Fitur resep, perhitungan modal, pesanan, kebutuhan belanja, dan jadwal produksi disatukan dalam satu dashboard.

## Fitur

- **Dashboard** untuk melihat ringkasan resep dan perencanaan usaha.
- **Katalog 15 resep** kue kering beserta detail dan takarannya.
- **Kalkulator HPP** untuk menghitung biaya produksi dan membantu menentukan harga jual.
- **Pesanan PO** untuk mencatat pesanan pelanggan.
- **Daftar belanja otomatis** berdasarkan pesanan, stok bahan, dan kebutuhan produksi.
- **Kalender PO dan checklist** untuk merencanakan persiapan hingga pengiriman.
- **Daftar bahan dan alternatif** untuk mengelola harga serta pilihan bahan pengganti.
- **Daftar alat dapur** dengan pilihan kebutuhan dan perkiraan biaya.
- **Label dan materi promosi** seperti caption jualan dan kartu ucapan.
- **Cadangan data JSON** melalui panel admin untuk memindahkan atau menyimpan data.

## Teknologi

Dibuat menggunakan React, TypeScript, dan Vite. Data yang diubah pengguna disimpan di `localStorage` browser pada perangkat yang digunakan. Aplikasi menyediakan data awal saat pertama kali dibuka; tidak ada akun atau server database yang diperlukan untuk penggunaan lokal.

## Menjalankan secara lokal

Pastikan [Node.js](https://nodejs.org/) dan npm sudah terpasang.

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite di terminal (konfigurasi proyek menggunakan `http://localhost:3000`). Di Windows, Anda juga bisa menjalankan `JALANKAN-LOCAL.bat`; dependensi tetap perlu dipasang terlebih dahulu dengan `npm install`.

Untuk membuat versi produksi:

```bash
npm run build
```

Hasil build tersedia di folder `dist/`.

## Data dan privasi

Pesanan, harga personal, pengaturan, dan perubahan lain tersimpan di browser yang sedang digunakan. Data tersebut tidak otomatis tersinkron ke perangkat lain. Gunakan fitur cadangan JSON di aplikasi untuk menyimpan atau memindahkan data, dan hindari menghapus data situs sebelum membuat cadangan.

## Struktur proyek

- `src/components/` — tampilan untuk fitur-fitur aplikasi.
- `src/data/` — data awal resep, bahan, peralatan, bonus, dan kalender.
- `src/utils/` — perhitungan HPP, penyimpanan, pesanan, dan daftar belanja.
- `public/` dan `src/assets/` — aset aplikasi.
- `landing_page/` — berkas halaman landing page.

