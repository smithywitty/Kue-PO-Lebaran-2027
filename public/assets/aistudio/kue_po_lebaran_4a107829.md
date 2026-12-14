# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# KUE KERING PO LEBARAN 2027 STARTER KIT

**Versi:** 2.0  
**Tanggal:** 13 Desember 2026  
**Platform:** Responsive Web Application (Mobile-first)  
**Target pengguna:** Pemula, ibu rumah tangga, dan UMKM yang ingin memulai bisnis kue kering PO Lebaran.  
**Harga produk utama:** Rp99.000  
**Add-on:** Printable Label & Packaging Kit Rp25.000  
**Target pengembangan:** Google AI Studio Build Mode

---

# 1. PRODUCT VISION

## 1.1 Nama Produk

Kue Kering PO Lebaran 2027 Starter Kit.

## 1.2 Deskripsi Produk

Kue Kering PO Lebaran 2027 Starter Kit adalah paket panduan dan aplikasi web yang membantu pengguna memulai serta mengelola bisnis kue kering menjelang Lebaran.

Produk ini bukan sekadar kumpulan resep.

Pengguna mendapatkan panduan resep lengkap, kalkulator HPP, database harga bahan, alternatif bahan ekonomis, panduan peralatan, kalkulator kebutuhan belanja, dan sistem pencatatan pesanan PO.

Tujuan utama produk adalah membantu pengguna menjawab lima pertanyaan:

1. Kue apa yang sebaiknya saya jual?
2. Bahan dan peralatan apa yang harus saya beli?
3. Berapa modal untuk membuat setiap toples?
4. Berapa harga jual agar saya mendapatkan keuntungan?
5. Bagaimana mengelola pesanan pelanggan sampai produksi dan pengiriman?

## 1.3 Prinsip Utama Produk

Aplikasi harus menghubungkan seluruh aktivitas bisnis dalam satu alur.

**Pilih resep → Hitung HPP → Tentukan harga jual → Terima pesanan → Hitung kebutuhan bahan → Produksi → Pengiriman → Evaluasi keuntungan.**

Pengguna tidak perlu berpindah-pindah antara kalkulator, spreadsheet, dan catatan manual untuk menjalankan proses tersebut.

## 1.4 Target Pengguna

- Pemula yang ingin mencoba bisnis kue kering.
- Ibu rumah tangga yang ingin mendapatkan penghasilan tambahan.
- Orang yang ingin membuka PO kue kering Lebaran.
- Pelaku UMKM rumahan.
- Pembuat kue yang belum memahami perhitungan HPP.
- Seller kue kering yang ingin mengelola pesanan dengan lebih rapi.

## 1.5 Value Proposition

"Mulai bisnis kue kering PO Lebaran tanpa bingung menghitung modal, menentukan harga jual, dan mengatur pesanan. Semua panduan dan alat bantu sudah disiapkan dalam satu paket."

---

# 2. PRODUK YANG HARUS DITERIMA PEMBELI

Penting: semua komponen yang dijanjikan di landing page harus tersedia dan dapat diakses pembeli.

## 2.1 Produk utama Rp99.000

Pembeli mendapatkan:

1. Akses aplikasi web Kue Kering PO Lebaran.
2. Ebook panduan 23 halaman dalam format PDF.
3. Kalkulator HPP dalam format Excel.
4. Versi kalkulator yang kompatibel dengan Google Sheets.
5. 12 resep kue kering lengkap.
6. Panduan perhitungan HPP per toples.
7. Panduan memulai dan mengelola PO Lebaran.
8. Template caption promosi.
9. Template pencatatan pesanan.
10. Checklist produksi dan pengiriman.

Web app menjadi pusat penggunaan produk. PDF dan spreadsheet tetap tersedia sebagai file yang dapat diunduh, bukan dihilangkan begitu saja.

## 2.2 Add-on Printable Rp25.000

Produk tambahan yang hanya diberikan kepada pembeli add-on:

- 12 desain label toples dengan komposisi dan informasi alergen.
- Label kosong yang dapat diedit.
- 8 kartu ucapan.
- Stiker segel.
- Kartu terima kasih.

Sediakan halaman khusus untuk mengakses dan mengunduh printable.

Jika pembeli belum memiliki add-on, tampilkan preview dan informasi produk, bukan tautan unduhan yang dapat diakses.

## 2.3 Ketentuan Konten

- Jangan menampilkan file yang belum tersedia seolah-olah sudah selesai.
- Jangan menggunakan resep fiktif.
- Jangan mengklaim resep sudah diuji jika belum diuji.
- Jangan mengklaim harga bahan sebagai harga pasar terkini jika belum diperbarui.
- Semua materi harus menggunakan bahasa Indonesia yang sederhana.

---

# 3. STRUKTUR NAVIGASI APLIKASI

Gunakan navigasi mobile-first.

Menu utama:

1. Dashboard
2. Katalog Resep
3. Kalkulator HPP
4. Manajemen PO
5. Daftar Belanja
6. Kalender PO
7. Panduan Peralatan
8. Bonus & Template

Menu admin harus terpisah dan tidak terlihat oleh pengguna biasa.

Pada desktop gunakan sidebar.

Pada smartphone gunakan bottom navigation untuk menu utama dan menu tambahan melalui navigasi yang ringkas.

---

# 4. DASHBOARD

Dashboard adalah halaman pertama yang dilihat pengguna setelah membuka aplikasi.

## 4.1 Tujuan

Memberikan gambaran mengenai bisnis kue kering dan membantu pengguna mengetahui langkah selanjutnya.

## 4.2 Komponen

