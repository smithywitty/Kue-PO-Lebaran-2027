import {
  DepreciationCostsPerBatch,
  EquipmentItem,
  EquipmentSelection,
  EquipmentTier,
  Ingredient,
  IngredientAlternative,
  PackagingCostsPerJar,
  ProductionCostsPerBatch,
  Recipe,
  Unit,
  UserPriceOverride,
} from '../types';

export interface EffectiveIngredientInfo {
  ingredient: Ingredient;
  effectiveBrand: string;
  effectivePackageSize: number;
  effectivePackageUnit: Unit;
  effectivePrice: number;
  isOverridden: boolean;
  pricePerPackageUnit: number;
  updatedAt: string;
}

export interface UnitConversionResult {
  valid: boolean;
  convertedQuantity: number;
  note?: string;
  error?: string;
}

const MASS_UNITS: Unit[] = ['gram', 'kg'];
const VOLUME_UNITS: Unit[] = ['ml', 'liter', 'sdm', 'sdt'];

export function isMassUnit(u: Unit): boolean {
  return MASS_UNITS.includes(u);
}

export function isVolumeUnit(u: Unit): boolean {
  return VOLUME_UNITS.includes(u);
}

/**
 * Mengonversi jumlah dari satuan asal (fromUnit) ke satuan kemasan (toUnit).
 * Tidak pernah mengasumsikan 1 ml = 1 gram tanpa density_g_per_ml yang valid.
 */
export function convertQuantity(
  quantity: number,
  fromUnit: Unit,
  toUnit: Unit,
  ingredient: Ingredient
): UnitConversionResult {
  if (!Number.isFinite(quantity) || quantity < 0) {
    return { valid: false, convertedQuantity: 0, error: 'Jumlah tidak valid' };
  }

  if (fromUnit === toUnit) {
    return { valid: true, convertedQuantity: quantity };
  }

  // Konversi antar satuan berat
  if (isMassUnit(fromUnit) && isMassUnit(toUnit)) {
    const inGrams = fromUnit === 'kg' ? quantity * 1000 : quantity;
    const result = toUnit === 'kg' ? inGrams / 1000 : inGrams;
    return { valid: true, convertedQuantity: result };
  }

  // Konversi dari sdm/sdt langsung ke gram bila bahan memiliki gramasi sendok khusus
  if ((fromUnit === 'sdm' || fromUnit === 'sdt') && isMassUnit(toUnit)) {
    const gramsPerSpoon =
      fromUnit === 'sdm'
        ? ingredient.grams_per_tbsp ?? (ingredient.density_g_per_ml ? 15 * ingredient.density_g_per_ml : undefined)
        : ingredient.grams_per_tsp ?? (ingredient.density_g_per_ml ? 5 * ingredient.density_g_per_ml : undefined);

    if (gramsPerSpoon && gramsPerSpoon > 0) {
      const inGrams = quantity * gramsPerSpoon;
      return {
        valid: true,
        convertedQuantity: toUnit === 'kg' ? inGrams / 1000 : inGrams,
        note: `Konversi densitas (${gramsPerSpoon} g/${fromUnit})`,
      };
    }
    return {
      valid: false,
      convertedQuantity: 0,
      error: `Belum ada data densitas gram per ${fromUnit} untuk ${ingredient.name}`,
    };
  }

  // Konversi antar satuan volume
  if (isVolumeUnit(fromUnit) && isVolumeUnit(toUnit)) {
    const toMl = (val: number, u: Unit): number => {
      if (u === 'liter') return val * 1000;
      if (u === 'sdm') return val * 15;
      if (u === 'sdt') return val * 5;
      return val;
    };
    const inMl = toMl(quantity, fromUnit);
    let result = inMl;
    if (toUnit === 'liter') result = inMl / 1000;
    else if (toUnit === 'sdm') result = inMl / 15;
    else if (toUnit === 'sdt') result = inMl / 5;
    return { valid: true, convertedQuantity: result };
  }

  // Konversi volume <-> berat hanya boleh jika ada density_g_per_ml
  if (isVolumeUnit(fromUnit) && isMassUnit(toUnit)) {
    if (!ingredient.density_g_per_ml || ingredient.density_g_per_ml <= 0) {
      return {
        valid: false,
        convertedQuantity: 0,
        error: `Konversi ${fromUnit} ke ${toUnit} memerlukan densitas khusus`,
      };
    }
    const inMl =
      fromUnit === 'liter'
        ? quantity * 1000
        : fromUnit === 'sdm'
        ? quantity * 15
        : fromUnit === 'sdt'
        ? quantity * 5
        : quantity;
    const inGrams = inMl * ingredient.density_g_per_ml;
    return {
      valid: true,
      convertedQuantity: toUnit === 'kg' ? inGrams / 1000 : inGrams,
      note: `Densitas ${ingredient.density_g_per_ml} g/ml`,
    };
  }

  if (isMassUnit(fromUnit) && isVolumeUnit(toUnit)) {
    if (!ingredient.density_g_per_ml || ingredient.density_g_per_ml <= 0) {
      return {
        valid: false,
        convertedQuantity: 0,
        error: `Konversi ${fromUnit} ke ${toUnit} memerlukan densitas khusus`,
      };
    }
    const inGrams = fromUnit === 'kg' ? quantity * 1000 : quantity;
    const inMl = inGrams / ingredient.density_g_per_ml;
    let result = inMl;
    if (toUnit === 'liter') result = inMl / 1000;
    else if (toUnit === 'sdm') result = inMl / 15;
    else if (toUnit === 'sdt') result = inMl / 5;
    return {
      valid: true,
      convertedQuantity: result,
      note: `Densitas ${ingredient.density_g_per_ml} g/ml`,
    };
  }

  // butir <-> pcs dianggap setara 1:1 hanya jika memang butir vs pcs? Sebaiknya tetap ketat kecuali sama.
  return {
    valid: false,
    convertedQuantity: 0,
    error: `Satuan ${fromUnit} tidak dapat dikonversi ke ${toUnit}`,
  };
}

