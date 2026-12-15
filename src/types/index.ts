export type Unit =
  | 'gram'
  | 'kg'
  | 'ml'
  | 'liter'
  | 'butir'
  | 'pcs'
  | 'sdm'
  | 'sdt';

export type IngredientCategory =
  | 'Tepung dan pati'
  | 'Gula dan pemanis'
  | 'Butter dan margarin'
  | 'Telur'
  | 'Keju dan susu'
  | 'Cokelat'
  | 'Kacang-kacangan'
  | 'Selai dan isian'
  | 'Bahan tambahan';

export type ValidationStatus =
  | 'Template Estimasi'
  | 'Belum diuji'
  | 'Referensi'
  | 'Teruji';

export type DifficultyLevel = 'Mudah' | 'Menengah' | 'Mahir';

export type RecipeCategory =
  | 'Kue Klasik Lebaran'
  | 'Kue Favorit dan Variasi Rasa'
  | 'Kue Variasi dan Peluang Jualan';

export interface Ingredient {
  id: string;
  name: string;
  category: IngredientCategory;
  brand: string;
  package_size: number;
  package_unit: Unit;
  reference_price: number;
  /**
   * Gram per 1 ml (atau per 1 sdm/sdt bila ditentukan).
   * Jangan mengasumsikan 1 ml = 1 gram tanpa nilai densitas valid.
   */
  density_g_per_ml?: number;
  grams_per_tbsp?: number;
  grams_per_tsp?: number;
  source: string;
  last_updated: string;
  is_custom?: boolean;
}

export interface SubstitutionPart {
  ingredient_id: string;
  /** Rasio terhadap takaran bahan asli, misalnya 0.5 untuk campuran 50:50 atau 0.92 untuk margarin */
  ratio_to_original: number;
  unit?: Unit;
}

export interface IngredientAlternative {
  id: string;
  original_ingredient_id: string;
  label: string;
  brand_or_type: string;
  /** Formula penggantian eksplisit (tidak selalu 1:1) */
  parts: SubstitutionPart[];
  formula_description: string;
  taste_notes: string;
  texture_notes: string;
  validation_status: ValidationStatus;
}

export interface RecipeIngredientItem {
  id: string;
  ingredient_id: string;
  quantity: number;
  unit: Unit;
  is_optional?: boolean;
  notes?: string;
}

export interface Recipe {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  visual_theme:
    | 'nastar'
    | 'kastengel'
    | 'salju'
    | 'lidah'
    | 'sagu'
    | 'chocochip'
    | 'kacang'
    | 'semprit'
    | 'cornflakes'
    | 'brownies'
    | 'thumbprint'
    | 'almondcrispy'
    | 'florentine'
    | 'chocofilled'
    | 'tamrin';
  category: RecipeCategory;
  difficulty: DifficultyLevel;
  preparation_time: number; // menit
  baking_time: number; // menit
  oven_temperature: string; // misal "140°C - 150°C"
  yield_count: number; // jumlah toples per 1 batch resep
  yield_weight: number; // gram per toples
  jar_size: string; // misal "Toples bulat 500 g / tabung 600 ml"
  ingredients: RecipeIngredientItem[];
  prep_checklist: string[];
  instructions: string[];
  tips: string[];
  common_mistakes: string[];
  storage_notes: string;
  shelf_life_estimate: string;
  validation_status: ValidationStatus;
  default_packaging_cost_per_jar: number;
  default_ops_cost_per_batch: number;
  recommended_target_margin: number; // persen, misal 35
}

export interface UserPriceOverride {
  ingredient_id: string;
  brand: string;
  package_size: number;
  package_unit: Unit;
  custom_price: number;
  updated_at: string;
}

export interface PackagingCostsPerJar {
  toples: number;
  stiker: number;
  segel: number;
  plastik: number;
  kardus: number;
  kartu_ucapan: number;
}

export interface ProductionCostsPerBatch {
  listrik: number;
  gas: number;
  air: number;
  tenaga_kerja: number;
  pendukung: number;
}

export interface DepreciationCostsPerBatch {
  oven: number;
  mixer: number;
  timbangan: number;
  lainnya: number;
}

export interface SavedCalculation {
  id: string;
  label: string;
  recipe_id: string;
  recipe_name: string;
  production_jars: number;
  batches_required: number;
  ingredient_cost_total: number;
  packaging_cost_total: number;
  ops_cost_total: number;
  depreciation_cost_total: number;
  total_production_cost: number;
  hpp_per_jar: number;
  selling_price_per_jar: number;
  profit_per_jar: number;
  margin_percent: number;
  markup_percent: number;
  total_revenue: number;
  total_profit: number;
  active_substitutions_summary: string[];
  created_at: string;
}

