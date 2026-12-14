import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ClipboardList,
  Copy,
  CreditCard,
  Download,
  Edit3,
  Plus,
  Printer,
  Search,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react';
import {
  OrderItem,
  OrderPayment,
  OrderPaymentStatus,
  OrderProductionStatus,
  PoOrder,
  Recipe,
  SavedCalculation,
} from '../types';
import { ResolvedRecipeSummary } from '../utils/calculations';
import { formatDateID, formatIDR, formatNumber } from '../utils/format';
import {
  buildOrderWhatsAppText,
  computeOrdersSummary,
  exportOrdersToCsv,
  generateOrderCode,
  recalculateOrder,
} from '../utils/orders';

interface OrdersViewProps {
  orders: PoOrder[];
  recipes: Recipe[];
  recipeSummaries: Record<string, ResolvedRecipeSummary>;
  savedCalculations: SavedCalculation[];
  initialOpenCreate?: boolean;
  onClearInitialCreate?: () => void;
  onAddOrder: (order: PoOrder) => void;
  onUpdateOrder: (order: PoOrder) => void;
  onDeleteOrder: (orderId: string) => void;
  onOpenShopping?: () => void;
}

const PAYMENT_STATUS_FILTERS: ('Semua' | OrderPaymentStatus)[] = [
  'Semua',
  'Belum bayar',
  'DP',
  'Lunas',
  'Dibatalkan',
];

const PRODUCTION_STATUSES: OrderProductionStatus[] = [
  'Menunggu produksi',
  'Sedang diproduksi',
  'Siap dikemas',
  'Siap dikirim',
  'Selesai',
  'Dibatalkan',
];

const PAYMENT_METHODS = ['Transfer Bank', 'QRIS', 'Tunai', 'E-Wallet'];

function getPaymentStatusColor(status: OrderPaymentStatus): string {
  if (status === 'Lunas') return 'text-[#15803D] font-semibold';
  if (status === 'DP') return 'text-[#B4691E] font-semibold';
  if (status === 'Dibatalkan') return 'text-[#6B574A] line-through';
  return 'text-[#B91C1C] font-semibold';
}

function getProductionStatusColor(status: OrderProductionStatus): string {
  if (status === 'Selesai') return 'text-[#15803D] font-semibold';
  if (status === 'Siap dikirim' || status === 'Siap dikemas') return 'text-[#B4691E] font-semibold';
  if (status === 'Dibatalkan') return 'text-[#6B574A]';
  return 'text-[#2A1E17] font-medium';
}

