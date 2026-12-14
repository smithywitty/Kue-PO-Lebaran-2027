import { DEFAULT_TARGET_LEBARAN_DATE, SEED_CALENDAR_TASKS } from '../data/seedCalendar';
import { SEED_EQUIPMENT } from '../data/seedEquipment';
import { SEED_ALTERNATIVES, SEED_INGREDIENTS } from '../data/seedIngredients';
import { SEED_RECIPES } from '../data/seedRecipes';
import { AppDatabaseState, EquipmentSelection } from '../types';

const LEGACY_STORAGE_KEY = 'kk_po_lebaran_2027_v1';
const STORAGE_KEY = 'kk_po_lebaran_2027_v2_15recipes';

export function buildDefaultEquipmentSelections(): Record<string, EquipmentSelection> {
  const map: Record<string, EquipmentSelection> = {};
  for (const eq of SEED_EQUIPMENT) {
    map[eq.id] = {
      equipment_id: eq.id,
      selected: eq.necessity === 'Wajib',
      tier: 'ekonomis',
    };
  }
  return map;
}

export function getInitialState(): AppDatabaseState {
  return {
    recipes: SEED_RECIPES,
    ingredients: SEED_INGREDIENTS,
    alternatives: SEED_ALTERNATIVES,
    equipment: SEED_EQUIPMENT,
    userPriceOverrides: {},
    activeSubstitutions: {},
    favoriteRecipeIds: [],
    savedCalculations: [],
    orders: [],
    userInventory: {},
    availableJarStock: 0,
    purchasedShoppingKeys: [],
    calendarTasks: SEED_CALENDAR_TASKS,
    targetLebaranDate: DEFAULT_TARGET_LEBARAN_DATE,
    equipmentSelections: buildDefaultEquipmentSelections(),
  };
}

export function loadStateFromStorage(): { state: AppDatabaseState; error?: string } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Migrasi mulus dari v1: pertahankan harga personal & pilihan alat user sambil memuat 15 resep baru
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      const defaults = getInitialState();
      if (legacyRaw) {
        try {
          const legacy = JSON.parse(legacyRaw) as Partial<AppDatabaseState>;
          const migrated: AppDatabaseState = {
            ...defaults,
            userPriceOverrides: legacy.userPriceOverrides ?? {},
            equipmentSelections: legacy.equipmentSelections ?? defaults.equipmentSelections,
            linkedDepreciationPerBatch: legacy.linkedDepreciationPerBatch,
          };
          saveStateToStorage(migrated);
          return { state: migrated };
        } catch {
          return { state: defaults };
        }
      }
      return { state: defaults };
    }

    const parsed = JSON.parse(raw) as Partial<AppDatabaseState>;
    const defaults = getInitialState();

    return {
      state: {
        recipes: Array.isArray(parsed.recipes) && parsed.recipes.length > 0 ? parsed.recipes : defaults.recipes,
        ingredients:
          Array.isArray(parsed.ingredients) && parsed.ingredients.length > 0
            ? parsed.ingredients
            : defaults.ingredients,
        alternatives:
          Array.isArray(parsed.alternatives) ? parsed.alternatives : defaults.alternatives,
        equipment:
          Array.isArray(parsed.equipment) && parsed.equipment.length > 0
            ? parsed.equipment
            : defaults.equipment,
        userPriceOverrides: parsed.userPriceOverrides ?? {},
        activeSubstitutions: parsed.activeSubstitutions ?? {},
        favoriteRecipeIds: Array.isArray(parsed.favoriteRecipeIds) ? parsed.favoriteRecipeIds : [],
        savedCalculations: Array.isArray(parsed.savedCalculations) ? parsed.savedCalculations : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        userInventory: parsed.userInventory ?? {},
        availableJarStock: typeof parsed.availableJarStock === 'number' ? parsed.availableJarStock : 0,
        purchasedShoppingKeys: Array.isArray(parsed.purchasedShoppingKeys)
          ? parsed.purchasedShoppingKeys
          : [],
        calendarTasks:
          Array.isArray(parsed.calendarTasks) && parsed.calendarTasks.length > 0
            ? parsed.calendarTasks
            : defaults.calendarTasks,
        targetLebaranDate:
          typeof parsed.targetLebaranDate === 'string' && parsed.targetLebaranDate
            ? parsed.targetLebaranDate
            : defaults.targetLebaranDate,
        equipmentSelections: parsed.equipmentSelections ?? defaults.equipmentSelections,
        linkedDepreciationPerBatch: parsed.linkedDepreciationPerBatch,
      },
    };
  } catch (err) {
    return {
      state: getInitialState(),
      error: err instanceof Error ? err.message : 'Gagal membaca penyimpanan lokal',
    };
  }
}

export function saveStateToStorage(state: AppDatabaseState): { ok: boolean; error?: string } {
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Penyimpanan lokal penuh atau diblokir',
    };
  }
}

export function resetStorageToDefaults(): AppDatabaseState {
  const defaults = getInitialState();
  saveStateToStorage(defaults);
  return defaults;
}
