import { useMemo, useState } from 'react';
import { Heart, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import {
  DifficultyLevel,
  Ingredient,
  Recipe,
  RecipeCategory,
  RecipeIngredientItem,
  Unit,
} from '../types';
import { ResolvedRecipeSummary } from '../utils/calculations';
import { formatIDR } from '../utils/format';
import { RecipeVisual } from './RecipeVisual';

interface RecipeCatalogViewProps {
  recipes: Recipe[];
  ingredients: Ingredient[];
  recipeSummaries: Record<string, ResolvedRecipeSummary>;
  favoriteRecipeIds: string[];
  onToggleFavorite: (recipeId: string) => void;
  onSelectRecipe: (recipeId: string) => void;
  onAddRecipe: (recipe: Recipe) => void;
}

type SortOption = 'default' | 'hpp-asc' | 'hpp-desc' | 'time-asc';

const UNITS: Unit[] = ['gram', 'kg', 'ml', 'liter', 'butir', 'pcs', 'sdm', 'sdt'];

export function RecipeCatalogView({
  recipes,
  ingredients,
  recipeSummaries,
  favoriteRecipeIds,
  onToggleFavorite,
  onSelectRecipe,
  onAddRecipe,
}: RecipeCatalogViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | RecipeCategory>('Semua');
  const [difficultyFilter, setDifficultyFilter] = useState<'Semua' | DifficultyLevel>('Semua');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [showAddModal, setShowAddModal] = useState(false);

  const categories: ('Semua' | RecipeCategory)[] = [
    'Semua',
    'Kue Klasik Lebaran',
    'Kue Favorit dan Variasi Rasa',
    'Kue Variasi dan Peluang Jualan',
  ];

  const difficulties: ('Semua' | DifficultyLevel)[] = ['Semua', 'Mudah', 'Menengah', 'Mahir'];

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = recipes.filter((r) => {
      if (onlyFavorites && !favoriteRecipeIds.includes(r.id)) return false;
      if (categoryFilter !== 'Semua' && r.category !== categoryFilter) return false;
      if (difficultyFilter !== 'Semua' && r.difficulty !== difficultyFilter) return false;
      if (q) {
        const matchName = r.name.toLowerCase().includes(q);
        const matchDesc = r.description.toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });

    if (sortBy === 'hpp-asc') {
      return [...list].sort(
        (a, b) =>
          (recipeSummaries[a.id]?.estimatedHppPerJar ?? 0) -
          (recipeSummaries[b.id]?.estimatedHppPerJar ?? 0)
      );
    }
    if (sortBy === 'hpp-desc') {
      return [...list].sort(
        (a, b) =>
          (recipeSummaries[b.id]?.estimatedHppPerJar ?? 0) -
          (recipeSummaries[a.id]?.estimatedHppPerJar ?? 0)
      );
    }
    if (sortBy === 'time-asc') {
      return [...list].sort(
        (a, b) => a.preparation_time + a.baking_time - (b.preparation_time + b.baking_time)
      );
    }
    return list;
  }, [recipes, search, categoryFilter, difficultyFilter, onlyFavorites, sortBy, favoriteRecipeIds, recipeSummaries]);

  return (
    <div className="space-y-6">
      {/* Header & Ringkasan */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Katalog Resep Kue Kering ({recipes.length} Resep)
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1 leading-relaxed">
            Perkiraan modal per toples langsung menyesuaikan harga bahan dan pengganti hemat di perangkat Anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[#6B574A] tabular-nums">
            Menampilkan <strong className="text-[#2A1E17]">{filteredRecipes.length}</strong> dari {recipes.length} resep
          </span>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Resep Baru</span>
          </button>
        </div>
      </div>

      {/* Filter & Pencarian */}
      <div className="bg-white border border-[#E5D9CA] rounded-2xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B574A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama resep (misal Nastar, Kastengel, Sagu)..."
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17] placeholder:text-[#6B574A]/70 focus:outline-none focus:border-[#B4691E]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6B574A]" />
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as 'Semua' | DifficultyLevel)}
                aria-label="Filter tingkat kesulitan"
                className="bg-transparent text-xs font-medium text-[#2A1E17] focus:outline-none cursor-pointer"
              >
                {difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d === 'Semua' ? 'Semua Kesulitan' : `Kesulitan: ${d}`}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Urutkan resep"
              className="px-3 py-2 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs font-medium text-[#2A1E17] focus:outline-none cursor-pointer"
            >
              <option value="default">Urutan Standar (1–{recipes.length})</option>
              <option value="hpp-asc">Modal Terendah</option>
              <option value="hpp-desc">Modal Tertinggi</option>
              <option value="time-asc">Waktu Tercepat</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                onlyFavorites
                  ? 'bg-[#B4691E] text-white border-[#B4691E]'
                  : 'bg-[#FAF6F0] text-[#2A1E17] border-[#E5D9CA] hover:bg-[#F2EAE0]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
              <span>Favorit ({favoriteRecipeIds.length})</span>
            </button>
          </div>
        </div>

        {/* Segmented Filter Kategori */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#2A1E17] text-white'
                  : 'bg-[#FAF6F0] text-[#6B574A] hover:text-[#2A1E17] hover:bg-[#F2EAE0]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Resep */}
      {filteredRecipes.length === 0 ? (
        <div className="bg-white border border-[#E5D9CA] rounded-2xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#2A1E17]">Tidak ada resep yang sesuai filter</p>
          <p className="text-xs text-[#6B574A]">Coba ubah kata kunci pencarian atau reset filter kategori dan favorit.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('Semua');
              setDifficultyFilter('Semua');
              setOnlyFavorites(false);
            }}
            className="px-4 py-2 min-h-[40px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredRecipes.map((recipe) => {
            const summary = recipeSummaries[recipe.id];
            const isFav = favoriteRecipeIds.includes(recipe.id);
            const totalMinutes = recipe.preparation_time + recipe.baking_time;

            return (
              <article
                key={recipe.id}
                className="bg-white border border-[#E5D9CA] rounded-2xl overflow-hidden flex flex-col transition-colors hover:border-[#B4691E]/60"
              >
                <div className="relative">
                  <RecipeVisual recipe={recipe} className="aspect-[4/3] w-full" />
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(recipe.id)}
                    aria-label={isFav ? `Hapus ${recipe.name} dari favorit` : `Simpan ${recipe.name} ke favorit`}
                    className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-[#E5D9CA] flex items-center justify-center text-[#2A1E17] transition-colors cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-[#B91C1C] text-[#B91C1C]' : 'text-[#6B574A]'}`} />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B574A]">
                      <span>{recipe.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{recipe.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{totalMinutes} mnt</span>
                    </div>

                    <h2 className="text-lg font-semibold text-[#2A1E17] leading-snug">{recipe.name}</h2>
                    <p className="text-xs text-[#6B574A] leading-relaxed line-clamp-2">{recipe.description}</p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#E5D9CA]">
                    <div className="flex items-center justify-between text-xs text-[#6B574A]">
                      <span>Hasil: {recipe.yield_count} toples (@ {recipe.yield_weight} g)</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 bg-[#FAF6F0] rounded-xl p-3">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#6B574A]">Modal / toples</p>
                        <p className="text-sm font-mono font-semibold text-[#2A1E17] tabular-nums break-words">
                          {summary ? formatIDR(summary.estimatedHppPerJar) : '-'}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#6B574A]">Saran Harga Jual</p>
                        <p className="text-sm font-mono font-semibold text-[#15803D] tabular-nums break-words">
                          {summary ? formatIDR(summary.estimatedSellingPrice) : '-'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectRecipe(recipe.id)}
                      className="w-full py-2.5 px-4 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Lihat &amp; Edit Resep
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showAddModal && (
        <AddRecipeModal
          ingredients={ingredients}
          onClose={() => setShowAddModal(false)}
          onCreate={(created) => {
            onAddRecipe(created);
            setShowAddModal(false);
            onSelectRecipe(created.id);
          }}
        />
      )}
    </div>
  );
}

function AddRecipeModal({
  ingredients,
  onClose,
  onCreate,
}: {
  ingredients: Ingredient[];
  onClose: () => void;
  onCreate: (recipe: Recipe) => void;
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<RecipeCategory>('Kue Favorit dan Variasi Rasa');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Mudah');
  const [description, setDescription] = useState('');
  const [yieldCount, setYieldCount] = useState('3');
  const [yieldWeight, setYieldWeight] = useState('450');
  const [ovenTemp, setOvenTemp] = useState('150°C');
  const [rows, setRows] = useState<RecipeIngredientItem[]>([
    {
      id: `ri-${Date.now()}`,
      ingredient_id: ingredients[0]?.id ?? 'ing-terigu-pro-rendah',
      quantity: 250,
      unit: 'gram',
    },
  ]);
  const [instructionsText, setInstructionsText] = useState(
    'Kocok bahan lemak dan gula hingga tercampur rata.\nMasukkan bahan kering bertahap dan aduk hingga kalis.\nBentuk adonan di atas loyang lalu panggang hingga matang.'
  );
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama resep wajib diisi.');
      return;
    }
    if (rows.length === 0) {
      setError('Tambahkan minimal 1 bahan baku.');
      return;
    }

    const id = `rec-custom-${Date.now()}`;
    onCreate({
      id,
      name: name.trim(),
      slug: id,
      description: description.trim() || 'Resep kue kering buatan pribadi untuk jualan PO Lebaran.',
      visual_theme: 'semprit',
      category,
      difficulty,
      preparation_time: 30,
      baking_time: 25,
      oven_temperature: ovenTemp.trim() || '150°C',
      yield_count: Math.max(1, Number(yieldCount) || 3),
      yield_weight: Math.max(50, Number(yieldWeight) || 450),
      jar_size: 'Toples 500 g',
      ingredients: rows,
      prep_checklist: ['Timbang seluruh bahan sesuai takaran.', 'Panaskan oven 10 menit sebelum memanggang.'],
      instructions: instructionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tips: ['Dinginkan kue di rak kawat sebelum masuk toples kedap udara.'],
      common_mistakes: ['Suhu oven terlalu panas membuat luar gosong sebelum dalam matang.'],
      storage_notes: 'Simpan di toples kedap udara dan tempat sejuk.',
      shelf_life_estimate: '3–4 minggu',
      validation_status: 'Teruji',
      default_packaging_cost_per_jar: 4500,
      default_ops_cost_per_batch: 13000,
      recommended_target_margin: 35,
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E5D9CA] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#2A1E17]">Tambah Resep Baru</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#FAF6F0] text-[#6B574A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#2A1E17] mb-1">Nama Resep *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Nastar Klepon Spesial"
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm"
              />
            </div>

            <div>
              <label className="block font-medium text-[#2A1E17] mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RecipeCategory)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              >
                <option value="Kue Klasik Lebaran">Kue Klasik Lebaran</option>
                <option value="Kue Favorit dan Variasi Rasa">Kue Favorit dan Variasi Rasa</option>
                <option value="Kue Variasi dan Peluang Jualan">Kue Variasi dan Peluang Jualan</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#2A1E17] mb-1">Tingkat Kesulitan</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              >
                <option value="Mudah">Mudah</option>
                <option value="Menengah">Menengah</option>
                <option value="Mahir">Mahir</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#2A1E17] mb-1">Hasil 1× Adonan (Toples)</label>
              <input
                type="number"
                min="1"
                value={yieldCount}
                onChange={(e) => setYieldCount(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block font-medium text-[#2A1E17] mb-1">Berat / Toples (g)</label>
              <input
                type="number"
                min="50"
                value={yieldWeight}
                onChange={(e) => setYieldWeight(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-medium text-[#2A1E17] mb-1">Suhu Oven</label>
              <input
                type="text"
                value={ovenTemp}
                onChange={(e) => setOvenTemp(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-medium text-[#2A1E17] mb-1">Deskripsi Singkat</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ceritakan keunggulan rasa atau target pembeli..."
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E5D9CA]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#2A1E17]">Komposisi Bahan</span>
              <button
                type="button"
                onClick={() =>
                  setRows([
                    ...rows,
                    {
                      id: `ri-${Date.now()}-${rows.length}`,
                      ingredient_id: ingredients[0]?.id ?? '',
                      quantity: 100,
                      unit: 'gram',
                    },
                  ])
                }
                className="text-xs font-semibold text-[#B4691E] hover:underline cursor-pointer"
              >
                + Tambah Bahan
              </button>
            </div>
            <div className="space-y-2">
              {rows.map((row, idx) => (
                <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                  <select
                    value={row.ingredient_id}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx] = { ...row, ingredient_id: e.target.value };
                      setRows(next);
                    }}
                    className="col-span-6 px-2.5 py-2 min-h-[38px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA]"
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
                    value={row.quantity}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx] = { ...row, quantity: Math.max(0, Number(e.target.value) || 0) };
                      setRows(next);
                    }}
                    className="col-span-2 px-2.5 py-2 min-h-[38px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
                  />
                  <select
                    value={row.unit}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx] = { ...row, unit: e.target.value as Unit };
                      setRows(next);
                    }}
                    className="col-span-3 px-2 py-2 min-h-[38px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA]"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setRows(rows.filter((_, i) => i !== idx))}
                      className="col-span-1 p-1.5 text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-[#E5D9CA]">
            <label className="block font-semibold text-[#2A1E17]">
              Langkah Pembuatan (1 baris = 1 langkah)
            </label>
            <textarea
              rows={4}
              value={instructionsText}
              onChange={(e) => setInstructionsText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] leading-relaxed"
            />
          </div>

          {error && <p className="text-xs text-[#B91C1C]">{error}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] text-xs font-semibold text-[#2A1E17] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
            >
              Simpan &amp; Buka Resep
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