export function getEffectiveIngredient(
  ingredient: Ingredient,
  overrides: Record<string, UserPriceOverride>
): EffectiveIngredientInfo {
  const override = overrides[ingredient.id];
  const effectiveBrand = override ? override.brand : ingredient.brand;
  const effectivePackageSize = override ? override.package_size : ingredient.package_size;
  const effectivePackageUnit = override ? override.package_unit : ingredient.package_unit;
  const effectivePrice = override ? override.custom_price : ingredient.reference_price;
  const safeSize = effectivePackageSize > 0 ? effectivePackageSize : 1;

  return {
    ingredient,
    effectiveBrand,
    effectivePackageSize,
    effectivePackageUnit,
    effectivePrice,
    isOverridden: Boolean(override),
    pricePerPackageUnit: effectivePrice / safeSize,
    updatedAt: override ? override.updated_at : ingredient.last_updated,
  };
}

export interface ResolvedRecipeLine {
  lineId: string;
  originalIngredientId: string;
  ingredientId: string;
  ingredientName: string;
  brand: string;
  quantity: number;
  unit: Unit;
  effectivePackageSize: number;
  effectivePackageUnit: Unit;
  effectivePackagePrice: number;
  pricePerPackageUnit: number;
  cost: number;
  isOverridden: boolean;
  isSubstituted: boolean;
  substitutionLabel?: string;
  conversionError?: string;
  conversionNote?: string;
  notes?: string;
}

export interface ResolvedRecipeSummary {
  lines: ResolvedRecipeLine[];
  totalIngredientCostBatch: number;
  ingredientCostPerJar: number;
  estimatedHppPerJar: number;
  estimatedSellingPrice: number;
  savingsFromSubstitutions: number;
  activeSubstitutionLabels: string[];
  hasConversionWarnings: boolean;
}

export function calculateLineCost(
  ingredient: Ingredient,
  quantity: number,
  unit: Unit,
  overrides: Record<string, UserPriceOverride>
): { cost: number; effective: EffectiveIngredientInfo; conversion: UnitConversionResult } {
  const effective = getEffectiveIngredient(ingredient, overrides);
  const conversion = convertQuantity(quantity, unit, effective.effectivePackageUnit, ingredient);
  const cost = conversion.valid ? conversion.convertedQuantity * effective.pricePerPackageUnit : 0;
  return { cost, effective, conversion };
}

