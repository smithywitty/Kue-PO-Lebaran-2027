import { useMemo, useState } from 'react';
import { Edit3, Plus, RotateCcw, Search, Sparkles, Trash2, X } from 'lucide-react';
import {
  Ingredient,
  IngredientAlternative,
  IngredientCategory,
  Recipe,
  Unit,
  UserPriceOverride,
} from '../types';
import { getEffectiveIngredient } from '../utils/calculations';
import { formatDateID, formatIDR, formatNumber } from '../utils/format';
import { SubstitutionForm } from './SubstitutionForm';

interface IngredientsViewProps {
  ingredients: Ingredient[];
  alternatives: IngredientAlternative[];
  recipes: Recipe[];
  userPriceOverrides: Record<string, UserPriceOverride>;
  onResetPersonalPrice: (ingredientId: string) => void;
  onAddCustomIngredient: (ingredient: Ingredient) => void;
  onUpdateIngredient: (ingredient: Ingredient) => void;
  onDeleteIngredient: (ingredientId: string) => void;
  onAddAlternative: (alt: IngredientAlternative) => void;
  onUpdateAlternative: (alt: IngredientAlternative) => void;
  onDeleteAlternative: (altId: string) => void;
}

const CATEGORIES: ('Semua' | IngredientCategory)[] = [
  'Semua',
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

const UNITS: Unit[] = ['gram', 'kg', 'ml', 'liter', 'butir', 'pcs', 'sdm', 'sdt'];

export function IngredientsView({
  ingredients,
  alternatives,
  recipes,
  userPriceOverrides,
  onResetPersonalPrice,
  onAddCustomIngredient,
  onUpdateIngredient,
  onDeleteIngredient,
  onAddAlternative,
  onUpdateAlternative,
  onDeleteAlternative,
}: IngredientsViewProps) {
  const [viewMode, setViewMode] = useState<'ingredients' | 'alternatives'>('ingredients');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Semua' | IngredientCategory>('Semua');
  const [onlyOverridden, setOnlyOverridden] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<IngredientCategory>('Bahan tambahan');
  const [formBrand, setFormBrand] = useState('');
  const [formSize, setFormSize] = useState('');
  const [formUnit, setFormUnit] = useState<Unit>('gram');
  const [formPrice, setFormPrice] = useState('');
  const [formDensity, setFormDensity] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteWarning, setDeleteWarning] = useState<{ id: string; msg: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<IngredientCategory>('Bahan tambahan');
  const [newBrand, setNewBrand] = useState('');
  const [newSize, setNewSize] = useState('500');
  const [newUnit, setNewUnit] = useState<Unit>('gram');
  const [newPrice, setNewPrice] = useState('15000');
  const [newDensity, setNewDensity] = useState('');
  const [addError, setAddError] = useState('');

  const [altSearch, setAltSearch] = useState('');
  const [showNewAltForm, setShowNewAltForm] = useState(false);
  const [editingAlt, setEditingAlt] = useState<IngredientAlternative | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ingredients.filter((ing) => {
      if (category !== 'Semua' && ing.category !== category) return false;
      if (onlyOverridden && !userPriceOverrides[ing.id]) return false;
      if (q) {
        const eff = getEffectiveIngredient(ing, userPriceOverrides);
        if (
          !ing.name.toLowerCase().includes(q) &&
          !eff.effectiveBrand.toLowerCase().includes(q) &&
          !ing.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [ingredients, category, onlyOverridden, search, userPriceOverrides]);

  const filteredAlternatives = useMemo(() => {
    const q = altSearch.trim().toLowerCase();
    const ingMap = new Map(ingredients.map((i) => [i.id, i]));
    if (!q) return alternatives;
    return alternatives.filter((alt) => {
      const orig = ingMap.get(alt.original_ingredient_id);
      return (
        alt.label.toLowerCase().includes(q) ||
        alt.brand_or_type.toLowerCase().includes(q) ||
        alt.formula_description.toLowerCase().includes(q) ||
        (orig?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [alternatives, ingredients, altSearch]);

  const overrideCount = Object.keys(userPriceOverrides).length;

  function openEdit(ing: Ingredient) {
    const eff = getEffectiveIngredient(ing, userPriceOverrides);
    setEditingId(ing.id);
    setFormName(ing.name);
    setFormCategory(ing.category);
    setFormBrand(eff.effectiveBrand);
    setFormSize(String(eff.effectivePackageSize));
    setFormUnit(eff.effectivePackageUnit);
    setFormPrice(String(eff.effectivePrice));
    setFormDensity(ing.density_g_per_ml ? String(ing.density_g_per_ml) : '');
    setFormError('');
    setDeleteWarning(null);
  }

  function submitEdit(ing: Ingredient) {
    const sizeNum = Number(formSize);
    const priceNum = Number(formPrice);
    const densityNum = formDensity.trim() ? Number(formDensity) : undefined;
    if (!formName.trim()) {
      setFormError('Nama bahan wajib diisi.');
      return;
    }
    if (!Number.isFinite(sizeNum) || sizeNum <= 0) {
      setFormError('Ukuran kemasan harus lebih dari 0.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setFormError('Harga tidak boleh negatif.');
      return;
    }
    if (densityNum !== undefined && (!Number.isFinite(densityNum) || densityNum <= 0)) {
      setFormError('Berat per ml harus berupa angka positif.');
      return;
    }

    onUpdateIngredient({
      ...ing,
      name: formName.trim(),
      category: formCategory,
      brand: formBrand.trim() || 'Merek Toko Lokal',
      package_size: sizeNum,
      package_unit: formUnit,
      reference_price: priceNum,
      density_g_per_ml: densityNum,
      source: ing.is_custom ? ing.source : 'Diedit di Perangkat',
      last_updated: new Date().toISOString().slice(0, 10),
    });
    setEditingId(null);
  }

  function handleRequestDeleteIngredient(ing: Ingredient) {
    const usedInRecipes = recipes.filter((r) =>
      r.ingredients.some((item) => item.ingredient_id === ing.id)
    );
    const usedInAlts = alternatives.filter(
      (a) =>
        a.original_ingredient_id === ing.id ||
        a.parts.some((p) => p.ingredient_id === ing.id)
    );

    if (usedInRecipes.length > 0 || usedInAlts.length > 0) {
      const parts: string[] = [];
      if (usedInRecipes.length > 0) {
        parts.push(
          `dipakai di ${usedInRecipes.length} resep (${usedInRecipes
            .slice(0, 2)
            .map((r) => r.name)
            .join(', ')}${usedInRecipes.length > 2 ? ', ...' : ''})`
        );
      }
      if (usedInAlts.length > 0) {
        parts.push(`dipakai di ${usedInAlts.length} pengganti bahan`);
      }
      setDeleteWarning({
        id: ing.id,
        msg: `Bahan "${ing.name}" masih ${parts.join(' & ')}. Ganti atau hapus dari resep terkait terlebih dahulu.`,
      });
      setConfirmDeleteId(null);
      return;
    }

    setDeleteWarning(null);
    setConfirmDeleteId(ing.id);
  }

  function submitNewIngredient(e: React.FormEvent) {
    e.preventDefault();
    const sizeNum = Number(newSize);
    const priceNum = Number(newPrice);
    const densityNum = newDensity.trim() ? Number(newDensity) : undefined;
    if (!newName.trim()) {
      setAddError('Nama bahan wajib diisi.');
      return;
    }
    if (!Number.isFinite(sizeNum) || sizeNum <= 0) {
      setAddError('Ukuran kemasan harus lebih dari 0.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setAddError('Harga beli tidak valid.');
      return;
    }
    if (densityNum !== undefined && (!Number.isFinite(densityNum) || densityNum <= 0)) {
      setAddError('Berat per ml harus angka positif.');
      return;
    }

    const id = `ing-custom-${Date.now()}`;
    onAddCustomIngredient({
      id,
      name: newName.trim(),
      category: newCategory,
      brand: newBrand.trim() || 'Merek Toko Saya',
      package_size: sizeNum,
      package_unit: newUnit,
      reference_price: priceNum,
      density_g_per_ml: densityNum,
      source: 'Input Pribadi',
      last_updated: new Date().toISOString().slice(0, 10),
      is_custom: true,
    });
    setShowAddModal(false);
    setNewName('');
    setNewBrand('');
    setNewSize('500');
    setNewPrice('15000');
    setNewDensity('');
    setAddError('');
  }

  const renderEditBox = (ing: Ingredient) => (
    <div className="mt-3 p-3.5 sm:p-4 rounded-xl bg-[#FAF6F0] border border-[#B4691E]/40 space-y-3 max-w-lg">
      <p className="text-xs font-semibold text-[#2A1E17]">Edit Detail Bahan</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="sm:col-span-2">
          <label className="block text-[11px] text-[#6B574A] mb-1">Nama Bahan *</label>
          <input
            type="text"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] text-[#6B574A] mb-1">Kelompok Bahan</label>
          <select
            value={formCategory}
            onChange={(e) => setFormCategory(e.target.value as IngredientCategory)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs"
          >
            {CATEGORIES.filter((c) => c !== 'Semua').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-[#6B574A] mb-1">Merek / Nama Toko</label>
          <input
            type="text"
            value={formBrand}
            onChange={(e) => setFormBrand(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] text-[#6B574A] mb-1">Ukuran Kemasan</label>
          <input
            type="number"
            min="0.1"
            step="any"
            value={formSize}
            onChange={(e) => setFormSize(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[11px] text-[#6B574A] mb-1">Satuan</label>
          <select
            value={formUnit}
            onChange={(e) => setFormUnit(e.target.value as Unit)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-[#6B574A] mb-1">Harga Beli (Rp)</label>
          <input
            type="number"
            min="0"
            step="100"
            value={formPrice}
            onChange={(e) => setFormPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[11px] text-[#6B574A] mb-1">Berat per ml (g/ml, opsional)</label>
          <input
            type="number"
            min="0.1"
            step="0.01"
            value={formDensity}
            onChange={(e) => setFormDensity(e.target.value)}
            placeholder="Opsional"
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs font-mono tabular-nums"
          />
        </div>
      </div>
      {formError && <p className="text-xs text-[#B91C1C]">{formError}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => submitEdit(ing)}
          className="px-3.5 py-1.5 min-h-[36px] rounded-lg bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
        >
          Simpan Perubahan
        </button>
        <button
          type="button"
          onClick={() => setEditingId(null)}
          className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] bg-white text-xs font-medium text-[#2A1E17] cursor-pointer"
        >
          Batal
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Daftar Bahan, Harga &amp; Pengganti Hemat
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1 leading-relaxed">
            Tambah atau ubah harga bahan dan pilihan penggantinya sesuai toko di sekitar Anda. Tersimpan otomatis di perangkat ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5D9CA] max-w-full">
            <button
              type="button"
              onClick={() => setViewMode('ingredients')}
              className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'ingredients'
                  ? 'bg-[#2A1E17] text-white'
                  : 'text-[#6B574A] hover:text-[#2A1E17]'
              }`}
            >
              Daftar Bahan ({ingredients.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('alternatives')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'alternatives'
                  ? 'bg-[#2A1E17] text-white'
                  : 'text-[#6B574A] hover:text-[#2A1E17]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pengganti Hemat ({alternatives.length})</span>
            </button>
          </div>

          {viewMode === 'ingredients' ? (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Bahan Baru</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingAlt(null);
                setShowNewAltForm(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Pengganti Baru</span>
            </button>
          )}
        </div>
      </div>

      {viewMode === 'ingredients' ? (
        <>
          {/* Pencarian & Filter Kelompok */}
          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6B574A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari bahan kue, merek, atau kelompok..."
                  className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17] focus:outline-none focus:border-[#B4691E]"
                />
              </div>
              {overrideCount > 0 && (
                <button
                  type="button"
                  onClick={() => setOnlyOverridden((v) => !v)}
                  className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    onlyOverridden
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-[#FAF6F0] text-[#2A1E17] border-[#E5D9CA] hover:bg-[#F2EAE0]'
                  }`}
                >
                  Harga Toko Saya ({overrideCount})
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    category === c
                      ? 'bg-[#2A1E17] text-white'
                      : 'bg-[#FAF6F0] text-[#6B574A] hover:text-[#2A1E17] hover:bg-[#F2EAE0]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {deleteWarning && (
            <div className="bg-[#B91C1C]/5 border border-[#B91C1C]/30 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#B91C1C]">
              <span>{deleteWarning.msg}</span>
              <button
                type="button"
                onClick={() => setDeleteWarning(null)}
                className="font-semibold underline shrink-0 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Tampilan Kartu Mobile (Rapi di HP) */}
          <div className="md:hidden space-y-3">
            {filtered.map((ing) => {
              const eff = getEffectiveIngredient(ing, userPriceOverrides);
              const isEditing = editingId === ing.id;
              const isConfirmingDel = confirmDeleteId === ing.id;

              return (
                <div key={ing.id} className="bg-white border border-[#E5D9CA] rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#2A1E17]">
                        {ing.name}
                        {eff.isOverridden && (
                          <span className="ml-1.5 text-[11px] font-semibold text-[#15803D]">· Harga Saya</span>
                        )}
                      </div>
                      <div className="text-xs text-[#6B574A] mt-0.5">
                        {ing.category} · {eff.effectiveBrand}
                      </div>
                    </div>
                    <div className="text-right font-mono shrink-0">
                      <div className="text-sm font-semibold text-[#2A1E17] tabular-nums">
                        {formatIDR(eff.effectivePrice)}
                      </div>
                      <div className="text-[11px] text-[#6B574A] tabular-nums">
                        / {formatNumber(eff.effectivePackageSize)} {eff.effectivePackageUnit}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5D9CA]/60">
                    <span className="text-[11px] font-mono text-[#6B574A] tabular-nums">
                      {formatIDR(eff.pricePerPackageUnit)} / {eff.effectivePackageUnit}
                    </span>

                    {isConfirmingDel ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteIngredient(ing.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 min-h-[36px] rounded-lg bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] text-xs cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(ing)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] bg-[#FAF6F0] text-xs font-medium text-[#2A1E17] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {eff.isOverridden && (
                          <button
                            type="button"
                            onClick={() => onResetPersonalPrice(ing.id)}
                            title="Kembalikan ke harga awal"
                            className="p-2 min-h-[36px] rounded-lg border border-[#E5D9CA] text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {ingredients.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRequestDeleteIngredient(ing)}
                            title="Hapus bahan"
                            className="p-2 min-h-[36px] rounded-lg border border-[#E5D9CA] text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {isEditing && renderEditBox(ing)}
                </div>
              );
            })}
          </div>

          {/* Tabel Bahan Desktop */}
          <div className="hidden md:block bg-white border border-[#E5D9CA] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5D9CA] bg-[#FAF6F0]/70 text-xs text-[#6B574A]">
                    <th className="py-3.5 px-4 font-semibold">Nama Bahan &amp; Merek</th>
                    <th className="py-3.5 px-3 font-semibold">Kelompok</th>
                    <th className="py-3.5 px-3 font-semibold text-right">Kemasan</th>
                    <th className="py-3.5 px-3 font-semibold text-right">Harga Beli</th>
                    <th className="py-3.5 px-3 font-semibold text-right">Harga / Satuan</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5D9CA] text-sm">
                  {filtered.map((ing) => {
                    const eff = getEffectiveIngredient(ing, userPriceOverrides);
                    const isEditing = editingId === ing.id;
                    const isConfirmingDel = confirmDeleteId === ing.id;

                    return (
                      <tr key={ing.id} className="align-top hover:bg-[#FAF6F0]/40">
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#2A1E17]">
                            {ing.name}
                            {eff.isOverridden && (
                              <span className="ml-2 text-[11px] font-semibold text-[#15803D]">
                                · Harga Toko Saya
                              </span>
                            )}
                            {ing.is_custom && (
                              <span className="ml-2 text-[11px] font-semibold text-[#B4691E]">
                                · Tambahan Pribadi
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#6B574A] mt-0.5">
                            {eff.effectiveBrand} · Diperbarui {formatDateID(eff.updatedAt)}
                          </div>
                          {ing.density_g_per_ml && (
                            <div className="text-[11px] text-[#6B574A] mt-0.5 font-mono">
                              Berat cairan: {ing.density_g_per_ml} g/ml
                            </div>
                          )}

                          {isEditing && renderEditBox(ing)}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[#6B574A] whitespace-nowrap">{ing.category}</td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                          {formatNumber(eff.effectivePackageSize)} {eff.effectivePackageUnit}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#2A1E17] tabular-nums whitespace-nowrap">
                          {formatIDR(eff.effectivePrice)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-[#6B574A] tabular-nums whitespace-nowrap">
                          {formatIDR(eff.pricePerPackageUnit)}/{eff.effectivePackageUnit}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {isConfirmingDel ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteIngredient(ing.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] text-xs cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEdit(ing)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-medium text-[#2A1E17] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              {eff.isOverridden && (
                                <button
                                  type="button"
                                  onClick={() => onResetPersonalPrice(ing.id)}
                                  title="Kembalikan ke harga awal"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-medium text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {ingredients.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRequestDeleteIngredient(ing)}
                                  title="Hapus bahan"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* TAB PENGGANTI BAHAN HEMAT */
        <div className="space-y-5">
          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B574A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={altSearch}
                onChange={(e) => setAltSearch(e.target.value)}
                placeholder="Cari pengganti bahan atau bahan yang ingin diganti..."
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17] focus:outline-none focus:border-[#B4691E]"
              />
            </div>

            {(showNewAltForm || editingAlt) && (
              <SubstitutionForm
                key={editingAlt?.id ?? 'new-user-alt'}
                initial={editingAlt}
                ingredients={ingredients}
                onCancel={() => {
                  setShowNewAltForm(false);
                  setEditingAlt(null);
                }}
                onSave={(savedAlt) => {
                  if (editingAlt) {
                    onUpdateAlternative(savedAlt);
                  } else {
                    onAddAlternative(savedAlt);
                  }
                  setShowNewAltForm(false);
                  setEditingAlt(null);
                }}
              />
            )}

            {filteredAlternatives.length === 0 ? (
              <p className="text-xs text-[#6B574A] py-4 text-center">
                Belum ada pilihan pengganti bahan. Klik &ldquo;Tambah Pengganti Baru&rdquo; di atas untuk menambahkannya.
              </p>
            ) : (
              <div className="divide-y divide-[#E5D9CA]">
                {filteredAlternatives.map((alt) => {
                  const orig = ingredients.find((i) => i.id === alt.original_ingredient_id);
                  return (
                    <div key={alt.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#2A1E17] break-words">
                            {orig?.name ?? alt.original_ingredient_id} → {alt.label}
                          </p>
                          <p className="text-xs text-[#6B574A]">{alt.brand_or_type}</p>
                          <p className="text-xs text-[#2A1E17] bg-[#FAF6F0] rounded-lg px-2.5 py-1.5 inline-block">
                            Takaran: {alt.formula_description}
                          </p>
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
                            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-medium text-[#2A1E17] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAlternative(alt.id)}
                            aria-label={`Hapus pengganti ${alt.label}`}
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
            )}
          </div>
        </div>
      )}

      {/* Modal Tambah Bahan Baru */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5D9CA] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#2A1E17]">Tambah Bahan Baru</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-[#FAF6F0] text-[#6B574A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitNewIngredient} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#2A1E17] mb-1">Nama Bahan *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Kacang Almond Panggang"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#2A1E17] mb-1">Kelompok Bahan</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as IngredientCategory)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs"
                  >
                    {CATEGORIES.filter((c) => c !== 'Semua').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2A1E17] mb-1">Merek / Toko</label>
                  <input
                    type="text"
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    placeholder="Opsional"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#2A1E17] mb-1">Isi Kemasan *</label>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    required
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2A1E17] mb-1">Satuan *</label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value as Unit)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#2A1E17] mb-1">Harga Beli (Rp) *</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2A1E17] mb-1">Berat per ml (g/ml, opsional)</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.01"
                    value={newDensity}
                    onChange={(e) => setNewDensity(e.target.value)}
                    placeholder="Misal 0.92"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              {addError && <p className="text-xs text-[#B91C1C]">{addError}</p>}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] text-xs font-semibold text-[#2A1E17] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
                >
                  Simpan Bahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
