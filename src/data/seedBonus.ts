import { CaptionTemplate, ProductionChecklistItem } from '../types';

export const SEED_CAPTION_TEMPLATES: CaptionTemplate[] = [
  {
    id: 'cap-1',
    category: 'Pembukaan PO',
    title: 'Pengumuman Buka PO Kue Kering Lebaran',
    content: `OPEN PO KUE KERING LEBARAN 2027

Assalamualaikum teman-teman!
Tahun ini kami kembali membuka Pre-Order kue kering rumahan yang dibuat segar sesuai pesanan (bukan stok lama).

Pilihan menu favorit:
• Nastar Klasik Lumer
• Kastengel Keju Gurih
• Putri Salju
• Kue Kacang & Lidah Kucing

Pemesanan ditutup: [Isi Tanggal]
Pengiriman bertahap: [Isi Tanggal Kirim]
DP 50% untuk mengamankan slot ya. Chat WhatsApp [No WA] untuk daftar harga lengkap!`,
  },
  {
    id: 'cap-2',
    category: 'Promosi Nastar',
    title: 'Promosi Nastar Klasik Lumer',
    content: `Nastar lumer dengan selai nanas masak sendiri — manis asamnya pas, kulitnya lembut tidak seret di tenggorokan.

Cocok untuk suguhan tamu Lebaran maupun hantaran keluarga tercinta.
Kemasan toples rapi dan disegel aman.

Yuk amankan kuota minggu ini sebelum penuh! Balas chat ini untuk pesan berapa toples ya.`,
  },
  {
    id: 'cap-3',
    category: 'Promosi Kastengel',
    title: 'Promosi Kastengel Keju Gurih',
    content: `Pecinta kue asin gurih wajib coba Kastengel kami!
Dipanggang renyah dengan keju parut melimpah di adonan dan taburan atasnya.

Tanpa pengawet, dibuat khusus mendekati hari pengiriman supaya aromanya tetap wangi saat sampai di meja tamu.

Tersedia ukuran toples [500 g]. Mau sekalian dikirim bareng Nastar? Langsung chat ya!`,
  },
  {
    id: 'cap-4',
    category: 'Promosi Hampers',
    title: 'Promosi Paket Hampers Lebaran',
    content: `Cari hantaran Lebaran yang rapi, enak, dan pasti kepakai?
Kami siapkan Paket Hampers Kue Kering isi 2, 3, atau 4 toples lengkap dengan kotak cantik, pita, dan kartu ucapan nama pengirim!

Bisa pilih sendiri varian kuenya (Nastar, Kastengel, Putri Salju, Choco Chip, atau Sagu Keju).
Pesan lebih awal supaya kebagian jadwal kirim sebelum Lebaran ya.`,
  },
  {
    id: 'cap-5',
    category: 'Pengingat Batas PO',
    title: 'Pengingat Batas Akhir PO',
    content: `PENGINGAT TERAKHIR PO KUE KERING

Slot produksi kloter ini tinggal [X] toples lagi sebelum ditutup tanggal [Isi Tanggal].
Supaya kue tetap matang sempurna dan tidak terburu-buru, kami membatasi jumlah adonan setiap minggunya.

Yang belum kebagian atau mau tambah toples, yuk konfirmasi hari ini ya!`,
  },
  {
    id: 'cap-6',
    category: 'Pengingat Pembayaran',
    title: 'Pengingat Pelunasan Pesanan',
    content: `Halo Kak [Nama Pelanggan], terima kasih sudah memesan kue kering di [Nama Toko]!

Pesanan Kakak ([Kode/Nama Kue]) dijadwalkan masuk proses pengemasan dan siap dikirim pada [Tanggal Kirim].
Total sisa pelunasan sebesar [Nominal Sisa] bisa ditransfer ke [Rekening/QRIS] sebelum pengiriman ya Kak.

Terima kasih banyak!`,
  },
  {
    id: 'cap-7',
    category: 'Stok Terbatas',
    title: 'Promosi Slot Produksi Terbatas',
    content: `Karena semua kue dibuat di dapur rumahan dengan bahan pilihan dan dipanggang fresh setiap hari, kuota harian kami terbatas hanya [X] toples per hari.

Jangan tunggu mepet Lebaran baru pesan ya, karena antrean minggu terakhir biasanya cepat penuh. Chat sekarang untuk kunci jadwal kirim pilihanmu!`,
  },
  {
    id: 'cap-8',
    category: 'Testimoni',
    title: 'Template Berbagi Ulasan Pelanggan (Isi Sesuai Ulasan Nyata)',
    content: `Alhamdulillah, terima kasih Kak [Nama Pembeli] sudah percaya pesan kue kering Lebaran di [Nama Toko]!

Kata Kak [Nama Pembeli]:
"[Tulis kutipan ulasan asli dari chat pembeli di sini]"

Senang sekali kuenya cocok di lidah keluarga. Yang mau ikut PO kloter berikutnya, silakan chat ya!`,
  },
  {
    id: 'cap-9',
    category: 'PO Ditutup',
    title: 'Pengumuman PO Ditutup',
    content: `ALHAMDULILLAH, KUOTA PO PENUH & RESMI DITUTUP!

Terima kasih banyak untuk seluruh pelanggan yang sudah memesan dan mengirimkan DP.
Saat ini tim dapur sedang fokus menyiapkan bahan dan memanggang semua pesanan supaya tiba tepat waktu dan tetap renyah.

Untuk informasi pengiriman akan kami kabari satu per satu melalui WhatsApp ya!`,
  },
  {
    id: 'cap-10',
    category: 'Info Pengiriman',
    title: 'Informasi Pesanan Siap Dikirim',
    content: `Halo Kak [Nama Pelanggan], kabar gembira!
Pesanan kue kering Kakak sudah selesai dipanggang, didinginkan sempurna, dan dikemas aman menggunakan bubble wrap.

Pengiriman dijadwalkan hari ini via [Kurir / Ambil di Rumah]. Mohon pastikan nomor HP aktif saat kurir tiba ya Kak.

Selamat menikmati bersama keluarga!`,
  },
];

