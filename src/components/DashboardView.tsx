import { ArrowRight, BookOpen, Calculator, CalendarDays, ChefHat, ClipboardList, Database, Heart, Plus, ShoppingBasket, Wrench } from 'lucide-react';
import { ActiveTab, CalendarTask, PoOrder, Recipe, SavedCalculation, UserPriceOverride } from '../types';
import { ResolvedRecipeSummary } from '../utils/calculations';
import { formatDateID, formatIDR } from '../utils/format';
import { computeOrdersSummary } from '../utils/orders';
import { RecipeVisual } from './RecipeVisual';

interface DashboardViewProps {
  recipes: Recipe[];
  recipeSummaries: Record<string, ResolvedRecipeSummary>;
  ingredientCount: number;
  overrideCount: number;
  favoriteRecipeIds: string[];
  savedCalculations: SavedCalculation[];
  orders: PoOrder[];
  calendarTasks: CalendarTask[];
  onNavigate: (tab: ActiveTab) => void;
  onOpenRecipe: (recipeId: string) => void;
  onOpenCalculatorWithRecipe: (recipeId: string) => void;
  onOpenNewOrder: () => void;
  userPriceOverrides: Record<string, UserPriceOverride>;
}

export function DashboardView({
  recipes,
  recipeSummaries,
  ingredientCount,
  overrideCount,
  favoriteRecipeIds,
  savedCalculations,
  orders,
  calendarTasks,
  onNavigate,
  onOpenRecipe,
  onOpenCalculatorWithRecipe,
  onOpenNewOrder,
}: DashboardViewProps) {
  const orderSummary = computeOrdersSummary(orders);
  const completedTasks = calendarTasks.filter((t) => t.is_completed).length;
  const recentActiveOrders = orders
    .filter((o) => o.payment_status !== 'Dibatalkan')
    .slice(0, 3);
  const recommendedIds = ['rec-nastar', 'rec-kastengel', 'rec-kue-kacang'];
  const recommendedRecipes = recommendedIds
    .map((id) => recipes.find((r) => r.id === id))
    .filter((r): r is Recipe => Boolean(r));

  const latestCalculations = savedCalculations.slice(0, 3);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Sambutan */}
      <section className="bg-white border border-[#E5D9CA] rounded-2xl p-5 sm:p-6 lg:p-8">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-medium text-[#B4691E]">
            Siap Jualan Kue Kering Lebaran 2027
          </p>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17] leading-tight [text-wrap:balance]">
            Rencanakan modal dan harga jual kue kering Lebaran dengan mudah &amp; terukur
          </h1>
          <p className="text-xs sm:text-sm lg:text-base text-[#6B574A] leading-relaxed">
            Seluruh {recipes.length} resep kue kering, daftar harga bahan, pilihan bahan lebih hemat, serta hitungan modal &amp; harga jual sudah saling terhubung. Setiap perubahan yang Anda buat tersimpan khusus di perangkat Anda.
          </p>
        </div>

        {/* Tombol Aksi Utama */}
        <div className="mt-5 sm:mt-6 flex flex-wrap gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => onNavigate('recipes')}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Lihat {recipes.length} Resep Kue</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 min-h-[44px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-[#2A1E17] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>Mulai Hitung Modal</span>
          </button>
          <button
            type="button"
            onClick={onOpenNewOrder}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 min-h-[44px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-[#2A1E17] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pesanan PO</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ingredients')}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 min-h-[44px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-[#2A1E17] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Database className="w-4 h-4" />
            <span>Atur Harga Bahan</span>
          </button>
        </div>
      </section>

      {/* Ringkasan Angka */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-[#6B574A]">Pesanan PO Aktif</p>
          <p className="mt-1 text-lg sm:text-2xl font-semibold text-[#2A1E17] tabular-nums">
            {orderSummary.totalActiveOrders} Pesanan
          </p>
          <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
            {orderSummary.totalJarsOrdered > 0
              ? `${orderSummary.totalJarsOrdered} toples dipesan`
              : 'Belum ada pesanan'}
          </p>
        </div>
        <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-[#6B574A]">Total Omzet PO</p>
          <p className="mt-1 text-base sm:text-xl font-mono font-semibold text-[#2A1E17] tabular-nums break-words">
            {formatIDR(orderSummary.totalOmzet)}
          </p>
          <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
            DP/Lunas: {formatIDR(orderSummary.totalPaidReceived)}
          </p>
        </div>
        <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-[#6B574A]">Sisa Pembayaran</p>
          <p className="mt-1 text-base sm:text-xl font-mono font-semibold text-[#B4691E] tabular-nums break-words">
            {formatIDR(orderSummary.totalRemainingPayment)}
          </p>
          <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
            {orderSummary.unpaidOrPartialCount > 0
              ? `${orderSummary.unpaidOrPartialCount} pesanan belum lunas`
              : 'Semua tagihan aman'}
          </p>
        </div>
        <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-[#6B574A]">Resep &amp; Bahan</p>
          <p className="mt-1 text-lg sm:text-2xl font-semibold text-[#2A1E17] tabular-nums">
            {recipes.length} Resep
          </p>
          <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
            {ingredientCount} bahan{overrideCount > 0 ? ` · ${overrideCount} harga toko` : ''}
          </p>
        </div>
      </section>

      {/* Rekomendasi Menu + Catatan Hitungan & Peralatan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-[#2A1E17]">Rekomendasi Menu Awal PO</h2>
              <p className="text-xs text-[#6B574A] mt-0.5">
                Pilihan kue paling laris dan kue bermodal hemat untuk mulai jualan pertama kali
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('recipes')}
              className="text-xs font-semibold text-[#B4691E] hover:text-[#935214] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Semua {recipes.length} Resep</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#E5D9CA]">
            {recommendedRecipes.map((recipe) => {
              const summary = recipeSummaries[recipe.id];
              return (
                <div
                  key={recipe.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <RecipeVisual
                    recipe={recipe}
                    className="w-full sm:w-28 h-36 sm:h-20 rounded-xl shrink-0 border border-[#E5D9CA]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B574A]">
                      <span>{recipe.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{recipe.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{recipe.yield_count} toples / adonan</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#2A1E17] mt-0.5 truncate">{recipe.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                      <span className="text-[#6B574A]">
                        Modal:{' '}
                        <strong className="font-mono text-[#2A1E17] tabular-nums">
                          {summary ? formatIDR(summary.estimatedHppPerJar) : '-'}
                        </strong>
                        /toples
                      </span>
                      <span className="text-[#6B574A]">
                        Saran Jual ({recipe.recommended_target_margin}%):{' '}
                        <strong className="font-mono text-[#15803D] tabular-nums">
                          {summary ? formatIDR(summary.estimatedSellingPrice) : '-'}
                        </strong>
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe.id)}
                      className="px-3.5 py-2 min-h-[40px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
                    >
                      Lihat Resep
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCalculatorWithRecipe(recipe.id)}
                      className="px-3.5 py-2 min-h-[40px] rounded-lg bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
                    >
                      Hitung Modal
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-6 min-w-0">
          {/* Ringkasan Pesanan PO Terbaru */}
          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#2A1E17]">Pesanan PO Masuk</h2>
              {orders.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="text-xs font-semibold text-[#B4691E] hover:text-[#935214] cursor-pointer"
                >
                  Kelola Semua
                </button>
              )}
            </div>

            {recentActiveOrders.length === 0 ? (
              <div className="py-5 text-center space-y-3 border border-dashed border-[#E5D9CA] rounded-xl px-4 bg-[#FAF6F0]/60">
                <ClipboardList className="w-7 h-7 text-[#B4691E] mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#2A1E17]">Belum ada pesanan PO</p>
                  <p className="text-xs text-[#6B574A] leading-relaxed">
                    Catat pesanan pelanggan, DP, dan sisa pembayaran di menu Pesanan PO.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenNewOrder}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Catat Pesanan</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E5D9CA]">
                {recentActiveOrders.map((ord) => (
                  <div key={ord.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#2A1E17] truncate">
                        {ord.customer_name}
                      </p>
                      <span className="text-xs font-semibold text-[#B4691E] shrink-0">
                        {ord.payment_status}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B574A] truncate">
                      {ord.items.map((it) => `${it.quantity}× ${it.recipe_name}`).join(', ')}
                    </p>
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums pt-0.5">
                      <span className="text-[#6B574A]">
                        Kirim {ord.delivery_date ? formatDateID(ord.delivery_date) : '-'}
                      </span>
                      <span className="text-[#2A1E17] font-semibold">
                        {formatIDR(ord.total_amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#2A1E17]">Catatan Hitungan Tersimpan</h2>
              {latestCalculations.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="text-xs font-semibold text-[#B4691E] hover:text-[#935214] cursor-pointer"
                >
                  Bandingkan
                </button>
              )}
            </div>

            {latestCalculations.length === 0 ? (
              <div className="py-6 text-center space-y-3 border border-dashed border-[#E5D9CA] rounded-xl px-4 bg-[#FAF6F0]/60">
                <Calculator className="w-7 h-7 text-[#B4691E] mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#2A1E17]">Belum ada catatan tersimpan</p>
                  <p className="text-xs text-[#6B574A] leading-relaxed">
                    Pilih salah satu resep untuk menghitung modal per toples, coba bahan lebih hemat, lalu simpan harga jualnya.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
                >
                  <span>Mulai Hitung Modal</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E5D9CA]">
                {latestCalculations.map((calc) => (
                  <div key={calc.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#2A1E17] truncate">{calc.recipe_name}</p>
                      <span className="text-xs font-mono text-[#15803D] font-semibold tabular-nums shrink-0">
                        Untung {calc.margin_percent.toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-xs text-[#6B574A]">{calc.label}</p>
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums pt-0.5">
                      <span className="text-[#6B574A]">Modal {formatIDR(calc.hpp_per_jar)}</span>
                      <span className="text-[#2A1E17] font-semibold">Jual {formatIDR(calc.selling_price_per_jar)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 text-[#2A1E17]">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#B4691E]" />
                <h2 className="text-base font-semibold">Jadwal &amp; Belanja PO</h2>
              </div>
              <span className="text-xs font-mono text-[#15803D] font-semibold tabular-nums">
                {completedTasks}/{calendarTasks.length} tugas
              </span>
            </div>
            <p className="text-xs text-[#6B574A] leading-relaxed">
              Hitung total belanja bahan otomatis dari pesanan PO yang masuk atau centang jadwal persiapan Lebaran.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onNavigate('shopping')}
                className="py-2.5 px-3 min-h-[42px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShoppingBasket className="w-3.5 h-3.5 text-[#B4691E]" />
                <span>Daftar Belanja</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="py-2.5 px-3 min-h-[42px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Kalender PO</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#2A1E17]">
              <Wrench className="w-4 h-4 text-[#B4691E]" />
              <h2 className="text-base font-semibold">Cek Modal Peralatan Dapur</h2>
            </div>
            <p className="text-xs text-[#6B574A] leading-relaxed">
              Hitung perkiraan modal beli alat (paket hemat, menengah, atau lengkap) dan masukkan biaya pakai alat ke hitungan modal kue.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('equipment')}
              className="w-full py-2.5 px-4 min-h-[44px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Buka Daftar Peralatan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* Checklist Alur Persiapan */}
      <section className="bg-[#F2EAE0]/70 border border-[#E5D9CA] rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ChefHat className="w-5 h-5 text-[#B4691E] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#2A1E17]">
                3 Langkah Mudah Mulai Jualan (Resep → Harga Bahan → Harga Jual)
              </h2>
              <p className="text-xs text-[#6B574A] mt-1 leading-relaxed">
                1. Pilih kue yang ingin dijual di Katalog Resep · 2. Sesuaikan harga bahan di toko sekitar Anda · 3. Cek modal per toples dan tentukan harga jual yang pas di menu Hitung Modal.
              </p>
            </div>
          </div>
          {favoriteRecipeIds.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('recipes')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B4691E] hover:text-[#935214] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>{favoriteRecipeIds.length} Resep Favorit</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