- Sambutan pengguna.
- Ringkasan jumlah resep.
- Tombol lihat katalog resep.
- Tombol mulai menghitung HPP.
- Tombol tambah pesanan.
- Ringkasan jumlah pesanan aktif.
- Total omzet pesanan.
- Total DP diterima.
- Total sisa pembayaran.
- Ringkasan jadwal produksi.
- Checklist persiapan PO.
- Rekomendasi resep untuk dijual.

Jika belum ada data, tampilkan empty state dengan petunjuk tindakan pertama.

Jangan menampilkan angka omzet atau keuntungan palsu.

---

# 5. KATALOG RESEP — 12 VARIAN

## 5.1 Tujuan

Menyediakan katalog resep yang dapat dipilih pengguna sebelum memulai produksi.

## 5.2 Daftar resep wajib

Gunakan 12 resep sesuai penawaran produk:

1. Nastar Klasik Lumer.
2. Kastengel Keju Edam.
3. Putri Salju Mede.
4. Lidah Kucing Renyah.
5. Kue Sagu Keju.
6. Choco Chips Cookies.
7. Kue Kacang Klasik.
8. Semprit Mentega.
9. Kue Bawang Gurih.
10. Cornflakes Cookies.
11. Choco Mede Cookies.
12. Sus Kering Keju.

Jangan mengganti daftar tersebut dengan resep lain tanpa persetujuan pemilik produk.

## 5.3 Tampilan katalog

Setiap resep harus memiliki:

- Foto produk.
- Nama resep.
- Deskripsi singkat.
- Tingkat kesulitan.
- Estimasi waktu pembuatan.
- Estimasi hasil produksi.
- Berat per toples.
- Estimasi HPP per toples.
- Estimasi harga jual.
- Tombol "Lihat Resep".

## 5.4 Fitur katalog

- Pencarian resep.
- Filter kategori.
- Filter tingkat kesulitan.
- Pengurutan berdasarkan HPP.
- Pengurutan berdasarkan estimasi waktu.
- Penanda resep favorit.

## 5.5 Sumber data

Resep harus disimpan dalam database sehingga admin dapat menambah, mengubah, atau memperbarui resep tanpa mengubah kode aplikasi.

Untuk versi awal, seluruh 12 resep harus disiapkan sebagai konten produk.

---

# 6. DETAIL RESEP

Ini merupakan salah satu halaman terpenting dalam aplikasi.

Ketika pengguna membuka resep, tampilkan seluruh informasi yang dibutuhkan untuk membuat dan menghitung biaya produksi.

## 6.1 Informasi resep

- Foto hasil akhir.
- Nama resep.
- Deskripsi.
- Tingkat kesulitan.
- Waktu persiapan.
- Waktu pemanggangan.
- Suhu oven.
- Estimasi hasil produksi.
- Berat target per toples.
- Jumlah toples yang dihasilkan.
- Status validasi resep.

## 6.2 Daftar bahan

Tampilkan daftar bahan dalam tabel yang mudah dibaca.

Contoh:

| Bahan | Takaran | Harga satuan | Biaya |
|---|---:|---:|---:|
| Butter | 180 gram | Otomatis | Otomatis |
| Margarin | 120 gram | Otomatis | Otomatis |
| Tepung terigu | 400 gram | Otomatis | Otomatis |
| Gula halus | 90 gram | Otomatis | Otomatis |

Semua bahan harus memiliki informasi:

- Nama bahan.
- Takaran.
- Satuan.
- Harga referensi.
- Ukuran kemasan pembelian.
- Biaya bahan yang digunakan.

## 6.3 Edit harga bahan langsung dari detail resep

Pengguna harus dapat mengedit harga bahan tanpa keluar dari halaman resep.

Contoh:

Butter:
- Ukuran kemasan: 200 gram.
- Harga pembelian: Rp63.000.
- Harga per gram: Rp315.
- Jumlah penggunaan: 180 gram.
- Total biaya: Rp56.700.

Rumus:

Harga per satuan = Harga kemasan / Isi kemasan.

Biaya bahan = Jumlah penggunaan × Harga per satuan.

Jika pengguna mengubah harga atau ukuran kemasan, seluruh biaya resep harus langsung diperbarui.

Perubahan harga personal tidak boleh mengubah data harga referensi global.

## 6.4 Alternatif bahan ekonomis

Setiap bahan yang memiliki alternatif harus menyediakan informasi:

- Bahan utama.
- Bahan alternatif.
- Merek atau jenis bahan.
- Ukuran kemasan.
- Harga referensi.
- Estimasi biaya penggunaan.
- Selisih biaya.
- Catatan perubahan rasa.
- Catatan perubahan tekstur.
- Status validasi.

Contoh:

**Butter**

Alternatif:
- Margarin.
- Campuran butter dan margarin.
- Butter merek lain.

Tampilkan perbandingan:

| Pilihan | Biaya | Status |
|---|---:|---|
| Butter utama | Rp56.700 | Referensi |
| Margarin | Rp18.000 | Belum diuji |
| Campuran | Sesuai formula | Belum diuji |

Tombol:
"Gunakan Alternatif Ini".

Ketika pengguna memilih alternatif:

1. Sistem mengganti komposisi bahan berdasarkan formula substitusi.
2. Sistem menghitung biaya baru.
3. Total HPP diperbarui.
4. Estimasi laba diperbarui.
5. Penghematan ditampilkan.

Jangan menganggap semua bahan bisa diganti dengan takaran 1:1.

Setiap alternatif harus memiliki formula penggantian.

Jika belum diuji, tampilkan status "Belum diuji".

## 6.5 Instruksi pembuatan

Setiap resep harus mempunyai:

- Daftar persiapan bahan.
- Langkah pembuatan secara berurutan.
- Suhu oven.
- Durasi pemanggangan.
- Tips keberhasilan.
- Kesalahan umum.
- Cara penyimpanan.
- Estimasi daya tahan produk jika tersedia data yang valid.

