import { useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, Check, Info, Trash2, Wrench } from 'lucide-react';
import {
  DepreciationCostsPerBatch,
  Ingredient,
  IngredientAlternative,
  PackagingCostsPerJar,
  ProductionCostsPerBatch,
  Recipe,
  SavedCalculation,
  UserPriceOverride,
} from '../types';
import {
  calculateHppAndSimulation,
  evaluateAlternativeForLine,
  resolveRecipeSummary,
} from '../utils/calculations';
import { formatDateID, formatIDR, formatNumber, formatPercent } from '../utils/format';

interface HppCalculatorViewProps {
  recipes: Recipe[];
  ingredients: Ingredient[];
  alternatives: IngredientAlternative[];
  userPriceOverrides: Record<string, UserPriceOverride>;
  activeSubstitutions: Record<string, string>;
  savedCalculations: SavedCalculation[];
  linkedDepreciationPerBatch?: DepreciationCostsPerBatch;
  initialRecipeId: string;
  onSelectRecipeId: (id: string) => void;
  onSelectAlternative: (recipeId: string, origIngId: string, altId: string | null) => void;
  onSaveCalculation: (calc: SavedCalculation) => void;
  onDeleteCalculation: (calcId: string) => void;
  onOpenRecipeDetail: (recipeId: string) => void;
  onOpenEquipment: () => void;
}

