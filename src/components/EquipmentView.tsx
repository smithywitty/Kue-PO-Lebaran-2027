import { useMemo, useState } from 'react';
import { ArrowRight, Check, Edit3, Info, Plus, Trash2, X } from 'lucide-react';
import {
  DepreciationCostsPerBatch,
  EquipmentItem,
  EquipmentSelection,
  EquipmentTier,
} from '../types';
import { calculateEquipmentCapitalSummary } from '../utils/calculations';
import { formatDateID, formatIDR } from '../utils/format';

interface EquipmentViewProps {
  equipment: EquipmentItem[];
  selections: Record<string, EquipmentSelection>;
  onUpdateSelection: (eqId: string, patch: Partial<EquipmentSelection>) => void;
  onApplyPreset: (tier: EquipmentTier, includeOptional: boolean) => void;
  onTransferDepreciationToHpp: (dep: DepreciationCostsPerBatch) => void;
  onAddEquipment: (item: EquipmentItem) => void;
  onUpdateEquipment: (item: EquipmentItem) => void;
  onDeleteEquipment: (eqId: string) => void;
}

const EQUIPMENT_CATEGORIES: EquipmentItem['category'][] = [
  'Pemanas & Pengaduk',
  'Pengukuran & Persiapan',
  'Pemanggangan & Kemasan',
];