## 6.6 Tombol tindakan

- Hitung HPP resep ini.
- Simpan resep favorit.
- Tambahkan ke daftar produksi.
- Lihat alternatif bahan.
- Cetak resep.

---

# 7. DATABASE BAHAN DAN HARGA

## 7.1 Tujuan

Menyediakan database bahan baku yang digunakan seluruh resep.

Pengguna dapat mengetahui harga referensi, mengubah harga sesuai toko tempat berbelanja, dan melihat pengaruhnya terhadap HPP.

## 7.2 Informasi bahan

Setiap bahan memiliki:

- Nama bahan.
- Kategori.
- Merek.
- Ukuran kemasan.
- Satuan.
- Harga referensi.
- Harga per gram/ml/butir jika dapat dikonversi.
- Tanggal pembaruan harga.
- Sumber harga.
- Alternatif bahan.

Kategori:

1. Tepung dan pati.
2. Gula dan pemanis.
3. Butter dan margarin.
4. Telur.
5. Keju dan susu.
6. Cokelat.
7. Kacang-kacangan.
8. Selai dan isian.
9. Bahan tambahan.

## 7.3 Edit harga personal

Pengguna dapat:

- Mengubah harga pembelian.
- Mengubah ukuran kemasan.
- Mengubah merek.
- Menambahkan bahan baru.
- Mengembalikan harga ke referensi.

Sistem harus menyimpan harga personal.

Satu perubahan harga harus memperbarui seluruh resep yang menggunakan bahan tersebut.

## 7.4 Konversi satuan

Sistem harus mendukung satuan:

- Gram.
- Kilogram.
- Mililiter.
- Liter.
- Butir.
- Pcs.
- Sendok makan.
- Sendok teh.

Konversi hanya dilakukan jika hubungan satuannya valid.

Jangan menganggap 1 ml selalu sama dengan 1 gram untuk seluruh bahan.

Untuk bahan yang membutuhkan konversi berdasarkan densitas, gunakan nilai khusus yang disediakan admin.

---

# 8. KALKULATOR HPP

## 8.1 Tujuan

Menghitung modal produksi dan menentukan harga jual yang menghasilkan keuntungan.

## 8.2 Komponen biaya

A. Bahan baku:
- Tepung.
- Gula.
- Telur.
- Butter.
- Margarin.
- Keju.
- Cokelat.
- Bahan lainnya.

B. Kemasan:
- Toples.
- Stiker.
- Segel.
- Plastik.
- Kardus.
- Kartu ucapan.

C. Biaya produksi:
- Listrik.
- Gas.
- Air.
- Tenaga kerja.
- Biaya pendukung.

D. Penyusutan peralatan:
- Oven.
- Mixer.
- Timbangan.
- Peralatan lainnya.

## 8.3 Rumus HPP

Harga bahan per satuan:

Harga kemasan pembelian / jumlah satuan dalam kemasan.

Biaya bahan:

Jumlah bahan yang digunakan × harga per satuan.

Total biaya produksi:

Biaya bahan + kemasan + biaya operasional + tenaga kerja + penyusutan.

HPP per toples:

Total biaya produksi / jumlah toples yang dihasilkan.

Laba per toples:

Harga jual - HPP per toples.

Margin:

(Laba / Harga jual) × 100%.

Markup:

(Laba / HPP) × 100%.

Jangan mencampuradukkan margin dan markup.

## 8.4 Simulasi harga jual

Sediakan dua metode:

**Metode A: Input harga jual sendiri**

Pengguna memasukkan harga jual dan aplikasi menghitung:
- Laba per toples.
- Total laba.
- Margin.
- Markup.

**Metode B: Target margin**

Pengguna memasukkan target margin dan sistem menghitung harga jual yang diperlukan.

Rumus:

Harga jual = HPP / (1 - Target margin).

Contoh:

HPP = Rp50.000.

Target margin = 30%.

Harga jual = Rp71.429.

Sistem dapat memberikan pembulatan harga jual menjadi Rp72.000 atau Rp75.000.

## 8.5 Simulasi jumlah produksi

Pengguna dapat memilih:
- 10 toples.
- 25 toples.
- 50 toples.
- 100 toples.
- Jumlah custom.

Aplikasi menghitung:
- Jumlah batch resep.
- Total bahan yang diperlukan.
- Total biaya bahan.
- Total biaya kemasan.
- Biaya operasional.
- Modal produksi.
- Estimasi omzet.
- Estimasi keuntungan.

Pembulatan batch harus menggunakan angka bulat ke atas jika resep tidak dapat dibuat dalam pecahan batch.

Tampilkan sisa bahan apabila ada.

---

# 9. MANAJEMEN PESANAN PO

Fitur ini harus menjadi salah satu fitur utama, bukan hanya materi edukasi.

Tujuannya membantu pengguna mencatat pesanan pelanggan sampai pembayaran dan pengiriman.

## 9.1 Daftar pesanan

Pengguna dapat menambahkan pesanan dengan informasi:

- Nama pelanggan.
- Nomor WhatsApp.
- Tanggal pemesanan.
- Tanggal pengiriman.
- Daftar produk.
- Jumlah setiap produk.
- Harga per produk.
- Total pesanan.
- DP.
- Sisa pembayaran.
- Catatan pesanan.

Satu pesanan dapat berisi beberapa varian kue.

## 9.2 Perhitungan otomatis

Total pesanan:

Jumlah setiap produk × harga jual.

Total pembayaran:

Jumlah DP + pembayaran berikutnya.

Sisa pembayaran:

Total pesanan - total pembayaran.

Tampilkan status:

- Belum bayar.
- DP.
- Lunas.
- Dibatalkan.

## 9.3 Status produksi

