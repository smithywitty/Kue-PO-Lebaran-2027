import { useState } from 'react';
import { Download, Gift, Lock, Plus, RotateCcw, Save, Trash2, Unlock, Upload } from 'lucide-react';
import {
  AppDatabaseState,
  DifficultyLevel,
  ExternalBonusLinks,
  Ingredient,
  IngredientAlternative,
  IngredientCategory,
  Recipe,
  RecipeCategory,
  Unit,
  ValidationStatus,
} from '../types';
import { formatIDR, formatNumber } from '../utils/format';
import { SubstitutionForm } from './SubstitutionForm';

interface AdminPanelViewProps {
  state: AppDatabaseState;
  onUpdateRecipe: (recipe: Recipe) => void;
  onAddRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (recipeId: string) => void;
  onUpdateIngredient: (ing: Ingredient) => void;
  onAddIngredient: (ing: Ingredient) => void;
  onUpdateAlternative: (alt: IngredientAlternative) => void;
  onAddAlternative: (alt: IngredientAlternative) => void;
  onDeleteAlternative: (altId: string) => void;
  onImportState: (next: AppDatabaseState) => void;
  onResetAllDefaults: () => void;
  onTogglePrintableAddon: (enabled: boolean) => void;
  onUpdateExternalBonusLinks: (links: ExternalBonusLinks) => void;
}

type AdminSubTab = 'recipes' | 'ingredients' | 'alternatives' | 'bonus-access' | 'backup';

const UNITS: Unit[] = ['gram', 'kg', 'ml', 'liter', 'butir', 'pcs', 'sdm', 'sdt'];
const RECIPE_CATS: RecipeCategory[] = [
  'Kue Klasik Lebaran',
  'Kue Favorit dan Variasi Rasa',
  'Kue Variasi dan Peluang Jualan',
];
const DIFFICULTIES: DifficultyLevel[] = ['Mudah', 'Menengah', 'Mahir'];
const VALIDATION_STATUSES: ValidationStatus[] = ['Template Estimasi', 'Belum diuji', 'Referensi', 'Teruji'];
const ING_CATS: IngredientCategory[] = [
  'Tepung dan pati',
  'Gula dan pemanis',
  'Butter dan margarin',
  'Telur',
  'Keju dan susu',
  'Cokelat',
  'Kacang-kacangan',
  'Selai dan isian',
  'Bahan tambahan',
];