export function EquipmentView({
  equipment,
  selections,
  onUpdateSelection,
  onApplyPreset,
  onTransferDepreciationToHpp,
  onAddEquipment,
  onUpdateEquipment,
  onDeleteEquipment,
}: EquipmentViewProps) {
  const [transferred, setTransferred] = useState(false);
  const [editingItem, setEditingItem] = useState<EquipmentItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const summary = useMemo(
    () => calculateEquipmentCapitalSummary(equipment, selections),
    [equipment, selections]
  );

  const totalDepreciationPerBatch =
    summary.depreciationPerBatch.oven +
    summary.depreciationPerBatch.mixer +
    summary.depreciationPerBatch.timbangan +
    summary.depreciationPerBatch.lainnya;

  function handleTransfer() {
    onTransferDepreciationToHpp(summary.depreciationPerBatch);
    setTransferred(true);
    setTimeout(() => setTransferred(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2A1E17]">
            Panduan Peralatan &amp; Modal Awal ({equipment.length} Alat)
          </h1>
          <p className="text-xs sm:text-sm text-[#6B574A] mt-1 leading-relaxed">
            Pilih alat yang belum Anda punya, lalu ubah nama, harga, atau keterangannya sesuai kondisi dapur Anda. Tersimpan otomatis di perangkat ini.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onApplyPreset('ekonomis', false)}
            className="px-3.5 py-2 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] hover:bg-[#F2EAE0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
          >
            Paket Hemat (Alat Wajib)
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('menengah', true)}
            className="px-3.5 py-2 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] hover:bg-[#F2EAE0] text-xs font-semibold text-[#2A1E17] whitespace-nowrap cursor-pointer"
          >
            Paket Lengkap
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Alat Baru</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Modal Awal & Perbandingan Paket */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#2A1E17]">Ringkasan Modal Alat yang Dipilih</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#FAF6F0] rounded-xl p-3.5 min-w-0">
              <p className="text-xs text-[#6B574A]">Alat Wajib</p>
              <p className="text-base sm:text-lg font-mono font-semibold text-[#2A1E17] tabular-nums mt-0.5 break-words">
                {formatIDR(summary.mandatoryTotal)}
              </p>
            </div>
            <div className="bg-[#FAF6F0] rounded-xl p-3.5 min-w-0">
              <p className="text-xs text-[#6B574A]">Alat Tambahan</p>
              <p className="text-base sm:text-lg font-mono font-semibold text-[#2A1E17] tabular-nums mt-0.5 break-words">
                {formatIDR(summary.optionalTotal)}
              </p>
            </div>
            <div className="bg-[#B4691E]/10 border border-[#B4691E]/30 rounded-xl p-3.5 min-w-0">
              <p className="text-xs text-[#B4691E] font-semibold">Total Modal Alat</p>
              <p className="text-base sm:text-lg font-mono font-semibold text-[#B4691E] tabular-nums mt-0.5 break-words">
                {formatIDR(summary.grandTotal)}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5D9CA] text-xs space-y-1">
            <span className="text-[#6B574A] block">Perbandingan Total Alat Wajib (Jika Beli Baru Semua):</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 font-mono text-[#2A1E17] tabular-nums">
              <span>Ekonomis: {formatIDR(summary.ekonomisTotal)}</span>
              <span>Menengah: {formatIDR(summary.menengahTotal)}</span>
              <span>Premium: {formatIDR(summary.premiumTotal)}</span>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E5D9CA] rounded-2xl p-4 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-[#2A1E17]">Biaya Pakai Alat per 1× Adonan</h2>
            <p className="text-xs text-[#6B574A] leading-relaxed">
              Harga beli alat tidak langsung dibebankan sekaligus ke satu toples, melainkan dibagi rata sesuai perkiraan awetnya alat:
            </p>
            <div className="text-lg sm:text-xl font-mono font-semibold text-[#15803D] tabular-nums">
              {formatIDR(totalDepreciationPerBatch)}{' '}
              <span className="text-xs font-sans font-normal text-[#6B574A]">/ 1× bikin adonan</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTransfer}
            className="w-full py-2.5 px-4 min-h-[44px] rounded-xl bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            {transferred ? <Check className="w-4 h-4 shrink-0" /> : <ArrowRight className="w-4 h-4 shrink-0" />}
            <span>{transferred ? 'Biaya Alat Sudah Dimasukkan' : 'Masukkan ke Hitungan Modal Kue'}</span>
          </button>
        </section>
      </div>

      {/* Daftar Peralatan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {equipment.map((eq) => {
          const sel = selections[eq.id] ?? {
            equipment_id: eq.id,
            selected: eq.necessity === 'Wajib',
            tier: 'ekonomis' as EquipmentTier,
          };
          const activeTier = eq.tiers[sel.tier];
          const isConfirmingDelete = confirmDeleteId === eq.id;

          return (
            <article
              key={eq.id}
              className={`bg-white border rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4 transition-colors min-w-0 ${
                sel.selected ? 'border-[#B4691E]/60' : 'border-[#E5D9CA] opacity-85'
              }`}
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <label className="flex items-start gap-3 cursor-pointer min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={sel.selected}
                      onChange={(e) => onUpdateSelection(eq.id, { selected: e.target.checked })}
                      className="mt-1 w-4 h-4 accent-[#B4691E] shrink-0 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span
                          className={`font-semibold ${
                            eq.necessity === 'Wajib' ? 'text-[#B4691E]' : 'text-[#6B574A]'
                          }`}
                        >
                          {eq.necessity === 'Wajib' ? 'Wajib Punya' : 'Tambahan'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#6B574A]">{eq.category}</span>
                      </div>
                      <h3 className="text-base font-semibold text-[#2A1E17] mt-0.5 break-words">{eq.name}</h3>
                    </div>
                  </label>
                  <div className="text-right font-mono shrink-0">
                    <div className="text-sm font-semibold text-[#2A1E17] tabular-nums">
                      {formatIDR(activeTier.estimated_price)}
                    </div>
                    <div className="text-[10px] text-[#6B574A]">
                      {formatDateID(eq.price_updated_at)}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#6B574A] leading-relaxed">{eq.function_desc}</p>

                {/* Pilihan Kelas Alat */}
                <div className="grid grid-cols-3 gap-1.5 bg-[#FAF6F0] p-1 rounded-xl">
                  {(['ekonomis', 'menengah', 'premium'] as EquipmentTier[]).map((tierKey) => (
                    <button
                      key={tierKey}
                      type="button"
                      onClick={() => onUpdateSelection(eq.id, { tier: tierKey, selected: true })}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                        sel.tier === tierKey
                          ? 'bg-white text-[#2A1E17] shadow-xs'
                          : 'text-[#6B574A] hover:text-[#2A1E17]'
                      }`}
                    >
                      {tierKey}
                    </button>
                  ))}
                </div>

                <div className="bg-[#FAF6F0]/80 rounded-xl p-3 text-xs space-y-1">
                  <p className="font-semibold text-[#2A1E17]">{activeTier.label}</p>
                  <p className="text-[#6B574A]">{activeTier.spec}</p>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#E5D9CA]">
                <div className="text-[11px] text-[#6B574A] space-y-1 leading-relaxed">
                  <p>
                    <strong className="text-[#2A1E17]">Syarat minimal:</strong> {eq.minimum_spec}
                  </p>
                  <p>
                    <strong className="text-[#2A1E17]">Tips pilih alat:</strong> {eq.buying_tips}
                  </p>
                  <p className="flex items-start gap-1">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B4691E]" />
                    <span>Pengganti sederhana: {eq.alternative_tool}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5D9CA]/60">
                  <span className="text-[11px] text-[#6B574A] font-mono tabular-nums">
                    Perkiraan awet: {eq.estimated_lifespan_batches}× adonan
                  </span>
                  {isConfirmingDelete ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteEquipment(eq.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-3 py-1.5 min-h-[36px] rounded-lg bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] text-xs font-medium text-[#2A1E17] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(eq);
                          setShowAddModal(false);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-xs font-medium text-[#2A1E17] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Alat</span>
                      </button>
                      {equipment.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(eq.id)}
                          aria-label={`Hapus ${eq.name}`}
                          className="p-2 min-h-[36px] rounded-lg border border-[#E5D9CA] hover:bg-[#FAF6F0] text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {(showAddModal || editingItem) && (
        <EquipmentFormModal
          initial={editingItem}
          onClose={() => {
            setShowAddModal(false);
            setEditingItem(null);
          }}
          onSave={(saved) => {
            if (editingItem) {
              onUpdateEquipment(saved);
            } else {
              onAddEquipment(saved);
            }
            setShowAddModal(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
}

function EquipmentFormModal({
  initial,
  onSave,
  onClose,
}: {
  initial: EquipmentItem | null;
  onSave: (item: EquipmentItem) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [category, setCategory] = useState<EquipmentItem['category']>(
    initial?.category ?? 'Pemanggangan & Kemasan'
  );
  const [necessity, setNecessity] = useState<EquipmentItem['necessity']>(
    initial?.necessity ?? 'Wajib'
  );
  const [functionDesc, setFunctionDesc] = useState(initial?.function_desc ?? '');
  const [minimumSpec, setMinimumSpec] = useState(initial?.minimum_spec ?? '');
  const [buyingTips, setBuyingTips] = useState(initial?.buying_tips ?? '');
  const [alternativeTool, setAlternativeTool] = useState(initial?.alternative_tool ?? '');
  const [lifespan, setLifespan] = useState(String(initial?.estimated_lifespan_batches ?? 300));

  const [ekoLabel, setEkoLabel] = useState(initial?.tiers.ekonomis.label ?? 'Paket Ekonomis');
  const [ekoSpec, setEkoSpec] = useState(initial?.tiers.ekonomis.spec ?? 'Spesifikasi standar');
  const [ekoPrice, setEkoPrice] = useState(String(initial?.tiers.ekonomis.estimated_price ?? 100000));

  const [menLabel, setMenLabel] = useState(initial?.tiers.menengah.label ?? 'Paket Menengah');
  const [menSpec, setMenSpec] = useState(initial?.tiers.menengah.spec ?? 'Spesifikasi menengah');
  const [menPrice, setMenPrice] = useState(String(initial?.tiers.menengah.estimated_price ?? 250000));

  const [premLabel, setPremLabel] = useState(initial?.tiers.premium.label ?? 'Paket Premium');
  const [premSpec, setPremSpec] = useState(initial?.tiers.premium.spec ?? 'Spesifikasi lengkap');
  const [premPrice, setPremPrice] = useState(String(initial?.tiers.premium.estimated_price ?? 500000));

  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama peralatan wajib diisi.');
      return;
    }
    const lifeNum = Math.max(1, Number(lifespan) || 1);
    const pEko = Math.max(0, Number(ekoPrice) || 0);
    const pMen = Math.max(0, Number(menPrice) || 0);
    const pPrem = Math.max(0, Number(premPrice) || 0);

    onSave({
      id: initial?.id ?? `eq-custom-${Date.now()}`,
      name: name.trim(),
      category,
      necessity,
      function_desc: functionDesc.trim() || 'Peralatan pendukung produksi kue kering.',
      minimum_spec: minimumSpec.trim() || 'Sesuai kebutuhan kapasitas dapur.',
      buying_tips: buyingTips.trim() || 'Pilih bahan aman untuk makanan dan mudah dibersihkan.',
      alternative_tool: alternativeTool.trim() || 'Sesuaikan dengan alat yang tersedia di rumah.',
      estimated_lifespan_batches: lifeNum,
      price_updated_at: new Date().toISOString().slice(0, 10),
      tiers: {
        ekonomis: {
          label: ekoLabel.trim() || 'Ekonomis',
          spec: ekoSpec.trim() || '-',
          estimated_price: pEko,
        },
        menengah: {
          label: menLabel.trim() || 'Menengah',
          spec: menSpec.trim() || '-',
          estimated_price: pMen,
        },
        premium: {
          label: premLabel.trim() || 'Premium',
          spec: premSpec.trim() || '-',
          estimated_price: pPrem,
        },
      },
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E5D9CA] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#2A1E17]">
            {initial ? `Edit Alat: ${initial.name}` : 'Tambah Peralatan Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form peralatan"
            className="p-2 rounded-lg hover:bg-[#FAF6F0] text-[#6B574A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#2A1E17] mb-1">Nama Peralatan *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Termometer Oven"
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] text-sm text-[#2A1E17]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#2A1E17] mb-1">Kelompok Alat</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EquipmentItem['category'])}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              >
                {EQUIPMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-[#2A1E17] mb-1">Kebutuhan</label>
                <select
                  value={necessity}
                  onChange={(e) => setNecessity(e.target.value as EquipmentItem['necessity'])}
                  className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
                >
                  <option value="Wajib">Wajib Punya</option>
                  <option value="Opsional">Tambahan</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#2A1E17] mb-1">Awet (Berapa Kali Pakai)</label>
                <input
                  type="number"
                  min="1"
                  value={lifespan}
                  onChange={(e) => setLifespan(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA] font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-medium text-[#2A1E17] mb-1">Kegunaan Alat</label>
              <textarea
                rows={2}
                value={functionDesc}
                onChange={(e) => setFunctionDesc(e.target.value)}
                placeholder="Jelaskan kegunaan alat ini saat membuat kue kering..."
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#2A1E17] mb-1">Syarat Minimal</label>
              <input
                type="text"
                value={minimumSpec}
                onChange={(e) => setMinimumSpec(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#2A1E17] mb-1">Pengganti Sederhana</label>
              <input
                type="text"
                value={alternativeTool}
                onChange={(e) => setAlternativeTool(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-medium text-[#2A1E17] mb-1">Tips Memilih Alat</label>
              <input
                type="text"
                value={buyingTips}
                onChange={(e) => setBuyingTips(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF6F0] border border-[#E5D9CA]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5D9CA] space-y-3">
            <h3 className="text-sm font-semibold text-[#2A1E17]">Harga &amp; Keterangan Pilihan Kelas</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-[#FAF6F0]">
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Nama Ekonomis</label>
                <input
                  type="text"
                  value={ekoLabel}
                  onChange={(e) => setEkoLabel(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Keterangan Ekonomis</label>
                <input
                  type="text"
                  value={ekoSpec}
                  onChange={(e) => setEkoSpec(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Harga Ekonomis (Rp)</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={ekoPrice}
                  onChange={(e) => setEkoPrice(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA] font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-[#FAF6F0]">
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Nama Menengah</label>
                <input
                  type="text"
                  value={menLabel}
                  onChange={(e) => setMenLabel(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Keterangan Menengah</label>
                <input
                  type="text"
                  value={menSpec}
                  onChange={(e) => setMenSpec(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Harga Menengah (Rp)</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={menPrice}
                  onChange={(e) => setMenPrice(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA] font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-[#FAF6F0]">
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Nama Premium</label>
                <input
                  type="text"
                  value={premLabel}
                  onChange={(e) => setPremLabel(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Keterangan Premium</label>
                <input
                  type="text"
                  value={premSpec}
                  onChange={(e) => setPremSpec(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#2A1E17] mb-1">Harga Premium (Rp)</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={premPrice}
                  onChange={(e) => setPremPrice(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E5D9CA] font-mono tabular-nums"
                />
              </div>
            </div>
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
              {initial ? 'Simpan Perubahan Alat' : 'Simpan Alat Baru'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