Setiap pesanan memiliki status:

- Menunggu produksi.
- Sedang diproduksi.
- Siap dikemas.
- Siap dikirim.
- Selesai.
- Dibatalkan.

## 9.4 Daftar pesanan

Tampilkan dalam bentuk tabel atau kartu:

| Pelanggan | Pesanan | Total | Pembayaran | Status |
|---|---|---:|---|---|
| Pelanggan A | 2 Nastar | Rp150.000 | DP | Menunggu produksi |
| Pelanggan B | 3 Kastengel | Rp225.000 | Lunas | Siap dikirim |

Angka pada contoh hanya ilustrasi tampilan, bukan data bisnis nyata.

## 9.5 Ringkasan pesanan

Dashboard PO menampilkan:

- Jumlah pesanan.
- Total toples dipesan.
- Total omzet.
- Total DP diterima.
- Total sisa pembayaran.
- Jumlah pesanan belum lunas.
- Jumlah pesanan belum diproduksi.
- Jumlah pesanan selesai.

## 9.6 Pengelolaan pesanan

Pengguna dapat:

- Menambah pesanan.
- Mengedit pesanan.
- Menghapus atau membatalkan pesanan.
- Mencatat pembayaran bertahap.
- Melihat detail pesanan.
- Mencari nama pelanggan.
- Memfilter berdasarkan status.
- Mencetak detail pesanan.

## 9.7 Ekspor data

Sediakan fitur:
- Ekspor daftar pesanan ke CSV.
- Cetak rekap pesanan.
- Cetak nota sederhana.

Jangan membuat fitur pengiriman WhatsApp otomatis pada MVP. Pengguna cukup dapat menyalin informasi pesanan dan nomor pelanggan.

---

# 10. DAFTAR BELANJA OTOMATIS

Fitur ini menghubungkan katalog resep, kalkulator HPP, dan manajemen PO.

## 10.1 Tujuan

Membantu pengguna mengetahui total bahan yang harus dibeli berdasarkan seluruh pesanan pelanggan.

## 10.2 Alur

1. Pengguna memasukkan pesanan pelanggan.
2. Sistem mengumpulkan semua varian dan jumlah toples.
3. Sistem mengambil resep yang digunakan.
4. Sistem menghitung jumlah batch yang diperlukan.
5. Sistem menjumlahkan kebutuhan seluruh bahan.
6. Sistem menghitung kebutuhan kemasan.
7. Sistem membandingkan kebutuhan dengan stok yang tersedia.
8. Sistem menghasilkan daftar belanja.

## 10.3 Contoh

Total pesanan:
- Nastar: 20 toples.
- Kastengel: 15 toples.
- Putri salju: 10 toples.

Sistem menghitung seluruh kebutuhan bahan berdasarkan resep masing-masing.

Tampilkan:

| Bahan | Kebutuhan | Stok tersedia | Harus dibeli |
|---|---:|---:|---:|
| Tepung terigu | Otomatis | 1 kg | Otomatis |
| Butter | Otomatis | 500 g | Otomatis |
| Gula halus | Otomatis | 0 g | Otomatis |

Angka harus berasal dari data resep dan input stok pengguna.

## 10.4 Fitur daftar belanja

- Lihat seluruh kebutuhan bahan.
- Edit jumlah stok tersedia.
- Hitung kekurangan bahan.
- Hitung estimasi biaya belanja.
- Tandai barang yang sudah dibeli.
- Cetak daftar belanja.
- Ekspor CSV.

Jangan menjumlahkan bahan yang satuannya tidak kompatibel tanpa konversi valid.

---

# 11. KALENDER PO DAN CHECKLIST

## 11.1 Tujuan

Membantu pengguna merencanakan bisnis dari persiapan sampai pengiriman menjelang Lebaran.

## 11.2 Kalender persiapan

Sediakan kalender operasional dengan tahapan:

**Tahap 1 — Persiapan**
- Menentukan varian kue.
- Menguji resep.
- Menghitung HPP.
- Menentukan harga jual.
- Menyiapkan foto produk.
- Menyiapkan katalog.

**Tahap 2 — Pembukaan PO**
- Membuat promosi.
- Membuka pesanan.
- Mencatat pelanggan.
- Mencatat DP.
- Mengelola batas pemesanan.

**Tahap 3 — Persiapan produksi**
- Menutup PO.
- Merekap seluruh pesanan.
- Menghitung kebutuhan bahan.
- Membeli bahan dan kemasan.
- Menyiapkan jadwal produksi.

**Tahap 4 — Produksi**
- Membuat adonan.
- Memanggang.
- Mendinginkan.
- Quality control.
- Mengemas.

**Tahap 5 — Pengiriman**
- Memastikan pelunasan.
- Memeriksa alamat.
- Mengemas pesanan.
- Mengirim atau menyerahkan pesanan.

## 11.3 Fitur kalender

- Kalender bulanan.
- Daftar aktivitas.
- Tanggal jatuh tempo.
- Checklist yang dapat dicentang.
- Status selesai atau belum.
- Catatan pribadi.
- Pengingat visual.

Gunakan tanggal Lebaran 2027 yang telah diverifikasi oleh admin. Jangan mengunci tanggal kalender sebelum informasi resminya tersedia.

Pengguna harus bisa mengubah jadwal sesuai rencana bisnis masing-masing.

---

# 12. PANDUAN PERALATAN PRODUKSI

## 12.1 Tujuan

Membantu pemula mengetahui alat apa yang perlu dibeli sebelum memulai bisnis.

Informasi alat harus terlihat sejak awal, bukan baru diketahui setelah pengguna memilih resep.

## 12.2 Daftar peralatan