export function AdminPanelView({
  state,
  onUpdateRecipe,
  onAddRecipe,
  onDeleteRecipe,
  onUpdateIngredient,
  onAddIngredient,
  onUpdateAlternative,
  onAddAlternative,
  onDeleteAlternative,
  onImportState,
  onResetAllDefaults,
  onTogglePrintableAddon,
  onUpdateExternalBonusLinks,
}: AdminPanelViewProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>('recipes');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(state.recipes[0]?.id ?? '');
  const [selectedIngId, setSelectedIngId] = useState<string>(state.ingredients[0]?.id ?? '');
  const [notice, setNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingAlt, setEditingAlt] = useState<IngredientAlternative | null>(null);
  const [showNewAltForm, setShowNewAltForm] = useState(false);
  const [linksDraft, setLinksDraft] = useState<ExternalBonusLinks>(state.externalBonusLinks);

  const activeRecipe = state.recipes.find((r) => r.id === selectedRecipeId) ?? state.recipes[0];
  const activeIng = state.ingredients.find((i) => i.id === selectedIngId) ?? state.ingredients[0];

  function flashNotice(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  }

  function handleExportJSON() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kue-kering-po-lebaran-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashNotice('File cadangan JSON berhasil diunduh.');
  }

  function handleImportJSON(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppDatabaseState;
        if (!Array.isArray(parsed.recipes) || !Array.isArray(parsed.ingredients)) {
          flashNotice('Format JSON tidak valid.');
          return;
        }
        onImportState(parsed);
        flashNotice('Data berhasil dipulihkan dari file JSON.');
      } catch {
        flashNotice('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
  }

  function handleCreateNewRecipe() {
    const id = `rec-custom-${Date.now()}`;
    const firstIngId = state.ingredients[0]?.id ?? 'ing-terigu-pro-rendah';
    const created: Recipe = {
      id,
      name: 'Resep Baru (Edit Judul)',
      slug: id,
      description: 'Deskripsi resep kue kering baru.',
      visual_theme: 'semprit',
      category: 'Kue Klasik Lebaran',
      difficulty: 'Mudah',
      preparation_time: 30,
      baking_time: 25,
      oven_temperature: '150°C',
      yield_count: 3,
      yield_weight: 450,
      jar_size: 'Toples 500 g',
      ingredients: [{ id: `ri-${Date.now()}`, ingredient_id: firstIngId, quantity: 250, unit: 'gram' }],
      prep_checklist: ['Siapkan bahan yang sudah ditimbang.'],
      instructions: ['Campur adonan hingga kalis lalu panggang hingga matang.'],
      tips: ['Pastikan kue dingin sempurna sebelum dikemas.'],
      common_mistakes: ['Suhu oven terlalu tinggi.'],
      storage_notes: 'Simpan dalam toples kedap udara.',
      shelf_life_estimate: 'Belum diuji',
      validation_status: 'Belum diuji',
      default_packaging_cost_per_jar: 4500,
      default_ops_cost_per_batch: 13000,
      recommended_target_margin: 35,
    };
    onAddRecipe(created);
    setSelectedRecipeId(id);
    flashNotice('Resep baru ditambahkan. Silakan edit detailnya.');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#B4691E]">Mode Pengelola Konten (Terpisah dari Menu Pengguna)</p>
          <h1 className="text-2xl lg:text-3xl font-semibold text-[#2A1E17] mt-0.5">Panel Admin Template &amp; Referensi</h1>
          <p className="text-sm text-[#6B574A] mt-1">
            Perbarui 15 resep, harga referensi global, formula substitusi bahan, atau buat cadangan data JSON.
          </p>
        </div>
        {notice && (
          <div className="px-4 py-2 rounded-xl bg-[#15803D]/10 border border-[#15803D]/30 text-xs font-semibold text-[#15803D]">
            {notice}
          </div>
        )}
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-[#E5D9CA] rounded-2xl p-2">
        {(
          [
            ['recipes', `Resep (${state.recipes.length})`],
            ['ingredients', `Bahan Baku (${state.ingredients.length})`],
            ['alternatives', `Pengganti Hemat (${state.alternatives.length})`],
            ['bonus-access', 'Bonus & Akses Add-on'],
            ['backup', 'Cadangan & Reset'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSubTab(key)}
            className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === key
                ? 'bg-[#2A1E17] text-white'
                : 'text-[#6B574A] hover:bg-[#FAF6F0] hover:text-[#2A1E17]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: KELOLA RESEP */}
      {subTab === 'recipes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-[#E5D9CA] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#2A1E17]">Daftar Resep</h2>
              <button
                type="button"
                onClick={handleCreateNewRecipe}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#B4691E] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </div>
            <div className="divide-y divide-[#E5D9CA] max-h-[520px] overflow-y-auto">
              {state.recipes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRecipeId(r.id)}
                  className={`w-full text-left py-2.5 px-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    activeRecipe?.id === r.id
                      ? 'bg-[#FAF6F0] font-semibold text-[#B4691E]'
                      : 'text-[#2A1E17] hover:bg-[#FAF6F0]/60'
                  }`}
                >
                  <div>{r.name}</div>
                  <div className="text-[11px] font-normal text-[#6B574A]">
                    {r.yield_count} toples · {r.validation_status}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {activeRecipe && (
            <AdminRecipeEditor
              key={activeRecipe.id}
              recipe={activeRecipe}
              allIngredients={state.ingredients}
              canDelete={state.recipes.length > 1}
              onSave={(updated) => {
                onUpdateRecipe(updated);
                flashNotice(`Resep "${updated.name}" disimpan.`);
              }}
              onDelete={() => {
                onDeleteRecipe(activeRecipe.id);
                flashNotice(`Resep "${activeRecipe.name}" dihapus.`);
              }}
            />
          )}
        </div>
      )}

      {/* TAB 2: KELOLA BAHAN REFERENSI */}
      {subTab === 'ingredients' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-[#E5D9CA] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#2A1E17]">Bahan Baku Global</h2>
              <button
                type="button"
                onClick={() => {
                  const id = `ing-ref-${Date.now()}`;
                  const created: Ingredient = {
                    id,
                    name: 'Bahan Baru Referensi',
                    category: 'Bahan tambahan',
                    brand: 'Merek Referensi',
                    package_size: 500,
                    package_unit: 'gram',
                    reference_price: 20000,
                    source: 'Input Admin',
                    last_updated: new Date().toISOString().slice(0, 10),
                  };
                  onAddIngredient(created);
                  setSelectedIngId(id);
                  flashNotice('Bahan referensi baru ditambahkan.');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#B4691E] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </div>
            <div className="divide-y divide-[#E5D9CA] max-h-[520px] overflow-y-auto">
              {state.ingredients.map((ing) => (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => setSelectedIngId(ing.id)}
                  className={`w-full text-left py-2.5 px-2.5 rounded-lg text-xs cursor-pointer ${
                    activeIng?.id === ing.id
                      ? 'bg-[#FAF6F0] font-semibold text-[#B4691E]'
                      : 'text-[#2A1E17] hover:bg-[#FAF6F0]/60'
                  }`}
                >
                  <div>{ing.name}</div>
                  <div className="text-[11px] font-normal text-[#6B574A] font-mono tabular-nums">
                    {formatIDR(ing.reference_price)} / {formatNumber(ing.package_size)} {ing.package_unit}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {activeIng && (
            <AdminIngredientEditor
              key={activeIng.id}
              ingredient={activeIng}
              onSave={(updated) => {
                onUpdateIngredient(updated);
                flashNotice(`Harga referensi "${updated.name}" diperbarui.`);
              }}
            />
          )}
        </div>
      )}

      {/* TAB 3: FORMULA SUBSTITUSI */}
      {subTab === 'alternatives' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#2A1E17]">Daftar Pengganti Bahan Hemat</h2>
                <p className="text-xs text-[#6B574A] mt-0.5">
                  Tambahkan atau ubah rumus pengganti bahan hemat untuk dipakai di halaman Detail Resep dan Hitung Modal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingAlt(null);
                  setShowNewAltForm(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Formula Baru</span>
              </button>
            </div>

            {(showNewAltForm || editingAlt) && (
              <SubstitutionForm
                key={editingAlt?.id ?? 'new-alt'}
                initial={editingAlt}
                ingredients={state.ingredients}
                onCancel={() => {
                  setShowNewAltForm(false);
                  setEditingAlt(null);
                }}
                onSave={(savedAlt) => {
                  if (editingAlt) {
                    onUpdateAlternative(savedAlt);
                    flashNotice(`Formula "${savedAlt.label}" diperbarui.`);
                  } else {
                    onAddAlternative(savedAlt);
                    flashNotice(`Formula "${savedAlt.label}" ditambahkan.`);
                  }
                  setShowNewAltForm(false);
                  setEditingAlt(null);
                }}
              />
            )}

            <div className="divide-y divide-[#E5D9CA]">
              {state.alternatives.map((alt) => {
                const orig = state.ingredients.find((i) => i.id === alt.original_ingredient_id);
                return (
                  <div key={alt.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#2A1E17]">
                          {orig?.name ?? alt.original_ingredient_id} → {alt.label}
                        </p>
                        <p className="text-xs text-[#2A1E17]">{alt.formula_description}</p>
                        <p className="text-xs text-[#6B574A]">
                          Rasa: {alt.taste_notes} · Tekstur: {alt.texture_notes}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setShowNewAltForm(false);
                            setEditingAlt(alt);
                          }}
                          className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-medium text-[#2A1E17] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteAlternative(alt.id);
                            flashNotice(`Formula "${alt.label}" dihapus.`);
                          }}
                          title="Hapus formula substitusi"
                          className="p-2 min-h-[36px] rounded-lg border border-[#E5D9CA] text-[#6B574A] hover:text-[#B91C1C] hover:bg-[#FAF6F0] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BONUS & AKSES ADD-ON */}
      {subTab === 'bonus-access' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#2A1E17] flex items-center gap-2">
                  <Gift className="w-4 h-4 text-[#B4691E]" />
                  <span>Status Akses Add-on Printable (Rp25.000)</span>
                </h2>
                <p className="text-xs text-[#6B574A] leading-relaxed mt-1">
                  Atur apakah perangkat ini dapat mencetak dan mengunduh Kit Label Toples, Kartu Ucapan, dan Stiker Segel, atau masih dalam mode pratinjau terkunci.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {state.hasPrintableAddon ? (
                  <Unlock className="w-5 h-5 text-[#15803D] shrink-0" />
                ) : (
                  <Lock className="w-5 h-5 text-[#B4691E] shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2A1E17]">
                    {state.hasPrintableAddon ? 'Aktif (Siap Cetak)' : 'Terkunci (Mode Pratinjau)'}
                  </p>
                  <p className="text-[11px] text-[#6B574A]">
                    {state.hasPrintableAddon
                      ? 'Semua halaman cetak label & kartu ucapan bisa dicetak.'
                      : 'Tombol cetak disembunyikan; hanya pratinjau yang tampil.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextVal = !state.hasPrintableAddon;
                  onTogglePrintableAddon(nextVal);
                  flashNotice(
                    nextVal
                      ? 'Akses Add-on Printable diaktifkan.'
                      : 'Akses Add-on Printable dikembalikan ke mode pratinjau.'
                  );
                }}
                className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                  state.hasPrintableAddon
                    ? 'border border-[#E5D9CA] bg-white text-[#2A1E17] hover:bg-[#F2EAE0]'
                    : 'bg-[#15803D] hover:bg-[#166534] text-white'
                }`}
              >
                {state.hasPrintableAddon ? 'Kunci Kembali' : 'Aktifkan Akses'}
              </button>
            </div>
          </section>

          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#2A1E17]">Tautan File Bonus Eksternal (Opsional)</h2>
              <p className="text-xs text-[#6B574A] leading-relaxed mt-1">
                Jika Anda mengunggah file Ebook PDF, Excel, atau Google Sheets sendiri ke Google Drive, tempel tautannya di sini agar tombol unduh eksternal muncul di halaman Bonus. Kosongkan jika memakai unduhan bawaan aplikasi.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#6B574A] mb-1">Tautan Ebook PDF (URL)</label>
                <input
                  type="url"
                  value={linksDraft.ebook_pdf_url}
                  onChange={(e) => setLinksDraft({ ...linksDraft, ebook_pdf_url: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[#6B574A] mb-1">Tautan File Excel HPP (URL)</label>
                <input
                  type="url"
                  value={linksDraft.excel_url}
                  onChange={(e) => setLinksDraft({ ...linksDraft, excel_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[#6B574A] mb-1">Tautan Template Google Sheets (URL)</label>
                <input
                  type="url"
                  value={linksDraft.google_sheets_url}
                  onChange={(e) => setLinksDraft({ ...linksDraft, google_sheets_url: e.target.value })}
                  placeholder="https://docs.google.com/spreadsheets/..."
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onUpdateExternalBonusLinks({
                    ebook_pdf_url: linksDraft.ebook_pdf_url.trim(),
                    excel_url: linksDraft.excel_url.trim(),
                    google_sheets_url: linksDraft.google_sheets_url.trim(),
                  });
                  flashNotice('Tautan bonus eksternal berhasil disimpan.');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Tautan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const empty: ExternalBonusLinks = {
                    ebook_pdf_url: '',
                    excel_url: '',
                    google_sheets_url: '',
                  };
                  setLinksDraft(empty);
                  onUpdateExternalBonusLinks(empty);
                  flashNotice('Semua tautan eksternal dikosongkan.');
                }}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] text-xs font-medium text-[#6B574A] hover:bg-[#FAF6F0] cursor-pointer"
              >
                Kosongkan Semua
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: BACKUP & RESET */}
      {subTab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#2A1E17]">Ekspor &amp; Impor Cadangan Data</h2>
            <p className="text-xs text-[#6B574A] leading-relaxed">
              Karena data tersimpan secara lokal di browser Anda, unduh file cadangan JSON secara berkala agar data resep, harga personal, dan riwayat skenario aman dipindahkan ke perangkat lain.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportJSON}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Ekspor JSON Backup</span>
              </button>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#E5D9CA] bg-[#FAF6F0] hover:bg-[#F2EAE0] text-xs font-semibold text-[#2A1E17] cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Impor JSON Backup</span>
                <input type="file" accept="application/json" onChange={handleImportJSON} className="hidden" />
              </label>
            </div>
          </section>

          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#B91C1C]">Reset ke Template Awal</h2>
            <p className="text-xs text-[#6B574A] leading-relaxed">
              Mengembalikan seluruh 15 resep, harga bahan referensi, dan skenario ke kondisi template awal. Tindakan ini menghapus perubahan lokal Anda.
            </p>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#B91C1C]/40 text-[#B91C1C] hover:bg-[#B91C1C]/5 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Semua Data ke Template Awal</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllDefaults();
                    setConfirmReset(false);
                    flashNotice('Seluruh data dikembalikan ke template awal.');
                  }}
                  className="px-4 py-2 min-h-[40px] rounded-xl bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
                >
                  Ya, Reset Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-4 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] text-xs font-medium cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function AdminRecipeEditor({
  recipe,
  allIngredients,
  canDelete,
  onSave,
  onDelete,
}: {
  recipe: Recipe;
  allIngredients: Ingredient[];
  canDelete: boolean;
  onSave: (r: Recipe) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<Recipe>(recipe);

  function addIngredientRow() {
    const firstId = allIngredients[0]?.id ?? '';
    setDraft({
      ...draft,
      ingredients: [
        ...draft.ingredients,
        { id: `ri-${Date.now()}`, ingredient_id: firstId, quantity: 100, unit: 'gram' },
      ],
    });
  }

  return (
    <div className="lg:col-span-8 bg-white border border-[#E5D9CA] rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-[#2A1E17]">Edit Resep: {draft.name}</h2>
        <div className="flex items-center gap-2">
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-xl border border-[#B91C1C]/30 text-xs font-semibold text-[#B91C1C] hover:bg-[#B91C1C]/5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Resep</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="sm:col-span-2">
          <label className="block text-[#6B574A] mb-1">Nama Resep</label>
          <input
            type="text"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm font-medium"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Kategori</label>
          <select
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value as RecipeCategory })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          >
            {RECIPE_CATS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Tingkat Kesulitan</label>
          <select
            value={draft.difficulty}
            onChange={(e) => setDraft({ ...draft, difficulty: e.target.value as DifficultyLevel })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Status Validasi</label>
          <select
            value={draft.validation_status}
            onChange={(e) => setDraft({ ...draft, validation_status: e.target.value as ValidationStatus })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          >
            {VALIDATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Suhu Oven</label>
          <input
            type="text"
            value={draft.oven_temperature}
            onChange={(e) => setDraft({ ...draft, oven_temperature: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Hasil 1× Adonan (Toples)</label>
          <input
            type="number"
            min="1"
            value={draft.yield_count}
            onChange={(e) => setDraft({ ...draft, yield_count: Math.max(1, Number(e.target.value) || 1) })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Berat Target per Toples (gram)</label>
          <input
            type="number"
            min="50"
            value={draft.yield_weight}
            onChange={(e) => setDraft({ ...draft, yield_weight: Math.max(1, Number(e.target.value) || 100) })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[#6B574A] mb-1">Deskripsi Singkat</label>
          <textarea
            rows={2}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          />
        </div>
      </div>

      {/* Takaran Bahan */}
      <div className="space-y-2 pt-3 border-t border-[#E5D9CA]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#2A1E17]">Komposisi Bahan</h3>
          <button
            type="button"
            onClick={addIngredientRow}
            className="text-xs font-semibold text-[#B4691E] hover:underline cursor-pointer"
          >
            + Tambah Baris Bahan
          </button>
        </div>

        <div className="space-y-2">
          {draft.ingredients.map((line, idx) => (
            <div key={line.id} className="grid grid-cols-12 gap-2 items-center text-xs">
              <select
                value={line.ingredient_id}
                onChange={(e) => {
                  const next = [...draft.ingredients];
                  next[idx] = { ...line, ingredient_id: e.target.value };
                  setDraft({ ...draft, ingredients: next });
                }}
                className="col-span-6 px-2.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#E5D9CA]"
              >
                {allIngredients.map((ing) => (
                  <option key={ing.id} value={ing.id}>
                    {ing.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="0"
                step="any"
                value={line.quantity}
                onChange={(e) => {
                  const next = [...draft.ingredients];
                  next[idx] = { ...line, quantity: Math.max(0, Number(e.target.value) || 0) };
                  setDraft({ ...draft, ingredients: next });
                }}
                className="col-span-2 px-2.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
              />
              <select
                value={line.unit}
                onChange={(e) => {
                  const next = [...draft.ingredients];
                  next[idx] = { ...line, unit: e.target.value as Unit };
                  setDraft({ ...draft, ingredients: next });
                }}
                className="col-span-3 px-2 py-2 rounded-lg bg-[#FAF6F0] border border-[#E5D9CA]"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const next = draft.ingredients.filter((_, i) => i !== idx);
                  setDraft({ ...draft, ingredients: next });
                }}
                className="col-span-1 p-1.5 text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                title="Hapus baris"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Langkah Pembuatan */}
      <div className="space-y-2 pt-3 border-t border-[#E5D9CA]">
        <label className="block text-sm font-semibold text-[#2A1E17]">
          Langkah Pembuatan (1 baris = 1 langkah)
        </label>
        <textarea
          rows={5}
          value={draft.instructions.join('\n')}
          onChange={(e) =>
            setDraft({
              ...draft,
              instructions: e.target.value.split('\n').filter((s) => s.trim().length > 0),
            })
          }
          className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs leading-relaxed"
        />
      </div>
    </div>
  );
}

function AdminIngredientEditor({
  ingredient,
  onSave,
}: {
  ingredient: Ingredient;
  onSave: (ing: Ingredient) => void;
}) {
  const [draft, setDraft] = useState<Ingredient>(ingredient);

  return (
    <div className="lg:col-span-8 bg-white border border-[#E5D9CA] rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#2A1E17]">Edit Bahan Referensi: {draft.name}</h2>
        <button
          type="button"
          onClick={() =>
            onSave({
              ...draft,
              last_updated: new Date().toISOString().slice(0, 10),
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Harga Referensi</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="sm:col-span-2">
          <label className="block text-[#6B574A] mb-1">Nama Bahan</label>
          <input
            type="text"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Kategori</label>
          <select
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value as IngredientCategory })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          >
            {ING_CATS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Merek Referensi</label>
          <input
            type="text"
            value={draft.brand}
            onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Ukuran Kemasan</label>
          <input
            type="number"
            min="0.1"
            step="any"
            value={draft.package_size}
            onChange={(e) => setDraft({ ...draft, package_size: Math.max(0.1, Number(e.target.value) || 1) })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Satuan Kemasan</label>
          <select
            value={draft.package_unit}
            onChange={(e) => setDraft({ ...draft, package_unit: e.target.value as Unit })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Harga Referensi (Rp)</label>
          <input
            type="number"
            min="0"
            step="100"
            value={draft.reference_price}
            onChange={(e) => setDraft({ ...draft, reference_price: Math.max(0, Number(e.target.value) || 0) })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Berat per ml (gram/ml, opsional)</label>
          <input
            type="number"
            min="0.1"
            step="0.01"
            value={draft.density_g_per_ml ?? ''}
            onChange={(e) =>
              setDraft({
                ...draft,
                density_g_per_ml: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            placeholder="Kosongkan jika tidak perlu"
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[#6B574A] mb-1">Sumber Informasi Harga</label>
          <input
            type="text"
            value={draft.source}
            onChange={(e) => setDraft({ ...draft, source: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
          />
        </div>
      </div>
    </div>
  );
}
