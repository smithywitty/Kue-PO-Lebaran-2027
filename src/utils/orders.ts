import {
  OrderItem,
  OrderPayment,
  OrderPaymentStatus,
  OrderProductionStatus,
  PoOrder,
} from '../types';
import { formatDateID, formatIDR } from './format';

export interface OrdersDashboardSummary {
  totalActiveOrders: number;
  totalJarsOrdered: number;
  totalOmzet: number;
  totalPaidReceived: number;
  totalRemainingPayment: number;
  unpaidOrPartialCount: number;
  waitingProductionCount: number;
  completedCount: number;
  cancelledCount: number;
}

export function generateOrderCode(existingOrders: PoOrder[]): string {
  let maxNum = 0;
  for (const o of existingOrders) {
    const match = /^PO-(\d+)$/i.exec(o.order_code.trim());
    if (match) {
      const num = Number(match[1]);
      if (Number.isFinite(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  const next = maxNum + 1;
  return `PO-${String(next).padStart(3, '0')}`;
}

export function normalizeOrderItems(items: OrderItem[]): OrderItem[] {
  return items.map((item) => {
    const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
    const price = Math.max(0, Math.round(Number(item.selling_price) || 0));
    return {
      ...item,
      quantity: qty,
      selling_price: price,
      subtotal: qty * price,
    };
  });
}

export function derivePaymentStatus(
  totalAmount: number,
  totalPaid: number,
  isCancelled: boolean
): OrderPaymentStatus {
  if (isCancelled) return 'Dibatalkan';
  if (totalPaid <= 0) return 'Belum bayar';
  if (totalAmount > 0 && totalPaid >= totalAmount) return 'Lunas';
  return 'DP';
}

export function recalculateOrder(
  order: PoOrder,
  options?: { isCancelled?: boolean }
): PoOrder {
  const normalizedItems = normalizeOrderItems(order.items);
  const validPayments: OrderPayment[] = order.payments.map((p) => ({
    ...p,
    amount: Math.max(0, Math.round(Number(p.amount) || 0)),
  }));

  const totalAmount = normalizedItems.reduce((sum, it) => sum + it.subtotal, 0);
  const totalPaid = validPayments.reduce((sum, p) => sum + p.amount, 0);
  const remainingPayment = Math.max(0, totalAmount - totalPaid);

  const isCancelled =
    options?.isCancelled !== undefined
      ? options.isCancelled
      : order.payment_status === 'Dibatalkan' || order.production_status === 'Dibatalkan';

  const paymentStatus = derivePaymentStatus(totalAmount, totalPaid, isCancelled);
  let productionStatus: OrderProductionStatus = order.production_status;
  if (isCancelled) {
    productionStatus = 'Dibatalkan';
  } else if (productionStatus === 'Dibatalkan') {
    productionStatus = 'Menunggu produksi';
  }

  return {
    ...order,
    items: normalizedItems,
    payments: validPayments,
    total_amount: totalAmount,
    total_paid: totalPaid,
    remaining_payment: remainingPayment,
    payment_status: paymentStatus,
    production_status: productionStatus,
    updated_at: new Date().toISOString(),
  };
}

export function computeOrdersSummary(orders: PoOrder[]): OrdersDashboardSummary {
  let totalActiveOrders = 0;
  let totalJarsOrdered = 0;
  let totalOmzet = 0;
  let totalPaidReceived = 0;
  let totalRemainingPayment = 0;
  let unpaidOrPartialCount = 0;
  let waitingProductionCount = 0;
  let completedCount = 0;
  let cancelledCount = 0;

  for (const order of orders) {
    const isCancelled =
      order.payment_status === 'Dibatalkan' || order.production_status === 'Dibatalkan';

    if (isCancelled) {
      cancelledCount += 1;
      continue;
    }

    totalActiveOrders += 1;
    totalJarsOrdered += order.items.reduce((s, it) => s + Math.max(0, it.quantity), 0);
    totalOmzet += order.total_amount;
    totalPaidReceived += order.total_paid;
    totalRemainingPayment += order.remaining_payment;

    if (order.payment_status === 'Belum bayar' || order.payment_status === 'DP') {
      unpaidOrPartialCount += 1;
    }
    if (order.production_status === 'Menunggu produksi') {
      waitingProductionCount += 1;
    }
    if (order.production_status === 'Selesai') {
      completedCount += 1;
    }
  }

  return {
    totalActiveOrders,
    totalJarsOrdered,
    totalOmzet,
    totalPaidReceived,
    totalRemainingPayment,
    unpaidOrPartialCount,
    waitingProductionCount,
    completedCount,
    cancelledCount,
  };
}

export function buildOrderWhatsAppText(order: PoOrder): string {
  const itemLines = order.items
    .map(
      (it, idx) =>
        `${idx + 1}. ${it.recipe_name} × ${it.quantity} toples (${formatIDR(it.subtotal)})`
    )
    .join('\n');

  const lines = [
    `Halo Kak ${order.customer_name}, berikut rincian pesanan kue kering PO Lebaran (${order.order_code}):`,
    '',
    itemLines,
    '',
    `Total Pesanan: ${formatIDR(order.total_amount)}`,
    `Sudah Dibayar: ${formatIDR(order.total_paid)}`,
    `Sisa Pembayaran: ${formatIDR(order.remaining_payment)} (${order.payment_status})`,
    `Rencana Kirim/Ambil: ${order.delivery_date ? formatDateID(order.delivery_date) : 'Menunggu konfirmasi'} (${order.delivery_method ?? 'Ambil sendiri'})`,
  ];

  if (order.customer_address) {
    lines.push(`Alamat: ${order.customer_address}`);
  }
  if (order.notes) {
    lines.push(`Catatan: ${order.notes}`);
  }
  lines.push('', 'Terima kasih sudah memesan!');

  return lines.join('\n');
}

function csvEscape(val: string | number): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportOrdersToCsv(orders: PoOrder[]): void {
  const headers = [
    'Kode Pesanan',
    'Tanggal Pesan',
    'Tanggal Kirim',
    'Nama Pelanggan',
    'No WhatsApp',
    'Metode',
    'Daftar Kue',
    'Total Toples',
    'Total Pesanan (Rp)',
    'Sudah Dibayar (Rp)',
    'Sisa Pembayaran (Rp)',
    'Status Pembayaran',
    'Status Produksi',
    'Catatan',
  ];

  const rows = orders.map((o) => {
    const itemsText = o.items.map((it) => `${it.recipe_name} (${it.quantity})`).join('; ');
    const totalJars = o.items.reduce((s, it) => s + it.quantity, 0);
    return [
      o.order_code,
      o.order_date,
      o.delivery_date,
      o.customer_name,
      o.customer_phone,
      o.delivery_method ?? 'Ambil sendiri',
      itemsText,
      totalJars,
      o.total_amount,
      o.total_paid,
      o.remaining_payment,
      o.payment_status,
      o.production_status,
      o.notes,
    ]
      .map(csvEscape)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rekap-pesanan-po-lebaran-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