1. Oven listrik.
2. Mixer.
3. Timbangan digital.
4. Loyang.
5. Spatula.
6. Baskom.
7. Rolling pin.
8. Cetakan kue.
9. Cooling rack.
10. Toples.
11. Kuas oles.
12. Kertas baking.

## 12.3 Informasi setiap alat

- Foto alat.
- Nama.
- Fungsi.
- Spesifikasi minimum.
- Estimasi harga.
- Pilihan ekonomis.
- Pilihan menengah.
- Pilihan premium.
- Status wajib atau opsional.
- Tips membeli.
- Alternatif alat jika tersedia.

## 12.4 Kalkulator modal peralatan

Pengguna dapat memilih peralatan yang ingin dibeli.

Sistem menghitung:

- Total biaya alat wajib.
- Total biaya alat opsional.
- Total modal awal.
- Perbandingan paket ekonomis dan menengah.

Jangan memasukkan seluruh harga pembelian alat langsung ke HPP satu resep.

Penyusutan alat dapat dimasukkan sebagai komponen biaya produksi.

Semua harga harus berstatus estimasi dan memiliki tanggal pembaruan.

---

# 13. BONUS TEMPLATE PROMOSI DAN OPERASIONAL

Buat halaman khusus untuk mengakses seluruh bonus produk.

## 13.1 Template caption

Sediakan 10 template caption promosi PO kue kering.

Kategori:
- Pengumuman pembukaan PO.
- Promosi nastar.
- Promosi kastengel.
- Promosi hampers.
- Pengingat batas PO.
- Pengingat pembayaran.
- Promosi stok terbatas.
- Testimoni pelanggan.
- Pengumuman PO ditutup.
- Informasi pengiriman.

Setiap caption memiliki tombol:
- Salin teks.
- Edit sebelum disalin.

Konten harus disediakan admin, bukan dibuat secara acak oleh AI.

## 13.2 Template format pesanan

Sediakan format pencatatan yang bisa disalin:

- Nama pelanggan.
- Nomor WhatsApp.
- Produk.
- Jumlah.
- Alamat.
- Metode pengambilan atau pengiriman.
- Total harga.
- DP.
- Sisa pembayaran.

## 13.3 Template aturan DP

Sediakan contoh format aturan pembayaran yang dapat diedit pengguna.

## 13.4 Panduan foto produk menggunakan HP

Materi harus mencakup:
- Pencahayaan.
- Background.
- Sudut pengambilan.
- Komposisi.
- Properti sederhana.
- Kesalahan foto produk yang umum.

## 13.5 Panduan kemasan anti-remuk

Materi harus mencakup:
- Pemilihan toples.
- Pengamanan isi toples.
- Penggunaan bubble wrap.
- Pengamanan kardus.
- Pengiriman produk.

## 13.6 Ide paket hampers

Sediakan contoh kombinasi:
- Paket 2 toples.
- Paket 3 toples.
- Paket 4 toples.
- Paket premium.

Tampilkan inspirasi harga jual berdasarkan input HPP pengguna, bukan angka keuntungan yang dijamin.

## 13.7 Checklist produksi

Checklist yang bisa dicentang:

- Bahan sudah lengkap.
- Peralatan sudah siap.
- Adonan sudah dibuat.
- Kue sudah dipanggang.
- Kue sudah dingin.
- Kualitas sudah diperiksa.
- Toples sudah dibersihkan.
- Label sudah dipasang.
- Pesanan sudah dikemas.
- Pesanan sudah diserahkan.

---

# 14. ADD-ON PRINTABLE LABEL & PACKAGING KIT

## 14.1 Tujuan

Memberikan akses file desain printable kepada pembeli yang mengambil add-on Rp25.000.

## 14.2 Konten

- 12 label toples dengan komposisi dan informasi alergen.
- Label kosong.
- 8 kartu ucapan.
- Stiker segel.
- Kartu terima kasih.

## 14.3 Fitur

- Preview setiap desain.
- Download PDF.
- Download file gambar jika disediakan.
- Petunjuk ukuran cetak.
- Petunjuk penggunaan.

## 14.4 Hak akses

Jika pembeli memiliki add-on:
- Seluruh file dapat dibuka.
- Tombol download aktif.

Jika tidak:
- Tampilkan preview.
- Tampilkan keterangan add-on.
- Jangan berikan akses langsung ke file unduhan.

Admin dapat mengatur akses pembeli.

---

# 15. PENYIMPANAN DATA DAN AKUN

## 15.1 Data pengguna

Pengguna harus dapat menyimpan:

- Harga bahan personal.
- Resep favorit.
- Simulasi HPP.
- Daftar pesanan.
- Riwayat pembayaran.
- Stok bahan.
- Checklist produksi.
- Jadwal PO.
- Pengaturan peralatan.

## 15.2 Autentikasi

Gunakan Firebase Authentication.

Sediakan:
- Login.
- Registrasi jika diperlukan.
- Logout.
- Pemulihan akun.

## 15.3 Database

Gunakan Firebase Firestore.

Setiap pengguna hanya dapat mengakses data miliknya.

Pisahkan:
- Data master produk.
- Data resep.
- Data bahan.
- Harga referensi.
- Harga personal.
- Data pesanan.
- Data pembayaran.
- Data produksi.
- Data stok.
- Data kalender.
- Data hak akses.

## 15.4 Penyimpanan otomatis

Perubahan data harus tersimpan dengan mekanisme yang aman.

Tampilkan indikator:
- Menyimpan.
- Tersimpan.
- Gagal menyimpan.

Jangan mengklaim data tersimpan permanen jika penyimpanan gagal.

---

# 16. ADMIN PANEL

Admin panel harus memungkinkan pemilik produk mengelola konten tanpa mengubah kode aplikasi.

## 16.1 Manajemen resep

