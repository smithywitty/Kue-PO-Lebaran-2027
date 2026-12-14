import {
  Ingredient,
  IngredientAlternative,
  PoOrder,
  Recipe,
  Unit,
  UserPriceOverride,
} from '../types';
import {
  convertQuantity,
  getEffectiveIngredient,
  resolveRecipeSummary,
} from './calculations';
import { formatNumber } from './format';

export type ShoppingOrderScope = 'pending_production' | 'all_active';

export interface ShoppingRecipeBreakdown {
  recipeId: string;
  recipeName: string;
  orderedJars: number;
  yieldPerAdonan: number;
  adonanCount: number;
  totalJarsProduced: number;
  leftoverJars: number;
}

export interface ShoppingMaterialRow {
  key: string;
  ingredientId: string;
  name: string;
  category: string;
  brand: string;
  totalNeeded: number;
  unit: Unit;
  availableStock: number;
  shortageQty: number;
  packageSize: number;
  packageUnit: Unit;
  packagePrice: number;
  packagesToBuy: number;
  estimatedBuyCost: number;
  compatibleWithPackage: boolean;
  conversionError?: string;
  usedInRecipes: string[];
}

export interface PoShoppingPlan {
  includedOrdersCount: number;
  totalJarsOrdered: number;
  availableJarStock: number;
  jarShortage: number;
  recipeBreakdowns: ShoppingRecipeBreakdown[];
  materials: ShoppingMaterialRow[];
  totalEstimatedBuyCost: number;
  hasConversionWarnings: boolean;
}