export function resolveRecipeSummary(
  recipe: Recipe,
  ingredients: Ingredient[],
  alternatives: IngredientAlternative[],
  overrides: Record<string, UserPriceOverride>,
  activeSubstitutions: Record<string, string>
): ResolvedRecipeSummary {
  const ingMap = new Map(ingredients.map((i) => [i.id, i]));
  const altMap = new Map(alternatives.map((a) => [a.id, a]));

  const lines: ResolvedRecipeLine[] = [];
  let totalIngredientCostBatch = 0;
  let originalBaselineBatchCost = 0;
  const activeSubstitutionLabels: string[] = [];
  let hasConversionWarnings = false;

  for (const item of recipe.ingredients) {
    const origIng = ingMap.get(item.ingredient_id);
    if (!origIng) continue;

    const origCalc = calculateLineCost(origIng, item.quantity, item.unit, overrides);
    originalBaselineBatchCost += origCalc.cost;

    const subKey = `${recipe.id}::${item.ingredient_id}`;
    const chosenAltId = activeSubstitutions[subKey];
    const chosenAlt = chosenAltId ? altMap.get(chosenAltId) : undefined;

    if (chosenAlt && chosenAlt.parts.length > 0) {
      activeSubstitutionLabels.push(`${origIng.name} → ${chosenAlt.label}`);
      chosenAlt.parts.forEach((part, idx) => {
        const subIng = ingMap.get(part.ingredient_id);
        if (!subIng) return;
        const subQty = item.quantity * part.ratio_to_original;
        const subUnit = part.unit ?? item.unit;
        const subCalc = calculateLineCost(subIng, subQty, subUnit, overrides);
        if (!subCalc.conversion.valid) hasConversionWarnings = true;
        totalIngredientCostBatch += subCalc.cost;

        lines.push({
          lineId: `${item.id}-sub-${idx}`,
          originalIngredientId: item.ingredient_id,
          ingredientId: subIng.id,
          ingredientName: subIng.name,
          brand: subCalc.effective.effectiveBrand,
          quantity: subQty,
          unit: subUnit,
          effectivePackageSize: subCalc.effective.effectivePackageSize,
          effectivePackageUnit: subCalc.effective.effectivePackageUnit,
          effectivePackagePrice: subCalc.effective.effectivePrice,
          pricePerPackageUnit: subCalc.effective.pricePerPackageUnit,
          cost: subCalc.cost,
          isOverridden: subCalc.effective.isOverridden,
          isSubstituted: true,
          substitutionLabel: chosenAlt.label,
          conversionError: subCalc.conversion.error,
          conversionNote: subCalc.conversion.note,
          notes: item.notes,
        });
      });
    } else {
      if (!origCalc.conversion.valid) hasConversionWarnings = true;
      totalIngredientCostBatch += origCalc.cost;
      lines.push({
        lineId: item.id,
        originalIngredientId: item.ingredient_id,
        ingredientId: origIng.id,
        ingredientName: origIng.name,
        brand: origCalc.effective.effectiveBrand,
        quantity: item.quantity,
        unit: item.unit,
        effectivePackageSize: origCalc.effective.effectivePackageSize,
        effectivePackageUnit: origCalc.effective.effectivePackageUnit,
        effectivePackagePrice: origCalc.effective.effectivePrice,
        pricePerPackageUnit: origCalc.effective.pricePerPackageUnit,
        cost: origCalc.cost,
        isOverridden: origCalc.effective.isOverridden,
        isSubstituted: false,
        conversionError: origCalc.conversion.error,
        conversionNote: origCalc.conversion.note,
        notes: item.notes,
      });
    }
  }

  const safeYield = Math.max(1, recipe.yield_count);
  const ingredientCostPerJar = totalIngredientCostBatch / safeYield;
  const opsPerJar = recipe.default_ops_cost_per_batch / safeYield;
  const estimatedHppPerJar =
    ingredientCostPerJar + recipe.default_packaging_cost_per_jar + opsPerJar;

  const marginRatio = Math.min(0.85, Math.max(0.05, recipe.recommended_target_margin / 100));
  const rawSelling = estimatedHppPerJar / (1 - marginRatio);
  const estimatedSellingPrice = Math.ceil(rawSelling / 1000) * 1000;

  return {
    lines,
    totalIngredientCostBatch,
    ingredientCostPerJar,
    estimatedHppPerJar,
    estimatedSellingPrice,
    savingsFromSubstitutions: originalBaselineBatchCost - totalIngredientCostBatch,
    activeSubstitutionLabels,
    hasConversionWarnings,
  };
}

