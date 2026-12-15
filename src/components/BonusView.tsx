import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  CheckSquare,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Gift,
  MessageSquare,
  PackageCheck,
  Printer,
  RotateCcw,
  Square,
  Tag,
} from 'lucide-react';
import {
  EBOOK_CHAPTERS,
  PACKAGING_GUIDE_ITEMS,
  PHOTO_GUIDE_ITEMS,
  SEED_CAPTION_TEMPLATES,
} from '../data/seedBonus';
import {
  CaptionTemplate,
  ExternalBonusLinks,
  ProductionChecklistItem,
  Recipe,
} from '../types';
import { downloadHppSpreadsheetCsv } from '../utils/bonusExport';
import { ResolvedRecipeSummary } from '../utils/calculations';
import { formatIDR, formatNumber } from '../utils/format';

interface BonusViewProps {
  recipes: Recipe[];
  recipeSummaries: Record<string, ResolvedRecipeSummary>;
  captionTemplates: CaptionTemplate[];
  orderFormatTemplate: string;
  dpRulesTemplate: string;
  productionChecklist: ProductionChecklistItem[];
  externalBonusLinks: ExternalBonusLinks;
  onUpdateCaption: (id: string, content: string) => void;
  onResetCaptions: () => void;
  onUpdateOrderFormat: (text: string) => void;
  onUpdateDpRules: (text: string) => void;
  onToggleChecklist: (id: string) => void;
  onResetChecklist: () => void;
  onOpenPrintable: () => void;
}

type BonusSubTab = 'files' | 'captions' | 'guides' | 'hampers' | 'checklist';

