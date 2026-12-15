import { Recipe } from '../types';
import { ResolvedRecipeSummary } from './calculations';

function csvEscape(val: string | number): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadHppSpreadsheetCsv(
  recipes: Recipe[],
  recipeSummaries: Record<string, ResolvedRecipeSummary>
): void {
  const headers = [
    'No',
    'Nama Kue Kering',
    'Kategori',
    'Hasil 1x Adonan (Toples)',
    'Berat / Toples (gram)',
    'Modal Bahan / Adonan (Rp)',
    'Modal Bahan / Toples (Rp)',
    'Kemasan / Toples (Rp)',
    'Gas Listrik & Ops / Toples (Rp)',
    'Total Modal HPP / Toples (Rp)',
    'Target Untung (%)',
    'Saran Harga Jual (Rp)',
    'Perkiraan Untung / Toples (Rp)',
  ];

  const rows = recipes.map((r, idx) => {
    const sum = recipeSummaries[r.id];
    const safeYield = Math.max(1, r.yield_count);
    const matBatch = Math.round(sum?.totalIngredientCostBatch ?? 0);
    const matJar = Math.round(sum?.ingredientCostPerJar ?? 0);
    const packJar = Math.round(r.default_packaging_cost_per_jar);
    const opsJar = Math.round(r.default_ops_cost_per_batch / safeYield);
    const hppJar = Math.round(sum?.estimatedHppPerJar ?? 0);
    const sellPrice = Math.round(sum?.estimatedSellingPrice ?? 0);
    const profitJar = sellPrice - hppJar;

    return [
      idx + 1,
      r.name,
      r.category,
      r.yield_count,
      r.yield_weight,
      matBatch,
      matJar,
      packJar,
      opsJar,
      hppJar,
      r.recommended_target_margin,
      sellPrice,
      profitJar,
    ]
      .map(csvEscape)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kalkulator-hpp-kue-kering-lebaran-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