export interface AlternativeComparison {
  alternative: IngredientAlternative;
  originalCost: number;
  alternativeCost: number;
  savings: number; // positif berarti lebih hemat
  partsPreview: { name: string; quantity: number; unit: Unit; cost: number }[];
}

export function evaluateAlternativeForLine(
  originalItem: { ingredient_id: string; quantity: number; unit: Unit },
  alternative: IngredientAlternative,
  ingredients: Ingredient[],
  overrides: Record<string, UserPriceOverride>
): AlternativeComparison | null {
  const ingMap = new Map(ingredients.map((i) => [i.id, i]));
  const origIng = ingMap.get(originalItem.ingredient_id);
  if (!origIng) return null;

  const origCost = calculateLineCost(origIng, originalItem.quantity, originalItem.unit, overrides).cost;
  let altCost = 0;
  const partsPreview: { name: string; quantity: number; unit: Unit; cost: number }[] = [];

  for (const part of alternative.parts) {
    const subIng = ingMap.get(part.ingredient_id);
    if (!subIng) continue;
    const subQty = originalItem.quantity * part.ratio_to_original;
    const subUnit = part.unit ?? originalItem.unit;
    const c = calculateLineCost(subIng, subQty, subUnit, overrides).cost;
    altCost += c;
    partsPreview.push({
      name: subIng.name,
      quantity: subQty,
      unit: subUnit,
      cost: c,
    });
  }

  return {
    alternative,
    originalCost: origCost,
    alternativeCost: altCost,
    savings: origCost - altCost,
    partsPreview,
  };
}

export interface HppCalculationInput {
  recipe: Recipe;
  ingredients?: Ingredient[];
  batchIngredientCost: number;
  resolvedLines: ResolvedRecipeLine[];
  packagingPerJar: PackagingCostsPerJar;
  productionPerBatch: ProductionCostsPerBatch;
  depreciationPerBatch: DepreciationCostsPerBatch;
  pricingMode: 'manual' | 'target-margin';
  manualSellingPrice: number;
  targetMarginPercent: number;
  targetProductionJars: number;
}

export interface HppCalculationResult {
  yieldPerBatch: number;
  packagingPerJarTotal: number;
  opsPerBatchTotal: number;
  depreciationPerBatchTotal: number;
  totalCostPerBatch: number;
  hppPerJar: number;
  sellingPriceRaw: number;
  sellingPriceRounded1k: number;
  sellingPriceRounded5k: number;
  activeSellingPrice: number;
  profitPerJar: number;
  marginPercent: number;
  markupPercent: number;
  // Production simulation
  batchesRequired: number;
  totalJarsProduced: number;
  leftoverJars: number;
  simIngredientCost: number;
  simPackagingCost: number;
  simOpsCost: number;
  simDepreciationCost: number;
  simTotalCapital: number;
  simRevenue: number;
  simProfit: number;
  aggregatedMaterials: {
    ingredientId: string;
    name: string;
    totalQuantity: number;
    unit: Unit;
    totalCost: number;
    packagesNeeded: number;
    packageSize: number;
    packageUnit: Unit;
    leftoverInLastPackage: number;
  }[];
}