export const DEFAULT_ORDER_FORMAT_TEMPLATE = `FORMAT PEMESANAN KUE KERING PO LEBARAN

Nama Pelanggan:
No. WhatsApp Aktif:
Pesanan Kue & Jumlah Toples:
1.
2.
Metode Pengiriman (Ambil Sendiri / Kurir):
Alamat Lengkap (jika diantar):
Rencana Tanggal Kirim:
Total Harga: Rp
DP 50%: Rp
Sisa Pelunasan: Rp`;

export const DEFAULT_DP_RULES_TEMPLATE = `ATURAN PEMBAYARAN PO KUE KERING

1. Slot pesanan dianggap sah setelah melakukan pembayaran DP minimal 50% dari total pesanan.
2. Pelunasan sisa pembayaran dilakukan paling lambat H-1 sebelum tanggal pengiriman atau saat pengambilan di rumah.
3. Pembatalan pesanan setelah bahan dibelanjakan (H-3 produksi) mohon maaf DP tidak dapat dikembalikan, namun dapat dialihkan ke jadwal berikutnya jika slot masih tersedia.
4. Pengiriman luar kota wajib menggunakan tambahan pelindung bubble wrap & kardus.`;

export const SEED_PRODUCTION_CHECKLIST: ProductionChecklistItem[] = [
  { id: 'pc-1', label: 'Seluruh bahan baku utama & bahan tambahan sudah lengkap dan segar', checked: false },
  { id: 'pc-2', label: 'Peralatan (oven, mixer, timbangan, loyang, spatula) bersih dan siap pakai', checked: false },
  { id: 'pc-3', label: 'Bahan ditimbang presisi sesuai resep sebelum mulai mengocok adonan', checked: false },
  { id: 'pc-4', label: 'Kue dipanggang sesuai suhu dan waktu hingga matang merata', checked: false },
  { id: 'pc-5', label: 'Kue didinginkan sempurna di cooling rack (tidak hangat saat masuk toples)', checked: false },
  { id: 'pc-6', label: 'Rasa, tekstur kerenyahan, dan berat bersih toples sudah diperiksa', checked: false },
  { id: 'pc-7', label: 'Toples sudah dilap bersih dan diberi alas kertas/kertas doily jika perlu', checked: false },
  { id: 'pc-8', label: 'Stiker nama varian, label komposisi, dan stiker segel sudah terpasang rapi', checked: false },
  { id: 'pc-9', label: 'Pesanan dibungkus bubble wrap / kardus aman sesuai daftar pesanan pelanggan', checked: false },
  { id: 'pc-10', label: 'Pembayaran sudah lunas dan pesanan telah diserahkan ke pembeli/kurir', checked: false },
];