- Tambah resep.
- Edit resep.
- Hapus resep.
- Upload foto.
- Edit takaran.
- Edit instruksi.
- Edit hasil produksi.
- Mengubah status validasi.

## 16.2 Manajemen bahan

- Tambah bahan.
- Edit bahan.
- Hapus bahan.
- Mengubah harga referensi.
- Mengubah ukuran kemasan.
- Mengatur satuan.
- Menambahkan alternatif bahan.
- Mengatur formula substitusi.

## 16.3 Manajemen peralatan

- Tambah alat.
- Edit alat.
- Upload foto.
- Edit spesifikasi.
- Edit harga.
- Edit status wajib atau opsional.

## 16.4 Manajemen konten

- Mengelola ebook.
- Mengelola template caption.
- Mengelola panduan.
- Mengelola printable.
- Mengelola checklist.

## 16.5 Manajemen pembeli

- Melihat daftar pengguna.
- Mengaktifkan akses produk.
- Menonaktifkan akses.
- Mengatur hak akses add-on.
- Mengatur kode akses jika digunakan.

## 16.6 Keamanan

Jangan hanya menyembunyikan URL admin.

Pastikan:
- Autentikasi admin.
- Role-based access control.
- Firebase Security Rules.
- Validasi hak akses di sisi server atau database.
- Pengguna biasa tidak dapat mengubah data master.

---

# 17. DATA MODEL

Gunakan struktur database yang terorganisasi dan memiliki relasi konsisten.

Entitas utama:

## Recipes
- id
- name
- slug
- description
- image
- category
- difficulty
- preparation_time
- baking_time
- oven_temperature
- yield_count
- yield_weight
- ingredients
- instructions
- tips
- validation_status
- status

## Ingredients
- id
- name
- category
- brand
- package_size
- package_unit
- reference_price
- normalized_unit
- price_per_unit
- density_conversion
- source
- last_updated

## Recipe Ingredients
- id
- recipe_id
- ingredient_id
- quantity
- unit
- is_optional

## Ingredient Alternatives
- id
- original_ingredient_id
- alternative_ingredient_id
- substitution_formula
- quality_notes
- validation_status

## User Price Overrides
- id
- user_id
- ingredient_id
- package_size
- custom_price
- updated_at

## Equipment
- id
- name
- category
- image
- description
- minimum_specification
- estimated_price
- price_date
- necessity_level
- alternatives

## Orders
- id
- user_id
- customer_name
- customer_phone
- order_date
- delivery_date
- total_amount
- total_paid
- remaining_payment
- payment_status
- production_status
- notes
- created_at
- updated_at

## Order Items
- id
- order_id
- recipe_id
- quantity
- selling_price
- subtotal

## Payments
- id
- order_id
- amount
- payment_date
- payment_method
- notes

## User Inventory
- id
- user_id
- ingredient_id
- available_quantity
- unit
- updated_at

## Production Plans
- id
- user_id
- production_date
- recipe_id
- required_batch
- target_quantity
- status

## Saved Calculations
- id
- user_id
- recipe_id
- production_quantity
- ingredient_overrides
- packaging_costs
- labor_costs
- overhead_costs
- selling_price
- calculated_hpp
- calculated_profit
- created_at

## Calendar Tasks
- id
- user_id
- title
- description
- task_date
- is_completed

## User Entitlements
- id
- user_id
- main_product_access
- printable_addon_access
- activated_at
- status

---

# 18. TECHNICAL REQUIREMENTS

## 18.1 Teknologi

- Frontend: React + TypeScript.
- Styling: Tailwind CSS.
- UI components: reusable components.
- Backend: Firebase.
- Database: Firestore.
- Authentication: Firebase Authentication.
- Storage: Firebase Storage.
- Development environment: Google AI Studio Build Mode.
- Currency: IDR.
- Locale: id-ID.
- Timezone: Asia/Jakarta.

Gunakan arsitektur yang kompatibel dengan kemampuan Google AI Studio.

## 18.2 Prinsip pengembangan

- Semua kalkulasi harus deterministik.
- Jangan menggunakan Gemini API untuk menghitung HPP.
- Semua tombol harus berfungsi.
- Semua form harus memiliki validasi.
- Tidak boleh ada API key rahasia di frontend.
- Gunakan Firestore Security Rules.
- Pisahkan business logic dari UI.
- Gunakan reusable components.
- Gunakan error handling.
- Sediakan loading dan empty states.

## 18.3 Akurasi perhitungan

Pastikan:
- Tidak ada pembagian dengan nol.
- Pembulatan uang konsisten.
- Konversi satuan valid.
- Tidak ada biaya yang dihitung dua kali.
- Pembatalan pesanan memperbarui rekap secara benar.
- Pembayaran bertahap tidak menyebabkan total pembayaran melebihi nilai pesanan tanpa konfirmasi.
- Perubahan harga bahan tidak merusak perhitungan lama.

## 18.4 Keamanan dan integritas data

- Setiap user memiliki data privat.
- Harga referensi hanya bisa diubah admin.
- Harga personal hanya berlaku untuk user terkait.
- Data master tidak boleh dimodifikasi pengguna biasa.
- Data pesanan tidak boleh terlihat oleh pengguna lain.
- Hak akses add-on harus diperiksa sebelum file diberikan.

---

# 19. MVP DAN PRIORITAS PENGEMBANGAN

Jangan mengembangkan semua modul secara bersamaan tanpa pengujian.

## PRIORITAS 0 — FONDASI PRODUK

1. Struktur aplikasi.
2. Navigasi.
3. Autentikasi.
4. Database.
5. Sistem hak akses.
6. Dashboard.
7. Admin panel dasar.

## PRIORITAS 1 — PRODUK INTI

