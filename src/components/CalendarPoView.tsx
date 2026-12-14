import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { CalendarPhase, CalendarTask, PoOrder } from '../types';
import { formatDateID, formatIDR } from '../utils/format';

interface CalendarPoViewProps {
  tasks: CalendarTask[];
  orders: PoOrder[];
  targetLebaranDate: string;
  onUpdateTargetLebaranDate: (date: string) => void;
  onToggleTask: (taskId: string) => void;
  onUpdateTask: (task: CalendarTask) => void;
  onAddTask: (task: CalendarTask) => void;
  onDeleteTask: (taskId: string) => void;
  onResetCalendarTasks: () => void;
  onOpenOrders: () => void;
}

const PHASES: CalendarPhase[] = [
  'Tahap 1 — Persiapan',
  'Tahap 2 — Buka PO',
  'Tahap 3 — Persiapan Bahan',
  'Tahap 4 — Produksi & Kemas',
  'Tahap 5 — Pengiriman',
];

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getInitialMonthDate(tasks: CalendarTask[], targetLebaranDate: string): { year: number; month: number } {
  const ref = targetLebaranDate || tasks[0]?.task_date || new Date().toISOString().slice(0, 10);
  const parts = ref.split('-').map(Number);
  if (parts.length >= 2 && parts[0] > 2000 && parts[1] >= 1 && parts[1] <= 12) {
    return { year: parts[0], month: parts[1] - 1 };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function CalendarPoView({
  tasks,
  orders,
  targetLebaranDate,
  onUpdateTargetLebaranDate,
  onToggleTask,
  onUpdateTask,
  onAddTask,
  onDeleteTask,
  onResetCalendarTasks,
  onOpenOrders,
}: CalendarPoViewProps) {
  const [viewMode, setViewMode] = useState<'checklist' | 'calendar'>('checklist');
  const [phaseFilter, setPhaseFilter] = useState<'Semua' | CalendarPhase>('Semua');
  const [showAddForm, setShowAddForm] = useState(false);
  const [notice, setNotice] = useState('');

  const initialYM = useMemo(
    () => getInitialMonthDate(tasks, targetLebaranDate),
    [tasks, targetLebaranDate]
  );
  const [calYear, setCalYear] = useState(initialYM.year);
  const [calMonth, setCalMonth] = useState(initialYM.month);
  const [selectedDayIso, setSelectedDayIso] = useState<string>(targetLebaranDate || '');

  // New task form state
  const [newPhase, setNewPhase] = useState<CalendarPhase>(PHASES[0]);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState(
    targetLebaranDate || new Date().toISOString().slice(0, 10)
  );
  const [formError, setFormError] = useState('');

  const completedCount = tasks.filter((t) => t.is_completed).length;
  const progressPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const activeOrders = useMemo(
    () => orders.filter((o) => o.payment_status !== 'Dibatalkan' && o.production_status !== 'Dibatalkan'),
    [orders]
  );

  const filteredTasks = useMemo(() => {
    const list =
      phaseFilter === 'Semua' ? tasks : tasks.filter((t) => t.phase === phaseFilter);
    return [...list].sort((a, b) => (a.task_date || '').localeCompare(b.task_date || ''));
  }, [tasks, phaseFilter]);

  // Kalender grid (Senin - Minggu)
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Senin = 0
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: { iso: string; day: number }[] = [];

    for (let i = 0; i < startWeekday; i += 1) {
      cells.push({ iso: '', day: 0 });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, day: d });
    }
    return cells;
  }, [calYear, calMonth]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, CalendarTask[]>();
    for (const t of tasks) {
      if (!t.task_date) continue;
      const arr = map.get(t.task_date) ?? [];
      arr.push(t);
      map.set(t.task_date, arr);
    }
    return map;
  }, [tasks]);

  const ordersByDeliveryDate = useMemo(() => {
    const map = new Map<string, PoOrder[]>();
    for (const o of activeOrders) {
      if (!o.delivery_date) continue;
      const arr = map.get(o.delivery_date) ?? [];
      arr.push(o);
      map.set(o.delivery_date, arr);
    }
    return map;
  }, [activeOrders]);

  function openAddModal(prefillDate?: string) {
    setFormError('');
    setNewTitle('');
    setNewDesc('');
    setNewDate(
      prefillDate || selectedDayIso || targetLebaranDate || new Date().toISOString().slice(0, 10)
    );
    if (phaseFilter !== 'Semua') {
      setNewPhase(phaseFilter);
    }
    setShowAddForm(true);
  }

  function handlePrevMonth() {
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
  }

  function handleAddTaskSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) {
      setFormError('Nama kegiatan wajib diisi.');
      return;
    }
    const chosenDate = newDate || new Date().toISOString().slice(0, 10);
    onAddTask({
      id: `task-custom-${Date.now()}`,
      phase: newPhase,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Jadwal kegiatan persiapan PO kue kering.',
      task_date: chosenDate,
      is_completed: false,
      notes: '',
    });

    if (phaseFilter !== 'Semua' && phaseFilter !== newPhase) {
      setPhaseFilter('Semua');
    }

    const parts = chosenDate.split('-').map(Number);
    if (parts.length >= 2 && parts[0] > 2000 && parts[1] >= 1 && parts[1] <= 12) {
      setCalYear(parts[0]);
      setCalMonth(parts[1] - 1);
    }
    setSelectedDayIso(chosenDate);

    setNewTitle('');
    setNewDesc('');
    setFormError('');
    setShowAddForm(false);
    setNotice('Jadwal baru berhasil ditambahkan.');
    window.setTimeout(() => setNotice(''), 2500);
  }

  const selectedDayTasks = selectedDayIso ? tasksByDate.get(selectedDayIso) ?? [] : [];
  const selectedDayOrders = selectedDayIso ? ordersByDeliveryDate.get(selectedDayIso) ?? [] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Kalender PO &amp; Checklist Produksi
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1">
            Atur jadwal persiapan, batas tutup PO, belanja bahan, pemanggangan, dan pantau tanggal kirim pesanan pelanggan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {notice && (
            <span className="text-xs font-semibold text-[#15803D]">{notice}</span>
          )}
          <button
            type="button"
            onClick={() => openAddModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Jadwal</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Progres & Target Lebaran */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-[#6B574A]">Progres Persiapan &amp; Produksi PO</p>
              <p className="text-lg sm:text-xl font-semibold text-[#2A1E17] tabular-nums mt-0.5">
                {completedCount} dari {tasks.length} langkah selesai ({progressPct}%)
              </p>
            </div>
            <button
              type="button"
              onClick={onResetCalendarTasks}
              title="Kembalikan daftar checklist ke bawaan awal"
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs text-[#6B574A] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Awal</span>
            </button>
          </div>
          <div className="w-full h-2.5 bg-[#FAF6F0] rounded-full overflow-hidden border border-[#E5D9CA]">
            <div
              className="h-full bg-[#15803D] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-2">
          <label className="block text-xs font-semibold text-[#2A1E17]">
            Perkiraan Tanggal Lebaran / Puncak Kirim
          </label>
          <input
            type="date"
            value={targetLebaranDate}
            onChange={(e) => onUpdateTargetLebaranDate(e.target.value)}
            className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm font-mono text-[#2A1E17]"
          />
          <p className="text-[11px] text-[#6B574A] leading-relaxed">
            Tanggal perkiraan awal — silakan sesuaikan dengan pengumuman resmi pemerintah dan jadwal PO Anda.
          </p>
        </div>
      </section>

      {/* Modal Tambah Tugas */}
      {showAddForm && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowAddForm(false)}
        >
          <div
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-[#E5D9CA] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E5D9CA] flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#2A1E17]">Tambah Jadwal Kegiatan Baru</h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                aria-label="Tutup form jadwal"
                className="p-2 min-h-[40px] min-w-[40px] rounded-xl text-[#6B574A] hover:bg-[#FAF6F0] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTaskSubmit} className="p-5 space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-[#B91C1C] font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#6B574A] mb-1">Tahap PO</label>
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value as CalendarPhase)}
                    className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  >
                    {PHASES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#6B574A] mb-1">Tanggal Target</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#6B574A] mb-1">Nama Kegiatan *</label>
                  <input
                    type="text"
                    autoFocus
                    value={newTitle}
                    onChange={(e) => {
                      setNewTitle(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Misal: Beli tambahan toples ukuran 500 g di toko plastik"
                    className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#6B574A] mb-1">Keterangan (Opsional)</label>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Catatan singkat supaya tidak lupa..."
                    className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E5D9CA]">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#E5D9CA] text-[#2A1E17] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white font-semibold cursor-pointer"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Switcher Tampilan Checklist vs Kalender Bulan */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-white border border-[#E5D9CA] rounded-xl p-1">
          <button
            type="button"
            onClick={() => setViewMode('checklist')}
            className={`px-4 py-2 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'checklist'
                ? 'bg-[#2A1E17] text-white'
                : 'text-[#6B574A] hover:text-[#2A1E17]'
            }`}
          >
            Checklist 5 Tahap
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'calendar'
                ? 'bg-[#2A1E17] text-white'
                : 'text-[#6B574A] hover:text-[#2A1E17]'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Kalender Bulanan</span>
          </button>
        </div>

        {viewMode === 'checklist' && (
          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value as 'Semua' | CalendarPhase)}
            aria-label="Filter tahap checklist"
            className="px-3.5 py-2 min-h-[40px] rounded-xl bg-white border border-[#E5D9CA] text-xs font-medium text-[#2A1E17]"
          >
            <option value="Semua">Semua Tahap ({tasks.length})</option>
            {PHASES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* VIEW 1: CHECKLIST 5 TAHAP */}
      {viewMode === 'checklist' && (
        <section className="bg-white border border-[#E5D9CA] rounded-2xl divide-y divide-[#E5D9CA]">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 sm:p-5 space-y-2.5 ${task.is_completed ? 'bg-[#FAF6F0]/60' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
                >
                  {task.is_completed ? (
                    <CheckSquare className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-5 h-5 text-[#6B574A] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#B4691E]">{task.phase}</p>
                    <h3
                      className={`text-sm sm:text-base font-semibold mt-0.5 break-words ${
                        task.is_completed ? 'line-through text-[#6B574A]' : 'text-[#2A1E17]'
                      }`}
                    >
                      {task.title}
                    </h3>
                    <p className="text-xs text-[#6B574A] mt-0.5 leading-relaxed">
                      {task.description}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  title="Hapus tugas"
                  className="p-2 min-h-[38px] rounded-lg text-[#6B574A] hover:text-[#B91C1C] shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="pl-8 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                <div className="sm:col-span-4">
                  <label className="block text-[11px] text-[#6B574A] mb-0.5">Tanggal Target</label>
                  <input
                    type="date"
                    value={task.task_date}
                    onChange={(e) => onUpdateTask({ ...task, task_date: e.target.value })}
                    className="w-full px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-8">
                  <label className="block text-[11px] text-[#6B574A] mb-0.5">Catatan Pribadi</label>
                  <input
                    type="text"
                    value={task.notes ?? ''}
                    onChange={(e) => onUpdateTask({ ...task, notes: e.target.value })}
                    placeholder="Tambahkan catatan (opsional)..."
                    className="w-full px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#FAF6F0] border border-[#E5D9CA] text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* VIEW 2: KALENDER BULANAN INTERAKTIF */}
      {viewMode === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Bulan sebelumnya"
                className="p-2 min-h-[40px] min-w-[40px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-base sm:text-lg font-semibold text-[#2A1E17]">
                {MONTH_NAMES[calMonth]} {calYear}
              </h2>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Bulan berikutnya"
                className="p-2 min-h-[40px] min-w-[40px] rounded-xl border border-[#E5D9CA] hover:bg-[#FAF6F0] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#6B574A]">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell, idx) => {
                if (!cell.iso) {
                  return <div key={`empty-${idx}`} className="h-12 sm:h-14" />;
                }
                const dayTasks = tasksByDate.get(cell.iso) ?? [];
                const dayOrders = ordersByDeliveryDate.get(cell.iso) ?? [];
                const isSelected = selectedDayIso === cell.iso;
                const isTargetDay = targetLebaranDate === cell.iso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedDayIso(cell.iso)}
                    className={`h-12 sm:h-14 rounded-xl border p-1 flex flex-col items-center justify-between text-xs cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#2A1E17] text-white border-[#2A1E17]'
                        : isTargetDay
                        ? 'bg-[#F2EAE0] border-[#B4691E] text-[#2A1E17]'
                        : 'bg-[#FAF6F0]/60 border-[#E5D9CA] text-[#2A1E17] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    <span className="font-mono tabular-nums font-semibold">{cell.day}</span>
                    <div className="flex items-center gap-1 text-[10px] leading-none">
                      {dayTasks.length > 0 && (
                        <span className={isSelected ? 'text-[#F2EAE0]' : 'text-[#B4691E] font-semibold'}>
                          {dayTasks.length}T
                        </span>
                      )}
                      {dayOrders.length > 0 && (
                        <span className={isSelected ? 'text-white' : 'text-[#15803D] font-semibold'}>
                          {dayOrders.length}K
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] text-[#6B574A]">
              Keterangan: <strong className="text-[#B4691E]">T</strong> = Jadwal Tugas ·{' '}
              <strong className="text-[#15803D]">K</strong> = Jadwal Kirim Pesanan PO
            </p>
          </section>

          {/* Detail Tanggal Terpilih */}
          <section className="lg:col-span-5 bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs text-[#6B574A]">Agenda Tanggal Dipilih</p>
                <h3 className="text-base sm:text-lg font-semibold text-[#2A1E17] mt-0.5">
                  {selectedDayIso ? formatDateID(selectedDayIso) : 'Pilih tanggal di kalender'}
                </h3>
                {selectedDayIso === targetLebaranDate && (
                  <p className="text-xs font-semibold text-[#B4691E] mt-1">
                    Perkiraan Hari Raya / Puncak Pengiriman
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => openAddModal(selectedDayIso || undefined)}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-xl bg-[#F2EAE0] hover:bg-[#E7DAC9] text-xs font-semibold text-[#2A1E17] shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#B4691E]" />
                <span>Tambah di Tanggal Ini</span>
              </button>
            </div>

            {/* Tugas di tanggal ini */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[#2A1E17]">
                Jadwal Checklist ({selectedDayTasks.length})
              </h4>
              {selectedDayTasks.length === 0 ? (
                <p className="text-xs text-[#6B574A]">Tidak ada tugas dijadwalkan di tanggal ini.</p>
              ) : (
                <div className="divide-y divide-[#E5D9CA] border border-[#E5D9CA] rounded-xl">
                  {selectedDayTasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onToggleTask(t.id)}
                      className="w-full p-3 flex items-start gap-2.5 text-left hover:bg-[#FAF6F0] cursor-pointer"
                    >
                      {t.is_completed ? (
                        <CheckSquare className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#6B574A] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold ${
                            t.is_completed ? 'line-through text-[#6B574A]' : 'text-[#2A1E17]'
                          }`}
                        >
                          {t.title}
                        </p>
                        <p className="text-[11px] text-[#6B574A]">{t.phase}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Pesanan Kirim di tanggal ini */}
            <div className="space-y-2 pt-2 border-t border-[#E5D9CA]">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-[#2A1E17]">
                  Pesanan PO Jatuh Tempo Kirim ({selectedDayOrders.length})
                </h4>
                {selectedDayOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={onOpenOrders}
                    className="text-[11px] font-semibold text-[#B4691E] hover:underline cursor-pointer"
                  >
                    Buka Pesanan
                  </button>
                )}
              </div>
              {selectedDayOrders.length === 0 ? (
                <p className="text-xs text-[#6B574A]">
                  Belum ada jadwal kirim pesanan pelanggan di tanggal ini.
                </p>
              ) : (
                <div className="divide-y divide-[#E5D9CA] border border-[#E5D9CA] rounded-xl">
                  {selectedDayOrders.map((ord) => (
                    <div key={ord.id} className="p-3 text-xs space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#2A1E17]">{ord.customer_name}</span>
                        <span className="font-mono font-semibold text-[#2A1E17] tabular-nums">
                          {formatIDR(ord.total_amount)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B574A]">
                        {ord.items.map((it) => `${it.quantity}× ${it.recipe_name}`).join(', ')}
                      </p>
                      <p className="text-[11px] text-[#B4691E]">
                        {ord.payment_status} · {ord.production_status}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
