import { useMemo, useState } from 'react';
import {
  Lock,
  Printer,
  Scissors,
  Settings,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react';
import { PRINTABLE_GREETING_CARDS } from '../data/seedBonus';
import { Ingredient, Recipe, StoreBrandProfile } from '../types';

interface PrintableViewProps {
  hasPrintableAddon: boolean;
  recipes: Recipe[];
  ingredients: Ingredient[];
  storeBrand: StoreBrandProfile;
  onUpdateStoreBrand: (profile: StoreBrandProfile) => void;
  onOpenAdminAccess: () => void;
}

type PrintableKitTab = 'jar-labels' | 'blank-label' | 'greeting-cards' | 'seals' | 'thank-you';

function detectAllergens(recipe: Recipe, ingMap: Map<string, Ingredient>): string[] {
  const allergens = new Set<string>();
  for (const item of recipe.ingredients) {
    const ing = ingMap.get(item.ingredient_id);
    if (!ing) continue;
    const text = `${ing.name} ${ing.category} ${ing.brand}`.toLowerCase();
    if (text.includes('terigu') || text.includes('gandum')) allergens.add('Gluten (Terigu)');
    if (text.includes('telur')) allergens.add('Telur');
    if (
      text.includes('susu') ||
      text.includes('butter') ||
      text.includes('mentega') ||
      text.includes('keju') ||
      text.includes('edam') ||
      text.includes('cheddar') ||
      text.includes('parmesan')
    ) {
      allergens.add('Susu / Olahan Susu');
    }
    if (
      text.includes('kacang') ||
      text.includes('almond') ||
      text.includes('mede') ||
      text.includes('kenari')
    ) {
      allergens.add('Kacang');
    }
  }
  return Array.from(allergens);
}

export function PrintableView({
  hasPrintableAddon,
  recipes,
  ingredients,
  storeBrand,
  onUpdateStoreBrand,
  onOpenAdminAccess,
}: PrintableViewProps) {
  const [kitTab, setKitTab] = useState<PrintableKitTab>('jar-labels');

  // Custom blank label fields
  const [blankTitle, setBlankTitle] = useState('Kue Kering Spesial Lebaran');
  const [blankWeight, setBlankWeight] = useState('500 gram');
  const [blankIngredients, setBlankIngredients] = useState(
    'Tepung terigu, mentega/margarin, gula halus, kuning telur, dan bahan pilihan.'
  );
  const [blankAllergen, setBlankAllergen] = useState('Mengandung gluten, telur, dan susu.');
  const [blankExpiry, setBlankExpiry] = useState('Baik dikonsumsi dalam 1 bulan (simpan rapat).');

  const ingMap = useMemo(() => new Map(ingredients.map((i) => [i.id, i])), [ingredients]);

  const sampleRecipe = recipes[0];
  const sampleAllergens = sampleRecipe ? detectAllergens(sampleRecipe, ingMap) : ['Gluten', 'Telur', 'Susu'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Label Toples &amp; Printable Packaging Kit
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1">
            Paket cetak label toples dengan daftar komposisi &amp; alergen, label kosong, 8 kartu ucapan, stiker segel, dan kartu terima kasih.
          </p>
        </div>

        {hasPrintableAddon && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF Kit Ini</span>
          </button>
        )}
      </div>

      {/* LOCKED VIEW: Jika belum punya akses Add-on Rp25.000 */}
      {!hasPrintableAddon ? (
        <div className="space-y-6">
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B4691E]">
                  <Lock className="w-4 h-4" />
                  <span>Add-on Tambahan · Rp25.000 (Preview Mode)</span>
                </div>
                <h2 className="text-lg sm:text-xl font-semibold text-[#2A1E17]">
                  Akses Cetak &amp; Unduh Printable Belum Aktif
                </h2>
                <p className="text-xs sm:text-sm text-[#6B574A] leading-relaxed">
                  Paket Add-on Printable mencakup label komposisi &amp; alergen untuk seluruh {recipes.length} kue, label kosong isi sendiri, 8 kartu ucapan Lebaran, stiker segel toples, dan kartu terima kasih yang otomatis memakai nama toko Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAdminAccess}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>Kelola Akses Add-on (Admin)</span>
              </button>
            </div>
          </section>

          {/* Preview Terbatas (Tanpa tombol unduh/cetak aktif) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-3">
              <p className="text-xs font-semibold text-[#6B574A]">
                Contoh Preview — Label Toples &amp; Alergen
              </p>
              <div className="border-2 border-dashed border-[#B4691E]/50 rounded-xl p-4 bg-[#FAF6F0] space-y-2 select-none">
                <div className="flex items-center justify-between text-[11px] text-[#B4691E] font-semibold">
                  <span>{storeBrand.shop_name}</span>
                  <span>{sampleRecipe?.jar_size ?? 'Toples 500 g'}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#2A1E17]">
                  {sampleRecipe?.name ?? 'Nastar Klasik Lumer'}
                </h3>
                <p className="text-[11px] text-[#6B574A] leading-relaxed">
                  <strong>Komposisi:</strong> Bahan adonan pilihan berkualitas sesuai resep rumahan.
                </p>
                <p className="text-[11px] text-[#B91C1C] font-medium">
                  <strong>Info Alergen:</strong> {sampleAllergens.join(', ')}
                </p>
                <p className="text-[10px] text-[#6B574A] pt-1 border-t border-[#E5D9CA]">
                  PREVIEW ADD-ON · Hubungi penjual untuk mengaktifkan cetak PDF
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-3">
              <p className="text-xs font-semibold text-[#6B574A]">
                Contoh Preview — Kartu Ucapan &amp; Stiker Segel
              </p>
              <div className="border-2 border-dashed border-[#B4691E]/50 rounded-xl p-5 bg-[#FAF6F0] text-center space-y-2 select-none">
                <Sparkles className="w-5 h-5 text-[#B4691E] mx-auto" />
                <h3 className="font-display text-lg font-bold text-[#2A1E17]">
                  Selamat Hari Raya Idulfitri 1448 H
                </h3>
                <p className="text-xs text-[#6B574A] leading-relaxed">
                  Mohon maaf lahir dan batin. Semoga kehangatan dan manisnya kebersamaan selalu menyertai keluarga Anda.
                </p>
                <p className="text-[11px] font-semibold text-[#B4691E] pt-1">
                  Hormat kami, {storeBrand.shop_name}
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[#F2EAE0]/70 border border-[#E5D9CA] rounded-2xl p-5 space-y-2 text-xs text-[#6B574A]">
            <h3 className="text-sm font-semibold text-[#2A1E17]">
              Daftar Lengkap Isi Paket Add-on Printable Rp25.000:
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>{recipes.length} label toples kue kering lengkap dengan komposisi bahan &amp; peringatan alergen.</li>
              <li>Template label kosong siap edit untuk varian kue tambahan Anda.</li>
              <li>8 desain kartu ucapan Idulfitri siap cetak dan selip di hampers.</li>
              <li>Lembar stiker segel tutup toples bertuliskan nama toko Anda.</li>
              <li>Kartu terima kasih pelanggan lengkap dengan panduan penyimpanan kue &amp; nomor WA.</li>
            </ul>
          </section>
        </div>
      ) : (
        /* UNLOCKED VIEW: Seluruh Kit Printable Siap Edit & Cetak PDF */
        <div className="space-y-6">
          {/* Profil Toko (otomatis tercetak di semua label/kartu) */}
          <section className="no-print bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#2A1E17]">
              <Store className="w-4 h-4 text-[#B4691E]" />
              <h2 className="text-sm sm:text-base font-semibold">
                Identitas Toko Anda (Otomatis Muncul di Semua Label &amp; Kartu)
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-[#6B574A] mb-1">Nama Usaha / Toko</label>
                <input
                  type="text"
                  value={storeBrand.shop_name}
                  onChange={(e) => onUpdateStoreBrand({ ...storeBrand, shop_name: e.target.value })}
                  className="w-full px-3 py-2 min-h-[38px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[#6B574A] mb-1">Nomor WhatsApp</label>
                <input
                  type="text"
                  value={storeBrand.whatsapp}
                  onChange={(e) => onUpdateStoreBrand({ ...storeBrand, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 min-h-[38px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono"
                />
              </div>
              <div>
                <label className="block text-[#6B574A] mb-1">Instagram / Media Sosial</label>
                <input
                  type="text"
                  value={storeBrand.instagram}
                  onChange={(e) => onUpdateStoreBrand({ ...storeBrand, instagram: e.target.value })}
                  className="w-full px-3 py-2 min-h-[38px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[#6B574A] mb-1">Kota</label>
                <input
                  type="text"
                  value={storeBrand.city}
                  onChange={(e) => onUpdateStoreBrand({ ...storeBrand, city: e.target.value })}
                  className="w-full px-3 py-2 min-h-[38px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                />
              </div>
            </div>
          </section>

          {/* Sub-tab Pilihan Kit */}
          <div className="no-print flex flex-wrap gap-1.5 bg-white border border-[#E5D9CA] rounded-2xl p-2">
            {(
              [
                ['jar-labels', `Label Toples (${recipes.length})`],
                ['blank-label', 'Label Kosong Edit Sendiri'],
                ['greeting-cards', '8 Kartu Ucapan'],
                ['seals', 'Stiker Segel Toples'],
                ['thank-you', 'Kartu Terima Kasih'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setKitTab(key)}
                className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  kitTab === key
                    ? 'bg-[#2A1E17] text-white'
                    : 'text-[#6B574A] hover:bg-[#FAF6F0] hover:text-[#2A1E17]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Petunjuk Ukuran Cetak */}
          <div className="no-print p-3.5 rounded-xl bg-[#F2EAE0]/70 border border-[#E5D9CA] flex items-start gap-2.5 text-xs text-[#6B574A]">
            <Scissors className="w-4 h-4 text-[#B4691E] shrink-0 mt-0.5" />
            <p>
              <strong>Petunjuk Cetak:</strong> Klik tombol <strong>Cetak / Simpan PDF Kit Ini</strong> di atas, pilih ukuran kertas <strong>A4</strong> dengan skala <strong>100%</strong>. Gunakan kertas stiker kromo/vinyl untuk Label Toples &amp; Segel, atau kertas Art Carton 230–260 gsm untuk Kartu Ucapan &amp; Terima Kasih.
            </p>
          </div>

          {/* KIT 1: LABEL TOPLES (15 KUE DENGAN KOMPOSISI & ALERGEN) */}
          {kitTab === 'jar-labels' && (
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 print:grid-cols-2 print:gap-3">
              {recipes.map((r) => {
                const ingNames = r.ingredients
                  .map((ri) => ingMap.get(ri.ingredient_id)?.name)
                  .filter((n): n is string => Boolean(n));
                const allergens = detectAllergens(r, ingMap);

                return (
                  <div
                    key={r.id}
                    className="bg-white border-2 border-[#B4691E]/60 rounded-2xl p-4 space-y-2 break-inside-avoid"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-[#B4691E]">
                      <span className="truncate">{storeBrand.shop_name}</span>
                      <span className="shrink-0 font-mono">Netto ±{r.yield_weight}g</span>
                    </div>
                    <div className="border-b border-[#E5D9CA] pb-2">
                      <h3 className="font-display text-base font-bold text-[#2A1E17] leading-tight">
                        {r.name}
                      </h3>
                      <p className="text-[10px] text-[#6B574A] mt-0.5">{r.category}</p>
                    </div>
                    <p className="text-[10px] text-[#2A1E17] leading-relaxed">
                      <strong>Komposisi:</strong> {ingNames.join(', ')}.
                    </p>
                    <p className="text-[10px] text-[#B91C1C] font-medium">
                      <strong>Alergen:</strong>{' '}
                      {allergens.length > 0 ? allergens.join(', ') : 'Periksa bahan tambahan'}
                    </p>
                    <div className="pt-1.5 border-t border-[#E5D9CA] flex items-center justify-between text-[10px] text-[#6B574A]">
                      <span>Simpan rapat di suhu ruang</span>
                      <span className="font-mono">WA: {storeBrand.whatsapp}</span>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* KIT 2: LABEL KOSONG EDIT SENDIRI */}
          {kitTab === 'blank-label' && (
            <div className="space-y-5">
              <section className="no-print bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#6B574A] mb-1">Judul / Nama Kue</label>
                  <input
                    type="text"
                    value={blankTitle}
                    onChange={(e) => setBlankTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                </div>
                <div>
                  <label className="block text-[#6B574A] mb-1">Berat Bersih / Ukuran</label>
                  <input
                    type="text"
                    value={blankWeight}
                    onChange={(e) => setBlankWeight(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#6B574A] mb-1">Komposisi Bahan</label>
                  <input
                    type="text"
                    value={blankIngredients}
                    onChange={(e) => setBlankIngredients(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                </div>
                <div>
                  <label className="block text-[#6B574A] mb-1">Info Alergen</label>
                  <input
                    type="text"
                    value={blankAllergen}
                    onChange={(e) => setBlankAllergen(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                </div>
                <div>
                  <label className="block text-[#6B574A] mb-1">Keterangan Simpan</label>
                  <input
                    type="text"
                    value={blankExpiry}
                    onChange={(e) => setBlankExpiry(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                </div>
              </section>

              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 print:grid-cols-2">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white border-2 border-[#B4691E]/60 rounded-2xl p-4 space-y-2 break-inside-avoid"
                  >
                    <div className="flex items-center justify-between text-[10px] font-semibold text-[#B4691E]">
                      <span>{storeBrand.shop_name}</span>
                      <span>{blankWeight}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#2A1E17] border-b border-[#E5D9CA] pb-2">
                      {blankTitle}
                    </h3>
                    <p className="text-[10px] text-[#2A1E17] leading-relaxed">
                      <strong>Komposisi:</strong> {blankIngredients}
                    </p>
                    <p className="text-[10px] text-[#B91C1C] font-medium">
                      <strong>Alergen:</strong> {blankAllergen}
                    </p>
                    <div className="pt-1.5 border-t border-[#E5D9CA] flex items-center justify-between text-[10px] text-[#6B574A]">
                      <span>{blankExpiry}</span>
                      <span className="font-mono">{storeBrand.whatsapp}</span>
                    </div>
                  </div>
                ))}
              </section>
            </div>
          )}

          {/* KIT 3: 8 KARTU UCAPAN */}
          {kitTab === 'greeting-cards' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
              {PRINTABLE_GREETING_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="bg-[#FAF6F0] border-2 border-[#B4691E] rounded-2xl p-6 text-center space-y-3 break-inside-avoid"
                >
                  <p className="no-print text-[10px] text-[#6B574A]">{card.title}</p>
                  <div className="border border-[#E5D9CA] bg-white rounded-xl p-5 space-y-2.5">
                    <Sparkles className="w-5 h-5 text-[#B4691E] mx-auto" />
                    <h3 className="font-display text-lg font-bold text-[#2A1E17]">
                      {card.headline}
                    </h3>
                    <p className="text-xs text-[#6B574A] leading-relaxed">{card.message}</p>
                    <div className="pt-2 border-t border-[#E5D9CA] text-[11px] font-semibold text-[#B4691E]">
                      {storeBrand.shop_name} · {storeBrand.city}
                    </div>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* KIT 4: STIKER SEGEL TOPLES */}
          {kitTab === 'seals' && (
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white border-2 border-dashed border-[#B4691E] rounded-xl px-4 py-3 flex items-center justify-between gap-3 break-inside-avoid"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Tag className="w-4 h-4 text-[#B4691E] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#2A1E17] truncate">
                        SEGEL KEAMANAN · {storeBrand.shop_name}
                      </p>
                      <p className="text-[10px] text-[#6B574A]">
                        Dibuat Segar Sesuai Pesanan · Jangan Diterima Jika Segel Rusak
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[#B4691E] font-semibold shrink-0">
                    {storeBrand.whatsapp}
                  </span>
                </div>
              ))}
            </section>
          )}

          {/* KIT 5: KARTU TERIMA KASIH */}
          {kitTab === 'thank-you' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white border-2 border-[#2A1E17] rounded-2xl p-6 text-center space-y-3 break-inside-avoid"
                >
                  <p className="text-xs font-semibold text-[#B4691E]">{storeBrand.shop_name}</p>
                  <h3 className="font-display text-xl font-bold text-[#2A1E17]">
                    Terima Kasih Sudah Memesan!
                  </h3>
                  <p className="text-xs text-[#6B574A] leading-relaxed">
                    Setiap toples kue kering ini kami buat segar di dapur rumahan dengan sepenuh hati. Tutup rapat kembali setelah dinikmati agar kue tetap renyah dan wangi.
                  </p>
                  <div className="pt-2 border-t border-[#E5D9CA] text-[11px] text-[#2A1E17] space-y-0.5">
                    <p>
                      Pesan ulang via WhatsApp:{' '}
                      <strong className="font-mono">{storeBrand.whatsapp}</strong>
                    </p>
                    {storeBrand.instagram && <p>Instagram: {storeBrand.instagram}</p>}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