export function calculateHppAndSimulation(
  input: HppCalculationInput
): HppCalculationResult {
  const yieldPerBatch = Math.max(1, input.recipe.yield_count);

  const packagingPerJarTotal =
    Math.max(0, input.packagingPerJar.toples) +
    Math.max(0, input.packagingPerJar.stiker) +
    Math.max(0, input.packagingPerJar.segel) +
    Math.max(0, input.packagingPerJar.plastik) +
    Math.max(0, input.packagingPerJar.kardus) +
    Math.max(0, input.packagingPerJar.kartu_ucapan);

  const opsPerBatchTotal =
    Math.max(0, input.productionPerBatch.listrik) +
    Math.max(0, input.productionPerBatch.gas) +
    Math.max(0, input.productionPerBatch.air) +
    Math.max(0, input.productionPerBatch.tenaga_kerja) +
    Math.max(0, input.productionPerBatch.pendukung);

  const depreciationPerBatchTotal =
    Math.max(0, input.depreciationPerBatch.oven) +
    Math.max(0, input.depreciationPerBatch.mixer) +
    Math.max(0, input.depreciationPerBatch.timbangan) +
    Math.max(0, input.depreciationPerBatch.lainnya);

  const totalCostPerBatch =
    Math.max(0, input.batchIngredientCost) +
    packagingPerJarTotal * yieldPerBatch +
    opsPerBatchTotal +
    depreciationPerBatchTotal;

  const hppPerJar = totalCostPerBatch / yieldPerBatch;

  const safeTargetMargin = Math.min(90, Math.max(0, input.targetMarginPercent));
  const sellingPriceRaw =
    input.pricingMode === 'target-margin'
      ? hppPerJar / (1 - safeTargetMargin / 100)
      : Math.max(0, input.manualSellingPrice);

  const sellingPriceRounded1k = Math.ceil(sellingPriceRaw / 1000) * 1000;
  const sellingPriceRounded5k = Math.ceil(sellingPriceRaw / 5000) * 5000;

  const activeSellingPrice =
    input.pricingMode === 'target-margin'
      ? sellingPriceRaw
      : Math.max(0, input.manualSellingPrice);

  const profitPerJar = activeSellingPrice - hppPerJar;
  const marginPercent = activeSellingPrice > 0 ? (profitPerJar / activeSellingPrice) * 100 : 0;
  const markupPercent = hppPerJar > 0 ? (profitPerJar / hppPerJar) * 100 : 0;

  // Simulasi jumlah produksi
  const targetJars = Math.max(1, Math.round(input.targetProductionJars));
  const batchesRequired = Math.ceil(targetJars / yieldPerBatch);
  const totalJarsProduced = batchesRequired * yieldPerBatch;
  const leftoverJars = totalJarsProduced - targetJars;

  const simIngredientCost = Math.max(0, input.batchIngredientCost) * batchesRequired;
  const simPackagingCost = packagingPerJarTotal * targetJars;
  const simOpsCost = opsPerBatchTotal * batchesRequired;
  const simDepreciationCost = depreciationPerBatchTotal * batchesRequired;
  const simTotalCapital =
    simIngredientCost + simPackagingCost + simOpsCost + simDepreciationCost;

  const simRevenue = activeSellingPrice * targetJars;
  const simProfit = simRevenue - simTotalCapital;

  // Agregasi kebutuhan bahan untuk batchesRequired
  const matMap = new Map<
    string,
    {
      ingredientId: string;
      name: string;
      totalQuantity: number;
      unit: Unit;
      totalCost: number;
      packageSize: number;
      packageUnit: Unit;
    }
  >();

  for (const line of input.resolvedLines) {
    const key = `${line.ingredientId}::${line.unit}`;
    const existing = matMap.get(key);
    const addedQty = line.quantity * batchesRequired;
    const addedCost = line.cost * batchesRequired;
    if (existing) {
      existing.totalQuantity += addedQty;
      existing.totalCost += addedCost;
    } else {
      matMap.set(key, {
        ingredientId: line.ingredientId,
        name: line.ingredientName,
        totalQuantity: addedQty,
        unit: line.unit,
        totalCost: addedCost,
        packageSize: line.effectivePackageSize,
        packageUnit: line.effectivePackageUnit,
      });
    }
  }

  const ingMap = new Map((input.ingredients ?? []).map((i) => [i.id, i]));

  const aggregatedMaterials = Array.from(matMap.values()).map((m) => {
    const safePkg = m.packageSize > 0 ? m.packageSize : 1;
    const ingRef = ingMap.get(m.ingredientId);
    let qtyInPkgUnit = m.totalQuantity;
    let compatible = false;

    if (ingRef) {
      const conv = convertQuantity(m.totalQuantity, m.unit, m.packageUnit, ingRef);
      if (conv.valid) {
        qtyInPkgUnit = conv.convertedQuantity;
        compatible = true;
      }
    }

    if (!compatible) {
      if (m.unit === 'gram' && m.packageUnit === 'kg') qtyInPkgUnit = m.totalQuantity / 1000;
      else if (m.unit === 'kg' && m.packageUnit === 'gram') qtyInPkgUnit = m.totalQuantity * 1000;
      else if (m.unit === 'ml' && m.packageUnit === 'liter') qtyInPkgUnit = m.totalQuantity / 1000;
      else if (m.unit === 'liter' && m.packageUnit === 'ml') qtyInPkgUnit = m.totalQuantity * 1000;

      compatible =
        m.unit === m.packageUnit ||
        (isMassUnit(m.unit) && isMassUnit(m.packageUnit)) ||
        (m.unit === 'ml' && m.packageUnit === 'liter') ||
        (m.unit === 'liter' && m.packageUnit === 'ml');
    }

    const packagesNeeded = compatible && qtyInPkgUnit > 0 ? Math.ceil(qtyInPkgUnit / safePkg) : 0;
    const leftoverInLastPackage = compatible
      ? Math.max(0, packagesNeeded * safePkg - qtyInPkgUnit)
      : 0;

    return {
      ...m,
      packagesNeeded,
      leftoverInLastPackage,
    };
  });

  return {
    yieldPerBatch,
    packagingPerJarTotal,
    opsPerBatchTotal,
    depreciationPerBatchTotal,
    totalCostPerBatch,
    hppPerJar,
    sellingPriceRaw,
    sellingPriceRounded1k,
    sellingPriceRounded5k,
    activeSellingPrice,
    profitPerJar,
    marginPercent,
    markupPercent,
    batchesRequired,
    totalJarsProduced,
    leftoverJars,
    simIngredientCost,
    simPackagingCost,
    simOpsCost,
    simDepreciationCost,
    simTotalCapital,
    simRevenue,
    simProfit,
    aggregatedMaterials,
  };
}