export function computePoShoppingPlan(params: {
  orders: PoOrder[];
  recipes: Recipe[];
  ingredients: Ingredient[];
  alternatives: IngredientAlternative[];
  userPriceOverrides: Record<string, UserPriceOverride>;
  activeSubstitutions: Record<string, string>;
  userInventory: Record<string, number>;
  availableJarStock: number;
  scope: ShoppingOrderScope;
}): PoShoppingPlan {
  const {
    orders,
    recipes,
    ingredients,
    alternatives,
    userPriceOverrides,
    activeSubstitutions,
    userInventory,
    availableJarStock,
    scope,
  } = params;

  const recipeMap = new Map(recipes.map((r) => [r.id, r]));
  const ingMap = new Map(ingredients.map((i) => [i.id, i]));

  // Filter pesanan sesuai cakupan
  const activeOrders = orders.filter((o) => {
    if (o.payment_status === 'Dibatalkan' || o.production_status === 'Dibatalkan') {
      return false;
    }
    if (scope === 'pending_production') {
      return (
        o.production_status === 'Menunggu produksi' ||
        o.production_status === 'Sedang diproduksi'
      );
    }
    return true;
  });

  // Agregasi jumlah toples per resep
  const jarCountByRecipe = new Map<string, number>();
  let totalJarsOrdered = 0;

  for (const order of activeOrders) {
    for (const item of order.items) {
      const qty = Math.max(0, Math.round(item.quantity));
      if (qty <= 0) continue;
      totalJarsOrdered += qty;
      jarCountByRecipe.set(
        item.recipe_id,
        (jarCountByRecipe.get(item.recipe_id) ?? 0) + qty
      );
    }
  }

  const recipeBreakdowns: ShoppingRecipeBreakdown[] = [];
  const matAggregator = new Map<
    string,
    {
      key: string;
      ingredientId: string;
      name: string;
      category: string;
      brand: string;
      totalNeeded: number;
      unit: Unit;
      packageSize: number;
      packageUnit: Unit;
      packagePrice: number;
      compatibleWithPackage: boolean;
      conversionError?: string;
      usedInSet: Set<string>;
    }
  >();

  let hasConversionWarnings = false;

  for (const [recipeId, orderedJars] of jarCountByRecipe.entries()) {
    const recipe = recipeMap.get(recipeId);
    if (!recipe) continue;

    const yieldPerAdonan = Math.max(1, recipe.yield_count);
    const adonanCount = Math.ceil(orderedJars / yieldPerAdonan);
    const totalJarsProduced = adonanCount * yieldPerAdonan;

    recipeBreakdowns.push({
      recipeId: recipe.id,
      recipeName: recipe.name,
      orderedJars,
      yieldPerAdonan,
      adonanCount,
      totalJarsProduced,
      leftoverJars: Math.max(0, totalJarsProduced - orderedJars),
    });

    const summary = resolveRecipeSummary(
      recipe,
      ingredients,
      alternatives,
      userPriceOverrides,
      activeSubstitutions
    );

    for (const line of summary.lines) {
      const ing = ingMap.get(line.ingredientId);
      if (!ing) continue;
      const effective = getEffectiveIngredient(ing, userPriceOverrides);
      const rawNeededQty = line.quantity * adonanCount;

      const conv = convertQuantity(
        rawNeededQty,
        line.unit,
        effective.effectivePackageUnit,
        ing
      );

      if (conv.valid) {
        const key = `${ing.id}::${effective.effectivePackageUnit}`;
        const existing = matAggregator.get(key);
        if (existing) {
          existing.totalNeeded += conv.convertedQuantity;
          existing.usedInSet.add(recipe.name);
        } else {
          matAggregator.set(key, {
            key,
            ingredientId: ing.id,
            name: ing.name,
            category: ing.category,
            brand: effective.effectiveBrand,
            totalNeeded: conv.convertedQuantity,
            unit: effective.effectivePackageUnit,
            packageSize: effective.effectivePackageSize,
            packageUnit: effective.effectivePackageUnit,
            packagePrice: effective.effectivePrice,
            compatibleWithPackage: true,
            usedInSet: new Set([recipe.name]),
          });
        }
      } else {
        hasConversionWarnings = true;
        const key = `${ing.id}::raw-${line.unit}`;
        const existing = matAggregator.get(key);
        if (existing) {
          existing.totalNeeded += rawNeededQty;
          existing.usedInSet.add(recipe.name);
        } else {
          matAggregator.set(key, {
            key,
            ingredientId: ing.id,
            name: ing.name,
            category: ing.category,
            brand: effective.effectiveBrand,
            totalNeeded: rawNeededQty,
            unit: line.unit,
            packageSize: effective.effectivePackageSize,
            packageUnit: effective.effectivePackageUnit,
            packagePrice: effective.effectivePrice,
            compatibleWithPackage: false,
            conversionError:
              conv.error ?? `Satuan ${line.unit} belum bisa digabung ke ${effective.effectivePackageUnit}`,
            usedInSet: new Set([recipe.name]),
          });
        }
      }
    }
  }

  const materials: ShoppingMaterialRow[] = Array.from(matAggregator.values())
    .map((item) => {
      const stock = item.compatibleWithPackage
        ? Math.max(0, Number(userInventory[item.ingredientId] ?? 0))
        : 0;
      const shortageQty = Math.max(0, item.totalNeeded - stock);
      const safePkgSize = item.packageSize > 0 ? item.packageSize : 1;
      const packagesToBuy =
        item.compatibleWithPackage && shortageQty > 0
          ? Math.ceil(shortageQty / safePkgSize)
          : 0;
      const estimatedBuyCost = packagesToBuy * item.packagePrice;

      return {
        key: item.key,
        ingredientId: item.ingredientId,
        name: item.name,
        category: item.category,
        brand: item.brand,
        totalNeeded: item.totalNeeded,
        unit: item.unit,
        availableStock: stock,
        shortageQty,
        packageSize: item.packageSize,
        packageUnit: item.packageUnit,
        packagePrice: item.packagePrice,
        packagesToBuy,
        estimatedBuyCost,
        compatibleWithPackage: item.compatibleWithPackage,
        conversionError: item.conversionError,
        usedInRecipes: Array.from(item.usedInSet),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));

  const totalEstimatedBuyCost = materials.reduce((sum, m) => sum + m.estimatedBuyCost, 0);
  const safeJarStock = Math.max(0, Math.round(availableJarStock || 0));
  const jarShortage = Math.max(0, totalJarsOrdered - safeJarStock);

  return {
    includedOrdersCount: activeOrders.length,
    totalJarsOrdered,
    availableJarStock: safeJarStock,
    jarShortage,
    recipeBreakdowns: recipeBreakdowns.sort((a, b) => b.orderedJars - a.orderedJars),
    materials,
    totalEstimatedBuyCost,
    hasConversionWarnings,
  };
}

function csvEscape(val: string | number): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportShoppingListToCsv(
  plan: PoShoppingPlan,
  purchasedKeys: string[]
): void {
  const purchasedSet = new Set(purchasedKeys);
  const headers = [
    'Nama Bahan',
    'Kategori',
    'Kebutuhan Total',
    'Satuan',
    'Stok di Rumah',
    'Harus Dibeli',
    'Saran Kemasan Beli',
    'Perkiraan Biaya (Rp)',
    'Sudah Dibeli',
    'Dipakai di Kue',
  ];

  const rows = plan.materials.map((m) => [
    m.name,
    m.category,
    formatNumber(m.totalNeeded, 1),
    m.unit,
    formatNumber(m.availableStock, 1),
    formatNumber(m.shortageQty, 1),
    m.packagesToBuy > 0
      ? `${m.packagesToBuy} kemasan (${formatNumber(m.packageSize, 0)} ${m.packageUnit})`
      : m.shortageQty === 0
      ? 'Stok cukup'
      : 'Cek manual',
    m.estimatedBuyCost,
    purchasedSet.has(m.key) ? 'Ya' : 'Belum',
    m.usedInRecipes.join('; '),
  ]);

  // Tambah baris toples di akhir CSV
  rows.push([
    'Toples Kemasan Kue Kering',
    'Kemasan',
    String(plan.totalJarsOrdered),
    'pcs',
    String(plan.availableJarStock),
    String(plan.jarShortage),
    plan.jarShortage > 0 ? `${plan.jarShortage} toples` : 'Stok cukup',
    0,
    '',
    'Seluruh pesanan PO',
  ]);

  const csvContent =
    '\uFEFF' +
    [headers.map(csvEscape).join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join(
      '\r\n'
    );

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daftar-belanja-po-lebaran-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