export const EBOOK_CHAPTERS = [
  {
    num: '01',
    title: 'Kenapa Bisnis Kue Kering PO Lebaran Cocok untuk Pemula',
    points: [
      'Sistem Pre-Order (PO) meminimalkan risiko kue tidak laku karena Anda hanya memanggang sesuai jumlah pesanan yang sudah masuk.',
      'Dengan DP 50%, sebagian besar modal beli bahan baku sudah tertutup dari uang pembeli di awal.',
      'Fokus pada 3–5 varian terlaris di tahun pertama jauh lebih menguntungkan dan tidak bikin dapur kewalahan.',
    ],
  },
  {
    num: '02',
    title: 'Memilih Menu Kue yang Paling Cepat Laku',
    points: [
      'Kelompok Klasik Wajib Ada: Nastar, Kastengel, dan Putri Salju hampir selalu dicari setiap keluarga.',
      'Kelompok Ekonomis Ramah Kantong: Kue Kacang dan Cornflakes Cookies punya modal lebih rendah namun margin keuntungan sehat.',
      'Kelompok Premium & Hampers: Almond Crispy, Florentine, dan Brownies Cookies bisa dijual lebih tinggi dalam paket hantaran.',
    ],
  },
  {
    num: '03',
    title: 'Cara Menghitung Modal (HPP) yang Benar agar Tidak Rugi Diam-Diam',
    points: [
      'Jangan hanya menghitung harga tepung, gula, dan mentega. Selalu masukkan harga toples, stiker, selotip segel, plastik, gas/listrik, dan penyusutan oven.',
      'Gunakan rumus: Harga Jual = Modal per Toples ÷ (1 - Target Persentase Untung dari Harga Jual).',
      'Jika harga butter di toko naik menjelang Lebaran, langsung perbarui di menu Daftar Bahan agar harga jual tetap aman.',
    ],
  },
  {
    num: '04',
    title: 'Strategi Bahan Pengganti Hemat Tanpa Mengorbankan Rasa',
    points: [
      'Tidak semua pembeli menginginkan full butter premium yang harganya mahal. Sediakan pilihan kelas Standar (campuran butter + margarin) dan kelas Premium (full butter).',
      'Jangan asal mengganti 1:1 antara butter dan margarin karena kadar airnya berbeda; gunakan takaran pengganti sekitar 0,92–0,95× agar adonan tidak keras atau terlalu lembek.',
      'Selalu uji panggang 1× adonan kecil sebelum membuka PO jika mencoba merek bahan baru.',
    ],
  },
  {
    num: '05',
    title: 'Mengelola Slot PO, DP, dan Jadwal Produksi Tanpa Panik',
    points: [
      'Tetapkan batas maksimal toples per minggu sesuai kapasitas oven Anda (misalnya maksimal 15–20 toples per hari).',
      'Dahulukan memanggang kue yang daya tahannya lebih panjang dan kue dengan tanggal kirim lebih awal.',
      'Gunakan menu Daftar Belanja Otomatis setelah PO kloter ditutup agar cukup belanja 1 kali untuk semua pesanan.',
    ],
  },
  {
    num: '06',
    title: 'Teknik Foto HP & Pengemasan Anti-Remuk',
    points: [
      'Foto kue di dekat jendela pada pagi atau sore hari tanpa lampu flash HP agar warna keemasan kue terlihat alami.',
      'Pastikan kue benar-benar dingin suhu ruang sebelum masuk toples supaya tetap renyah berminggu-minggu dan tidak berjamur.',
      'Lapisi sela atas toples dan bungkus tiap toples dengan bubble wrap minimal 2 lapis sebelum masuk kardus.',
    ],
  },
];

export const PHOTO_GUIDE_ITEMS = [
  {
    title: '1. Pencahayaan Alami (Tanpa Flash)',
    desc: 'Letakkan kue di samping jendela sekitar jam 08.00–10.00 pagi atau 15.30–16.30 sore. Matikan flash HP agar permukaan kue tidak memantul silau dan warna keemasannya tampak menggugah selera.',
  },
  {
    title: '2. Background Bersih & Hangat',
    desc: 'Gunakan alas meja kayu, kain linen polos warna krem/putih, atau kertas karton matte. Hindari taplak bermotif ramai agar mata pembeli langsung fokus ke kuenya.',
  },
  {
    title: '3. Sudut Pengambilan Gambar',
    desc: 'Ambil sudut 45 derajat (seperti pandangan mata saat duduk di meja) untuk menunjukkan tinggi dan bentuk kue, serta sudut 90 derajat lurus dari atas (flatlay) untuk foto paket hampers.',
  },
  {
    title: '4. Komposisi & Tunjukkan Isian',
    desc: 'Patahkan 1 potong nastar atau kastengel di depan toples terbuka sehingga pembeli bisa melihat tekstur lumer atau selai nanasnya yang melimpah.',
  },
  {
    title: '5. Properti Sederhana dari Rumah',
    desc: 'Cukup tambahkan piring keramik polos, sendok kayu kecil, serbet katun netral, atau sedikit taburan keju/kacang mentah di samping piring sebagai pemanis.',
  },
  {
    title: '6. Kesalahan Foto yang Sering Terjadi',
    desc: 'Lensa HP kotor berminyak (lap dulu sebelum memotret!), cahaya lampu kuning ruangan yang bikin foto buram, dan memotret kue di dalam toples plastik tertutup yang memantulkan bayangan.',
  },
];