export function BonusView({
  recipes,
  recipeSummaries,
  captionTemplates,
  orderFormatTemplate,
  dpRulesTemplate,
  productionChecklist,
  externalBonusLinks,
  onUpdateCaption,
  onResetCaptions,
  onUpdateOrderFormat,
  onUpdateDpRules,
  onToggleChecklist,
  onResetChecklist,
  onOpenPrintable,
}: BonusViewProps) {
  const [subTab, setSubTab] = useState<BonusSubTab>('files');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [printEbookMode, setPrintEbookMode] = useState(false);

  // Ide Paket Hampers (tersambung live ke HPP resep)
  const [hamperJarCount, setHamperJarCount] = useState<2 | 3 | 4>(3);
  const [hamperRecipeIds, setHamperRecipeIds] = useState<string[]>(() => [
    recipes[0]?.id ?? '',
    recipes[1]?.id ?? recipes[0]?.id ?? '',
    recipes[2]?.id ?? recipes[0]?.id ?? '',
    recipes[3]?.id ?? recipes[0]?.id ?? '',
  ]);
  const [hamperBoxCost, setHamperBoxCost] = useState<number>(18000);
  const [hamperMarginPercent, setHamperMarginPercent] = useState<number>(35);

  const hamperCalculation = useMemo(() => {
    const selectedIds = hamperRecipeIds.slice(0, hamperJarCount);
    let cookiesModal = 0;
    const selectedDetails: { name: string; hpp: number }[] = [];

    for (const id of selectedIds) {
      const rec = recipes.find((r) => r.id === id) ?? recipes[0];
      if (!rec) continue;
      const hpp = recipeSummaries[rec.id]?.estimatedHppPerJar ?? 0;
      cookiesModal += hpp;
      selectedDetails.push({ name: rec.name, hpp });
    }

    const totalModal = cookiesModal + Math.max(0, hamperBoxCost);
    const safeMargin = Math.min(80, Math.max(5, hamperMarginPercent));
    const rawPrice = totalModal / (1 - safeMargin / 100);
    const suggestedPrice = Math.ceil(rawPrice / 5000) * 5000;
    const estimatedProfit = suggestedPrice - totalModal;

    return {
      selectedDetails,
      cookiesModal,
      totalModal,
      suggestedPrice,
      estimatedProfit,
    };
  }, [hamperJarCount, hamperRecipeIds, hamperBoxCost, hamperMarginPercent, recipes, recipeSummaries]);

  const checklistDoneCount = productionChecklist.filter((c) => c.checked).length;

  async function copyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  }

  useEffect(() => {
    const handleAfterPrint = () => setPrintEbookMode(false);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  function handlePrintEbook() {
    setPrintEbookMode(true);
    window.setTimeout(() => {
      window.print();
    }, 80);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${printEbookMode ? 'no-print' : ''}`}>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Bonus, Panduan &amp; Template Jualan
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1">
            Akses panduan ebook, unduh spreadsheet HPP, 10 template caption promosi, format pesanan WA, tips foto HP, dan kalkulator paket hampers.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPrintable}
          className="no-print inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Tag className="w-4 h-4 text-[#B4691E]" />
          <span>Lihat Label &amp; Printable</span>
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className={`no-print flex flex-wrap gap-1.5 bg-white border border-[#E5D9CA] rounded-2xl p-2 ${printEbookMode ? 'hidden' : ''}`}>
        {(
          [
            ['files', 'Ebook & Excel/Sheets'],
            ['captions', '10 Caption & Format WA'],
            ['guides', 'Foto HP & Kemasan'],
            ['hampers', 'Ide Paket Hampers'],
            ['checklist', `Checklist Produksi (${checklistDoneCount}/${productionChecklist.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSubTab(key)}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === key
                ? 'bg-[#2A1E17] text-white'
                : 'text-[#6B574A] hover:bg-[#FAF6F0] hover:text-[#2A1E17]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: EBOOK & SPREADSHEET */}
      {subTab === 'files' && (
        <div className="space-y-6">
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-5 ${printEbookMode ? 'no-print' : ''}`}>
            {/* Kartu Ebook Panduan */}
            <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#B4691E]">
                  <BookOpen className="w-5 h-5" />
                  <span className="text-xs font-semibold">Ebook Panduan Starter Kit</span>
                </div>
                <h2 className="text-lg font-semibold text-[#2A1E17]">
                  Panduan Memulai Bisnis Kue Kering PO Lebaran
                </h2>
                <p className="text-xs text-[#6B574A] leading-relaxed">
                  Berisi 6 bab inti mulai dari pemilihan menu laris, hitung modal agar tidak rugi diam-diam, strategi pengganti bahan hemat, hingga manajemen jadwal PO. Anda bisa membaca langsung di bawah atau menyimpannya ke PDF.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={handlePrintEbook}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / Simpan Jadi PDF</span>
                </button>
                {externalBonusLinks.ebook_pdf_url ? (
                  <a
                    href={externalBonusLinks.ebook_pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17]"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Unduh PDF Eksternal</span>
                  </a>
                ) : null}
              </div>
            </section>

            {/* Kartu Excel & Google Sheets */}
            <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#15803D]">
                  <FileSpreadsheet className="w-5 h-5" />
                  <span className="text-xs font-semibold">Excel &amp; Google Sheets</span>
                </div>
                <h2 className="text-lg font-semibold text-[#2A1E17]">
                  File Spreadsheet Modal &amp; Harga Jual ({recipes.length} Resep)
                </h2>
                <p className="text-xs text-[#6B574A] leading-relaxed">
                  Unduh tabel hitungan modal {recipes.length} kue kering (lengkap dengan modal bahan, kemasan, operasional, HPP per toples, dan saran harga jual dari harga bahan Anda saat ini). Langsung bisa dibuka di Microsoft Excel maupun Google Sheets.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => downloadHppSpreadsheetCsv(recipes, recipeSummaries)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#2A1E17] hover:bg-[#3f2e24] text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh File Excel / Sheets (.csv)</span>
                </button>
                {externalBonusLinks.excel_url ? (
                  <a
                    href={externalBonusLinks.excel_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17]"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>File Excel Khusus</span>
                  </a>
                ) : null}
                {externalBonusLinks.google_sheets_url ? (
                  <a
                    href={externalBonusLinks.google_sheets_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17]"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Buka Google Sheets</span>
                  </a>
                ) : null}
              </div>
            </section>
          </div>

          {/* Isi Ebook Panduan Lengkap (tampil di layar & cetak PDF) */}
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 sm:p-8 space-y-6">
            <div className="border-b border-[#E5D9CA] pb-4">
              <p className="text-xs font-semibold text-[#B4691E]">Materi Panduan Utama</p>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#2A1E17] mt-0.5">
                Ringkasan Panduan Bisnis Kue Kering PO Lebaran 2027
              </h2>
            </div>

            <div className="divide-y divide-[#E5D9CA]">
              {EBOOK_CHAPTERS.map((chap) => (
                <article key={chap.num} className="py-5 first:pt-0 last:pb-0 space-y-2.5">
                  <h3 className="text-base sm:text-lg font-semibold text-[#2A1E17]">
                    {chap.num}. {chap.title}
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#6B574A] leading-relaxed list-disc pl-5">
                    {chap.points.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: 10 TEMPLATE CAPTION & FORMAT PESANAN / ATURAN DP */}
      {subTab === 'captions' && (
        <div className="space-y-6">
          {/* Format Pesanan & Aturan DP */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[#2A1E17]">Template Format Pesanan WA</h2>
                  <p className="text-[11px] text-[#6B574A]">
                    Edit seperlunya lalu salin dan kirim ke pembeli saat mereka mau order.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('order-format', orderFormatTemplate)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  {copiedId === 'order-format' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Format</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={10}
                value={orderFormatTemplate}
                onChange={(e) => onUpdateOrderFormat(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs leading-relaxed text-[#2A1E17]"
              />
            </section>

            <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[#2A1E17]">Template Aturan DP &amp; Pembayaran</h2>
                  <p className="text-[11px] text-[#6B574A]">
                    Sesuaikan aturan DP toko Anda agar tidak ada kesalahpahaman dengan pembeli.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('dp-rules', dpRulesTemplate)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  {copiedId === 'dp-rules' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Aturan</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={10}
                value={dpRulesTemplate}
                onChange={(e) => onUpdateDpRules(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs leading-relaxed text-[#2A1E17]"
              />
            </section>
          </div>

          {/* 10 Template Caption Promosi */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#B4691E]" />
                <div>
                  <h2 className="text-lg font-semibold text-[#2A1E17]">
                    10 Template Caption Promosi PO ({captionTemplates.length})
                  </h2>
                  <p className="text-xs text-[#6B574A]">
                    Ganti tulisan di dalam tanda kurung siku [seperti ini] dengan detail toko Anda, lalu klik Salin.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onResetCaptions}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-xl border border-[#E5D9CA] bg-white hover:bg-[#FAF6F0] text-xs text-[#6B574A] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Kembalikan Semua Teks Awal</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {captionTemplates.map((cap, idx) => {
                const seedOriginal = SEED_CAPTION_TEMPLATES.find((s) => s.id === cap.id);
                const isModified = seedOriginal && seedOriginal.content !== cap.content;
                return (
                  <div
                    key={cap.id}
                    className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold text-[#B4691E]">
                            {String(idx + 1).padStart(2, '0')}. {cap.category}
                          </p>
                          <h3 className="text-sm font-semibold text-[#2A1E17] mt-0.5">
                            {cap.title}
                          </h3>
                        </div>
                        {isModified && (
                          <button
                            type="button"
                            onClick={() => onUpdateCaption(cap.id, seedOriginal.content)}
                            className="text-[11px] text-[#6B574A] hover:text-[#2A1E17] underline shrink-0 cursor-pointer"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={7}
                        value={cap.content}
                        onChange={(e) => onUpdateCaption(cap.id, e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs leading-relaxed text-[#2A1E17]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => copyText(cap.id, cap.content)}
                      className="w-full py-2.5 px-4 min-h-[40px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === cap.id ? (
                        <>
                          <Check className="w-4 h-4 text-[#15803D]" />
                          <span className="text-[#15803D]">Caption Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Salin Caption Ini</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: PANDUAN FOTO HP & KEMASAN ANTI-REMUK */}
      {subTab === 'guides' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#E5D9CA] pb-3">
              <Camera className="w-5 h-5 text-[#B4691E]" />
              <div>
                <h2 className="text-lg font-semibold text-[#2A1E17]">
                  Panduan Foto Produk Menggunakan HP
                </h2>
                <p className="text-xs text-[#6B574A]">
                  Cara mudah foto kue kering rumahan agar terlihat bersih dan menggugah selera tanpa kamera mahal.
                </p>
              </div>
            </div>
            <div className="divide-y divide-[#E5D9CA]">
              {PHOTO_GUIDE_ITEMS.map((item) => (
                <div key={item.title} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <h3 className="text-sm font-semibold text-[#2A1E17]">{item.title}</h3>
                  <p className="text-xs text-[#6B574A] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#E5D9CA] pb-3">
              <PackageCheck className="w-5 h-5 text-[#15803D]" />
              <div>
                <h2 className="text-lg font-semibold text-[#2A1E17]">
                  Panduan Kemasan Anti-Remuk
                </h2>
                <p className="text-xs text-[#6B574A]">
                  Langkah menjaga kue kering tetap utuh, renyah, dan aman saat diantar kurir atau kirim ke luar kota.
                </p>
              </div>
            </div>
            <div className="divide-y divide-[#E5D9CA]">
              {PACKAGING_GUIDE_ITEMS.map((item) => (
                <div key={item.title} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <h3 className="text-sm font-semibold text-[#2A1E17]">{item.title}</h3>
                  <p className="text-xs text-[#6B574A] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: IDE PAKET HAMPERS (TERSAMBUNG KE HPP PENGGUNA) */}
      {subTab === 'hampers' && (
        <div className="space-y-6">
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Gift className="w-5 h-5 text-[#B4691E] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-semibold text-[#2A1E17]">
                  Simulasi Ide Paket Hampers (Berdasarkan Modal Kue Anda)
                </h2>
                <p className="text-xs text-[#6B574A] mt-0.5 leading-relaxed">
                  Pilih jumlah toples, varian kue isinya, serta perkiraan biaya kotak hampers dan pita. Harga jual dihitung dari modal riil resep Anda, bukan angka tebakan.
                </p>
              </div>
            </div>

            {/* Pilih Paket 2 / 3 / 4 Toples */}
            <div className="flex flex-wrap gap-2">
              {([2, 3, 4] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setHamperJarCount(cnt)}
                  className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer ${
                    hamperJarCount === cnt
                      ? 'bg-[#2A1E17] text-white'
                      : 'bg-[#FAF6F0] border border-[#E5D9CA] text-[#2A1E17]'
                  }`}
                >
                  Paket Isi {cnt} Toples
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-3 text-xs">
                {Array.from({ length: hamperJarCount }).map((_, idx) => (
                  <div key={idx}>
                    <label className="block text-[#6B574A] mb-1">
                      Isi Toples ke-{idx + 1}
                    </label>
                    <select
                      value={hamperRecipeIds[idx] ?? recipes[0]?.id ?? ''}
                      onChange={(e) => {
                        const next = [...hamperRecipeIds];
                        next[idx] = e.target.value;
                        setHamperRecipeIds(next);
                      }}
                      className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17]"
                    >
                      {recipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} (Modal ~{formatIDR(recipeSummaries[r.id]?.estimatedHppPerJar ?? 0)})
                        </option>
                      ))}
                    </select>
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[#6B574A] mb-1">
                      Biaya Kotak Hampers, Pita &amp; Kartu (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={hamperBoxCost}
                      onChange={(e) => setHamperBoxCost(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6B574A] mb-1">
                      Target Untung (% dari Harga Jual)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="80"
                      value={hamperMarginPercent}
                      onChange={(e) =>
                        setHamperMarginPercent(
                          Math.min(80, Math.max(5, Number(e.target.value) || 5))
                        )
                      }
                      className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#FAF6F0] border border-[#E5D9CA] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#2A1E17]">
                  Hasil Hitungan Paket Hampers ({hamperJarCount} Toples)
                </h3>
                <div className="space-y-1.5 text-xs">
                  {hamperCalculation.selectedDetails.map((d, i) => (
                    <div key={i} className="flex justify-between gap-2 text-[#6B574A]">
                      <span className="truncate">• {d.name}</span>
                      <span className="font-mono tabular-nums shrink-0">{formatIDR(d.hpp)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between gap-2 text-[#6B574A]">
                    <span>• Kotak, pita &amp; kartu</span>
                    <span className="font-mono tabular-nums">{formatIDR(hamperBoxCost)}</span>
                  </div>
                </div>

                <div className="border-t border-[#E5D9CA] pt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#6B574A]">Total Modal Paket</span>
                    <strong className="font-mono text-[#2A1E17] tabular-nums">
                      {formatIDR(hamperCalculation.totalModal)}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#6B574A]">Saran Harga Jual Paket</span>
                    <strong className="font-mono text-base text-[#B4691E] tabular-nums">
                      {formatIDR(hamperCalculation.suggestedPrice)}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#6B574A]">Perkiraan Untung / Paket</span>
                    <strong className="font-mono text-[#15803D] tabular-nums">
                      {formatIDR(hamperCalculation.estimatedProfit)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Inspirasi Kombinasi Populer */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                name: 'Paket Hemat 2 Toples',
                desc: 'Nastar + Putri Salju atau Kue Kacang + Cornflakes. Cocok untuk tetangga & teman kerja.',
              },
              {
                name: 'Paket Favorit 3 Toples',
                desc: 'Nastar + Kastengel + Putri Salju. Kombinasi klasik paling dicari keluarga.',
              },
              {
                name: 'Paket Keluarga 4 Toples',
                desc: 'Nastar + Kastengel + Sagu Keju + Choco Chip. Lengkap asin, manis, dan cokelat.',
              },
              {
                name: 'Paket Hantaran Spesial',
                desc: 'Nastar Full Butter + Kastengel Keju + Almond Crispy + Florentine dengan kotak pita.',
              },
            ].map((idea) => (
              <div
                key={idea.name}
                className="bg-white border border-[#E5D9CA] rounded-2xl p-4 space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-[#2A1E17]">{idea.name}</h3>
                <p className="text-xs text-[#6B574A] leading-relaxed">{idea.desc}</p>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB 5: CHECKLIST PRODUKSI 10 LANGKAH */}
      {subTab === 'checklist' && (
        <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5D9CA] pb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#2A1E17]">
                Checklist Produksi &amp; Pengemasan ({checklistDoneCount} / {productionChecklist.length})
              </h2>
              <p className="text-xs text-[#6B574A] mt-0.5">
                Centang setiap langkah di hari produksi agar tidak ada bahan, label, atau pemeriksaan mutu yang terlewat.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetChecklist}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs text-[#6B574A] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Checklist</span>
            </button>
          </div>

          <div className="divide-y divide-[#E5D9CA]">
            {productionChecklist.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleChecklist(item.id)}
                className="w-full py-3.5 flex items-start gap-3 text-left hover:bg-[#FAF6F0]/60 px-2 rounded-xl cursor-pointer"
              >
                {item.checked ? (
                  <CheckSquare className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-5 h-5 text-[#6B574A] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <span className="text-xs font-mono text-[#B4691E] mr-2">
                    {formatNumber(idx + 1, 0).padStart(2, '0')}.
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      item.checked ? 'line-through text-[#6B574A]' : 'text-[#2A1E17]'
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