1. Katalog 12 resep.
2. Detail resep.
3. Database bahan.
4. Edit harga bahan.
5. Alternatif bahan.
6. Kalkulator HPP.
7. Simulasi harga jual.
8. Panduan peralatan.
9. Kalkulator modal alat.

## PRIORITAS 2 — OPERASIONAL BISNIS

1. Manajemen pesanan.
2. Pencatatan DP dan pelunasan.
3. Status produksi.
4. Rekap omzet.
5. Daftar belanja otomatis.
6. Perhitungan kebutuhan bahan.
7. Kalender PO.
8. Checklist produksi.

## PRIORITAS 3 — MATERI DAN BONUS

1. Ebook PDF.
2. Excel HPP.
3. Google Sheets.
4. 10 template caption.
5. Template pesanan.
6. Aturan DP.
7. Panduan foto produk.
8. Panduan kemasan.
9. Ide hampers.
10. Printable add-on.

## PRIORITAS 4 — PENYEMPURNAAN

1. Ekspor CSV.
2. Cetak nota.
3. Cetak resep.
4. Riwayat kalkulasi.
5. Perbandingan skenario resep.
6. Penyempurnaan dashboard.
7. Pengujian seluruh alur.

**Catatan:** Seluruh komponen yang dijanjikan dalam penawaran harus siap sebelum produk dipasarkan. Prioritas pengembangan tidak berarti fitur yang dijanjikan boleh dihilangkan dari produk akhir.

---

# 20. ACCEPTANCE CRITERIA

Aplikasi dianggap memenuhi persyaratan apabila seluruh pengujian berikut berhasil.

## 20.1 Katalog resep

- [ ] Tersedia 12 resep sesuai daftar produk.
- [ ] Setiap resep memiliki detail lengkap.
- [ ] Pengguna dapat membuka setiap resep.
- [ ] Pengguna dapat melihat takaran bahan.
- [ ] Pengguna dapat melihat langkah pembuatan.

## 20.2 Harga bahan

- [ ] Semua harga bahan dapat diedit.
- [ ] Ukuran kemasan dapat diedit.
- [ ] Harga per gram atau satuan dihitung otomatis.
- [ ] Biaya bahan diperbarui ketika harga berubah.
- [ ] Harga personal tidak mengubah harga referensi.

## 20.3 Alternatif bahan

- [ ] Alternatif dapat dipilih.
- [ ] Formula substitusi diterapkan.
- [ ] Biaya resep diperbarui.
- [ ] Penghematan ditampilkan.
- [ ] Status validasi ditampilkan.

## 20.4 Kalkulator HPP

- [ ] Biaya bahan benar.
- [ ] Biaya kemasan dapat dihitung.
- [ ] Biaya operasional dapat dihitung.
- [ ] HPP per toples benar.
- [ ] Margin dan markup benar.
- [ ] Harga jual rekomendasi benar.
- [ ] Simulasi jumlah produksi benar.

## 20.5 Manajemen PO

- [ ] Pengguna dapat menambah pesanan.
- [ ] Satu pesanan dapat memiliki beberapa produk.
- [ ] Total pesanan dihitung otomatis.
- [ ] DP dan pembayaran bertahap dapat dicatat.
- [ ] Sisa pembayaran benar.
- [ ] Status pembayaran dapat diperbarui.
- [ ] Status produksi dapat diperbarui.
- [ ] Rekap seluruh pesanan benar.

## 20.6 Daftar belanja

- [ ] Kebutuhan bahan dihitung dari seluruh pesanan.
- [ ] Jumlah batch dihitung benar.
- [ ] Bahan yang sama digabungkan.
- [ ] Stok tersedia dapat dikurangi.
- [ ] Kekurangan bahan dihitung.
- [ ] Estimasi biaya belanja benar.

## 20.7 Kalender PO

- [ ] Pengguna dapat membuat aktivitas.
- [ ] Pengguna dapat mengubah tanggal.
- [ ] Checklist dapat dicentang.
- [ ] Status aktivitas tersimpan.

## 20.8 Peralatan

- [ ] Semua alat memiliki informasi.
- [ ] Harga estimasi ditampilkan.
- [ ] Status wajib dan opsional jelas.
- [ ] Modal peralatan dihitung otomatis.

## 20.9 Bonus dan file

- [ ] Ebook PDF dapat diakses.
- [ ] Excel dapat diunduh.
- [ ] Google Sheets dapat digunakan.
- [ ] Template caption dapat disalin.
- [ ] Template pesanan tersedia.
- [ ] Panduan foto dan kemasan tersedia.
- [ ] Checklist produksi tersedia.
- [ ] Printable hanya dapat diunduh pembeli add-on.

## 20.10 Keamanan

- [ ] Data pengguna tidak dapat diakses pengguna lain.
- [ ] Admin memiliki akses khusus.
- [ ] Pengguna biasa tidak dapat mengubah data master.
- [ ] Hak akses add-on berfungsi.
- [ ] Data tersimpan dan dapat dibuka kembali.

---

# 21. SAMPLE DATA DAN VALIDASI KONTEN

Gunakan data asli yang disediakan pemilik produk.

Untuk setiap resep, admin harus menyediakan:

- Gramasi bahan.
- Merek atau jenis bahan.
- Estimasi hasil produksi.
- Berat per toples.
- Ukuran toples.
- Biaya kemasan.
- Langkah pembuatan.
- Suhu dan waktu pemanggangan.
- Alternatif bahan.
- Formula substitusi.
- Catatan validasi.

Untuk database harga:
- Simpan harga referensi.
- Simpan ukuran kemasan.
- Simpan satuan.
- Simpan tanggal pembaruan.
- Simpan sumber informasi.

Jika informasi belum tersedia, tampilkan:
- Belum diisi.
- Harga belum diperbarui.
- Belum diuji.
- Estimasi.

