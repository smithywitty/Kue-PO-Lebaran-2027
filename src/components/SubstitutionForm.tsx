import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Ingredient, IngredientAlternative } from '../types';

interface SubstitutionFormProps {
  initial: IngredientAlternative | null;
  ingredients: Ingredient[];
  defaultOriginalId?: string;
  onSave: (alt: IngredientAlternative) => void;
  onCancel: () => void;
}

export function SubstitutionForm({
  initial,
  ingredients,
  defaultOriginalId,
  onSave,
  onCancel,
}: SubstitutionFormProps) {
  const fallbackOrig = defaultOriginalId ?? ingredients[0]?.id ?? '';
  const defaultOrigId = initial?.original_ingredient_id ?? fallbackOrig;
  const defaultSubId =
    initial?.parts[0]?.ingredient_id ??
    ingredients.find((i) => i.id !== defaultOrigId)?.id ??
    defaultOrigId;

  const [originalId, setOriginalId] = useState(defaultOrigId);
  const [label, setLabel] = useState(initial?.label ?? '');
  const [brandOrType, setBrandOrType] = useState(initial?.brand_or_type ?? '');
  const [parts, setParts] = useState<{ ingredient_id: string; ratio_to_original: number }[]>(
    initial?.parts.map((p) => ({
      ingredient_id: p.ingredient_id,
      ratio_to_original: p.ratio_to_original,
    })) ?? [{ ingredient_id: defaultSubId, ratio_to_original: 1 }]
  );
  const [formulaDesc, setFormulaDesc] = useState(initial?.formula_description ?? '');
  const [tasteNotes, setTasteNotes] = useState(initial?.taste_notes ?? '');
  const [textureNotes, setTextureNotes] = useState(initial?.texture_notes ?? '');
  const [formError, setFormError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim()) {
      setFormError('Nama pilihan pengganti wajib diisi.');
      return;
    }
    if (parts.length === 0 || parts.some((p) => p.ratio_to_original <= 0)) {
      setFormError('Minimal harus ada 1 bahan pengganti dengan takaran lebih dari 0.');
      return;
    }

    const ingNameMap = new Map(ingredients.map((i) => [i.id, i.name]));
    const autoDesc = parts
      .map((p) => `${Math.round(p.ratio_to_original * 100)}% ${ingNameMap.get(p.ingredient_id) ?? ''}`)
      .join(' + ');

    onSave({
      id: initial?.id ?? `alt-${Date.now()}`,
      original_ingredient_id: originalId,
      label: label.trim(),
      brand_or_type: brandOrType.trim() || 'Pilihan Pengganti Pribadi',
      parts: parts.map((p) => ({
        ingredient_id: p.ingredient_id,
        ratio_to_original: p.ratio_to_original,
      })),
      formula_description: formulaDesc.trim() || autoDesc,
      taste_notes: tasteNotes.trim() || 'Sesuaikan catatan rasa.',
      texture_notes: textureNotes.trim() || 'Sesuaikan catatan tekstur.',
      validation_status: initial?.validation_status ?? 'Teruji',
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 sm:p-5 rounded-xl bg-[#FAF6F0] border border-[#B4691E]/50 space-y-4 text-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#2A1E17]">
          {initial ? `Edit Pengganti: ${initial.label}` : 'Tambah Pengganti Bahan Baru'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="px-2.5 py-1 min-h-[32px] text-xs font-medium text-[#6B574A] hover:text-[#2A1E17] cursor-pointer"
        >
          Tutup
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[#6B574A] mb-1">Bahan Asli yang Diganti *</label>
          <select
            value={originalId}
            onChange={(e) => setOriginalId(e.target.value)}
            className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs text-[#2A1E17]"
          >
            {ingredients.map((ing) => (
              <option key={ing.id} value={ing.id}>
                {ing.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[#6B574A] mb-1">Nama Pilihan Pengganti *</label>
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Contoh: Campuran 70% Mentega + 30% Margarin"
            className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs text-[#2A1E17]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[#6B574A] mb-1">Merek / Jenis Pengganti</label>
          <input
            type="text"
            value={brandOrType}
            onChange={(e) => setBrandOrType(e.target.value)}
            placeholder="Contoh: Anchor + Blue Band Cake & Cookie"
            className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs text-[#2A1E17]"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="font-semibold text-[#2A1E17] leading-relaxed">
            Takaran Bahan Pengganti (tulis 1 jika sama banyak, 0.5 jika setengahnya)
          </label>
          <button
            type="button"
            onClick={() =>
              setParts([...parts, { ingredient_id: ingredients[0]?.id ?? '', ratio_to_original: 0.5 }])
            }
            className="text-xs font-semibold text-[#B4691E] hover:underline cursor-pointer"
          >
            + Tambah Campuran
          </button>
        </div>

        <div className="space-y-2">
          {parts.map((part, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <select
                value={part.ingredient_id}
                onChange={(e) => {
                  const next = [...parts];
                  next[idx] = { ...part, ingredient_id: e.target.value };
                  setParts(next);
                }}
                className="col-span-7 px-2.5 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs text-[#2A1E17]"
              >
                {ingredients.map((ing) => (
                  <option key={ing.id} value={ing.id}>
                    {ing.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="0.05"
                step="0.05"
                value={part.ratio_to_original}
                onChange={(e) => {
                  const next = [...parts];
                  next[idx] = { ...part, ratio_to_original: Math.max(0, Number(e.target.value) || 0) };
                  setParts(next);
                }}
                className="col-span-4 px-2.5 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] font-mono tabular-nums text-xs text-[#2A1E17]"
              />
              {parts.length > 1 && (
                <button
                  type="button"
                  onClick={() => setParts(parts.filter((_, i) => i !== idx))}
                  aria-label="Hapus komponen campuran"
                  className="col-span-1 p-2 min-h-[40px] flex items-center justify-center text-[#6B574A] hover:text-[#B91C1C] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[#6B574A] mb-1">Keterangan Takaran</label>
          <input
            type="text"
            value={formulaDesc}
            onChange={(e) => setFormulaDesc(e.target.value)}
            placeholder="Otomatis jika dikosongkan"
            className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs text-[#2A1E17]"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Pengaruh ke Rasa</label>
          <input
            type="text"
            value={tasteNotes}
            onChange={(e) => setTasteNotes(e.target.value)}
            placeholder="Misal: Tetap gurih dan wangi"
            className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs text-[#2A1E17]"
          />
        </div>
        <div>
          <label className="block text-[#6B574A] mb-1">Pengaruh ke Tekstur</label>
          <input
            type="text"
            value={textureNotes}
            onChange={(e) => setTextureNotes(e.target.value)}
            placeholder="Misal: Lebih kokoh tidak mudah hancur"
            className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#E5D9CA] text-xs text-[#2A1E17]"
          />
        </div>
      </div>

      {formError && <p className="text-xs text-[#B91C1C]">{formError}</p>}

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 min-h-[40px] rounded-lg border border-[#E5D9CA] bg-white text-xs font-medium text-[#2A1E17] whitespace-nowrap cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          className="px-4 py-2 min-h-[40px] rounded-lg bg-[#B4691E] hover:bg-[#935214] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
        >
          {initial ? 'Simpan Perubahan' : 'Simpan Pengganti Baru'}
        </button>
      </div>
    </form>
  );
}
