import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  Check,
  Clock,
  Edit3,
  Flame,
  Heart,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DifficultyLevel,
  Ingredient,
  IngredientAlternative,
  Recipe,
  RecipeCategory,
  Unit,
  UserPriceOverride,
} from '../types';
import {
  evaluateAlternativeForLine,
  getEffectiveIngredient,
  ResolvedRecipeSummary,
} from '../utils/calculations';
import { formatIDR, formatNumber } from '../utils/format';
import { RecipeVisual } from './RecipeVisual';
import { SubstitutionForm } from './SubstitutionForm';

interface RecipeDetailViewProps {
  recipe: Recipe;
  summary: ResolvedRecipeSummary;
  ingredients: Ingredient[];
  alternatives: IngredientAlternative[];
  userPriceOverrides: Record<string, UserPriceOverride>;
  activeSubstitutions: Record<string, string>;
  isFavorite: boolean;
  canDeleteRecipe: boolean;
  onBack: () => void;
  onToggleFavorite: (recipeId: string) => void;
  onOpenCalculator: (recipeId: string) => void;
  onSavePersonalPrice: (override: UserPriceOverride) => void;
  onResetPersonalPrice: (ingredientId: string) => void;
  onSelectAlternative: (recipeId: string, originalIngredientId: string, alternativeId: string | null) => void;
  onUpdateRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (recipeId: string) => void;
  onAddAlternative: (alt: IngredientAlternative) => void;
  onUpdateAlternative: (alt: IngredientAlternative) => void;
  onDeleteAlternative: (altId: string) => void;
}

const ALL_UNITS: Unit[] = ['gram', 'kg', 'ml', 'liter', 'butir', 'pcs', 'sdm', 'sdt'];