Jangan mengarang informasi untuk mengisi kekosongan konten.

---

# 22. INSTRUKSI KHUSUS UNTUK GOOGLE AI STUDIO

Bertindak sebagai senior full-stack developer, software architect, dan UI/UX designer.

Bangun aplikasi berdasarkan seluruh PRD ini.

## Ketentuan wajib

1. Jangan hanya membuat landing page.
2. Jangan membuat mockup statis.
3. Buat web app yang benar-benar berfungsi.
4. Semua tombol harus memiliki fungsi nyata.
5. Semua kalkulasi harus menghasilkan angka nyata.
6. Semua input harga harus dapat diedit.
7. Semua alternatif bahan harus memengaruhi HPP.
8. Semua pesanan harus tersimpan.
9. Pembayaran bertahap harus dihitung dengan benar.
10. Daftar belanja harus mengambil data dari pesanan dan resep.
11. Seluruh navigasi harus berfungsi.
12. Jangan menggunakan data dummy seolah-olah data asli.
13. Gunakan desain mobile-first.
14. Gunakan komponen reusable.
15. Jangan menghapus fitur yang sudah berfungsi ketika mengembangkan fitur baru.

## TAHAP PENGERJAAN

Kerjakan secara bertahap dan jangan melompat ke tahap berikutnya sebelum tahap sebelumnya berfungsi.

**Tahap 1: Fondasi dan UI**
- Buat struktur aplikasi.
- Buat navigasi.
- Buat dashboard.
- Buat layout desktop dan mobile.
- Buat struktur database.
- Buat autentikasi dan hak akses.

**Tahap 2: Katalog dan detail resep**
- Buat katalog 12 resep.
- Buat halaman detail.
- Buat daftar bahan.
- Buat instruksi pembuatan.
- Buat sistem edit harga bahan.

**Tahap 3: Alternatif bahan dan HPP**
- Buat database alternatif.
- Buat formula substitusi.
- Buat kalkulator HPP.
- Buat simulasi harga jual.
- Buat simulasi target produksi.

**Tahap 4: Panduan peralatan**
- Buat katalog peralatan.
- Buat pilihan ekonomis, menengah, dan premium.
- Buat kalkulator modal awal.

**Tahap 5: Manajemen PO**
- Buat daftar pelanggan.
- Buat form pesanan.
- Buat detail pesanan.
- Buat pencatatan DP.
- Buat pembayaran bertahap.
- Buat status produksi.
- Buat rekap pesanan.

**Tahap 6: Daftar belanja dan kalender**
- Hubungkan pesanan dengan resep.
- Hitung kebutuhan bahan.
- Hitung kekurangan stok.
- Buat daftar belanja.
- Buat kalender PO.
- Buat checklist produksi.

**Tahap 7: Bonus dan integrasi file**
- Integrasikan ebook PDF.
- Sediakan Excel.
- Sediakan Google Sheets.
- Integrasikan template caption.
- Integrasikan panduan.
- Integrasikan printable add-on.

**Tahap 8: Admin dan testing**
- Sempurnakan admin panel.
- Uji seluruh alur.
- Uji perhitungan.
- Uji hak akses.
- Uji responsivitas.
- Perbaiki seluruh error.

## Aturan pengembangan tambahan

Sebelum mulai menulis kode:
1. Pelajari seluruh PRD.
2. Buat daftar modul dan dependensi.
3. Rancang struktur database.
4. Identifikasi fitur yang membutuhkan data dari modul lain.
5. Buat rencana implementasi.

Setelah setiap tahap:
1. Periksa fitur yang telah dibuat.
2. Uji fungsi tombol.
3. Uji kalkulasi.
4. Uji penyimpanan.
5. Pastikan fitur sebelumnya tetap berjalan.

Jika terdapat spesifikasi yang belum memiliki data, jangan mengarang data tersebut. Buat struktur yang siap diisi admin.

Jangan mengklaim fitur selesai apabila baru berupa tampilan.

---

# 23. DEFINITION OF DONE

Produk dinyatakan siap dipasarkan apabila:

1. Seluruh 12 resep tersedia dan kontennya telah diperiksa.
2. Pengguna dapat menghitung HPP dengan benar.
3. Pengguna dapat mengedit harga bahan.
4. Pengguna dapat memilih alternatif bahan.
5. Pengguna dapat menghitung modal peralatan.
6. Pengguna dapat mencatat pesanan pelanggan.
7. Pengguna dapat mencatat DP dan pelunasan.
8. Pengguna dapat melihat omzet dan keuntungan.
9. Pengguna dapat menghasilkan daftar belanja otomatis.
10. Pengguna dapat mengatur jadwal PO dan produksi.
11. Ebook dan spreadsheet dapat diakses.
12. Seluruh bonus yang dijanjikan tersedia.
13. Printable add-on memiliki sistem hak akses.
14. Aplikasi berfungsi pada HP dan desktop.
15. Data pengguna aman.
16. Seluruh perhitungan telah diuji menggunakan contoh kasus.
17. Tidak ada tombol utama yang tidak berfungsi.

**Prioritas tertinggi:**

Akurasi kalkulator, kemudahan penggunaan, keterhubungan resep dengan HPP, keterhubungan pesanan dengan daftar belanja, dan kesesuaian produk dengan seluruh janji landing page.

**Hasil akhir yang diinginkan:**

Sebuah web application yang membantu pengguna menjalankan bisnis kue kering PO Lebaran dari tahap memilih resep, menghitung modal, menentukan harga jual, menerima pesanan, membeli bahan, melakukan produksi, hingga menyelesaikan pengiriman.

Bukan sekadar katalog resep. Bukan sekadar kalkulator HPP. Melainkan sistem sederhana untuk membantu menjalankan bisnis kue kering PO Lebaran.