export type EquipmentTier = 'ekonomis' | 'menengah' | 'premium';

export interface EquipmentTierOption {
  label: string;
  spec: string;
  estimated_price: number;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: 'Pemanas & Pengaduk' | 'Pengukuran & Persiapan' | 'Pemanggangan & Kemasan';
  function_desc: string;
  minimum_spec: string;
  necessity: 'Wajib' | 'Opsional';
  buying_tips: string;
  alternative_tool: string;
  estimated_lifespan_batches: number;
  price_updated_at: string;
  tiers: {
    ekonomis: EquipmentTierOption;
    menengah: EquipmentTierOption;
    premium: EquipmentTierOption;
  };
}

export interface EquipmentSelection {
  equipment_id: string;
  selected: boolean;
  tier: EquipmentTier;
}

export type OrderPaymentStatus = 'Belum bayar' | 'DP' | 'Lunas' | 'Dibatalkan';

export type OrderProductionStatus =
  | 'Menunggu produksi'
  | 'Sedang diproduksi'
  | 'Siap dikemas'
  | 'Siap dikirim'
  | 'Selesai'
  | 'Dibatalkan';

export interface OrderItem {
  id: string;
  recipe_id: string;
  recipe_name: string;
  quantity: number;
  selling_price: number;
  subtotal: number;
}

export interface OrderPayment {
  id: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  notes?: string;
}

export interface PoOrder {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  delivery_method?: 'Ambil sendiri' | 'Kurir / Ekspedisi';
  order_date: string;
  delivery_date: string;
  items: OrderItem[];
  payments: OrderPayment[];
  total_amount: number;
  total_paid: number;
  remaining_payment: number;
  payment_status: OrderPaymentStatus;
  production_status: OrderProductionStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export type CalendarPhase =
  | 'Tahap 1 — Persiapan'
  | 'Tahap 2 — Buka PO'
  | 'Tahap 3 — Persiapan Bahan'
  | 'Tahap 4 — Produksi & Kemas'
  | 'Tahap 5 — Pengiriman';

export interface CalendarTask {
  id: string;
  phase: CalendarPhase;
  title: string;
  description: string;
  task_date: string;
  is_completed: boolean;
  notes?: string;
}

export interface CaptionTemplate {
  id: string;
  category: string;
  title: string;
  content: string;
}

export interface ProductionChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface ExternalBonusLinks {
  ebook_pdf_url: string;
  excel_url: string;
  google_sheets_url: string;
}

export interface StoreBrandProfile {
  shop_name: string;
  whatsapp: string;
  instagram: string;
  city: string;
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export type ActiveTab =
  | 'dashboard'
  | 'recipes'
  | 'recipe-detail'
  | 'ingredients'
  | 'calculator'
  | 'orders'
  | 'shopping'
  | 'calendar'
  | 'equipment'
  | 'bonus'
  | 'printable'
  | 'admin';

export interface AppDatabaseState {
  recipes: Recipe[];
  ingredients: Ingredient[];
  alternatives: IngredientAlternative[];
  equipment: EquipmentItem[];
  userPriceOverrides: Record<string, UserPriceOverride>;
  /** Key: `${recipeId}::${originalIngredientId}`, value: alternativeId */
  activeSubstitutions: Record<string, string>;
  favoriteRecipeIds: string[];
  savedCalculations: SavedCalculation[];
  orders: PoOrder[];
  /** Stok bahan tersedia di dapur user (dalam satuan kemasan bahan terkait) */
  userInventory: Record<string, number>;
  /** Stok toples kosong tersedia */
  availableJarStock: number;
  /** Key item belanja yang sudah dicentang selesai dibeli */
  purchasedShoppingKeys: string[];
  /** Tugas kalender & checklist produksi PO */
  calendarTasks: CalendarTask[];
  /** Tanggal target Lebaran / puncak kirim yang bisa diubah user */
  targetLebaranDate: string;
  /** Template caption promosi yang bisa diedit user */
  captionTemplates: CaptionTemplate[];
  /** Format pesan order & aturan DP yang dapat diedit */
  orderFormatTemplate: string;
  dpRulesTemplate: string;
  /** Checklist produksi 10 langkah */
  productionChecklist: ProductionChecklistItem[];
  /** Profil toko untuk dicetak di label printable */
  storeBrand: StoreBrandProfile;
  /** Hak akses add-on printable Rp25.000 */
  hasPrintableAddon: boolean;
  /** Tautan file bonus eksternal opsional dari admin */
  externalBonusLinks: ExternalBonusLinks;
  equipmentSelections: Record<string, EquipmentSelection>;
  /** Nilai penyusutan per batch hasil transfer dari Panduan Peralatan */
  linkedDepreciationPerBatch?: DepreciationCostsPerBatch;
}