export const PACKAGING_GUIDE_ITEMS = [
  {
    title: '1. Pemilihan Toples yang Tepat',
    desc: 'Gunakan toples PET/plastik tebal food-grade (tabung 600–800 ml atau bulat 500 g) untuk pengiriman kurir karena tidak mudah pecah dibanding toples kaca atau mika tipis.',
  },
  {
    title: '2. Pengamanan Isi Dalam Toples',
    desc: 'Susun kue rapat agar tidak saling berbenturan. Beri alas dan penutup kertas roti (baking paper) atau kertas doily di bagian paling atas kue sebelum tutup dipasang agar remahan minim.',
  },
  {
    title: '3. Segel Rapat & Penjaga Kerenyahan',
    desc: 'Pastikan kue dingin sempurna sebelum ditutup. Rekatkan selotip transparan melingkari sambungan tutup toples untuk mencegah udara lembap masuk.',
  },
  {
    title: '4. Pembungkusan Bubble Wrap',
    desc: 'Bungkus setiap toples secara terpisah dengan minimal 2–3 lapis bubble wrap (gelembung menghadap ke dalam) lalu rekatkan rapat.',
  },
  {
    title: '5. Pengamanan di Dalam Kardus',
    desc: 'Gunakan kardus tebal (double wall untuk luar kota). Isi celah kosong di antara toples dengan kertas koran remas atau potongan bubble wrap agar toples tidak bergeser saat diguncang.',
  },
  {
    title: '6. Pengiriman & Label Peringatan',
    desc: 'Tempel stiker "JANGAN DIBANTING / MAKANAN MUDAH REMUK" di sisi atas dan samping kardus. Untuk dalam kota, prioritaskan pengiriman instan atau sameday.',
  },
];

export interface PrintableCardDesign {
  id: string;
  title: string;
  headline: string;
  message: string;
  occasion: string;
}

export const PRINTABLE_GREETING_CARDS: PrintableCardDesign[] = [
  {
    id: 'gc-1',
    title: 'Kartu Ucapan 01 — Klasik Hangat',
    headline: 'Selamat Hari Raya Idulfitri 1448 H',
    message: 'Mohon maaf lahir dan batin. Semoga kehangatan dan manisnya kebersamaan selalu menyertai keluarga Anda.',
    occasion: 'Cocok untuk keluarga & kerabat dekat',
  },
  {
    id: 'gc-2',
    title: 'Kartu Ucapan 02 — Hantaran Sahabat',
    headline: 'Eid Mubarak!',
    message: 'Sedikit hantaran manis dari kami untuk menemani obrolan hangat bersama orang-orang tersayang di hari kemenangan.',
    occasion: 'Cocok untuk teman & tetangga',
  },
  {
    id: 'gc-3',
    title: 'Kartu Ucapan 03 — Rekan Kerja / Kantor',
    headline: 'Taqabbalallahu Minna Wa Minkum',
    message: 'Selamat merayakan Idulfitri. Terima kasih atas kerja sama dan kebaikan yang terjalin selama ini.',
    occasion: 'Cocok untuk relasi kerja & kolega',
  },
  {
    id: 'gc-4',
    title: 'Kartu Ucapan 04 — Orang Tua & Mertua',
    headline: 'Salam Hangat di Hari Fitri',
    message: 'Doa terbaik untuk kesehatan, kebahagiaan, dan keberkahan Bapak & Ibu sekeluarga di hari yang suci ini.',
    occasion: 'Cocok untuk orang tua & sesepuh',
  },
  {
    id: 'gc-5',
    title: 'Kartu Ucapan 05 — Hantaran Simpel',
    headline: 'Manisnya Lebaran di Rumah',
    message: 'Semoga toples kecil ini menambah keceriaan di meja tamu dan membawa banyak senyuman.',
    occasion: 'Cocok untuk paket 2 toples',
  },
  {
    id: 'gc-6',
    title: 'Kartu Ucapan 06 — Doa Keberkahan',
    headline: 'Hari Kemenangan Telah Tiba',
    message: 'Semoga segala amal ibadah diterima dan langkah ke depan dipenuhi kelapangan rezeki serta kedamaian.',
    occasion: 'Cocok untuk paket 3–4 toples',
  },
  {
    id: 'gc-7',
    title: 'Kartu Ucapan 07 — Hampers Premium',
    headline: 'Spesial untuk Anda & Keluarga',
    message: 'Dibuat dengan bahan pilihan dan sepenuh hati untuk merayakan momen paling berharga setahun sekali.',
    occasion: 'Cocok untuk hampers premium',
  },
  {
    id: 'gc-8',
    title: 'Kartu Ucapan 08 — Kartu Kosong Isi Sendiri',
    headline: 'Selamat Idulfitri 1448 H',
    message: 'Untuk: ________________________   Dari: ________________________',
    occasion: 'Bisa ditulis tangan langsung oleh pembeli',
  },
];
