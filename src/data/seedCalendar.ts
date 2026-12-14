import { CalendarTask } from '../types';

export const DEFAULT_TARGET_LEBARAN_DATE = '2027-03-10';

export const SEED_CALENDAR_TASKS: CalendarTask[] = [
  // Tahap 1 — Persiapan
  {
    id: 'task-1-menu',
    phase: 'Tahap 1 — Persiapan',
    title: 'Pilih 3–5 menu kue kering unggulan untuk dijual',
    description: 'Fokus pada varian yang paling disukai pembeli agar belanja bahan dan proses panggang lebih efisien.',
    task_date: '2027-02-05',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-1-test',
    phase: 'Tahap 1 — Persiapan',
    title: 'Uji coba resep & cek takaran oven di rumah',
    description: 'Pastikan hasil toples, suhu oven, dan rasa kue sudah pas sebelum membuka PO.',
    task_date: '2027-02-07',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-1-hpp',
    phase: 'Tahap 1 — Persiapan',
    title: 'Hitung modal per toples dan tentukan harga jual',
    description: 'Masukkan harga bahan terbaru di toko sekitar serta biaya toples, stiker, gas, dan listrik.',
    task_date: '2027-02-09',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-1-foto',
    phase: 'Tahap 1 — Persiapan',
    title: 'Siapkan foto produk & daftar harga katalog',
    description: 'Foto kue dengan cahaya terang di dekat jendela agar menarik saat dibagikan ke WhatsApp.',
    task_date: '2027-02-11',
    is_completed: false,
    notes: '',
  },

  // Tahap 2 — Buka PO
  {
    id: 'task-2-promo',
    phase: 'Tahap 2 — Buka PO',
    title: 'Sebar info buka PO di WhatsApp & media sosial',
    description: 'Cantumkan batas akhir pemesanan, estimasi tanggal kirim, dan aturan uang muka (DP).',
    task_date: '2027-02-14',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-2-dp',
    phase: 'Tahap 2 — Buka PO',
    title: 'Catat pesanan masuk dan uang muka (DP)',
    description: 'Masukkan semua pesanan pelanggan ke menu Pesanan PO agar tidak ada yang terlewat.',
    task_date: '2027-02-20',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-2-kuota',
    phase: 'Tahap 2 — Buka PO',
    title: 'Pantau batas kuota produksi mingguan',
    description: 'Sesuaikan jumlah maksimal toples yang sanggup dipanggang agar tidak kewalahan.',
    task_date: '2027-02-24',
    is_completed: false,
    notes: '',
  },

  // Tahap 3 — Persiapan Bahan
  {
    id: 'task-3-tutup',
    phase: 'Tahap 3 — Persiapan Bahan',
    title: 'Tutup PO & rekap seluruh pesanan aktif',
    description: 'Pastikan seluruh varian, jumlah toples, dan tanggal kirim sudah lengkap.',
    task_date: '2027-02-27',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-3-belanja',
    phase: 'Tahap 3 — Persiapan Bahan',
    title: 'Cek Daftar Belanja Otomatis & belanja bahan + toples',
    description: 'Kurangi dengan stok bahan yang sudah ada di dapur lalu beli kekurangannya sekaligus.',
    task_date: '2027-02-28',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-3-peralatan',
    phase: 'Tahap 3 — Persiapan Bahan',
    title: 'Siapkan loyang, toples bersih, dan label kemasan',
    description: 'Lap dan keringkan toples lebih awal agar saat kue matang tinggal kemas.',
    task_date: '2027-03-01',
    is_completed: false,
    notes: '',
  },

  // Tahap 4 — Produksi & Kemas
  {
    id: 'task-4-adonan',
    phase: 'Tahap 4 — Produksi & Kemas',
    title: 'Mulai produksi adonan dan pemanggangan bertahap',
    description: 'Dahulukan pesanan dengan tanggal kirim paling awal atau kue yang daya tahannya lebih lama.',
    task_date: '2027-03-02',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-4-qc',
    phase: 'Tahap 4 — Produksi & Kemas',
    title: 'Dinginkan kue sempurna, cek kerenyahan & susun di toples',
    description: 'Jangan menutup toples selagi kue masih hangat agar kue tidak cepat melempem.',
    task_date: '2027-03-05',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-4-segel',
    phase: 'Tahap 4 — Produksi & Kemas',
    title: 'Pasang selotip segel toples dan stiker nama varian',
    description: 'Pastikan tampilan rapi dan jumlah toples per pelanggan sudah sesuai pesanan.',
    task_date: '2027-03-06',
    is_completed: false,
    notes: '',
  },

  // Tahap 5 — Pengiriman
  {
    id: 'task-5-lunas',
    phase: 'Tahap 5 — Pengiriman',
    title: 'Konfirmasi pelunasan sebelum pengiriman',
    description: 'Cek menu Pesanan PO untuk memastikan sisa tagihan sudah dilunasi pelanggan.',
    task_date: '2027-03-07',
    is_completed: false,
    notes: '',
  },
  {
    id: 'task-5-kirim',
    phase: 'Tahap 5 — Pengiriman',
    title: 'Kemas pelindung (bubble wrap/kardus) & kirim pesanan',
    description: 'Cek ulang alamat tujuan, nomor WhatsApp penerima, dan tandai status Selesai di Pesanan PO.',
    task_date: '2027-03-08',
    is_completed: false,
    notes: '',
  },
];