export function OrdersView({
  orders,
  recipes,
  recipeSummaries,
  savedCalculations,
  initialOpenCreate = false,
  onClearInitialCreate,
  onAddOrder,
  onUpdateOrder,
  onDeleteOrder,
  onOpenShopping,
}: OrdersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'Semua' | OrderPaymentStatus>('Semua');
  const [productionFilter, setProductionFilter] = useState<'Semua' | OrderProductionStatus>('Semua');

  const [formOpen, setFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<PoOrder | null>(null);
  const [detailOrderId, setDetailOrderId] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [printMode, setPrintMode] = useState<'recap' | string>('recap');

  useEffect(() => {
    if (initialOpenCreate) {
      setEditingOrder(null);
      setFormOpen(true);
      onClearInitialCreate?.();
    }
  }, [initialOpenCreate, onClearInitialCreate]);

  useEffect(() => {
    const handleAfterPrint = () => setPrintMode('recap');
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const summary = useMemo(() => computeOrdersSummary(orders), [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (paymentFilter !== 'Semua' && o.payment_status !== paymentFilter) return false;
      if (productionFilter !== 'Semua' && o.production_status !== productionFilter) return false;
      if (!q) return true;
      const inItems = o.items.some((it) => it.recipe_name.toLowerCase().includes(q));
      return (
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.order_code.toLowerCase().includes(q) ||
        inItems
      );
    });
  }, [orders, searchQuery, paymentFilter, productionFilter]);

  const detailOrder = useMemo(
    () => orders.find((o) => o.id === detailOrderId) ?? null,
    [orders, detailOrderId]
  );

  const printReceiptOrder = useMemo(
    () => (printMode !== 'recap' ? orders.find((o) => o.id === printMode) ?? null : null),
    [orders, printMode]
  );

  function getSuggestedPrice(recipeId: string): number {
    const latestCalc = savedCalculations.find((c) => c.recipe_id === recipeId);
    if (latestCalc && latestCalc.selling_price_per_jar > 0) {
      return latestCalc.selling_price_per_jar;
    }
    return recipeSummaries[recipeId]?.estimatedSellingPrice ?? 75000;
  }

  function handleQuickProductionStatusChange(order: PoOrder, nextStatus: OrderProductionStatus) {
    const isCancelling = nextStatus === 'Dibatalkan';
    const updated = recalculateOrder(
      {
        ...order,
        production_status: nextStatus,
      },
      { isCancelled: isCancelling }
    );
    onUpdateOrder(updated);
  }

  async function handleCopyWhatsApp(order: PoOrder) {
    const text = buildOrderWhatsAppText(order);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOrderId(order.id);
      window.setTimeout(() => setCopiedOrderId(null), 2000);
    } catch {
      // Fallback jika clipboard diblokir browser
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedOrderId(order.id);
      window.setTimeout(() => setCopiedOrderId(null), 2000);
    }
  }

  function handlePrintReceipt(orderId: string) {
    setPrintMode(orderId);
    window.setTimeout(() => {
      window.print();
    }, 60);
  }

  function handlePrintRecap() {
    setPrintMode('recap');
    window.setTimeout(() => {
      window.print();
    }, 60);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${printReceiptOrder ? 'no-print' : ''}`}>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Manajemen Pesanan PO
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1">
            Catat pesanan pelanggan, uang muka (DP), pelunasan bertahap, serta pantau antrean produksi dan pengiriman.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
          {orders.length > 0 && onOpenShopping && (
            <button
              type="button"
              onClick={onOpenShopping}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
            >
              <ShoppingBasket className="w-4 h-4 text-[#B4691E]" />
              <span>Daftar Belanja PO</span>
            </button>
          )}
          {orders.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportOrdersToCsv(filteredOrders.length > 0 ? filteredOrders : orders)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Ekspor CSV</span>
              </button>
              <button
                type="button"
                onClick={handlePrintRecap}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Rekap</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingOrder(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pesanan</span>
          </button>
        </div>
      </div>

      {/* Ringkasan PO (4 Kartu Angka Nyata) */}
      <section className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 ${printReceiptOrder ? 'no-print' : ''}`}>
        <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-[#6B574A]">Total Omzet Aktif</p>
          <p className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#2A1E17] tabular-nums break-words">
            {formatIDR(summary.totalOmzet)}
          </p>
          <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
            {summary.totalActiveOrders} pesanan · {formatNumber(summary.totalJarsOrdered, 0)} toples
          </p>
        </div>

        <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-[#6B574A]">Uang Masuk (DP &amp; Lunas)</p>
          <p className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#15803D] tabular-nums break-words">
            {formatIDR(summary.totalPaidReceived)}
          </p>
          <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
            {summary.completedCount} pesanan sudah selesai
          </p>
        </div>

        <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-[#6B574A]">Sisa Tagihan Belum Lunas</p>
          <p className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#B4691E] tabular-nums break-words">
            {formatIDR(summary.totalRemainingPayment)}
          </p>
          <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
            {summary.unpaidOrPartialCount} pesanan menunggu pelunasan
          </p>
        </div>

        <div className="bg-white border border-[#E5D9CA] rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-[#6B574A]">Antrean Produksi</p>
          <p className="mt-1 text-lg sm:text-xl font-semibold text-[#2A1E17] tabular-nums">
            {summary.waitingProductionCount} Pesanan
          </p>
          <p className="mt-1 text-[11px] text-[#6B574A] tabular-nums">
            Menunggu dibuat{summary.cancelledCount > 0 ? ` · ${summary.cancelledCount} dibatalkan` : ''}
          </p>
        </div>
      </section>

      {/* Filter & Pencarian */}
      {orders.length > 0 && (
        <section className={`no-print bg-white border border-[#E5D9CA] rounded-2xl p-4 space-y-3 ${printReceiptOrder ? 'hidden' : ''}`}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-7 relative">
              <Search className="w-4 h-4 text-[#6B574A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama pelanggan, nomor WA, kode pesanan, atau nama kue..."
                className="w-full pl-10 pr-4 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17] focus:outline-none focus:border-[#B4691E]"
              />
            </div>

            <div className="md:col-span-5">
              <select
                value={productionFilter}
                onChange={(e) =>
                  setProductionFilter(e.target.value as 'Semua' | OrderProductionStatus)
                }
                aria-label="Filter status produksi"
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs sm:text-sm text-[#2A1E17]"
              >
                <option value="Semua">Semua Status Produksi</option>
                {PRODUCTION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {PAYMENT_STATUS_FILTERS.map((st) => {
              const active = paymentFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPaymentFilter(st)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#2A1E17] text-white'
                      : 'bg-[#FAF6F0] text-[#6B574A] hover:text-[#2A1E17]'
                  }`}
                >
                  {st === 'Semua' ? 'Semua Pembayaran' : st}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Daftar Pesanan / Empty State */}
      {orders.length === 0 ? (
        <section className={`bg-white border border-[#E5D9CA] rounded-2xl p-6 sm:p-10 text-center space-y-4 ${printReceiptOrder ? 'no-print' : ''}`}>
          <ClipboardList className="w-10 h-10 text-[#B4691E] mx-auto" />
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-semibold text-[#2A1E17]">Belum Ada Pesanan PO Masuk</h2>
            <p className="text-xs sm:text-sm text-[#6B574A] leading-relaxed">
              Mulai catat pesanan pelanggan Anda di sini. Satu pesanan bisa berisi beberapa jenis kue sekaligus, lengkap dengan catatan DP, cicilan pelunasan, dan tanggal kirim.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingOrder(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Pesanan Pertama</span>
          </button>
        </section>
      ) : filteredOrders.length === 0 ? (
        <section className={`bg-white border border-[#E5D9CA] rounded-2xl p-6 text-center space-y-3 ${printReceiptOrder ? 'no-print' : ''}`}>
          <p className="text-sm font-medium text-[#2A1E17]">
            Tidak ada pesanan yang cocok dengan pencarian atau filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setPaymentFilter('Semua');
              setProductionFilter('Semua');
            }}
            className="px-4 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] cursor-pointer"
          >
            Tampilkan Semua Pesanan
          </button>
        </section>
      ) : (
        <section className={`bg-white border border-[#E5D9CA] rounded-2xl overflow-hidden ${printReceiptOrder ? 'no-print' : ''}`}>
          {/* Mobile Stacked Cards */}
          <div className="md:hidden divide-y divide-[#E5D9CA]">
            {filteredOrders.map((order) => {
              const totalJars = order.items.reduce((s, it) => s + it.quantity, 0);
              const isCancelled = order.payment_status === 'Dibatalkan';
              return (
                <div key={order.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6B574A]">
                        <span className="font-mono font-semibold text-[#2A1E17]">{order.order_code}</span>
                        <span aria-hidden="true">·</span>
                        <span>Kirim {order.delivery_date ? formatDateID(order.delivery_date) : 'Belum diatur'}</span>
                      </div>
                      <h3 className="text-base font-semibold text-[#2A1E17] mt-0.5 break-words">
                        {order.customer_name}
                      </h3>
                      {order.customer_phone && (
                        <p className="text-xs text-[#6B574A] font-mono tabular-nums">
                          WA: {order.customer_phone}
                        </p>
                      )}
                    </div>
                    <span className={`text-xs shrink-0 ${getPaymentStatusColor(order.payment_status)}`}>
                      {order.payment_status}
                    </span>
                  </div>

                  {/* Daftar Kue */}
                  <div className="bg-[#FAF6F0] rounded-xl p-3 space-y-1 text-xs">
                    {order.items.map((it) => (
                      <div key={it.id} className="flex items-center justify-between gap-2">
                        <span className="text-[#2A1E17] min-w-0 truncate">
                          {it.recipe_name} × {it.quantity}
                        </span>
                        <span className="font-mono tabular-nums text-[#6B574A] shrink-0">
                          {formatIDR(it.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Ringkasan Bayar */}
                  <div className="grid grid-cols-3 gap-2 text-xs pt-0.5">
                    <div className="min-w-0">
                      <span className="block text-[11px] text-[#6B574A]">Total ({totalJars} tpl)</span>
                      <span className="font-mono font-semibold text-[#2A1E17] tabular-nums break-words">
                        {formatIDR(order.total_amount)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-[#6B574A]">Sudah Bayar</span>
                      <span className="font-mono font-semibold text-[#15803D] tabular-nums break-words">
                        {formatIDR(order.total_paid)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-[#6B574A]">Sisa</span>
                      <span
                        className={`font-mono font-semibold tabular-nums break-words ${
                          order.remaining_payment > 0 && !isCancelled ? 'text-[#B4691E]' : 'text-[#6B574A]'
                        }`}
                      >
                        {isCancelled ? '-' : formatIDR(order.remaining_payment)}
                      </span>
                    </div>
                  </div>

                  {/* Status Produksi + Tombol */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <select
                      value={order.production_status}
                      onChange={(e) =>
                        handleQuickProductionStatusChange(order, e.target.value as OrderProductionStatus)
                      }
                      aria-label={`Status produksi ${order.customer_name}`}
                      className={`px-2.5 py-2 min-h-[40px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] text-xs ${getProductionStatusColor(
                        order.production_status
                      )}`}
                    >
                      {PRODUCTION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <div className="no-print flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyWhatsApp(order)}
                        title="Salin rincian pesanan untuk WhatsApp"
                        className="px-2.5 py-2 min-h-[40px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-medium text-[#2A1E17] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedOrderId === order.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#15803D]" />
                            <span className="text-[#15803D]">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin WA</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailOrderId(order.id)}
                        className="px-3 py-2 min-h-[40px] rounded-lg bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold cursor-pointer"
                      >
                        Detail &amp; Bayar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#E5D9CA] bg-[#FAF6F0] text-[#6B574A] text-left">
                  <th className="py-3 px-4 font-semibold">Pelanggan &amp; Kode</th>
                  <th className="py-3 px-3 font-semibold">Daftar Kue</th>
                  <th className="py-3 px-3 font-semibold">Rencana Kirim</th>
                  <th className="py-3 px-3 font-semibold text-right">Total</th>
                  <th className="py-3 px-3 font-semibold text-right">Sudah Bayar</th>
                  <th className="py-3 px-3 font-semibold text-right">Sisa</th>
                  <th className="py-3 px-3 font-semibold">Pembayaran</th>
                  <th className="py-3 px-3 font-semibold">Status Produksi</th>
                  <th className="py-3 px-4 font-semibold text-right no-print">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D9CA]">
                {filteredOrders.map((order) => {
                  const totalJars = order.items.reduce((s, it) => s + it.quantity, 0);
                  const isCancelled = order.payment_status === 'Dibatalkan';
                  return (
                    <tr key={order.id} className="hover:bg-[#FAF6F0]/60 align-top">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#2A1E17]">{order.customer_name}</div>
                        <div className="text-[11px] text-[#6B574A] font-mono tabular-nums mt-0.5">
                          {order.order_code}
                          {order.customer_phone ? ` · ${order.customer_phone}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 max-w-[240px]">
                        <div className="space-y-0.5 text-[#2A1E17]">
                          {order.items.map((it) => (
                            <div key={it.id} className="truncate">
                              {it.quantity}× {it.recipe_name}
                            </div>
                          ))}
                        </div>
                        <div className="text-[11px] text-[#6B574A] mt-0.5 tabular-nums">
                          Total {totalJars} toples
                        </div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap text-[#2A1E17]">
                        <div>{order.delivery_date ? formatDateID(order.delivery_date) : '-'}</div>
                        <div className="text-[11px] text-[#6B574A]">
                          {order.delivery_method ?? 'Ambil sendiri'}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#2A1E17] tabular-nums whitespace-nowrap">
                        {formatIDR(order.total_amount)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-medium text-[#15803D] tabular-nums whitespace-nowrap">
                        {formatIDR(order.total_paid)}
                      </td>
                      <td
                        className={`py-3.5 px-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                          order.remaining_payment > 0 && !isCancelled ? 'text-[#B4691E]' : 'text-[#6B574A]'
                        }`}
                      >
                        {isCancelled ? '-' : formatIDR(order.remaining_payment)}
                      </td>
                      <td className={`py-3.5 px-3 whitespace-nowrap ${getPaymentStatusColor(order.payment_status)}`}>
                        {order.payment_status}
                      </td>
                      <td className="py-3.5 px-3">
                        <select
                          value={order.production_status}
                          onChange={(e) =>
                            handleQuickProductionStatusChange(order, e.target.value as OrderProductionStatus)
                          }
                          aria-label={`Status produksi ${order.customer_name}`}
                          className={`px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] text-xs ${getProductionStatusColor(
                            order.production_status
                          )}`}
                        >
                          {PRODUCTION_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right no-print">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyWhatsApp(order)}
                            title="Salin rincian pesanan untuk WhatsApp"
                            className="p-2 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-[#2A1E17] cursor-pointer"
                          >
                            {copiedOrderId === order.id ? (
                              <Check className="w-3.5 h-3.5 text-[#15803D]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingOrder(order);
                              setFormOpen(true);
                            }}
                            title="Edit pesanan"
                            className="p-2 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-[#2A1E17] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDetailOrderId(order.id)}
                            className="px-3 py-1.5 min-h-[36px] rounded-lg bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
                          >
                            Detail &amp; Bayar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Nota Cetak Khusus 1 Pesanan (tampil hanya saat user klik Cetak Nota) */}
      {printReceiptOrder && (
        <section className="hidden print-only bg-white p-6 space-y-4 border border-[#E5D9CA]">
          <div className="flex items-start justify-between border-b border-[#E5D9CA] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#2A1E17]">NOTA PESANAN KUE KERING PO</h2>
              <p className="text-xs text-[#6B574A] mt-0.5">
                Kode Pesanan: {printReceiptOrder.order_code} · Tanggal Pesan:{' '}
                {formatDateID(printReceiptOrder.order_date)}
              </p>
            </div>
            <div className="text-right text-xs">
              <p className="font-semibold text-[#2A1E17]">{printReceiptOrder.customer_name}</p>
              {printReceiptOrder.customer_phone && <p>{printReceiptOrder.customer_phone}</p>}
              {printReceiptOrder.customer_address && <p>{printReceiptOrder.customer_address}</p>}
            </div>
          </div>

          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#E5D9CA] text-left">
                <th className="py-2">Nama Kue</th>
                <th className="py-2 text-right">Jumlah</th>
                <th className="py-2 text-right">Harga Satuan</th>
                <th className="py-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5D9CA]">
              {printReceiptOrder.items.map((it) => (
                <tr key={it.id}>
                  <td className="py-2">{it.recipe_name}</td>
                  <td className="py-2 text-right font-mono">{it.quantity} toples</td>
                  <td className="py-2 text-right font-mono">{formatIDR(it.selling_price)}</td>
                  <td className="py-2 text-right font-mono font-semibold">{formatIDR(it.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-[#E5D9CA] pt-3 space-y-1 text-xs text-right font-mono">
            <div>
              Total Pesanan: <strong>{formatIDR(printReceiptOrder.total_amount)}</strong>
            </div>
            <div>Sudah Dibayar: {formatIDR(printReceiptOrder.total_paid)}</div>
            <div>
              Sisa Pembayaran:{' '}
              <strong>
                {formatIDR(printReceiptOrder.remaining_payment)} ({printReceiptOrder.payment_status})
              </strong>
            </div>
          </div>

          <div className="text-xs text-[#6B574A] pt-2 border-t border-[#E5D9CA]">
            Rencana Kirim / Ambil: {formatDateID(printReceiptOrder.delivery_date)} (
            {printReceiptOrder.delivery_method ?? 'Ambil sendiri'})
            {printReceiptOrder.notes ? ` · Catatan: ${printReceiptOrder.notes}` : ''}
          </div>
        </section>
      )}

      {/* Modal Tambah / Edit Pesanan */}
      {formOpen && (
        <OrderFormModal
          initialOrder={editingOrder}
          existingOrders={orders}
          recipes={recipes}
          getSuggestedPrice={getSuggestedPrice}
          onClose={() => {
            setFormOpen(false);
            setEditingOrder(null);
          }}
          onSave={(saved) => {
            if (editingOrder) {
              onUpdateOrder(saved);
            } else {
              onAddOrder(saved);
            }
            setFormOpen(false);
            setEditingOrder(null);
          }}
        />
      )}

      {/* Modal Detail Pesanan & Pembayaran Bertahap */}
      {detailOrder && (
        <OrderDetailModal
          order={detailOrder}
          onClose={() => setDetailOrderId(null)}
          onEdit={() => {
            setEditingOrder(detailOrder);
            setDetailOrderId(null);
            setFormOpen(true);
          }}
          onUpdateOrder={onUpdateOrder}
          onDeleteOrder={(id) => {
            onDeleteOrder(id);
            setDetailOrderId(null);
          }}
          onCopyWhatsApp={() => handleCopyWhatsApp(detailOrder)}
          copied={copiedOrderId === detailOrder.id}
          onPrintReceipt={() => handlePrintReceipt(detailOrder.id)}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * MODAL FORM TAMBAH / EDIT PESANAN (Multi-Varian Kue + Opsional DP Awal)
 * ========================================================================== */

function OrderFormModal({
  initialOrder,
  existingOrders,
  recipes,
  getSuggestedPrice,
  onClose,
  onSave,
}: {
  initialOrder: PoOrder | null;
  existingOrders: PoOrder[];
  recipes: Recipe[];
  getSuggestedPrice: (recipeId: string) => number;
  onClose: () => void;
  onSave: (order: PoOrder) => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const firstRecipe = recipes[0];

  const [customerName, setCustomerName] = useState(initialOrder?.customer_name ?? '');
  const [customerPhone, setCustomerPhone] = useState(initialOrder?.customer_phone ?? '');
  const [customerAddress, setCustomerAddress] = useState(initialOrder?.customer_address ?? '');
  const [deliveryMethod, setDeliveryMethod] = useState<'Ambil sendiri' | 'Kurir / Ekspedisi'>(
    initialOrder?.delivery_method ?? 'Ambil sendiri'
  );
  const [orderDate, setOrderDate] = useState(initialOrder?.order_date ?? today);
  const [deliveryDate, setDeliveryDate] = useState(initialOrder?.delivery_date ?? today);
  const [notes, setNotes] = useState(initialOrder?.notes ?? '');

  const [items, setItems] = useState<OrderItem[]>(() => {
    if (initialOrder && initialOrder.items.length > 0) {
      return initialOrder.items;
    }
    const price = firstRecipe ? getSuggestedPrice(firstRecipe.id) : 75000;
    return [
      {
        id: `oi-${Date.now()}`,
        recipe_id: firstRecipe?.id ?? '',
        recipe_name: firstRecipe?.name ?? 'Kue Kering',
        quantity: 2,
        selling_price: price,
        subtotal: 2 * price,
      },
    ];
  });

  // DP awal (khusus saat buat pesanan baru)
  const [initialDp, setInitialDp] = useState<number>(0);
  const [dpMethod, setDpMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [confirmOverpay, setConfirmOverpay] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const totalPreview = useMemo(
    () => items.reduce((s, it) => s + Math.max(1, it.quantity) * Math.max(0, it.selling_price), 0),
    [items]
  );

  const isDpExceeding = !initialOrder && initialDp > totalPreview && totalPreview > 0;

  function addItemRow() {
    const usedIds = new Set(items.map((it) => it.recipe_id));
    const nextRecipe = recipes.find((r) => !usedIds.has(r.id)) ?? recipes[0];
    if (!nextRecipe) return;
    const price = getSuggestedPrice(nextRecipe.id);
    setItems((prev) => [
      ...prev,
      {
        id: `oi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        recipe_id: nextRecipe.id,
        recipe_name: nextRecipe.name,
        quantity: 1,
        selling_price: price,
        subtotal: price,
      },
    ]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg('Nama pelanggan wajib diisi.');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Tambahkan minimal 1 jenis kue ke pesanan.');
      return;
    }
    if (isDpExceeding && !confirmOverpay) {
      setErrorMsg('Centang konfirmasi terlebih dahulu karena nominal DP melebihi total pesanan.');
      return;
    }

    const now = new Date().toISOString();
    const initialPayments: OrderPayment[] = initialOrder
      ? initialOrder.payments
      : initialDp > 0
      ? [
          {
            id: `pay-${Date.now()}`,
            amount: Math.round(initialDp),
            payment_date: orderDate || today,
            payment_method: dpMethod,
            notes: initialDp >= totalPreview ? 'Pembayaran lunas di awal' : 'Uang muka (DP)',
          },
        ]
      : [];

    const draft: PoOrder = {
      id: initialOrder?.id ?? `ord-${Date.now()}`,
      order_code: initialOrder?.order_code ?? generateOrderCode(existingOrders),
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_address: customerAddress.trim(),
      delivery_method: deliveryMethod,
      order_date: orderDate || today,
      delivery_date: deliveryDate || orderDate || today,
      items,
      payments: initialPayments,
      total_amount: totalPreview,
      total_paid: 0,
      remaining_payment: 0,
      payment_status: initialOrder?.payment_status ?? 'Belum bayar',
      production_status: initialOrder?.production_status ?? 'Menunggu produksi',
      notes: notes.trim(),
      created_at: initialOrder?.created_at ?? now,
      updated_at: now,
    };

    onSave(recalculateOrder(draft));
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl border border-[#E5D9CA] max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5D9CA] flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#2A1E17]">
            {initialOrder ? `Edit Pesanan ${initialOrder.order_code}` : 'Catat Pesanan PO Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pesanan"
            className="p-2 min-h-[40px] min-w-[40px] rounded-xl text-[#6B574A] hover:bg-[#FAF6F0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-[#B91C1C] font-medium">
              {errorMsg}
            </div>
          )}

          {/* Data Pelanggan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#6B574A] font-medium mb-1">
                Nama Pelanggan *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Misal: Ibu Sari"
                className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17]"
              />
            </div>
            <div>
              <label className="block text-[#6B574A] font-medium mb-1">
                Nomor WhatsApp
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Misal: 081234567890"
                className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm font-mono text-[#2A1E17]"
              />
            </div>
            <div>
              <label className="block text-[#6B574A] font-medium mb-1">Tanggal Pesan</label>
              <input
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17]"
              />
            </div>
            <div>
              <label className="block text-[#6B574A] font-medium mb-1">Rencana Kirim / Ambil</label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17]"
              />
            </div>
            <div>
              <label className="block text-[#6B574A] font-medium mb-1">Cara Pengiriman</label>
              <select
                value={deliveryMethod}
                onChange={(e) =>
                  setDeliveryMethod(e.target.value as 'Ambil sendiri' | 'Kurir / Ekspedisi')
                }
                className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17]"
              >
                <option value="Ambil sendiri">Ambil sendiri di rumah</option>
                <option value="Kurir / Ekspedisi">Kurir / Ekspedisi</option>
              </select>
            </div>
            <div>
              <label className="block text-[#6B574A] font-medium mb-1">Alamat (Opsional)</label>
              <input
                type="text"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Alamat antar jika pakai kurir"
                className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17]"
              />
            </div>
          </div>

          {/* Daftar Kue yang Dipesan */}
          <div className="space-y-3 pt-3 border-t border-[#E5D9CA]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#2A1E17]">Kue yang Dipesan</h3>
                <p className="text-[11px] text-[#6B574A]">
                  Satu pelanggan bisa pesan beberapa jenis kue sekaligus.
                </p>
              </div>
              <button
                type="button"
                onClick={addItemRow}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kue Lain</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((it, idx) => (
                <div
                  key={it.id}
                  className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={it.recipe_id}
                      onChange={(e) => {
                        const rec = recipes.find((r) => r.id === e.target.value);
                        if (!rec) return;
                        const suggested = getSuggestedPrice(rec.id);
                        setItems((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? {
                                  ...row,
                                  recipe_id: rec.id,
                                  recipe_name: rec.name,
                                  selling_price: suggested,
                                  subtotal: row.quantity * suggested,
                                }
                              : row
                          )
                        );
                      }}
                      className="flex-1 min-w-0 px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs sm:text-sm font-medium text-[#2A1E17]"
                    >
                      {recipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>

                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        title="Hapus item kue"
                        className="p-2 min-h-[40px] rounded-lg text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 items-end">
                    <div>
                      <label className="block text-[11px] text-[#6B574A] mb-1">Jumlah (Toples)</label>
                      <input
                        type="number"
                        min="1"
                        value={it.quantity}
                        onChange={(e) => {
                          const qty = Math.max(1, Math.round(Number(e.target.value) || 1));
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, quantity: qty, subtotal: qty * row.selling_price } : row
                            )
                          );
                        }}
                        className="w-full px-2.5 py-2 min-h-[38px] rounded-lg bg-white border border-[#E5D9CA] font-mono tabular-nums text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6B574A] mb-1">Harga / Toples (Rp)</label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={it.selling_price}
                        onChange={(e) => {
                          const price = Math.max(0, Math.round(Number(e.target.value) || 0));
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, selling_price: price, subtotal: row.quantity * price } : row
                            )
                          );
                        }}
                        className="w-full px-2.5 py-2 min-h-[38px] rounded-lg bg-white border border-[#E5D9CA] font-mono tabular-nums text-xs sm:text-sm"
                      />
                    </div>
                    <div className="text-right pb-2">
                      <span className="block text-[11px] text-[#6B574A]">Subtotal</span>
                      <span className="font-mono font-semibold text-[#2A1E17] tabular-nums text-xs sm:text-sm">
                        {formatIDR(it.quantity * it.selling_price)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1 text-sm">
              <span className="font-semibold text-[#2A1E17]">Total Nilai Pesanan</span>
              <span className="font-mono text-base font-semibold text-[#B4691E] tabular-nums">
                {formatIDR(totalPreview)}
              </span>
            </div>
          </div>

          {/* DP Awal (khusus pesanan baru) */}
          {!initialOrder && (
            <div className="space-y-3 pt-3 border-t border-[#E5D9CA]">
              <h3 className="text-sm font-semibold text-[#2A1E17]">
                Uang Muka / DP Awal (Jika Sudah Bayar)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#6B574A] mb-1">Nominal DP / Bayar Awal (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    value={initialDp || ''}
                    onChange={(e) => {
                      setInitialDp(Math.max(0, Number(e.target.value) || 0));
                      setConfirmOverpay(false);
                    }}
                    placeholder="0 jika belum bayar"
                    className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums text-sm"
                  />
                  {totalPreview > 0 && (
                    <div className="flex items-center gap-2 mt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setInitialDp(Math.round(totalPreview * 0.5));
                          setConfirmOverpay(false);
                        }}
                        className="text-[11px] font-semibold text-[#B4691E] hover:underline cursor-pointer"
                      >
                        Isi DP 50% ({formatIDR(Math.round(totalPreview * 0.5))})
                      </button>
                      <span className="text-[#E5D9CA]">|</span>
                      <button
                        type="button"
                        onClick={() => {
                          setInitialDp(totalPreview);
                          setConfirmOverpay(false);
                        }}
                        className="text-[11px] font-semibold text-[#15803D] hover:underline cursor-pointer"
                      >
                        Bayar Lunas
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[#6B574A] mb-1">Cara Bayar</label>
                  <select
                    value={dpMethod}
                    onChange={(e) => setDpMethod(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isDpExceeding && (
                <label className="flex items-start gap-2 p-3 rounded-xl bg-[#B45309]/10 border border-[#B45309]/30 text-xs text-[#2A1E17] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmOverpay}
                    onChange={(e) => setConfirmOverpay(e.target.checked)}
                    className="mt-0.5 accent-[#B4691E]"
                  />
                  <span>
                    Nominal DP ({formatIDR(initialDp)}) melebihi total pesanan ({formatIDR(totalPreview)}). Saya yakin mencatat kelebihan bayar ini.
                  </span>
                </label>
              )}
            </div>
          )}

          {/* Catatan */}
          <div>
            <label className="block text-[#6B574A] font-medium mb-1">Catatan Pesanan (Opsional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: Tambah pita lebaran, kirim pagi hari..."
              className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E5D9CA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#E5D9CA] text-xs sm:text-sm font-medium text-[#2A1E17] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {initialOrder ? 'Simpan Perubahan' : 'Simpan Pesanan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
 * MODAL DETAIL PESANAN & PEMBAYARAN BERTAHAP
 * ========================================================================== */

function OrderDetailModal({
  order,
  onClose,
  onEdit,
  onUpdateOrder,
  onDeleteOrder,
  onCopyWhatsApp,
  copied,
  onPrintReceipt,
}: {
  order: PoOrder;
  onClose: () => void;
  onEdit: () => void;
  onUpdateOrder: (order: PoOrder) => void;
  onDeleteOrder: (orderId: string) => void;
  onCopyWhatsApp: () => void;
  copied: boolean;
  onPrintReceipt: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [payAmount, setPayAmount] = useState<string>(
    order.remaining_payment > 0 ? String(order.remaining_payment) : ''
  );
  const [payDate, setPayDate] = useState(today);
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS[0]);
  const [payNote, setPayNote] = useState('');
  const [confirmOverpay, setConfirmOverpay] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [payError, setPayError] = useState('');

  const isCancelled = order.payment_status === 'Dibatalkan';
  const parsedAmount = Math.max(0, Math.round(Number(payAmount) || 0));
  const exceedsRemaining = !isCancelled && parsedAmount > order.remaining_payment;

  function handleAddPayment(e: React.FormEvent) {
    e.preventDefault();
    if (parsedAmount <= 0) {
      setPayError('Masukkan nominal pembayaran lebih dari Rp 0.');
      return;
    }
    if (exceedsRemaining && !confirmOverpay) {
      setPayError(
        `Nominal melebihi sisa tagihan (${formatIDR(order.remaining_payment)}). Centang konfirmasi bila memang ada kelebihan bayar.`
      );
      return;
    }

    const newPayment: OrderPayment = {
      id: `pay-${Date.now()}`,
      amount: parsedAmount,
      payment_date: payDate || today,
      payment_method: payMethod,
      notes:
        payNote.trim() ||
        (parsedAmount >= order.remaining_payment ? 'Pelunasan' : 'Cicilan / Tambahan DP'),
    };

    const updated = recalculateOrder({
      ...order,
      payments: [...order.payments, newPayment],
    });
    onUpdateOrder(updated);
    setPayAmount('');
    setPayNote('');
    setConfirmOverpay(false);
    setPayError('');
  }

  function handleRemovePayment(paymentId: string) {
    const updated = recalculateOrder({
      ...order,
      payments: order.payments.filter((p) => p.id !== paymentId),
    });
    onUpdateOrder(updated);
  }

  function handleToggleCancelOrder() {
    const nextCancelled = !isCancelled;
    const updated = recalculateOrder(order, { isCancelled: nextCancelled });
    onUpdateOrder(updated);
  }

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl border border-[#E5D9CA] max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-5 py-4 border-b border-[#E5D9CA] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#6B574A]">
              <span className="font-mono font-semibold text-[#2A1E17]">{order.order_code}</span>
              <span aria-hidden="true">·</span>
              <span>Pesan {formatDateID(order.order_date)}</span>
              <span aria-hidden="true">·</span>
              <span className={getPaymentStatusColor(order.payment_status)}>
                {order.payment_status}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#2A1E17] mt-0.5 truncate">
              {order.customer_name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pesanan"
            className="p-2 min-h-[40px] min-w-[40px] rounded-xl text-[#6B574A] hover:bg-[#FAF6F0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6 text-xs">
          {/* Info Pelanggan & Aksi Cepat */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5D9CA]">
            <div className="space-y-1 text-[#6B574A] min-w-0">
              <p>
                WhatsApp:{' '}
                <strong className="font-mono text-[#2A1E17]">
                  {order.customer_phone || 'Tidak dicatat'}
                </strong>
              </p>
              <p>
                Rencana Kirim:{' '}
                <strong className="text-[#2A1E17]">
                  {order.delivery_date ? formatDateID(order.delivery_date) : '-'} (
                  {order.delivery_method ?? 'Ambil sendiri'})
                </strong>
              </p>
              {order.customer_address && <p>Alamat: {order.customer_address}</p>}
              {order.notes && <p>Catatan: {order.notes}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onCopyWhatsApp}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    <span className="text-[#15803D]">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Info &amp; WA</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onPrintReceipt}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Nota</span>
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>
          </div>

          {/* Item Kue */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#2A1E17]">Rincian Kue Dipesan</h3>
            <div className="bg-[#FAF6F0] rounded-xl border border-[#E5D9CA] divide-y divide-[#E5D9CA]">
              {order.items.map((it) => (
                <div key={it.id} className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-[#2A1E17]">{it.recipe_name}</p>
                    <p className="text-[11px] text-[#6B574A] font-mono tabular-nums">
                      {it.quantity} toples × {formatIDR(it.selling_price)}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-[#2A1E17] tabular-nums shrink-0">
                    {formatIDR(it.subtotal)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Ringkasan Tagihan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#FAF6F0] rounded-xl p-3.5 border border-[#E5D9CA]">
              <span className="text-[11px] text-[#6B574A]">Total Pesanan</span>
              <p className="font-mono text-base font-semibold text-[#2A1E17] tabular-nums mt-0.5">
                {formatIDR(order.total_amount)}
              </p>
            </div>
            <div className="bg-[#FAF6F0] rounded-xl p-3.5 border border-[#E5D9CA]">
              <span className="text-[11px] text-[#6B574A]">Total Sudah Dibayar</span>
              <p className="font-mono text-base font-semibold text-[#15803D] tabular-nums mt-0.5">
                {formatIDR(order.total_paid)}
              </p>
            </div>
            <div className="bg-[#FAF6F0] rounded-xl p-3.5 border border-[#E5D9CA]">
              <span className="text-[11px] text-[#6B574A]">Sisa Pembayaran</span>
              <p className="font-mono text-base font-semibold text-[#B4691E] tabular-nums mt-0.5">
                {isCancelled ? 'Dibatalkan' : formatIDR(order.remaining_payment)}
              </p>
            </div>
          </div>

          {/* Status Produksi */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]">
            <span className="font-semibold text-[#2A1E17]">Status Produksi Saat Ini</span>
            <select
              value={order.production_status}
              onChange={(e) => {
                const nextStatus = e.target.value as OrderProductionStatus;
                onUpdateOrder(
                  recalculateOrder(
                    { ...order, production_status: nextStatus },
                    { isCancelled: nextStatus === 'Dibatalkan' }
                  )
                );
              }}
              className="px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs sm:text-sm font-medium text-[#2A1E17]"
            >
              {PRODUCTION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Form Catat Pembayaran Bertahap */}
          {!isCancelled && (
            <form onSubmit={handleAddPayment} className="space-y-3 pt-3 border-t border-[#E5D9CA]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#B4691E]" />
                  <h3 className="text-sm font-semibold text-[#2A1E17]">
                    Catat Pembayaran Baru (DP / Pelunasan)
                  </h3>
                </div>
                {order.remaining_payment > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPayAmount(String(order.remaining_payment));
                      setConfirmOverpay(false);
                      setPayError('');
                    }}
                    className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    Isi Pas Sisa ({formatIDR(order.remaining_payment)})
                  </button>
                )}
              </div>

              {payError && (
                <div className="p-2.5 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-[#B91C1C] font-medium">
                  {payError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] text-[#6B574A] mb-1">Nominal (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={payAmount}
                    onChange={(e) => {
                      setPayAmount(e.target.value);
                      setConfirmOverpay(false);
                    }}
                    placeholder="Nominal bayar"
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6B574A] mb-1">Tanggal Bayar</label>
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6B574A] mb-1">Cara Bayar</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {exceedsRemaining && (
                <label className="flex items-start gap-2 p-3 rounded-xl bg-[#B45309]/10 border border-[#B45309]/30 text-xs text-[#2A1E17] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmOverpay}
                    onChange={(e) => setConfirmOverpay(e.target.checked)}
                    className="mt-0.5 accent-[#B4691E]"
                  />
                  <span>
                    Nominal pembayaran ({formatIDR(parsedAmount)}) lebih besar dari sisa tagihan (
                    {formatIDR(order.remaining_payment)}). Saya yakin mencatat pembayaran ini.
                  </span>
                </label>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="Catatan pembayaran (misal: Transfer BCA tahap 2)"
                  className="flex-1 px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 min-h-[40px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white font-semibold whitespace-nowrap cursor-pointer"
                >
                  Simpan Pembayaran
                </button>
              </div>
            </form>
          )}

          {/* Riwayat Pembayaran */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#2A1E17]">
              Riwayat Pembayaran ({order.payments.length})
            </h3>
            {order.payments.length === 0 ? (
              <p className="text-[#6B574A] py-2">Belum ada pembayaran tercatat untuk pesanan ini.</p>
            ) : (
              <div className="divide-y divide-[#E5D9CA] border border-[#E5D9CA] rounded-xl">
                {order.payments.map((p) => (
                  <div key={p.id} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono font-semibold text-[#15803D] tabular-nums">
                        {formatIDR(p.amount)}
                      </p>
                      <p className="text-[11px] text-[#6B574A]">
                        {formatDateID(p.payment_date)} · {p.payment_method}
                        {p.notes ? ` · ${p.notes}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePayment(p.id)}
                      title="Hapus catatan pembayaran ini"
                      className="p-2 min-h-[36px] rounded-lg text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Batalkan / Hapus Pesanan */}
          <div className="pt-3 border-t border-[#E5D9CA] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleToggleCancelOrder}
              className="px-3.5 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2A1E17] cursor-pointer"
            >
              {isCancelled ? 'Aktifkan Kembali Pesanan' : 'Batalkan Pesanan'}
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#B91C1C]/30 text-[#B91C1C] hover:bg-[#B91C1C]/5 text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Pesanan</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDeleteOrder(order.id)}
                  className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
                >
                  Ya, Hapus Permanen
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-2 min-h-[40px] rounded-xl border border-[#E5D9CA] text-xs cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