export function calculateEquipmentCapitalSummary(
  equipmentList: EquipmentItem[],
  selections: Record<string, EquipmentSelection>
) {
  let mandatoryTotal = 0;
  let optionalTotal = 0;
  let ekonomisTotal = 0;
  let menengahTotal = 0;
  let premiumTotal = 0;

  let ovenDep = 0;
  let mixerDep = 0;
  let timbanganDep = 0;
  let otherDep = 0;

  for (const eq of equipmentList) {
    const sel = selections[eq.id] ?? {
      equipment_id: eq.id,
      selected: eq.necessity === 'Wajib',
      tier: 'ekonomis' as EquipmentTier,
    };

    if (eq.necessity === 'Wajib') {
      ekonomisTotal += eq.tiers.ekonomis.estimated_price;
      menengahTotal += eq.tiers.menengah.estimated_price;
      premiumTotal += eq.tiers.premium.estimated_price;
    }

    if (!sel.selected) continue;

    const price = eq.tiers[sel.tier].estimated_price;
    if (eq.necessity === 'Wajib') mandatoryTotal += price;
    else optionalTotal += price;

    // Jangan masukkan harga beli langsung ke HPP; hitung penyusutan per batch
    if (eq.id !== 'eq-toples-stok' && eq.estimated_lifespan_batches > 1) {
      const perBatch = Math.round(price / eq.estimated_lifespan_batches);
      if (eq.id === 'eq-oven-listrik') ovenDep += perBatch;
      else if (eq.id === 'eq-mixer') mixerDep += perBatch;
      else if (eq.id === 'eq-timbangan-digital') timbanganDep += perBatch;
      else otherDep += perBatch;
    }
  }

  return {
    mandatoryTotal,
    optionalTotal,
    grandTotal: mandatoryTotal + optionalTotal,
    ekonomisTotal,
    menengahTotal,
    premiumTotal,
    depreciationPerBatch: {
      oven: ovenDep,
      mixer: mixerDep,
      timbangan: timbanganDep,
      lainnya: otherDep,
    } satisfies DepreciationCostsPerBatch,
  };
}