export function HppCalculatorView({
  recipes,
  ingredients,
  alternatives,
  userPriceOverrides,
  activeSubstitutions,
  savedCalculations,
  linkedDepreciationPerBatch,
  initialRecipeId,
  onSelectRecipeId,
  onSelectAlternative,
  onSaveCalculation,
  onDeleteCalculation,
  onOpenRecipeDetail,
  onOpenEquipment,
}: HppCalculatorViewProps) {
  const selectedRecipe = useMemo(
    () => recipes.find((r) => r.id === initialRecipeId) ?? recipes[0],
    [recipes, initialRecipeId]
  );

  // Komponen B: Kemasan per toples
  const [packaging, setPackaging] = useState<PackagingCostsPerJar>({
    toples: 3500,
    stiker: 400,
    segel: 200,
    plastik: 150,
    kardus: 0,
    kartu_ucapan: 250,
  });

  // Komponen C: Biaya masak & tenaga per 1x adonan
  const [ops, setOps] = useState<ProductionCostsPerBatch>({
    listrik: 4000,
    gas: 3000,
    air: 500,
    tenaga_kerja: 5000,
    pendukung: 1500,
  });

  // Komponen D: Biaya pakai alat per 1x adonan
  const [depreciation, setDepreciation] = useState<DepreciationCostsPerBatch>(
    linkedDepreciationPerBatch ?? {
      oven: 3167,
      mixer: 1833,
      timbangan: 338,
      lainnya: 950,
    }
  );

  // Simulasi Harga Jual
  const [pricingMode, setPricingMode] = useState<'target-margin' | 'manual'>('target-margin');
  const [targetMargin, setTargetMargin] = useState<number>(
    selectedRecipe?.recommended_target_margin ?? 35
  );
  const [manualPrice, setManualPrice] = useState<number>(65000);

  // Simulasi Jumlah Pesanan
  const [productionPreset, setProductionPreset] = useState<number | 'custom'>(25);
  const [customJars, setCustomJars] = useState<number>(30);

  // Simpan Catatan Hitungan
  const [scenarioLabel, setScenarioLabel] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (selectedRecipe) {
      setTargetMargin(selectedRecipe.recommended_target_margin);
    }
  }, [selectedRecipe?.id]);

  const recipeSummary = useMemo(() => {
    if (!selectedRecipe) return null;
    return resolveRecipeSummary(
      selectedRecipe,
      ingredients,
      alternatives,
      userPriceOverrides,
      activeSubstitutions
    );
  }, [selectedRecipe, ingredients, alternatives, userPriceOverrides, activeSubstitutions]);

  const targetProductionJars =
    productionPreset === 'custom' ? Math.max(1, customJars) : productionPreset;

  const result = useMemo(() => {
    if (!selectedRecipe || !recipeSummary) return null;
    return calculateHppAndSimulation({
      recipe: selectedRecipe,
      ingredients,
      batchIngredientCost: recipeSummary.totalIngredientCostBatch,
      resolvedLines: recipeSummary.lines,
      packagingPerJar: packaging,
      productionPerBatch: ops,
      depreciationPerBatch: depreciation,
      pricingMode,
      manualSellingPrice: manualPrice,
      targetMarginPercent: targetMargin,
      targetProductionJars,
    });
  }, [
    selectedRecipe,
    recipeSummary,
    packaging,
    ops,
    depreciation,
    pricingMode,
    manualPrice,
    targetMargin,
    targetProductionJars,
  ]);

  const recipeAltOptions = useMemo(() => {
    if (!selectedRecipe) return [];
    const ingMap = new Map(ingredients.map((i) => [i.id, i]));
    return selectedRecipe.ingredients
      .map((item) => {
        const origIng = ingMap.get(item.ingredient_id);
        const matching = alternatives.filter((a) => a.original_ingredient_id === item.ingredient_id);
        if (!origIng || matching.length === 0) return null;
        return {
          item,
          origIng,
          activeAltId: activeSubstitutions[`${selectedRecipe.id}::${item.ingredient_id}`] ?? '',
          options: matching
            .map((a) => evaluateAlternativeForLine(item, a, ingredients, userPriceOverrides))
            .filter((x): x is NonNullable<typeof x> => x !== null),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [selectedRecipe, ingredients, alternatives, activeSubstitutions, userPriceOverrides]);

  if (!selectedRecipe || !recipeSummary || !result) {
    return (
      <div className="bg-white border border-[#E5D9CA] rounded-2xl p-8 text-center">
        <p className="text-sm text-[#6B574A]">Belum ada resep tersedia untuk dihitung.</p>
      </div>
    );
  }

  function applyLinkedDepreciation() {
    if (!linkedDepreciationPerBatch) return;
    setDepreciation(linkedDepreciationPerBatch);
  }

  function handleSaveScenario() {
    if (!selectedRecipe || !recipeSummary || !result) return;
    const defaultLabel = `${selectedRecipe.name} · ${result.batchesRequired}× adonan (${targetProductionJars} toples)`;
    const calc: SavedCalculation = {
      id: `calc-${Date.now()}`,
      label: scenarioLabel.trim() || defaultLabel,
      recipe_id: selectedRecipe.id,
      recipe_name: selectedRecipe.name,
      production_jars: targetProductionJars,
      batches_required: result.batchesRequired,
      ingredient_cost_total: result.simIngredientCost,
      packaging_cost_total: result.simPackagingCost,
      ops_cost_total: result.simOpsCost,
      depreciation_cost_total: result.simDepreciationCost,
      total_production_cost: result.simTotalCapital,
      hpp_per_jar: result.hppPerJar,
      selling_price_per_jar: result.activeSellingPrice,
      profit_per_jar: result.profitPerJar,
      margin_percent: result.marginPercent,
      markup_percent: result.markupPercent,
      total_revenue: result.simRevenue,
      total_profit: result.simProfit,
      active_substitutions_summary: recipeSummary.activeSubstitutionLabels,
      created_at: new Date().toISOString(),
    };
    onSaveCalculation(calc);
    setScenarioLabel('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  }

  const updateNum = (val: string) => {
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Hitung Modal &amp; Harga Jual (HPP)
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1 leading-relaxed">
            Hitung modal per toples, tentukan harga jual yang untung, dan cek kebutuhan belanja bahan Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenRecipeDetail(selectedRecipe.id)}
          className="px-4 py-2 min-h-[44px] rounded-xl border border-[#E5D9CA] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          Lihat Resep {selectedRecipe.name}
        </button>
      </div>

      {/* Pemilih Resep & Pengganti Bahan Cepat */}
      <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#2A1E17] mb-1.5">Pilih Resep Kue Kering</label>
            <select
              value={selectedRecipe.id}
              onChange={(e) => onSelectRecipeId(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm font-semibold text-[#2A1E17] focus:outline-none focus:border-[#B4691E] cursor-pointer"
            >
              {recipes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} (Jadi {r.yield_count} toples / 1× adonan)
                </option>
              ))}
            </select>
          </div>
          <div className="bg-[#FAF6F0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <span className="text-[#6B574A] block">Modal Bahan 1× Adonan ({selectedRecipe.yield_count} toples):</span>
              <div className="font-mono font-semibold text-base text-[#2A1E17] tabular-nums">
                {formatIDR(recipeSummary.totalIngredientCostBatch)}
              </div>
            </div>
            <div className="sm:text-right">
              <span className="text-[#6B574A] block">Modal Bahan / Toples:</span>
              <div className="font-mono font-semibold text-sm text-[#B4691E] tabular-nums">
                {formatIDR(recipeSummary.ingredientCostPerJar)}
              </div>
            </div>
          </div>
        </div>

        {/* Pilih Pengganti Bahan Hemat */}
        {recipeAltOptions.length > 0 && (
          <div className="pt-3 border-t border-[#E5D9CA] space-y-2">
            <p className="text-xs font-semibold text-[#2A1E17]">
              Coba Pengganti Bahan Lebih Hemat (Modal Langsung Berubah):
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recipeAltOptions.map(({ origIng, activeAltId, options }) => (
                <div key={origIng.id} className="space-y-1 min-w-0">
                  <label className="block text-[11px] text-[#6B574A]">
                    Pengganti {origIng.name}:
                  </label>
                  <select
                    value={activeAltId}
                    onChange={(e) =>
                      onSelectAlternative(
                        selectedRecipe.id,
                        origIng.id,
                        e.target.value ? e.target.value : null
                      )
                    }
                    className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] text-xs text-[#2A1E17]"
                  >
                    <option value="">Pakai Bahan Asli ({origIng.name})</option>
                    {options.map((opt) => (
                      <option key={opt.alternative.id} value={opt.alternative.id}>
                        {opt.alternative.label} ({opt.savings >= 0 ? `Hemat ${formatIDR(opt.savings)}` : `+${formatIDR(Math.abs(opt.savings))}`}/adonan)
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Grid Utama: Kiri Input Biaya (B, C, D) | Kanan Hasil Modal & Harga Jual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Input Biaya */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {/* B. Kemasan per Toples */}
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#2A1E17]">B. Biaya Kemasan (Per 1 Toples)</h2>
              <span className="font-mono text-sm font-semibold text-[#2A1E17] tabular-nums">
                {formatIDR(result.packagingPerJarTotal)}/toples
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ['toples', 'Toples'],
                  ['stiker', 'Stiker Label'],
                  ['segel', 'Segel / Lakban'],
                  ['plastik', 'Plastik / Silica'],
                  ['kardus', 'Kardus / Box'],
                  ['kartu_ucapan', 'Kartu Ucapan'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[11px] text-[#6B574A] mb-1">{label} (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={packaging[key]}
                    onChange={(e) => setPackaging({ ...packaging, [key]: updateNum(e.target.value) })}
                    className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] text-xs font-mono tabular-nums"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* C. Biaya Masak & Tenaga per 1x Adonan */}
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#2A1E17]">C. Biaya Masak &amp; Tenaga (Per 1× Adonan)</h2>
              <span className="font-mono text-sm font-semibold text-[#2A1E17] tabular-nums">
                {formatIDR(result.opsPerBatchTotal)}/adonan
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ['listrik', 'Listrik (Oven/Mixer)'],
                  ['gas', 'Gas Elpiji'],
                  ['air', 'Air & Cuci'],
                  ['tenaga_kerja', 'Upah Tenaga'],
                  ['pendukung', 'Biaya Lainnya'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[11px] text-[#6B574A] mb-1">{label} (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={ops[key]}
                    onChange={(e) => setOps({ ...ops, [key]: updateNum(e.target.value) })}
                    className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] text-xs font-mono tabular-nums"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* D. Biaya Pakai Alat per 1x Adonan */}
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#2A1E17]">D. Biaya Pakai Alat (Per 1× Adonan)</h2>
                <p className="text-[11px] text-[#6B574A] leading-relaxed">
                  Biaya perawatan/keausan alat per 1× bikin adonan, bukan harga beli alat baru.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {linkedDepreciationPerBatch && (
                  <button
                    type="button"
                    onClick={applyLinkedDepreciation}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#F2EAE0] hover:bg-[#E7DAC9] text-[11px] font-semibold text-[#2A1E17] cursor-pointer"
                  >
                    <Wrench className="w-3 h-3" />
                    <span>Ambil dari Daftar Alat</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenEquipment}
                  className="text-[11px] font-semibold text-[#B4691E] hover:underline cursor-pointer"
                >
                  Atur di Peralatan
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  ['oven', 'Oven'],
                  ['mixer', 'Mixer'],
                  ['timbangan', 'Timbangan'],
                  ['lainnya', 'Alat Lainnya'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[11px] text-[#6B574A] mb-1">{label} (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={depreciation[key]}
                    onChange={(e) =>
                      setDepreciation({ ...depreciation, [key]: updateNum(e.target.value) })
                    }
                    className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] text-xs font-mono tabular-nums"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Kolom Hasil Modal & Simulasi Harga Jual */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          {/* Ringkasan Modal Per Toples */}
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-4">
            <div>
              <p className="text-xs text-[#6B574A]">Modal Bersih per 1 Toples (HPP)</p>
              <p className="text-2xl sm:text-3xl font-mono font-semibold text-[#B4691E] tabular-nums mt-1">
                {formatIDR(result.hppPerJar)}
                <span className="text-xs sm:text-sm font-sans font-normal text-[#6B574A]"> / toples</span>
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#E5D9CA] text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#6B574A]">Bahan kue ({result.yieldPerBatch} toples / adonan)</span>
                <span className="font-mono tabular-nums text-[#2A1E17] shrink-0">
                  {formatIDR(recipeSummary.totalIngredientCostBatch)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6B574A]">Kemasan ({result.yieldPerBatch} × {formatIDR(result.packagingPerJarTotal)})</span>
                <span className="font-mono tabular-nums text-[#2A1E17] shrink-0">
                  {formatIDR(result.packagingPerJarTotal * result.yieldPerBatch)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6B574A]">Masak &amp; tenaga / adonan</span>
                <span className="font-mono tabular-nums text-[#2A1E17] shrink-0">
                  {formatIDR(result.opsPerBatchTotal)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#6B574A]">Pakai alat / adonan</span>
                <span className="font-mono tabular-nums text-[#2A1E17] shrink-0">
                  {formatIDR(result.depreciationPerBatchTotal)}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-[#E5D9CA] font-semibold">
                <span className="text-[#2A1E17]">Total Modal 1× Adonan</span>
                <span className="font-mono tabular-nums text-[#2A1E17] shrink-0">
                  {formatIDR(result.totalCostPerBatch)}
                </span>
              </div>
            </div>
          </section>

          {/* Atur Harga Jual */}
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#2A1E17]">Tentukan Harga Jual</h2>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2EAE0]">
              <button
                type="button"
                onClick={() => setPricingMode('target-margin')}
                className={`py-2 px-2 sm:px-3 min-h-[40px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                  pricingMode === 'target-margin'
                    ? 'bg-white text-[#2A1E17] shadow-xs'
                    : 'text-[#6B574A] hover:text-[#2A1E17]'
                }`}
              >
                Pilih Target Untung (%)
              </button>
              <button
                type="button"
                onClick={() => setPricingMode('manual')}
                className={`py-2 px-2 sm:px-3 min-h-[40px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                  pricingMode === 'manual'
                    ? 'bg-white text-[#2A1E17] shadow-xs'
                    : 'text-[#6B574A] hover:text-[#2A1E17]'
                }`}
              >
                Ketik Harga Sendiri
              </button>
            </div>

            {pricingMode === 'target-margin' ? (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label className="font-medium text-[#2A1E17]">Ingin Untung Berapa Persen?</label>
                    <span className="font-mono font-semibold text-[#B4691E] tabular-nums">
                      {targetMargin}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="70"
                    step="1"
                    value={targetMargin}
                    onChange={(e) => setTargetMargin(Number(e.target.value))}
                    className="w-full accent-[#B4691E] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#6B574A]">
                    <span>5%</span>
                    <span>Saran umum: 30% – 40%</span>
                    <span>70%</span>
                  </div>
                </div>

                <div className="bg-[#FAF6F0] rounded-xl p-3.5 space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                    <span className="text-[#6B574A]">Hitungan Harga Jual:</span>
                    <span className="font-mono font-semibold text-[#2A1E17] tabular-nums">
                      {formatIDR(result.sellingPriceRaw)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B574A]">Klik salah satu angka bulat di bawah ini untuk langsung dipakai:</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setManualPrice(result.sellingPriceRounded1k);
                        setPricingMode('manual');
                      }}
                      className="px-3 py-1.5 min-h-[36px] rounded-lg bg-white border border-[#E5D9CA] hover:border-[#B4691E] text-xs font-mono font-semibold text-[#2A1E17] cursor-pointer"
                    >
                      Pakai {formatIDR(result.sellingPriceRounded1k)}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setManualPrice(result.sellingPriceRounded5k);
                        setPricingMode('manual');
                      }}
                      className="px-3 py-1.5 min-h-[36px] rounded-lg bg-white border border-[#E5D9CA] hover:border-[#B4691E] text-xs font-mono font-semibold text-[#2A1E17] cursor-pointer"
                    >
                      Pakai {formatIDR(result.sellingPriceRounded5k)}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-[#2A1E17] mb-1">
                  Harga Jual per 1 Toples (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={manualPrice}
                  onChange={(e) => setManualPrice(updateNum(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-base font-mono font-semibold tabular-nums"
                />
              </div>
            )}

            {/* Untung, % dari Harga Jual vs % dari Modal */}
            <div className="pt-3 border-t border-[#E5D9CA] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left sm:text-center">
              <div className="bg-[#FAF6F0] rounded-xl p-3 flex sm:block items-center justify-between gap-2">
                <p className="text-[11px] text-[#6B574A]">Untung / Toples</p>
                <p
                  className={`text-sm font-mono font-semibold tabular-nums sm:mt-0.5 ${
                    result.profitPerJar >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
                  }`}
                >
                  {formatIDR(result.profitPerJar)}
                </p>
              </div>
              <div className="bg-[#FAF6F0] rounded-xl p-3 flex sm:block items-center justify-between gap-2">
                <p className="text-[11px] text-[#6B574A]">% dari Harga Jual</p>
                <p className="text-sm font-mono font-semibold text-[#2A1E17] tabular-nums sm:mt-0.5">
                  {formatPercent(result.marginPercent)}
                </p>
              </div>
              <div className="bg-[#FAF6F0] rounded-xl p-3 flex sm:block items-center justify-between gap-2">
                <p className="text-[11px] text-[#6B574A]">% dari Modal</p>
                <p className="text-sm font-mono font-semibold text-[#2A1E17] tabular-nums sm:mt-0.5">
                  {formatPercent(result.markupPercent)}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-[#6B574A] flex items-start gap-1.5 leading-relaxed">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <strong>% dari Harga Jual</strong> dihitung dari uang yang dibayar pembeli. <strong>% dari Modal</strong> dihitung dari total modal Anda.
              </span>
            </p>
          </section>
        </div>
      </div>

      {/* Hitung Kebutuhan Pesanan & Belanja */}
      <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#2A1E17]">Hitung Modal &amp; Belanja untuk Pesanan (PO)</h2>
            <p className="text-xs text-[#6B574A] mt-0.5 leading-relaxed">
              Pilih mau buat berapa toples. Sistem otomatis menghitung berapa kali harus bikin adonan dan daftar belanjanya.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[10, 25, 50, 100].map((qty) => (
              <button
                key={qty}
                type="button"
                onClick={() => setProductionPreset(qty)}
                className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold tabular-nums cursor-pointer ${
                  productionPreset === qty
                    ? 'bg-[#2A1E17] text-white'
                    : 'bg-[#FAF6F0] text-[#2A1E17] hover:bg-[#F2EAE0]'
                }`}
              >
                {qty} Toples
              </button>
            ))}
            <button
              type="button"
              onClick={() => setProductionPreset('custom')}
              className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer ${
                productionPreset === 'custom'
                  ? 'bg-[#2A1E17] text-white'
                  : 'bg-[#FAF6F0] text-[#2A1E17] hover:bg-[#F2EAE0]'
              }`}
            >
              Isi Sendiri
            </button>
            {productionPreset === 'custom' && (
              <input
                type="number"
                min="1"
                value={customJars}
                onChange={(e) => setCustomJars(Math.max(1, Number(e.target.value) || 1))}
                aria-label="Jumlah toples yang ingin dibuat"
                className="w-24 px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#B4691E] text-xs font-mono font-semibold tabular-nums"
              />
            )}
          </div>
        </div>

        {/* Kartu Ringkasan 5 Kolom — 1 kolom di HP agar angka rupiah tidak pernah keluar layar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-[#FAF6F0] rounded-xl p-4 min-w-0">
            <p className="text-xs text-[#6B574A]">Berapa Kali Adonan</p>
            <p className="text-lg sm:text-xl font-mono font-semibold text-[#2A1E17] tabular-nums mt-1 break-words">
              {result.batchesRequired}× Adonan
            </p>
            <p className="text-[11px] text-[#6B574A] mt-0.5 tabular-nums">
              Jadi {result.totalJarsProduced} toples
              {result.leftoverJars > 0 ? ` (lebih ${result.leftoverJars} toples)` : ''}
            </p>
          </div>
          <div className="bg-[#FAF6F0] rounded-xl p-4 min-w-0">
            <p className="text-xs text-[#6B574A]">Modal Bahan Kue</p>
            <p className="text-lg sm:text-xl font-mono font-semibold text-[#2A1E17] tabular-nums mt-1 break-words">
              {formatIDR(result.simIngredientCost)}
            </p>
            <p className="text-[11px] text-[#6B574A] mt-0.5">Untuk {result.batchesRequired}× adonan</p>
          </div>
          <div className="bg-[#FAF6F0] rounded-xl p-4 min-w-0">
            <p className="text-xs text-[#6B574A]">Kemasan + Masak + Alat</p>
            <p className="text-lg sm:text-xl font-mono font-semibold text-[#2A1E17] tabular-nums mt-1 break-words">
              {formatIDR(result.simPackagingCost + result.simOpsCost + result.simDepreciationCost)}
            </p>
            <p className="text-[11px] text-[#6B574A] mt-0.5">
              Kemasan saja: {formatIDR(result.simPackagingCost)}
            </p>
          </div>
          <div className="bg-[#FAF6F0] rounded-xl p-4 min-w-0">
            <p className="text-xs text-[#6B574A]">Total Modal Keseluruhan</p>
            <p className="text-lg sm:text-xl font-mono font-semibold text-[#B4691E] tabular-nums mt-1 break-words">
              {formatIDR(result.simTotalCapital)}
            </p>
            <p className="text-[11px] text-[#6B574A] mt-0.5">
              Total jual: {formatIDR(result.simRevenue)}
            </p>
          </div>
          <div className="bg-[#15803D]/10 border border-[#15803D]/25 rounded-xl p-4 min-w-0 sm:col-span-2 lg:col-span-1">
            <p className="text-xs text-[#15803D] font-medium">Perkiraan Untung Bersih</p>
            <p className="text-lg sm:text-xl font-mono font-semibold text-[#15803D] tabular-nums mt-1 break-words">
              {formatIDR(result.simProfit)}
            </p>
            <p className="text-[11px] text-[#15803D] mt-0.5">
              Jika {targetProductionJars} toples terjual
            </p>
          </div>
        </div>

        {/* Rincian Bahan Yang Dibutuhkan Untuk Target Pesanan */}
        <div className="pt-2 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-[#2A1E17]">
              Daftar Belanja Bahan untuk {result.batchesRequired}× Adonan (Total {result.totalJarsProduced} Toples)
            </h3>
            <p className="text-xs text-[#6B574A] mt-0.5 leading-relaxed">
              1× bikin adonan {selectedRecipe.name} menghasilkan {result.yieldPerBatch} toples. Untuk pesanan {targetProductionJars} toples, Anda perlu membuat {result.batchesRequired}× adonan (total jadi {result.totalJarsProduced} toples{result.leftoverJars > 0 ? `, ada lebihan ${result.leftoverJars} toples` : ''}). Ini rincian bahan yang perlu disiapkan:
            </p>
          </div>

          {/* Mobile Card List (agar tidak sempit/acak-acakan di HP) */}
          <div className="md:hidden divide-y divide-[#E5D9CA] border border-[#E5D9CA] rounded-xl bg-[#FAF6F0]/40">
            {result.aggregatedMaterials.map((m, idx) => (
              <div key={`${m.ingredientId}-${idx}`} className="p-3.5 space-y-1.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-[#2A1E17]">{m.name}</span>
                  <span className="font-mono font-semibold text-[#2A1E17] tabular-nums shrink-0">
                    {formatIDR(m.totalCost)}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[11px] text-[#6B574A] font-mono tabular-nums">
                  <span>Dipakai: {formatNumber(m.totalQuantity, 1)} {m.unit}</span>
                  <span>
                    Beli: {m.packagesNeeded > 0
                      ? `${m.packagesNeeded} × ${formatNumber(m.packageSize)} ${m.packageUnit}`
                      : 'Sesuai takaran'}
                  </span>
                  {m.packagesNeeded > 0 && (
                    <span>Sisa kemasan: {formatNumber(m.leftoverInLastPackage, 1)} {m.packageUnit}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5D9CA] text-[#6B574A]">
                  <th className="py-2.5 pr-4 font-semibold">Bahan</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Total Dipakai</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Harus Beli di Toko</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Sisa di Kemasan</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Biaya Bahan Terpakai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D9CA]">
                {result.aggregatedMaterials.map((m, idx) => (
                  <tr key={`${m.ingredientId}-${idx}`}>
                    <td className="py-2.5 pr-4 font-medium text-[#2A1E17]">{m.name}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {formatNumber(m.totalQuantity, 1)} {m.unit}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#6B574A]">
                      {m.packagesNeeded > 0
                        ? `${m.packagesNeeded} × ${formatNumber(m.packageSize)} ${m.packageUnit}`
                        : 'Lihat satuan resep'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#6B574A]">
                      {m.packagesNeeded > 0
                        ? `${formatNumber(m.leftoverInLastPackage, 1)} ${m.packageUnit}`
                        : '-'}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono font-semibold text-[#2A1E17] tabular-nums">
                      {formatIDR(m.totalCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Simpan Catatan Hitungan */}
        <div className="pt-4 border-t border-[#E5D9CA] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={scenarioLabel}
            onChange={(e) => setScenarioLabel(e.target.value)}
            placeholder={`Beri nama catatan (misal: ${selectedRecipe.name} Paket Hemat)`}
            className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs text-[#2A1E17]"
          />
          <button
            type="button"
            onClick={handleSaveScenario}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            {justSaved ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
            <span>{justSaved ? 'Catatan Disimpan' : 'Simpan Catatan Hitungan'}</span>
          </button>
        </div>
      </section>

      {/* Riwayat & Perbandingan Hitungan */}
      <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#2A1E17]">Catatan &amp; Perbandingan Harga Jual</h2>
          <p className="text-xs text-[#6B574A] mt-0.5 leading-relaxed">
            Catatan yang sudah disimpan tetap aman dan tidak berubah meski nanti harga bahan di toko Anda naik atau turun.
          </p>
        </div>

        {savedCalculations.length === 0 ? (
          <p className="text-xs text-[#6B574A] py-4">
            Belum ada catatan tersimpan. Klik &ldquo;Simpan Catatan Hitungan&rdquo; di atas untuk membandingkan harga bahan asli dengan bahan hemat.
          </p>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#E5D9CA] border border-[#E5D9CA] rounded-xl">
              {savedCalculations.map((c) => (
                <div key={c.id} className="p-3.5 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#2A1E17] break-words">{c.label}</div>
                      <div className="text-[11px] text-[#6B574A]">
                        {c.recipe_name} · {c.production_jars} toples ({c.batches_required}× adonan) · {formatDateID(c.created_at)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCalculation(c.id)}
                      aria-label={`Hapus catatan ${c.label}`}
                      className="p-2 rounded-lg text-[#6B574A] hover:text-[#B91C1C] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 bg-[#FAF6F0] rounded-lg p-2.5 font-mono tabular-nums">
                    <div>
                      <span className="block font-sans text-[10px] text-[#6B574A]">Modal / Toples</span>
                      <span className="font-semibold text-[#2A1E17]">{formatIDR(c.hpp_per_jar)}</span>
                    </div>
                    <div>
                      <span className="block font-sans text-[10px] text-[#6B574A]">Harga Jual</span>
                      <span className="font-semibold text-[#2A1E17]">{formatIDR(c.selling_price_per_jar)}</span>
                    </div>
                    <div>
                      <span className="block font-sans text-[10px] text-[#6B574A]">Untung (Jual / Modal)</span>
                      <span>{formatPercent(c.margin_percent)} / {formatPercent(c.markup_percent)}</span>
                    </div>
                    <div>
                      <span className="block font-sans text-[10px] text-[#6B574A]">Total Untung</span>
                      <span className="font-semibold text-[#15803D]">{formatIDR(c.total_profit)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5D9CA] text-[#6B574A]">
                    <th className="py-2.5 pr-4 font-semibold">Catatan</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Target</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Modal / Toples</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Harga Jual</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Untung (Jual / Modal)</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Total Untung</th>
                    <th className="py-2.5 pl-3 font-semibold text-right">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5D9CA]">
                  {savedCalculations.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-[#2A1E17]">{c.label}</div>
                        <div className="text-[11px] text-[#6B574A]">
                          {c.recipe_name} · {formatDateID(c.created_at)}
                          {c.active_substitutions_summary.length > 0 &&
                            ` · ${c.active_substitutions_summary.join(', ')}`}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {c.production_jars} toples ({c.batches_required}× adonan)
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatIDR(c.hpp_per_jar)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                        {formatIDR(c.selling_price_per_jar)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatPercent(c.margin_percent)} / {formatPercent(c.markup_percent)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-[#15803D] tabular-nums whitespace-nowrap">
                        {formatIDR(c.total_profit)}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteCalculation(c.id)}
                          aria-label={`Hapus catatan ${c.label}`}
                          className="p-2 rounded-lg text-[#6B574A] hover:text-[#B91C1C] hover:bg-[#FAF6F0] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
