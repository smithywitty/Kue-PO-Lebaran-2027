import {
  DEFAULT_DP_RULES_TEMPLATE,
  DEFAULT_ORDER_FORMAT_TEMPLATE,
  SEED_CAPTION_TEMPLATES,
  SEED_PRODUCTION_CHECKLIST,
} from '../data/seedBonus';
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
    captionTemplates: SEED_CAPTION_TEMPLATES,
    orderFormatTemplate: DEFAULT_ORDER_FORMAT_TEMPLATE,
    dpRulesTemplate: DEFAULT_DP_RULES_TEMPLATE,
    productionChecklist: SEED_PRODUCTION_CHECKLIST,
    storeBrand: {
      shop_name: 'Dapur Kue Rumahan',
      whatsapp: '0812-xxxx-xxxx',
      instagram: '@dapurkue.id',
      city: 'Indonesia',
    },
    hasPrintableAddon: true,
    externalBonusLinks: {
      ebook_pdf_url: '',
      excel_url: '',
      google_sheets_url: '',
    },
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
        recipes:
          Array.isArray(parsed.recipes) && parsed.recipes.length > 0
            ? parsed.recipes.map((r) => {
                if (
                  r.id === 'rec-kue-tamrin' &&
                  r.image === '/src/assets/images/cookie_kue_tamrin_1797193888532.jpg'
                ) {
                  return { ...r, image: '/src/assets/images/cookie_kue_tamrin_v2.jpg' };
                }
                if (r.id === 'rec-kue-semprit' && !r.image) {
                  return { ...r, image: '/src/assets/images/cookie_kue_semprit_v2.jpg' };
                }
                if (r.id === 'rec-kue-kacang' && !r.image) {
                  return { ...r, image: '/src/assets/images/cookie_kue_kacang_v2.jpg' };
                }
                if (r.id === 'rec-choco-chip' && !r.image) {
                  return { ...r, image: '/src/assets/images/cookie_choco_chip_v2.jpg' };
                }
                if (r.id === 'rec-cornflakes' && !r.image) {
                  return { ...r, image: '/src/assets/images/cookie_cornflakes_v2.jpg' };
                }
                return r;
              })
            : defaults.recipes,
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
        captionTemplates:
          Array.isArray(parsed.captionTemplates) && parsed.captionTemplates.length > 0
            ? parsed.captionTemplates
            : defaults.captionTemplates,
        orderFormatTemplate:
          typeof parsed.orderFormatTemplate === 'string' && parsed.orderFormatTemplate
            ? parsed.orderFormatTemplate
            : defaults.orderFormatTemplate,
        dpRulesTemplate:
          typeof parsed.dpRulesTemplate === 'string' && parsed.dpRulesTemplate
            ? parsed.dpRulesTemplate
            : defaults.dpRulesTemplate,
        productionChecklist:
          Array.isArray(parsed.productionChecklist) && parsed.productionChecklist.length > 0
            ? parsed.productionChecklist
            : defaults.productionChecklist,
        storeBrand: parsed.storeBrand ?? defaults.storeBrand,
        hasPrintableAddon: true,
        externalBonusLinks: parsed.externalBonusLinks ?? defaults.externalBonusLinks,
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
