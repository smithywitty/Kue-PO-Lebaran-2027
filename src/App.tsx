import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  Database,
  Gift,
  LayoutDashboard,
  Loader2,
  MoreHorizontal,
  Settings,
  ShoppingBasket,
  Tag,
  Wrench,
  X,
} from 'lucide-react';
import { AdminPanelView } from './components/AdminPanelView';
import { BonusView } from './components/BonusView';
import { CalendarPoView } from './components/CalendarPoView';
import { DashboardView } from './components/DashboardView';
import { EquipmentView } from './components/EquipmentView';
import { HppCalculatorView } from './components/HppCalculatorView';
import { IngredientsView } from './components/IngredientsView';
import { OrdersView } from './components/OrdersView';
import { PrintableView } from './components/PrintableView';
import { RecipeCatalogView } from './components/RecipeCatalogView';
import { RecipeDetailView } from './components/RecipeDetailView';
import { ShoppingListView } from './components/ShoppingListView';
import {
  DEFAULT_DP_RULES_TEMPLATE,
  DEFAULT_ORDER_FORMAT_TEMPLATE,
  SEED_CAPTION_TEMPLATES,
  SEED_PRODUCTION_CHECKLIST,
} from './data/seedBonus';
import { DEFAULT_TARGET_LEBARAN_DATE, SEED_CALENDAR_TASKS } from './data/seedCalendar';
import {
  ActiveTab,
  AppDatabaseState,
  CalendarTask,
  DepreciationCostsPerBatch,
  EquipmentItem,
  EquipmentSelection,
  EquipmentTier,
  ExternalBonusLinks,
  Ingredient,
  IngredientAlternative,
  PoOrder,
  Recipe,
  SavedCalculation,
  SaveStatus,
  StoreBrandProfile,
  UserPriceOverride,
} from './types';
import { ResolvedRecipeSummary, resolveRecipeSummary } from './utils/calculations';
import {
  loadStateFromStorage,
  resetStorageToDefaults,
  saveStateToStorage,
} from './utils/storage';

const DESKTOP_NAV: { id: ActiveTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
  { id: 'recipes', label: 'Resep Kue', icon: BookOpen },
  { id: 'calculator', label: 'Hitung Modal', icon: Calculator },
  { id: 'orders', label: 'Pesanan PO', icon: ClipboardList },
  { id: 'shopping', label: 'Daftar Belanja', icon: ShoppingBasket },
  { id: 'calendar', label: 'Kalender PO', icon: CalendarDays },
  { id: 'ingredients', label: 'Daftar Bahan', icon: Database },
  { id: 'equipment', label: 'Daftar Alat', icon: Wrench },
  { id: 'bonus', label: 'Bonus & Panduan', icon: Gift },
  { id: 'printable', label: 'Label & Printable', icon: Tag },
];

const MOBILE_PRIMARY_NAV: { id: ActiveTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
  { id: 'recipes', label: 'Resep', icon: BookOpen },
  { id: 'calculator', label: 'Modal', icon: Calculator },
  { id: 'orders', label: 'Pesanan', icon: ClipboardList },
];

const MOBILE_MORE_ITEMS: {
  id: ActiveTab;
  title: string;
  desc: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'shopping',
    title: 'Daftar Belanja Otomatis',
    desc: 'Total bahan yang harus dibeli dari pesanan PO dikurangi stok di rumah',
    icon: ShoppingBasket,
  },
  {
    id: 'calendar',
    title: 'Kalender & Checklist PO',
    desc: 'Jadwal persiapan, belanja, panggang, dan tanggal kirim pelanggan',
    icon: CalendarDays,
  },
  {
    id: 'ingredients',
    title: 'Daftar Bahan & Harga',
    desc: 'Ubah harga bahan sesuai toko langganan dan atur pengganti hemat',
    icon: Database,
  },
  {
    id: 'equipment',
    title: 'Daftar Alat Dapur',
    desc: 'Cek modal peralatan wajib & opsional (paket hemat hingga lengkap)',
    icon: Wrench,
  },
  {
    id: 'bonus',
    title: 'Bonus, Ebook & Caption Jualan',
    desc: 'Ebook panduan, 10 caption promosi WA/IG, kalkulator hampers & checklist',
    icon: Gift,
  },
  {
    id: 'printable',
    title: 'Label & Printable Kemasan',
    desc: 'Label toples komposisi otomatis, 8 kartu ucapan, & stiker segel siap cetak',
    icon: Tag,
  },
  {
    id: 'admin',
    title: 'Cadangan, Akses Add-on & Reset',
    desc: 'Aktifkan add-on cetak, simpan salinan data, atau kembalikan ke awal',
    icon: Settings,
  },
];