export function RecipeDetailView({
  recipe,
  summary,
  ingredients,
  alternatives,
  userPriceOverrides,
  activeSubstitutions,
  isFavorite,
  canDeleteRecipe,
  onBack,
  onToggleFavorite,
  onOpenCalculator,
  onSavePersonalPrice,
  onResetPersonalPrice,
  onSelectAlternative,
  onUpdateRecipe,
  onDeleteRecipe,
  onAddAlternative,
  onUpdateAlternative,
  onDeleteAlternative,
}: RecipeDetailViewProps) {
  const [editingIngredientId, setEditingIngredientId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editSize, setEditSize] = useState('');
  const [editUnit, setEditUnit] = useState<Unit>('gram');
  const [editBrand, setEditBrand] = useState('');
  const [editError, setEditError] = useState('');

  const [isEditingRecipe, setIsEditingRecipe] = useState(false);
  const [recipeDraft, setRecipeDraft] = useState<Recipe>(recipe);
  const [confirmDeleteRecipe, setConfirmDeleteRecipe] = useState(false);

  const [showAlternativesPanel, setShowAlternativesPanel] = useState(true);
  const [showNewAltForm, setShowNewAltForm] = useState(false);
  const [editingAlt, setEditingAlt] = useState<IngredientAlternative | null>(null);

  const ingMap = useMemo(() => new Map(ingredients.map((i) => [i.id, i])), [ingredients]);

  const ingredientAlternativesList = useMemo(() => {
    return recipe.ingredients
      .map((item) => {
        const origIng = ingMap.get(item.ingredient_id);
        const matchingAlts = alternatives.filter(
          (alt) => alt.original_ingredient_id === item.ingredient_id
        );
        if (!origIng || matchingAlts.length === 0) return null;

        const comparisons = matchingAlts
          .map((alt) => evaluateAlternativeForLine(item, alt, ingredients, userPriceOverrides))
          .filter((c): c is NonNullable<typeof c> => c !== null);

        const activeAltId = activeSubstitutions[`${recipe.id}::${item.ingredient_id}`] ?? null;
        return {
          item,
          origIng,
          comparisons,
          activeAltId,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [recipe, alternatives, ingredients, userPriceOverrides, activeSubstitutions, ingMap]);

  function startInlineEdit(ingredientId: string) {
    const ing = ingMap.get(ingredientId);
    if (!ing) return;
    const eff = getEffectiveIngredient(ing, userPriceOverrides);
    setEditingIngredientId(ingredientId);
    setEditPrice(String(eff.effectivePrice));
    setEditSize(String(eff.effectivePackageSize));
    setEditUnit(eff.effectivePackageUnit);
    setEditBrand(eff.effectiveBrand);
    setEditError('');
  }

  function handleSaveInline(ingredientId: string) {
    const priceNum = Number(editPrice);
    const sizeNum = Number(editSize);
    if (!Number.isFinite(sizeNum) || sizeNum <= 0) {
      setEditError('Ukuran kemasan harus lebih dari 0.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setEditError('Harga tidak boleh negatif.');
      return;
    }
    onSavePersonalPrice({
      ingredient_id: ingredientId,
      brand: editBrand.trim() || 'Merek Toko Saya',
      package_size: sizeNum,
      package_unit: editUnit,
      custom_price: priceNum,
      updated_at: new Date().toISOString().slice(0, 10),
    });
    setEditingIngredientId(null);
  }

  function startEditRecipe() {
    setRecipeDraft(recipe);
    setConfirmDeleteRecipe(false);
    setIsEditingRecipe(true);
  }

  function handleSaveRecipeDraft(e: React.FormEvent) {
    e.preventDefault();
    onUpdateRecipe(recipeDraft);
    setIsEditingRecipe(false);
  }

  return (
    <div className="space-y-6">
      {/* Bar Navigasi Kembali & Aksi */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl border border-[#E5D9CA] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => (isEditingRecipe ? setIsEditingRecipe(false) : startEditRecipe())}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer ${
              isEditingRecipe
                ? 'bg-[#2A1E17] border-[#2A1E17] text-white'
                : 'bg-white border-[#E5D9CA] text-[#2A1E17] hover:bg-[#FAF6F0]'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>{isEditingRecipe ? 'Tutup Edit' : 'Edit Resep'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(recipe.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer ${
              isFavorite
                ? 'bg-[#B91C1C]/10 border-[#B91C1C]/30 text-[#B91C1C]'
                : 'bg-white border-[#E5D9CA] text-[#2A1E17] hover:bg-[#FAF6F0]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            <span>{isFavLabel(isFavorite)}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-[#E5D9CA] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCalculator(recipe.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>Hitung Modal &amp; Jual</span>
          </button>
        </div>
      </div>

      {/* Form Edit Resep Langsung */}
      {isEditingRecipe && (
        <form
          onSubmit={handleSaveRecipeDraft}
          className="no-print bg-white border border-[#B4691E] rounded-2xl p-4 sm:p-6 space-y-5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#2A1E17]">Edit Resep: {recipeDraft.name}</h2>
              <p className="text-xs text-[#6B574A]">
                Perubahan otomatis tersimpan khusus di perangkat Anda.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {canDeleteRecipe && !confirmDeleteRecipe && (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteRecipe(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-xl border border-[#B91C1C]/30 text-xs font-semibold text-[#B91C1C] hover:bg-[#B91C1C]/5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Resep</span>
                </button>
              )}
              {confirmDeleteRecipe && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDeleteRecipe(recipe.id)}
                    className="px-3 py-2 min-h-[40px] rounded-xl bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteRecipe(false)}
                    className="px-3 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] text-xs cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Resep</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[#6B574A] mb-1">Nama Kue *</label>
              <input
                type="text"
                required
                value={recipeDraft.name}
                onChange={(e) => setRecipeDraft({ ...recipeDraft, name: e.target.value })}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-[#6B574A] mb-1">Kelompok Kue</label>
              <select
                value={recipeDraft.category}
                onChange={(e) => setRecipeDraft({ ...recipeDraft, category: e.target.value as RecipeCategory })}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              >
                <option value="Kue Klasik Lebaran">Kue Klasik Lebaran</option>
                <option value="Kue Favorit dan Variasi Rasa">Kue Favorit dan Variasi Rasa</option>
                <option value="Kue Variasi dan Peluang Jualan">Kue Variasi dan Peluang Jualan</option>
              </select>
            </div>
            <div>
              <label className="block text-[#6B574A] mb-1">Tingkat Kesulitan</label>
              <select
                value={recipeDraft.difficulty}
                onChange={(e) => setRecipeDraft({ ...recipeDraft, difficulty: e.target.value as DifficultyLevel })}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              >
                <option value="Mudah">Mudah</option>
                <option value="Menengah">Menengah</option>
                <option value="Mahir">Mahir</option>
              </select>
            </div>

            <div>
              <label className="block text-[#6B574A] mb-1">Hasil 1× Adonan (Toples)</label>
              <input
                type="number"
                min="1"
                value={recipeDraft.yield_count}
                onChange={(e) =>
                  setRecipeDraft({ ...recipeDraft, yield_count: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[#6B574A] mb-1">Berat / Toples (gram)</label>
              <input
                type="number"
                min="50"
                value={recipeDraft.yield_weight}
                onChange={(e) =>
                  setRecipeDraft({ ...recipeDraft, yield_weight: Math.max(1, Number(e.target.value) || 100) })
                }
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[#6B574A] mb-1">Suhu Oven</label>
              <input
                type="text"
                value={recipeDraft.oven_temperature}
                onChange={(e) => setRecipeDraft({ ...recipeDraft, oven_temperature: e.target.value })}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>
            <div>
              <label className="block text-[#6B574A] mb-1">Ukuran Toples</label>
              <input
                type="text"
                value={recipeDraft.jar_size}
                onChange={(e) => setRecipeDraft({ ...recipeDraft, jar_size: e.target.value })}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-[#6B574A] mb-1">Keterangan Kue</label>
              <textarea
                rows={2}
                value={recipeDraft.description}
                onChange={(e) => setRecipeDraft({ ...recipeDraft, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#E5D9CA]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#2A1E17]">Daftar Takaran Bahan</h3>
              <button
                type="button"
                onClick={() =>
                  setRecipeDraft({
                    ...recipeDraft,
                    ingredients: [
                      ...recipeDraft.ingredients,
                      {
                        id: `ri-${Date.now()}`,
                        ingredient_id: ingredients[0]?.id ?? '',
                        quantity: 100,
                        unit: 'gram',
                      },
                    ],
                  })
                }
                className="text-xs font-semibold text-[#B4691E] hover:underline cursor-pointer"
              >
                + Tambah Baris Bahan
              </button>
            </div>

            <div className="space-y-2">
              {recipeDraft.ingredients.map((line, idx) => (
                <div key={line.id} className="grid grid-cols-12 gap-2 items-center">
                  <select
                    value={line.ingredient_id}
                    onChange={(e) => {
                      const next = [...recipeDraft.ingredients];
                      next[idx] = { ...line, ingredient_id: e.target.value };
                      setRecipeDraft({ ...recipeDraft, ingredients: next });
                    }}
                    className="col-span-12 sm:col-span-5 px-2.5 py-2 min-h-[38px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA]"
                  >
                    {ingredients.map((ing) => (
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
                      const next = [...recipeDraft.ingredients];
                      next[idx] = { ...line, quantity: Math.max(0, Number(e.target.value) || 0) };
                      setRecipeDraft({ ...recipeDraft, ingredients: next });
                    }}
                    className="col-span-4 sm:col-span-2 px-2.5 py-2 min-h-[38px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
                  />
                  <select
                    value={line.unit}
                    onChange={(e) => {
                      const next = [...recipeDraft.ingredients];
                      next[idx] = { ...line, unit: e.target.value as Unit };
                      setRecipeDraft({ ...recipeDraft, ingredients: next });
                    }}
                    className="col-span-4 sm:col-span-2 px-2 py-2 min-h-[38px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA]"
                  >
                    {ALL_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={line.notes ?? ''}
                    onChange={(e) => {
                      const next = [...recipeDraft.ingredients];
                      next[idx] = { ...line, notes: e.target.value };
                      setRecipeDraft({ ...recipeDraft, ingredients: next });
                    }}
                    placeholder="Catatan (opsional)"
                    className="col-span-3 sm:col-span-2 px-2.5 py-2 min-h-[38px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setRecipeDraft({
                        ...recipeDraft,
                        ingredients: recipeDraft.ingredients.filter((_, i) => i !== idx),
                      })
                    }
                    className="col-span-1 p-1.5 text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                    title="Hapus baris"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#E5D9CA]">
            <div>
              <label className="block font-semibold text-[#2A1E17] mb-1">
                Persiapan Bahan (1 baris = 1 poin)
              </label>
              <textarea
                rows={4}
                value={recipeDraft.prep_checklist.join('\n')}
                onChange={(e) =>
                  setRecipeDraft({
                    ...recipeDraft,
                    prep_checklist: e.target.value.split('\n').filter((s) => s.trim().length > 0),
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] leading-relaxed"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#2A1E17] mb-1">
                Cara Membuat (1 baris = 1 langkah)
              </label>
              <textarea
                rows={4}
                value={recipeDraft.instructions.join('\n')}
                onChange={(e) =>
                  setRecipeDraft({
                    ...recipeDraft,
                    instructions: e.target.value.split('\n').filter((s) => s.trim().length > 0),
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] leading-relaxed"
              />
            </div>
          </div>
        </form>
      )}

      {/* Header Resep */}
      <section className="bg-white border border-[#E5D9CA] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <RecipeVisual recipe={recipe} className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-full min-h-[220px]" />

        <div className="lg:col-span-7 p-5 sm:p-6 lg:p-8 flex flex-col justify-between space-y-5 min-w-0">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B574A]">
              <span>{recipe.category}</span>
              <span aria-hidden="true">·</span>
              <span>Tingkat: {recipe.difficulty}</span>
            </div>

            <h1 className="text-2xl lg:text-3xl font-semibold text-[#2A1E17]">{recipe.name}</h1>
            <p className="text-sm text-[#6B574A] leading-relaxed">{recipe.description}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E5D9CA]">
            <div className="min-w-0">
              <p className="text-[11px] text-[#6B574A] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Waktu Buat</span>
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#2A1E17] tabular-nums">
                {recipe.preparation_time + recipe.baking_time} menit
              </p>
              <p className="text-[11px] text-[#6B574A] tabular-nums">
                Siap {recipe.preparation_time}m · Oven {recipe.baking_time}m
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-[#6B574A] flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span>Suhu Oven</span>
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#2A1E17]">{recipe.oven_temperature}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-[#6B574A]">Hasil 1× Adonan</p>
              <p className="mt-0.5 text-sm font-semibold text-[#2A1E17] tabular-nums">
                {recipe.yield_count} toples
              </p>
              <p className="text-[11px] text-[#6B574A] tabular-nums">
                @ {recipe.yield_weight} g ({recipe.jar_size})
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-[#6B574A]">Modal / Toples</p>
              <p className="mt-0.5 text-base font-mono font-semibold text-[#B4691E] tabular-nums">
                {formatIDR(summary.estimatedHppPerJar)}
              </p>
              <p className="text-[11px] text-[#6B574A] tabular-nums">
                Bahan: {formatIDR(summary.ingredientCostPerJar)}/toples
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan Penghematan jika ada pengganti aktif */}
      {summary.activeSubstitutionLabels.length > 0 && (
        <section className="bg-[#15803D]/5 border border-[#15803D]/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-semibold text-[#15803D]">
              Pengganti Bahan Dipakai ({summary.activeSubstitutionLabels.length})
            </p>
            <p className="text-xs text-[#2A1E17] break-words">
              {summary.activeSubstitutionLabels.join(' · ')}
            </p>
          </div>
          <div className="text-sm font-mono font-semibold text-[#15803D] tabular-nums shrink-0">
            {summary.savingsFromSubstitutions >= 0
              ? `Hemat ${formatIDR(summary.savingsFromSubstitutions)} / adonan`
              : `Selisih +${formatIDR(Math.abs(summary.savingsFromSubstitutions))} / adonan`}
          </div>
        </section>
      )}

      {/* Daftar Bahan & Edit Harga Inline */}
      <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#2A1E17]">Daftar Bahan &amp; Biaya (1× Adonan)</h2>
            <p className="text-xs text-[#6B574A] mt-0.5">
              Klik &ldquo;Ubah Harga&rdquo; untuk menyesuaikan harga belanja di toko Anda.
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <p className="text-xs text-[#6B574A]">Total Biaya Bahan 1× Adonan</p>
            <p className="text-lg font-mono font-semibold text-[#2A1E17] tabular-nums">
              {formatIDR(summary.totalIngredientCostBatch)}
            </p>
          </div>
        </div>

        {/* Tampilan Kartu Mobile (Mudah dibaca di HP) */}
        <div className="md:hidden divide-y divide-[#E5D9CA] border border-[#E5D9CA] rounded-xl">
          {summary.lines.map((line) => {
            const isEditing = editingIngredientId === line.ingredientId;
            return (
              <div key={line.lineId} className="p-3.5 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#2A1E17]">
                      {line.ingredientName}
                      {line.isSubstituted && (
                        <span className="block text-[11px] font-medium text-[#B4691E]">
                          Pengganti: {line.substitutionLabel}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6B574A]">
                      {line.brand}
                      {line.isOverridden && <span className="ml-1.5 text-[#15803D] font-medium">· Harga Toko Saya</span>}
                    </div>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <div className="text-sm font-semibold text-[#2A1E17] tabular-nums">{formatIDR(line.cost)}</div>
                    <div className="text-[11px] text-[#6B574A] tabular-nums">
                      Takaran: {formatNumber(line.quantity, 1)} {line.unit}
                    </div>
                  </div>
                </div>

                {line.notes && <div className="text-[11px] text-[#6B574A]">Catatan: {line.notes}</div>}
                {line.conversionError && (
                  <div className="text-[11px] text-[#B91C1C] flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{line.conversionError}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-[#6B574A] font-mono tabular-nums">
                    Beli: {formatIDR(line.effectivePackagePrice)} / {formatNumber(line.effectivePackageSize)} {line.effectivePackageUnit}
                  </span>
                  <button
                    type="button"
                    onClick={() => startInlineEdit(line.ingredientId)}
                    className="no-print inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] bg-[#FAF6F0] text-xs font-medium text-[#2A1E17] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Ubah Harga</span>
                  </button>
                </div>

                {isEditing && (
                  <InlinePriceEditor
                    line={line}
                    editBrand={editBrand}
                    editSize={editSize}
                    editUnit={editUnit}
                    editPrice={editPrice}
                    editError={editError}
                    setEditBrand={setEditBrand}
                    setEditSize={setEditSize}
                    setEditUnit={setEditUnit}
                    setEditPrice={setEditPrice}
                    onSave={() => handleSaveInline(line.ingredientId)}
                    onCancel={() => setEditingIngredientId(null)}
                    onReset={() => {
                      onResetPersonalPrice(line.ingredientId);
                      setEditingIngredientId(null);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Tampilan Tabel Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5D9CA] text-xs text-[#6B574A]">
                <th className="py-3 pr-4 font-semibold">Bahan</th>
                <th className="py-3 px-3 font-semibold text-right">Takaran</th>
                <th className="py-3 px-3 font-semibold text-right">Kemasan &amp; Harga Beli</th>
                <th className="py-3 px-3 font-semibold text-right">Harga / Satuan</th>
                <th className="py-3 px-3 font-semibold text-right">Biaya di Adonan</th>
                <th className="no-print py-3 pl-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5D9CA] text-sm">
              {summary.lines.map((line) => {
                const isEditing = editingIngredientId === line.ingredientId;
                return (
                  <tr key={line.lineId} className="align-top">
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-[#2A1E17]">
                        {line.ingredientName}
                        {line.isSubstituted && (
                          <span className="ml-2 text-[11px] font-semibold text-[#B4691E]">
                            (Pengganti: {line.substitutionLabel})
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#6B574A]">
                        {line.brand}
                        {line.isOverridden && (
                          <span className="ml-2 text-[#15803D] font-medium">· Harga Toko Saya</span>
                        )}
                      </div>
                      {line.notes && (
                        <div className="text-[11px] text-[#6B574A] mt-0.5">Catatan: {line.notes}</div>
                      )}
                      {line.conversionError && (
                        <div className="text-[11px] text-[#B91C1C] mt-1 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>{line.conversionError}</span>
                        </div>
                      )}
                      {line.conversionNote && (
                        <div className="text-[11px] text-[#6B574A] mt-0.5">{line.conversionNote}</div>
                      )}

                      {isEditing && (
                        <InlinePriceEditor
                          line={line}
                          editBrand={editBrand}
                          editSize={editSize}
                          editUnit={editUnit}
                          editPrice={editPrice}
                          editError={editError}
                          setEditBrand={setEditBrand}
                          setEditSize={setEditSize}
                          setEditUnit={setEditUnit}
                          setEditPrice={setEditPrice}
                          onSave={() => handleSaveInline(line.ingredientId)}
                          onCancel={() => setEditingIngredientId(null)}
                          onReset={() => {
                            onResetPersonalPrice(line.ingredientId);
                            setEditingIngredientId(null);
                          }}
                        />
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {formatNumber(line.quantity, 1)} {line.unit}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-[#6B574A] tabular-nums whitespace-nowrap">
                      <div>{formatIDR(line.effectivePackagePrice)}</div>
                      <div>
                        / {formatNumber(line.effectivePackageSize)} {line.effectivePackageUnit}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-[#6B574A] tabular-nums whitespace-nowrap">
                      {formatIDR(line.pricePerPackageUnit)}/{line.effectivePackageUnit}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#2A1E17] tabular-nums whitespace-nowrap">
                      {formatIDR(line.cost)}
                    </td>
                    <td className="no-print py-3.5 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => startInlineEdit(line.ingredientId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-medium text-[#2A1E17] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Ubah Harga</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pilihan Pengganti Bahan Lebih Hemat */}
      <section className="no-print bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#2A1E17] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#B4691E] shrink-0" />
              <span>Pilihan Pengganti Bahan Lebih Hemat</span>
            </h2>
            <p className="text-xs text-[#6B574A] mt-0.5">
              Tambah atau ubah pengganti bahan langsung di sini untuk melihat selisih biaya dan pengaruh ke rasa kue.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingAlt(null);
                setShowNewAltForm(true);
                setShowAlternativesPanel(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Pengganti Bahan</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAlternativesPanel((v) => !v)}
              className="px-2.5 py-2 text-xs font-semibold text-[#B4691E] cursor-pointer"
            >
              {showAlternativesPanel ? 'Tutup' : 'Tampilkan'}
            </button>
          </div>
        </div>

        {(showNewAltForm || editingAlt) && (
          <SubstitutionForm
            key={editingAlt?.id ?? 'recipe-new-alt'}
            initial={editingAlt}
            ingredients={ingredients}
            defaultOriginalId={recipe.ingredients[0]?.ingredient_id}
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

        {showAlternativesPanel && (
          ingredientAlternativesList.length === 0 ? (
            <p className="text-xs text-[#6B574A] py-2">
              Belum ada pilihan pengganti untuk bahan di resep ini. Klik &ldquo;Tambah Pengganti Bahan&rdquo; di atas untuk membuatnya.
            </p>
          ) : (
            <div className="space-y-6">
              {ingredientAlternativesList.map(({ item, origIng, comparisons, activeAltId }) => (
                <div key={item.id} className="pt-4 border-t border-[#E5D9CA] first:pt-0 first:border-t-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#2A1E17]">
                      Pengganti untuk: {origIng.name} ({formatNumber(item.quantity, 1)} {item.unit})
                    </h3>
                    {activeAltId && (
                      <button
                        type="button"
                        onClick={() => onSelectAlternative(recipe.id, item.ingredient_id, null)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B574A] hover:text-[#2A1E17] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Kembali ke Bahan Asli</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {comparisons.map((comp) => {
                      const isActive = activeAltId === comp.alternative.id;
                      const isSaving = comp.savings > 0;
                      return (
                        <div
                          key={comp.alternative.id}
                          className={`p-4 rounded-xl border transition-colors flex flex-col justify-between space-y-3 min-w-0 ${
                            isActive
                              ? 'bg-[#FAF6F0] border-[#B4691E]'
                              : 'bg-white border-[#E5D9CA]'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#2A1E17] break-words">
                                  {comp.alternative.label}
                                </p>
                                <p className="text-xs text-[#6B574A]">
                                  {comp.alternative.brand_or_type}
                                </p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowNewAltForm(false);
                                    setEditingAlt(comp.alternative);
                                  }}
                                  aria-label={`Edit pengganti ${comp.alternative.label}`}
                                  className="p-1.5 rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-[#6B574A] hover:text-[#2A1E17] cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteAlternative(comp.alternative.id)}
                                  aria-label={`Hapus pengganti ${comp.alternative.label}`}
                                  className="p-1.5 rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <p className="text-xs text-[#2A1E17] bg-[#F2EAE0]/70 rounded-lg px-2.5 py-1.5">
                              Takaran: {comp.alternative.formula_description}
                            </p>

                            <div className="text-xs text-[#6B574A] space-y-1">
                              <p>Rasa: {comp.alternative.taste_notes}</p>
                              <p>Tekstur: {comp.alternative.texture_notes}</p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-[#E5D9CA] flex flex-wrap items-center justify-between gap-3">
                            <div className="text-xs font-mono tabular-nums">
                              <div className="text-[#2A1E17] font-semibold">
                                Biaya: {formatIDR(comp.alternativeCost)}
                                <span className="text-[#6B574A] font-normal ml-1">
                                  (asli {formatIDR(comp.originalCost)})
                                </span>
                              </div>
                              <div className={isSaving ? 'text-[#15803D] font-semibold' : 'text-[#B45309]'}>
                                {isSaving
                                  ? `Hemat ${formatIDR(comp.savings)} / adonan`
                                  : `Selisih +${formatIDR(Math.abs(comp.savings))} / adonan`}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                onSelectAlternative(
                                  recipe.id,
                                  item.ingredient_id,
                                  isActive ? null : comp.alternative.id
                                )
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                                isActive
                                  ? 'bg-[#15803D] text-white'
                                  : 'bg-[#B4691E] hover:bg-[#935214] text-white'
                              }`}
                            >
                              {isActive && <Check className="w-3.5 h-3.5" />}
                              <span>{isActive ? 'Sedang Dipakai' : 'Pakai Pengganti Ini'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </section>

      {/* Instruksi Pembuatan, Persiapan & Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border border-[#E5D9CA] rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[#2A1E17]">Persiapan Bahan</h2>
            <ul className="mt-3 space-y-2">
              {recipe.prep_checklist.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#2A1E17]">
                  <span className="w-5 h-5 rounded-full bg-[#F2EAE0] text-[#2A1E17] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-[#E5D9CA]">
            <h2 className="text-lg font-semibold text-[#2A1E17]">Cara Membuat</h2>
            <ol className="mt-3 space-y-3">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-[#2A1E17]">
                  <span className="w-6 h-6 rounded-lg bg-[#B4691E]/15 text-[#B4691E] text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="space-y-4">
          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#2A1E17]">Tips Supaya Berhasil</h3>
            <ul className="space-y-2 text-xs text-[#6B574A] leading-relaxed list-disc pl-4">
              {recipe.tips.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#B91C1C]">Hal yang Perlu Dihindari</h3>
            <ul className="space-y-2 text-xs text-[#6B574A] leading-relaxed list-disc pl-4">
              {recipe.common_mistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#2A1E17]">Penyimpanan &amp; Daya Tahan</h3>
            <p className="text-xs text-[#6B574A] leading-relaxed">{recipe.storage_notes}</p>
            <p className="text-xs font-medium text-[#2A1E17] pt-1">
              Tahan hingga: {recipe.shelf_life_estimate}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function InlinePriceEditor({
  line,
  editBrand,
  editSize,
  editUnit,
  editPrice,
  editError,
  setEditBrand,
  setEditSize,
  setEditUnit,
  setEditPrice,
  onSave,
  onCancel,
  onReset,
}: {
  line: { ingredientName: string; isOverridden: boolean };
  editBrand: string;
  editSize: string;
  editUnit: Unit;
  editPrice: string;
  editError: string;
  setEditBrand: (v: string) => void;
  setEditSize: (v: string) => void;
  setEditUnit: (v: Unit) => void;
  setEditPrice: (v: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onReset: () => void;
}) {
  return (
    <div className="no-print mt-3 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] space-y-3 max-w-md">
      <p className="text-xs font-semibold text-[#2A1E17]">
        Ubah Harga Toko — {line.ingredientName}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="col-span-2">
          <label className="block text-[11px] text-[#6B574A] mb-1">Merek / Nama Toko</label>
          <input
            type="text"
            value={editBrand}
            onChange={(e) => setEditBrand(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] text-[#6B574A] mb-1">Isi Kemasan</label>
          <input
            type="number"
            min="0.1"
            step="any"
            value={editSize}
            onChange={(e) => setEditSize(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[11px] text-[#6B574A] mb-1">Satuan</label>
          <select
            value={editUnit}
            onChange={(e) => setEditUnit(e.target.value as Unit)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs"
          >
            {ALL_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-[11px] text-[#6B574A] mb-1">Harga Beli (Rp)</label>
          <input
            type="number"
            min="0"
            step="100"
            value={editPrice}
            onChange={(e) => setEditPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5D9CA] text-xs font-mono tabular-nums"
          />
        </div>
      </div>
      {editError && <p className="text-xs text-[#B91C1C]">{editError}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onSave}
          className="px-3 py-1.5 min-h-[36px] rounded-lg bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
        >
          Simpan Harga
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] bg-white text-xs font-medium text-[#2A1E17] cursor-pointer"
        >
          Batal
        </button>
        {line.isOverridden && (
          <button
            type="button"
            onClick={onReset}
            className="px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
          >
            Kembalikan Harga Awal
          </button>
        )}
      </div>
    </div>
  );
}

function isFavLabel(isFav: boolean): string {
  return isFav ? 'Disimpan di Favorit' : 'Favoritkan';
}
