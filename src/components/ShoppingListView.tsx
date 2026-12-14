import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  ClipboardList,
  Download,
  Package,
  Printer,
  RotateCcw,
  Search,
  ShoppingBasket,
  Square,
} from 'lucide-react';
import {
  Ingredient,
  IngredientAlternative,
  PoOrder,
  Recipe,
  UserPriceOverride,
} from '../types';
import { formatIDR, formatNumber } from '../utils/format';
import {
  computePoShoppingPlan,
  exportShoppingListToCsv,
  ShoppingOrderScope,
} from '../utils/shopping';

interface ShoppingListViewProps {
  orders: PoOrder[];
  recipes: Recipe[];
  ingredients: Ingredient[];
  alternatives: IngredientAlternative[];
  userPriceOverrides: Record<string, UserPriceOverride>;
  activeSubstitutions: Record<string, string>;
  userInventory: Record<string, number>;
  availableJarStock: number;
  purchasedShoppingKeys: string[];
  onUpdateInventory: (ingredientId: string, amount: number) => void;
  onUpdateJarStock: (amount: number) => void;
  onTogglePurchasedKey: (key: string) => void;
  onResetPurchasedKeys: () => void;
  onOpenOrders: () => void;
}

export function ShoppingListView({
  orders,
  recipes,
  ingredients,
  alternatives,
  userPriceOverrides,
  activeSubstitutions,
  userInventory,
  availableJarStock,
  purchasedShoppingKeys,
  onUpdateInventory,
  onUpdateJarStock,
  onTogglePurchasedKey,
  onResetPurchasedKeys,
  onOpenOrders,
}: ShoppingListViewProps) {
  const [scope, setScope] = useState<ShoppingOrderScope>('pending_production');
  const [filterMode, setFilterMode] = useState<'all' | 'to_buy' | 'unchecked'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const plan = useMemo(
    () =>
      computePoShoppingPlan({
        orders,
        recipes,
        ingredients,
        alternatives,
        userPriceOverrides,
        activeSubstitutions,
        userInventory,
        availableJarStock,
        scope,
      }),
    [
      orders,
      recipes,
      ingredients,
      alternatives,
      userPriceOverrides,
      activeSubstitutions,
      userInventory,
      availableJarStock,
      scope,
    ]
  );

  const purchasedSet = useMemo(() => new Set(purchasedShoppingKeys), [purchasedShoppingKeys]);

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return plan.materials.filter((m) => {
      if (filterMode === 'to_buy' && m.shortageQty <= 0) return false;
      if (filterMode === 'unchecked' && (m.shortageQty <= 0 || purchasedSet.has(m.key))) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.usedInRecipes.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [plan.materials, filterMode, searchQuery, purchasedSet]);

  const materialsNeedToBuyCount = plan.materials.filter((m) => m.shortageQty > 0).length;
  const checkedCount = plan.materials.filter(
    (m) => m.shortageQty > 0 && purchasedSet.has(m.key)
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Daftar Belanja Otomatis
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1">
            Total kebutuhan bahan dihitung otomatis dari pesanan PO yang masuk, dikurangi stok bahan yang sudah ada di rumah.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenOrders}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
          >
            <ClipboardList className="w-4 h-4" />
            <span>Lihat Pesanan PO</span>
          </button>
          {plan.materials.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportShoppingListToCsv(plan, purchasedShoppingKeys)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Ekspor CSV</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Daftar</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Pilihan Cakupan Pesanan */}
      <section className="no-print bg-white border border-[#E5D9CA] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#2A1E17]">Sumber Hitungan Pesanan PO</p>
          <p className="text-[11px] text-[#6B574A] mt-0.5">
            Pilih apakah ingin menghitung pesanan yang belum selesai dibuat saja atau semua pesanan aktif.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setScope('pending_production')}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
              scope === 'pending_production'
                ? 'bg-[#2A1E17] text-white'
                : 'bg-[#FAF6F0] text-[#6B574A] hover:text-[#2A1E17]'
            }`}
          >
            Belum Selesai Dibuat
          </button>
          <button
            type="button"
            onClick={() => setScope('all_active')}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
              scope === 'all_active'
                ? 'bg-[#2A1E17] text-white'
                : 'bg-[#FAF6F0] text-[#6B574A] hover:text-[#2A1E17]'
            }`}
          >
            Semua Pesanan Aktif
          </button>
        </div>
      </section>

      {plan.includedOrdersCount === 0 ? (
        <section className="bg-white border border-[#E5D9CA] rounded-2xl p-6 sm:p-10 text-center space-y-4">
          <ShoppingBasket className="w-10 h-10 text-[#B4691E] mx-auto" />
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-semibold text-[#2A1E17]">
              {orders.length === 0
                ? 'Belum Ada Pesanan PO Masuk'
                : 'Tidak Ada Pesanan pada Pilihan Ini'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B574A] leading-relaxed">
              {orders.length === 0
                ? 'Catat dulu pesanan pelanggan di menu Pesanan PO. Setelah ada pesanan masuk, seluruh kebutuhan tepung, butter, gula, dan toples akan otomatis terhitung di sini.'
                : 'Semua pesanan mungkin sudah selesai diproduksi atau dibatalkan. Anda bisa mengganti pilihan di atas ke "Semua Pesanan Aktif".'}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={onOpenOrders}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-sm font-semibold cursor-pointer"
            >
              <ClipboardList className="w-4 h-4" />
              <span>Buka Pesanan PO</span>
            </button>
            {orders.length > 0 && scope === 'pending_production' && (
              <button
                type="button"
                onClick={() => setScope('all_active')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] cursor-pointer"
              >
                Tampilkan Semua Pesanan Aktif
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* Ringkasan Angka Belanja */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
              <p className="text-xs text-[#6B574A]">Pesanan Dihitung</p>
              <p className="mt-1 text-lg sm:text-xl font-semibold text-[#2A1E17] tabular-nums">
                {plan.includedOrdersCount} Pesanan
              </p>
              <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
                Total {formatNumber(plan.totalJarsOrdered, 0)} toples dipesan
              </p>
            </div>

            <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
              <p className="text-xs text-[#6B574A]">Kebutuhan Toples</p>
              <p className="mt-1 text-lg sm:text-xl font-semibold text-[#2A1E17] tabular-nums">
                {plan.jarShortage > 0 ? `Beli ${plan.jarShortage} pcs` : 'Stok Cukup'}
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#6B574A]">
                <span>Stok di rumah:</span>
                <input
                  type="number"
                  min="0"
                  value={availableJarStock || ''}
                  onChange={(e) => onUpdateJarStock(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="0"
                  aria-label="Stok toples kosong di rumah"
                  className="w-16 px-2 py-1 rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums text-xs text-[#2A1E17]"
                />
              </div>
            </div>

            <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
              <p className="text-xs text-[#6B574A]">Bahan Perlu Dibeli</p>
              <p className="mt-1 text-lg sm:text-xl font-semibold text-[#2A1E17] tabular-nums">
                {materialsNeedToBuyCount} Jenis Bahan
              </p>
              <p className="mt-1 text-[11px] text-[#15803D] tabular-nums">
                {checkedCount} dari {materialsNeedToBuyCount} sudah dicentang
              </p>
            </div>

            <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
              <p className="text-xs text-[#6B574A]">Perkiraan Belanja Kemasan</p>
              <p className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#B4691E] tabular-nums break-words">
                {formatIDR(plan.totalEstimatedBuyCost)}
              </p>
              <p className="mt-1 text-[11px] text-[#6B574A]">
                Berdasarkan ukuran kemasan beli utuh
              </p>
            </div>
          </section>

          {/* Rincian Kebutuhan Adonan per Jenis Kue */}
          <section className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#B4691E]" />
              <h2 className="text-sm sm:text-base font-semibold text-[#2A1E17]">
                Rencana Pembuatan Adonan dari Pesanan PO
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {plan.recipeBreakdowns.map((rb) => (
                <div
                  key={rb.recipeId}
                  className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#2A1E17] truncate">{rb.recipeName}</p>
                    <p className="text-[11px] text-[#6B574A] tabular-nums">
                      Pesanan {rb.orderedJars} toples · {rb.yieldPerAdonan} toples/adonan
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-semibold text-[#B4691E] tabular-nums">
                      {rb.adonanCount}× adonan
                    </span>
                    {rb.leftoverJars > 0 && (
                      <span className="block text-[10px] text-[#6B574A] tabular-nums">
                        +{rb.leftoverJars} lebihan
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {plan.hasConversionWarnings && (
            <div className="p-3.5 rounded-xl bg-[#B45309]/10 border border-[#B45309]/30 flex items-start gap-2.5 text-xs text-[#2A1E17]">
              <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
              <p>
                Ada bahan yang satuannya di resep berbeda dengan satuan kemasan (misalnya gram vs ml tanpa berat jenis). Bahan tersebut dipisah agar takaran tidak salah dijumlahkan.
              </p>
            </div>
          )}

          {/* Filter & Pencarian Bahan */}
          <section className="no-print bg-white border border-[#E5D9CA] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B574A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama bahan atau nama kue..."
                className="w-full pl-10 pr-4 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', 'Semua Bahan'],
                  ['to_buy', 'Harus Dibeli'],
                  ['unchecked', 'Belum Dibeli'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilterMode(key)}
                  className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    filterMode === key
                      ? 'bg-[#2A1E17] text-white'
                      : 'bg-[#FAF6F0] text-[#6B574A] hover:text-[#2A1E17]'
                  }`}
                >
                  {label}
                </button>
              ))}
              {purchasedShoppingKeys.length > 0 && (
                <button
                  type="button"
                  onClick={onResetPurchasedKeys}
                  title="Hapus semua tanda centang belanja"
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs text-[#6B574A] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Centang</span>
                </button>
              )}
            </div>
          </section>

          {/* Daftar Bahan Belanja (Mobile Cards + Desktop Table) */}
          <section className="bg-white border border-[#E5D9CA] rounded-2xl overflow-hidden">
            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-[#E5D9CA]">
              {filteredMaterials.map((m) => {
                const isChecked = purchasedSet.has(m.key);
                return (
                  <div
                    key={m.key}
                    className={`p-4 space-y-3 ${isChecked ? 'bg-[#FAF6F0]/60' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onTogglePurchasedKey(m.key)}
                        className="flex items-start gap-2.5 text-left min-w-0 cursor-pointer"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-5 h-5 text-[#6B574A] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold break-words ${
                              isChecked ? 'line-through text-[#6B574A]' : 'text-[#2A1E17]'
                            }`}
                          >
                            {m.name}
                          </p>
                          <p className="text-[11px] text-[#6B574A] break-words">
                            {m.category} · Dipakai di: {m.usedInRecipes.join(', ')}
                          </p>
                        </div>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs items-end">
                      <div className="min-w-0">
                        <span className="block text-[11px] text-[#6B574A]">Total Butuh</span>
                        <span className="font-mono font-semibold text-[#2A1E17] tabular-nums">
                          {formatNumber(m.totalNeeded, 1)} {m.unit}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <label className="block text-[11px] text-[#6B574A] mb-0.5">
                          Stok ({m.unit})
                        </label>
                        {m.compatibleWithPackage ? (
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={m.availableStock || ''}
                            onChange={(e) =>
                              onUpdateInventory(
                                m.ingredientId,
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            placeholder="0"
                            className="w-full px-2 py-1.5 min-h-[36px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums text-xs"
                          />
                        ) : (
                          <span className="text-[11px] text-[#B45309]">Cek manual</span>
                        )}
                      </div>

                      <div className="min-w-0 text-right">
                        <span className="block text-[11px] text-[#6B574A]">Harus Dibeli</span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            m.shortageQty > 0 ? 'text-[#B4691E]' : 'text-[#15803D]'
                          }`}
                        >
                          {m.shortageQty > 0
                            ? `${formatNumber(m.shortageQty, 1)} ${m.unit}`
                            : 'Cukup'}
                        </span>
                      </div>
                    </div>

                    {m.shortageQty > 0 && (
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E5D9CA]/60">
                        <span className="text-[#6B574A]">
                          {m.packagesToBuy > 0
                            ? `Beli ${m.packagesToBuy} kemasan (${formatNumber(
                                m.packageSize,
                                0
                              )} ${m.packageUnit})`
                            : m.conversionError}
                        </span>
                        {m.estimatedBuyCost > 0 && (
                          <span className="font-mono font-semibold text-[#2A1E17] tabular-nums shrink-0">
                            {formatIDR(m.estimatedBuyCost)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#E5D9CA] bg-[#FAF6F0] text-[#6B574A] text-left">
                    <th className="py-3 px-4 font-semibold w-12 no-print">Beli</th>
                    <th className="py-3 px-3 font-semibold">Nama Bahan</th>
                    <th className="py-3 px-3 font-semibold text-right">Kebutuhan</th>
                    <th className="py-3 px-3 font-semibold text-right">Stok di Rumah</th>
                    <th className="py-3 px-3 font-semibold text-right">Harus Dibeli</th>
                    <th className="py-3 px-3 font-semibold">Saran Kemasan</th>
                    <th className="py-3 px-4 font-semibold text-right">Est. Biaya</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5D9CA]">
                  {filteredMaterials.map((m) => {
                    const isChecked = purchasedSet.has(m.key);
                    return (
                      <tr
                        key={m.key}
                        className={`hover:bg-[#FAF6F0]/60 ${isChecked ? 'bg-[#FAF6F0]/70' : ''}`}
                      >
                        <td className="py-3 px-4 no-print">
                          <button
                            type="button"
                            onClick={() => onTogglePurchasedKey(m.key)}
                            aria-label={`Tandai ${m.name} sudah dibeli`}
                            className="p-1 cursor-pointer"
                          >
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-[#15803D]" />
                            ) : (
                              <Square className="w-4 h-4 text-[#6B574A]" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-3 max-w-[260px]">
                          <div
                            className={`font-semibold ${
                              isChecked ? 'line-through text-[#6B574A]' : 'text-[#2A1E17]'
                            }`}
                          >
                            {m.name}
                          </div>
                          <div className="text-[11px] text-[#6B574A] truncate">
                            {m.usedInRecipes.join(', ')}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-medium text-[#2A1E17] tabular-nums whitespace-nowrap">
                          {formatNumber(m.totalNeeded, 1)} {m.unit}
                        </td>
                        <td className="py-3 px-3 text-right">
                          {m.compatibleWithPackage ? (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={m.availableStock || ''}
                                onChange={(e) =>
                                  onUpdateInventory(
                                    m.ingredientId,
                                    Math.max(0, Number(e.target.value) || 0)
                                  )
                                }
                                placeholder="0"
                                aria-label={`Stok ${m.name}`}
                                className="w-20 px-2 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] text-right font-mono tabular-nums"
                              />
                              <span className="text-[#6B574A] w-9 text-left">{m.unit}</span>
                            </div>
                          ) : (
                            <span className="text-[#B45309] text-[11px]">Satuan berbeda</span>
                          )}
                        </td>
                        <td
                          className={`py-3 px-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                            m.shortageQty > 0 ? 'text-[#B4691E]' : 'text-[#15803D]'
                          }`}
                        >
                          {m.shortageQty > 0
                            ? `${formatNumber(m.shortageQty, 1)} ${m.unit}`
                            : 'Stok cukup'}
                        </td>
                        <td className="py-3 px-3 text-[#6B574A]">
                          {m.shortageQty === 0
                            ? '-'
                            : m.packagesToBuy > 0
                            ? `${m.packagesToBuy}× (${formatNumber(m.packageSize, 0)} ${
                                m.packageUnit
                              })`
                            : m.conversionError ?? '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-[#2A1E17] tabular-nums whitespace-nowrap">
                          {m.estimatedBuyCost > 0 ? formatIDR(m.estimatedBuyCost) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