export default function App() {
  const initialLoad = useMemo(() => loadStateFromStorage(), []);
  const [state, setState] = useState<AppDatabaseState>(initialLoad.state);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(initialLoad.error ? 'error' : 'saved');
  const [saveErrorMsg, setSaveErrorMsg] = useState<string>(initialLoad.error ?? '');

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    initialLoad.state.recipes[0]?.id ?? ''
  );
  const [calcRecipeId, setCalcRecipeId] = useState<string>(
    initialLoad.state.recipes[0]?.id ?? ''
  );
  const [openCreateOrderFlag, setOpenCreateOrderFlag] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      const res = saveStateToStorage(state);
      if (res.ok) {
        setSaveStatus('saved');
        setSaveErrorMsg('');
      } else {
        setSaveStatus('error');
        setSaveErrorMsg(res.error ?? 'Gagal menyimpan ke perangkat');
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [state]);

  // Hitung ringkasan HPP seluruh resep secara deterministik dan real-time
  const recipeSummaries = useMemo(() => {
    const map: Record<string, ResolvedRecipeSummary> = {};
    for (const recipe of state.recipes) {
      map[recipe.id] = resolveRecipeSummary(
        recipe,
        state.ingredients,
        state.alternatives,
        state.userPriceOverrides,
        state.activeSubstitutions
      );
    }
    return map;
  }, [state.recipes, state.ingredients, state.alternatives, state.userPriceOverrides, state.activeSubstitutions]);

  const activeDetailRecipe = useMemo(
    () => state.recipes.find((r) => r.id === selectedRecipeId) ?? state.recipes[0],
    [state.recipes, selectedRecipeId]
  );

  function navigateTo(tab: ActiveTab) {
    setActiveTab(tab);
    setMobileMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openRecipeDetail(recipeId: string) {
    setSelectedRecipeId(recipeId);
    setActiveTab('recipe-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openCalculatorWithRecipe(recipeId: string) {
    setCalcRecipeId(recipeId);
    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleToggleFavorite(recipeId: string) {
    setState((prev) => {
      const exists = prev.favoriteRecipeIds.includes(recipeId);
      return {
        ...prev,
        favoriteRecipeIds: exists
          ? prev.favoriteRecipeIds.filter((id) => id !== recipeId)
          : [...prev.favoriteRecipeIds, recipeId],
      };
    });
  }

  function handleSavePersonalPrice(override: UserPriceOverride) {
    setState((prev) => ({
      ...prev,
      userPriceOverrides: {
        ...prev.userPriceOverrides,
        [override.ingredient_id]: override,
      },
    }));
  }

  function handleResetPersonalPrice(ingredientId: string) {
    setState((prev) => {
      const next = { ...prev.userPriceOverrides };
      delete next[ingredientId];
      return {
        ...prev,
        userPriceOverrides: next,
      };
    });
  }

  function handleAddCustomIngredient(ingredient: Ingredient) {
    setState((prev) => ({
      ...prev,
      ingredients: [ingredient, ...prev.ingredients],
    }));
  }

  function handleUpdateIngredient(updated: Ingredient) {
    setState((prev) => {
      const nextOverrides = { ...prev.userPriceOverrides };
      delete nextOverrides[updated.id];
      return {
        ...prev,
        ingredients: prev.ingredients.map((i) => (i.id === updated.id ? updated : i)),
        userPriceOverrides: nextOverrides,
      };
    });
  }

  function handleDeleteIngredient(ingredientId: string) {
    setState((prev) => {
      const nextOverrides = { ...prev.userPriceOverrides };
      delete nextOverrides[ingredientId];
      return {
        ...prev,
        ingredients: prev.ingredients.filter((i) => i.id !== ingredientId),
        userPriceOverrides: nextOverrides,
      };
    });
  }

  function handleSelectAlternative(
    recipeId: string,
    originalIngredientId: string,
    alternativeId: string | null
  ) {
    const key = `${recipeId}::${originalIngredientId}`;
    setState((prev) => {
      const next = { ...prev.activeSubstitutions };
      if (alternativeId === null) {
        delete next[key];
      } else {
        next[key] = alternativeId;
      }
      return {
        ...prev,
        activeSubstitutions: next,
      };
    });
  }

  function handleSaveCalculation(calc: SavedCalculation) {
    setState((prev) => ({
      ...prev,
      savedCalculations: [calc, ...prev.savedCalculations],
    }));
  }

  function handleDeleteCalculation(calcId: string) {
    setState((prev) => ({
      ...prev,
      savedCalculations: prev.savedCalculations.filter((c) => c.id !== calcId),
    }));
  }

  function handleAddOrder(order: PoOrder) {
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
    }));
  }

  function handleUpdateOrder(updated: PoOrder) {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === updated.id ? updated : o)),
    }));
  }

  function handleDeleteOrder(orderId: string) {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderId),
    }));
  }

  function handleUpdateInventory(ingredientId: string, amount: number) {
    setState((prev) => ({
      ...prev,
      userInventory: {
        ...prev.userInventory,
        [ingredientId]: Math.max(0, amount),
      },
    }));
  }

  function handleUpdateJarStock(amount: number) {
    setState((prev) => ({
      ...prev,
      availableJarStock: Math.max(0, Math.round(amount)),
    }));
  }

  function handleTogglePurchasedKey(key: string) {
    setState((prev) => {
      const exists = prev.purchasedShoppingKeys.includes(key);
      return {
        ...prev,
        purchasedShoppingKeys: exists
          ? prev.purchasedShoppingKeys.filter((k) => k !== key)
          : [...prev.purchasedShoppingKeys, key],
      };
    });
  }

  function handleResetPurchasedKeys() {
    setState((prev) => ({
      ...prev,
      purchasedShoppingKeys: [],
    }));
  }

  function handleUpdateTargetLebaranDate(date: string) {
    setState((prev) => ({
      ...prev,
      targetLebaranDate: date,
    }));
  }

  function handleToggleCalendarTask(taskId: string) {
    setState((prev) => ({
      ...prev,
      calendarTasks: prev.calendarTasks.map((t) =>
        t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
      ),
    }));
  }

  function handleUpdateCalendarTask(updated: CalendarTask) {
    setState((prev) => ({
      ...prev,
      calendarTasks: prev.calendarTasks.map((t) => (t.id === updated.id ? updated : t)),
    }));
  }

  function handleAddCalendarTask(created: CalendarTask) {
    setState((prev) => ({
      ...prev,
      calendarTasks: [...prev.calendarTasks, created],
    }));
  }

  function handleDeleteCalendarTask(taskId: string) {
    setState((prev) => ({
      ...prev,
      calendarTasks: prev.calendarTasks.filter((t) => t.id !== taskId),
    }));
  }

  function handleResetCalendarTasks() {
    setState((prev) => ({
      ...prev,
      calendarTasks: SEED_CALENDAR_TASKS,
      targetLebaranDate: DEFAULT_TARGET_LEBARAN_DATE,
    }));
  }

  function handleUpdateEquipmentSelection(eqId: string, patch: Partial<EquipmentSelection>) {
    setState((prev) => {
      const current = prev.equipmentSelections[eqId] ?? {
        equipment_id: eqId,
        selected: true,
        tier: 'ekonomis' as EquipmentTier,
      };
      return {
        ...prev,
        equipmentSelections: {
          ...prev.equipmentSelections,
          [eqId]: { ...current, ...patch },
        },
      };
    });
  }

  function handleApplyEquipmentPreset(tier: EquipmentTier, includeOptional: boolean) {
    setState((prev) => {
      const next: Record<string, EquipmentSelection> = {};
      for (const eq of prev.equipment) {
        next[eq.id] = {
          equipment_id: eq.id,
          selected: eq.necessity === 'Wajib' || includeOptional,
          tier,
        };
      }
      return {
        ...prev,
        equipmentSelections: next,
      };
    });
  }

  function handleAddEquipment(item: EquipmentItem) {
    setState((prev) => ({
      ...prev,
      equipment: [item, ...prev.equipment],
      equipmentSelections: {
        ...prev.equipmentSelections,
        [item.id]: {
          equipment_id: item.id,
          selected: true,
          tier: 'ekonomis',
        },
      },
    }));
  }

  function handleUpdateEquipment(updated: EquipmentItem) {
    setState((prev) => ({
      ...prev,
      equipment: prev.equipment.map((eq) => (eq.id === updated.id ? updated : eq)),
    }));
  }

  function handleDeleteEquipment(eqId: string) {
    setState((prev) => {
      const nextSel = { ...prev.equipmentSelections };
      delete nextSel[eqId];
      return {
        ...prev,
        equipment: prev.equipment.filter((eq) => eq.id !== eqId),
        equipmentSelections: nextSel,
      };
    });
  }

  function handleTransferDepreciationToHpp(dep: DepreciationCostsPerBatch) {
    setState((prev) => ({
      ...prev,
      linkedDepreciationPerBatch: dep,
    }));
    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Handlers Resep & Formula Substitusi (dipakai langsung oleh user maupun panel cadangan)
  function handleUpdateRecipe(updated: Recipe) {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.map((r) => (r.id === updated.id ? updated : r)),
    }));
  }

  function handleAddRecipe(created: Recipe) {
    setState((prev) => ({
      ...prev,
      recipes: [created, ...prev.recipes],
    }));
  }

  function handleDeleteRecipe(recipeId: string) {
    setState((prev) => {
      const remaining = prev.recipes.filter((r) => r.id !== recipeId);
      if (selectedRecipeId === recipeId) {
        setSelectedRecipeId(remaining[0]?.id ?? '');
        if (activeTab === 'recipe-detail') {
          setActiveTab('recipes');
        }
      }
      if (calcRecipeId === recipeId) {
        setCalcRecipeId(remaining[0]?.id ?? '');
      }
      return {
        ...prev,
        recipes: remaining,
        favoriteRecipeIds: prev.favoriteRecipeIds.filter((id) => id !== recipeId),
      };
    });
  }

  function handleUpdateAlternative(updated: IngredientAlternative) {
    setState((prev) => ({
      ...prev,
      alternatives: prev.alternatives.map((a) => (a.id === updated.id ? updated : a)),
    }));
  }

  function handleAddAlternative(created: IngredientAlternative) {
    setState((prev) => ({
      ...prev,
      alternatives: [created, ...prev.alternatives],
    }));
  }

  function handleDeleteAlternative(altId: string) {
    setState((prev) => {
      const nextSubs: Record<string, string> = {};
      for (const [key, val] of Object.entries(prev.activeSubstitutions)) {
        if (val !== altId) nextSubs[key] = val;
      }
      return {
        ...prev,
        alternatives: prev.alternatives.filter((a) => a.id !== altId),
        activeSubstitutions: nextSubs,
      };
    });
  }

  function handleUpdateCaption(id: string, content: string) {
    setState((prev) => ({
      ...prev,
      captionTemplates: prev.captionTemplates.map((c) => (c.id === id ? { ...c, content } : c)),
    }));
  }

  function handleResetCaptions() {
    setState((prev) => ({
      ...prev,
      captionTemplates: SEED_CAPTION_TEMPLATES,
      orderFormatTemplate: DEFAULT_ORDER_FORMAT_TEMPLATE,
      dpRulesTemplate: DEFAULT_DP_RULES_TEMPLATE,
    }));
  }

  function handleUpdateOrderFormat(text: string) {
    setState((prev) => ({
      ...prev,
      orderFormatTemplate: text,
    }));
  }

  function handleUpdateDpRules(text: string) {
    setState((prev) => ({
      ...prev,
      dpRulesTemplate: text,
    }));
  }

  function handleToggleProductionChecklist(id: string) {
    setState((prev) => ({
      ...prev,
      productionChecklist: prev.productionChecklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  }

  function handleResetProductionChecklist() {
    setState((prev) => ({
      ...prev,
      productionChecklist: SEED_PRODUCTION_CHECKLIST,
    }));
  }

  function handleUpdateStoreBrand(profile: StoreBrandProfile) {
    setState((prev) => ({
      ...prev,
      storeBrand: profile,
    }));
  }

  function handleTogglePrintableAddon(enabled: boolean) {
    setState((prev) => ({
      ...prev,
      hasPrintableAddon: enabled,
    }));
  }

  function handleUpdateExternalBonusLinks(links: ExternalBonusLinks) {
    setState((prev) => ({
      ...prev,
      externalBonusLinks: links,
    }));
  }

  function handleResetAllDefaults() {
    const fresh = resetStorageToDefaults();
    setState(fresh);
    setSelectedRecipeId(fresh.recipes[0]?.id ?? '');
    setCalcRecipeId(fresh.recipes[0]?.id ?? '');
  }

  const currentNavHighlight: ActiveTab = activeTab === 'recipe-detail' ? 'recipes' : activeTab;

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2A1E17] flex flex-col lg:flex-row overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E5D9CA] z-30">
        <div className="px-6 py-5 border-b border-[#E5D9CA] flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#B4691E] text-white flex items-center justify-center shrink-0">
            <ChefHat className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-base font-semibold text-[#2A1E17] leading-tight truncate">
              Kue Kering PO
            </div>
            <div className="text-[11px] text-[#6B574A] truncate">Lebaran 2027 Starter Kit</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {DESKTOP_NAV.map((item) => {
            const Icon = item.icon;
            const active = currentNavHighlight === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[42px] rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#F2EAE0] text-[#2A1E17] font-semibold'
                    : 'text-[#6B574A] hover:bg-[#FAF6F0] hover:text-[#2A1E17]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#B4691E]' : 'text-[#6B574A]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E5D9CA] space-y-3">
          <SaveIndicator status={saveStatus} errorMsg={saveErrorMsg} />
          <p className="text-[10px] text-[#6B574A] leading-relaxed">
            Seluruh edit resep, bahan, formula &amp; alat hanya tersimpan di perangkat ini.
          </p>

          <button
            type="button"
            onClick={() => navigateTo('admin')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-[#2A1E17] text-white'
                : 'text-[#6B574A] hover:bg-[#FAF6F0] hover:text-[#2A1E17]'
            }`}
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
            <span>Cadangan &amp; Reset Data</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Header (height <= 52px) */}
      <header className="no-print lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-white/95 backdrop-blur-md border-b border-[#E5D9CA] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <ChefHat className="w-5 h-5 text-[#B4691E] shrink-0" />
          <span className="font-display text-base font-semibold text-[#2A1E17] truncate">
            Kue Kering PO
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <SaveIndicator status={saveStatus} errorMsg={saveErrorMsg} compact />
          <button
            type="button"
            onClick={() => navigateTo('admin')}
            aria-label="Cadangan & Reset Data"
            className={`min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-[#2A1E17] text-white'
                : 'text-[#6B574A] hover:bg-[#FAF6F0]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              recipes={state.recipes}
              recipeSummaries={recipeSummaries}
              ingredientCount={state.ingredients.length}
              overrideCount={Object.keys(state.userPriceOverrides).length}
              favoriteRecipeIds={state.favoriteRecipeIds}
              savedCalculations={state.savedCalculations}
              orders={state.orders}
              calendarTasks={state.calendarTasks}
              userPriceOverrides={state.userPriceOverrides}
              onNavigate={navigateTo}
              onOpenRecipe={openRecipeDetail}
              onOpenCalculatorWithRecipe={openCalculatorWithRecipe}
              onOpenNewOrder={() => {
                setOpenCreateOrderFlag(true);
                navigateTo('orders');
              }}
            />
          )}

          {activeTab === 'recipes' && (
            <RecipeCatalogView
              recipes={state.recipes}
              ingredients={state.ingredients}
              recipeSummaries={recipeSummaries}
              favoriteRecipeIds={state.favoriteRecipeIds}
              onToggleFavorite={handleToggleFavorite}
              onSelectRecipe={openRecipeDetail}
              onAddRecipe={handleAddRecipe}
            />
          )}

          {activeTab === 'recipe-detail' && activeDetailRecipe && (
            <RecipeDetailView
              key={activeDetailRecipe.id}
              recipe={activeDetailRecipe}
              summary={
                recipeSummaries[activeDetailRecipe.id] ??
                resolveRecipeSummary(
                  activeDetailRecipe,
                  state.ingredients,
                  state.alternatives,
                  state.userPriceOverrides,
                  state.activeSubstitutions
                )
              }
              ingredients={state.ingredients}
              alternatives={state.alternatives}
              userPriceOverrides={state.userPriceOverrides}
              activeSubstitutions={state.activeSubstitutions}
              isFavorite={state.favoriteRecipeIds.includes(activeDetailRecipe.id)}
              canDeleteRecipe={state.recipes.length > 1}
              onBack={() => navigateTo('recipes')}
              onToggleFavorite={handleToggleFavorite}
              onOpenCalculator={openCalculatorWithRecipe}
              onSavePersonalPrice={handleSavePersonalPrice}
              onResetPersonalPrice={handleResetPersonalPrice}
              onSelectAlternative={handleSelectAlternative}
              onUpdateRecipe={handleUpdateRecipe}
              onDeleteRecipe={handleDeleteRecipe}
              onAddAlternative={handleAddAlternative}
              onUpdateAlternative={handleUpdateAlternative}
              onDeleteAlternative={handleDeleteAlternative}
            />
          )}

          {activeTab === 'ingredients' && (
            <IngredientsView
              ingredients={state.ingredients}
              alternatives={state.alternatives}
              recipes={state.recipes}
              userPriceOverrides={state.userPriceOverrides}
              onResetPersonalPrice={handleResetPersonalPrice}
              onAddCustomIngredient={handleAddCustomIngredient}
              onUpdateIngredient={handleUpdateIngredient}
              onDeleteIngredient={handleDeleteIngredient}
              onAddAlternative={handleAddAlternative}
              onUpdateAlternative={handleUpdateAlternative}
              onDeleteAlternative={handleDeleteAlternative}
            />
          )}

          {activeTab === 'calculator' && (
            <HppCalculatorView
              recipes={state.recipes}
              ingredients={state.ingredients}
              alternatives={state.alternatives}
              userPriceOverrides={state.userPriceOverrides}
              activeSubstitutions={state.activeSubstitutions}
              savedCalculations={state.savedCalculations}
              linkedDepreciationPerBatch={state.linkedDepreciationPerBatch}
              initialRecipeId={calcRecipeId}
              onSelectRecipeId={setCalcRecipeId}
              onSelectAlternative={handleSelectAlternative}
              onSaveCalculation={handleSaveCalculation}
              onDeleteCalculation={handleDeleteCalculation}
              onOpenRecipeDetail={openRecipeDetail}
              onOpenEquipment={() => navigateTo('equipment')}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={state.orders}
              recipes={state.recipes}
              recipeSummaries={recipeSummaries}
              savedCalculations={state.savedCalculations}
              initialOpenCreate={openCreateOrderFlag}
              onClearInitialCreate={() => setOpenCreateOrderFlag(false)}
              onAddOrder={handleAddOrder}
              onUpdateOrder={handleUpdateOrder}
              onDeleteOrder={handleDeleteOrder}
              onOpenShopping={() => navigateTo('shopping')}
            />
          )}

          {activeTab === 'shopping' && (
            <ShoppingListView
              orders={state.orders}
              recipes={state.recipes}
              ingredients={state.ingredients}
              alternatives={state.alternatives}
              userPriceOverrides={state.userPriceOverrides}
              activeSubstitutions={state.activeSubstitutions}
              userInventory={state.userInventory}
              availableJarStock={state.availableJarStock}
              purchasedShoppingKeys={state.purchasedShoppingKeys}
              onUpdateInventory={handleUpdateInventory}
              onUpdateJarStock={handleUpdateJarStock}
              onTogglePurchasedKey={handleTogglePurchasedKey}
              onResetPurchasedKeys={handleResetPurchasedKeys}
              onOpenOrders={() => navigateTo('orders')}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarPoView
              tasks={state.calendarTasks}
              orders={state.orders}
              targetLebaranDate={state.targetLebaranDate}
              onUpdateTargetLebaranDate={handleUpdateTargetLebaranDate}
              onToggleTask={handleToggleCalendarTask}
              onUpdateTask={handleUpdateCalendarTask}
              onAddTask={handleAddCalendarTask}
              onDeleteTask={handleDeleteCalendarTask}
              onResetCalendarTasks={handleResetCalendarTasks}
              onOpenOrders={() => navigateTo('orders')}
            />
          )}

          {activeTab === 'equipment' && (
            <EquipmentView
              equipment={state.equipment}
              selections={state.equipmentSelections}
              onUpdateSelection={handleUpdateEquipmentSelection}
              onApplyPreset={handleApplyEquipmentPreset}
              onTransferDepreciationToHpp={handleTransferDepreciationToHpp}
              onAddEquipment={handleAddEquipment}
              onUpdateEquipment={handleUpdateEquipment}
              onDeleteEquipment={handleDeleteEquipment}
            />
          )}

          {activeTab === 'bonus' && (
            <BonusView
              recipes={state.recipes}
              recipeSummaries={recipeSummaries}
              captionTemplates={state.captionTemplates}
              orderFormatTemplate={state.orderFormatTemplate}
              dpRulesTemplate={state.dpRulesTemplate}
              productionChecklist={state.productionChecklist}
              externalBonusLinks={state.externalBonusLinks}
              onUpdateCaption={handleUpdateCaption}
              onResetCaptions={handleResetCaptions}
              onUpdateOrderFormat={handleUpdateOrderFormat}
              onUpdateDpRules={handleUpdateDpRules}
              onToggleChecklist={handleToggleProductionChecklist}
              onResetChecklist={handleResetProductionChecklist}
              onOpenPrintable={() => navigateTo('printable')}
            />
          )}

          {activeTab === 'printable' && (
            <PrintableView
              hasPrintableAddon={state.hasPrintableAddon}
              recipes={state.recipes}
              ingredients={state.ingredients}
              storeBrand={state.storeBrand}
              onUpdateStoreBrand={handleUpdateStoreBrand}
              onOpenAdminAccess={() => navigateTo('admin')}
            />
          )}

          {activeTab === 'admin' && (
            <AdminPanelView
              state={state}
              onUpdateRecipe={handleUpdateRecipe}
              onAddRecipe={handleAddRecipe}
              onDeleteRecipe={handleDeleteRecipe}
              onUpdateIngredient={handleUpdateIngredient}
              onAddIngredient={handleAddCustomIngredient}
              onUpdateAlternative={handleUpdateAlternative}
              onAddAlternative={handleAddAlternative}
              onDeleteAlternative={handleDeleteAlternative}
              onTogglePrintableAddon={handleTogglePrintableAddon}
              onUpdateExternalBonusLinks={handleUpdateExternalBonusLinks}
              onImportState={(next) =>
                setState({
                  ...next,
                  orders: Array.isArray(next.orders) ? next.orders : [],
                  userInventory: next.userInventory ?? {},
                  availableJarStock:
                    typeof next.availableJarStock === 'number' ? next.availableJarStock : 0,
                  purchasedShoppingKeys: Array.isArray(next.purchasedShoppingKeys)
                    ? next.purchasedShoppingKeys
                    : [],
                  calendarTasks:
                    Array.isArray(next.calendarTasks) && next.calendarTasks.length > 0
                      ? next.calendarTasks
                      : SEED_CALENDAR_TASKS,
                  targetLebaranDate: next.targetLebaranDate || DEFAULT_TARGET_LEBARAN_DATE,
                  captionTemplates:
                    Array.isArray(next.captionTemplates) && next.captionTemplates.length > 0
                      ? next.captionTemplates
                      : SEED_CAPTION_TEMPLATES,
                  orderFormatTemplate: next.orderFormatTemplate || DEFAULT_ORDER_FORMAT_TEMPLATE,
                  dpRulesTemplate: next.dpRulesTemplate || DEFAULT_DP_RULES_TEMPLATE,
                  productionChecklist:
                    Array.isArray(next.productionChecklist) && next.productionChecklist.length > 0
                      ? next.productionChecklist
                      : SEED_PRODUCTION_CHECKLIST,
                  storeBrand: next.storeBrand ?? {
                    shop_name: 'Dapur Kue Rumahan',
                    whatsapp: '0812-xxxx-xxxx',
                    instagram: '@dapurkue.id',
                    city: 'Indonesia',
                  },
                  hasPrintableAddon: Boolean(next.hasPrintableAddon),
                  externalBonusLinks: next.externalBonusLinks ?? {
                    ebook_pdf_url: '',
                    excel_url: '',
                    google_sheets_url: '',
                  },
                })
              }
              onResetAllDefaults={handleResetAllDefaults}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Sheet: Menu Lainnya */}
      {mobileMoreOpen && (
        <div
          className="no-print lg:hidden fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl border-t border-[#E5D9CA] p-5 pb-8 space-y-4 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#E5D9CA] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[#2A1E17]">Menu Lainnya</h2>
                <p className="text-xs text-[#6B574A]">
                  Alat bantu belanja, jadwal produksi, dan pengaturan bahan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Tutup menu lainnya"
                className="p-2 min-h-[40px] min-w-[40px] rounded-xl text-[#6B574A] hover:bg-[#FAF6F0] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="divide-y divide-[#E5D9CA] border border-[#E5D9CA] rounded-2xl overflow-hidden">
              {MOBILE_MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = currentNavHighlight === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full p-4 flex items-center gap-3.5 text-left transition-colors cursor-pointer ${
                      active ? 'bg-[#F2EAE0]' : 'bg-white hover:bg-[#FAF6F0]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#B4691E] text-white'
                          : 'bg-[#FAF6F0] text-[#B4691E] border border-[#E5D9CA]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#2A1E17]">{item.title}</p>
                      <p className="text-xs text-[#6B574A] leading-snug mt-0.5">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar: Tetap 5 Tombol Besar & Rapi */}
      <nav
        aria-label="Navigasi utama"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 backdrop-blur-md border-t border-[#E5D9CA] grid grid-cols-5 items-center"
      >
        {MOBILE_PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = !mobileMoreOpen && currentNavHighlight === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active ? 'text-[#B4691E]' : 'text-[#6B574A]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen((v) => !v)}
          className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            mobileMoreOpen ||
            ['shopping', 'calendar', 'ingredients', 'equipment', 'bonus', 'printable', 'admin'].includes(
              currentNavHighlight
            )
              ? 'text-[#B4691E]'
              : 'text-[#6B574A]'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
            Lainnya
          </span>
        </button>
      </nav>
    </div>
  );
}

function SaveIndicator({
  status,
  errorMsg,
  compact = false,
}: {
  status: SaveStatus;
  errorMsg: string;
  compact?: boolean;
}) {
  if (status === 'saving') {
    return (
      <div className="flex items-center gap-1.5 text-[11px] text-[#6B574A]">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B4691E]" />
        <span>{compact ? 'Menyimpan' : 'Menyimpan ke perangkat...'}</span>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="flex items-center gap-1.5 text-[11px] text-[#B91C1C]" title={errorMsg}>
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{compact ? 'Gagal' : 'Gagal menyimpan lokal'}</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-[#15803D]">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      <span>{compact ? 'Tersimpan' : 'Tersimpan di perangkat ini'}</span>
    </div>
  );
}
