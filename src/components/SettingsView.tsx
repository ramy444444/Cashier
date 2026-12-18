import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  CloudUpload,
  Download,
  Edit3,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Store,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  AppLanguage,
  ConfirmDialogState,
  PosBackupPayload,
  PosInvoice,
  PosItem,
  PosSettings,
  SettingsTab,
} from '../types/pos';
import {
  deleteDriveBackup,
  downloadDriveBackup,
  DriveBackupFile,
  getCachedDriveToken,
  initDriveAuth,
  listDriveBackups,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  uploadBackupToDrive,
} from '../utils/googleDrive';
import { getTranslations } from '../utils/i18n';
import { formatMoney } from '../utils/posStorage';

interface SettingsViewProps {
  items: PosItem[];
  invoices: PosInvoice[];
  settings: PosSettings;
  isAdminUnlocked: boolean;
  onOpenPinModal: () => void;
  onAddItem: (data: {
    name: string;
    price: number;
    stock: number;
    minStock: number;
    category: string;
    code?: string;
    mergeByName?: boolean;
  }) => void;
  onUpdateItem: (itemId: string, patch: Partial<PosItem>) => void;
  onDeleteItem: (item: PosItem) => void;
  onOpenSlotModal: (slotNumber: number, existingItem?: PosItem) => void;
  onSaveSettings: (newSettings: PosSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (payload: PosBackupPayload) => void;
  onResetDemoData: () => void;
  onRequestConfirm: (dialog: Omit<ConfirmDialogState, 'isOpen'>) => void;
  onNotify: (msg: string) => void;
}

const CATEGORY_SUGGESTIONS_AR = ['مشروبات', 'مأكولات', 'بقالة', 'حلويات', 'أدوات منزلية', 'عام'];
const CATEGORY_SUGGESTIONS_EN = ['Beverages', 'Food', 'Grocery', 'Desserts', 'Household', 'General'];

export const SettingsView: React.FC<SettingsViewProps> = ({
  items,
  invoices,
  settings,
  isAdminUnlocked,
  onOpenPinModal,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onOpenSlotModal,
  onSaveSettings,
  onExportBackup,
  onImportBackup,
  onResetDemoData,
  onRequestConfirm,
  onNotify,
}) => {
  const t = getTranslations(settings.language);
  const isRtl = settings.language === 'ar';

  const [activeTab, setActiveTab] = useState<SettingsTab>('inventory');

  // Hide Store & Receipt Settings tab when protection mode is active
  useEffect(() => {
    if (!isAdminUnlocked && activeTab === 'general') {
      setActiveTab('inventory');
    }
  }, [isAdminUnlocked, activeTab]);

  // Unified Prices & Inventory Form
  const [selectedItemId, setSelectedItemId] = useState<string>('__NEW__');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemQty, setItemQty] = useState('50');
  const [itemMinStock, setItemMinStock] = useState('5');
  const [itemCategory, setItemCategory] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [restockInputs, setRestockInputs] = useState<Record<string, string>>({});

  // General Settings Form State
  const [cfgStoreName, setCfgStoreName] = useState(settings.storeName);
  const [cfgCurrency, setCfgCurrency] = useState(settings.currency);
  const [cfgNextInvoiceNo, setCfgNextInvoiceNo] = useState(String(settings.nextInvoiceNo));
  const [cfgSlotCount, setCfgSlotCount] = useState(String(settings.slotCount));
  const [cfgFooterNote, setCfgFooterNote] = useState(settings.footerNote);
  const [cfgAllowZeroStock, setCfgAllowZeroStock] = useState(settings.allowZeroStock);
  const [cfgDarkMode, setCfgDarkMode] = useState(settings.darkMode);

  // Change PIN State
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  // Google Drive Backup State
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(() => getCachedDriveToken());
  const [driveFiles, setDriveFiles] = useState<DriveBackupFile[]>([]);
  const [isDriveSigningIn, setIsDriveSigningIn] = useState(false);
  const [isDriveUploading, setIsDriveUploading] = useState(false);
  const [isDriveLoadingFiles, setIsDriveLoadingFiles] = useState(false);

  const loadDriveFiles = useCallback(
    async (token: string) => {
      setIsDriveLoadingFiles(true);
      try {
        const files = await listDriveBackups(token);
        setDriveFiles(files);
      } catch {
        onNotify(t.toastDriveError);
      } finally {
        setIsDriveLoadingFiles(false);
      }
    },
    [onNotify, t.toastDriveError]
  );

  useEffect(() => {
    const unsub = initDriveAuth(
      (user, token) => {
        setDriveUser(user);
        setDriveToken(token);
        void loadDriveFiles(token);
      },
      (user) => {
        setDriveUser(user);
        setDriveToken(null);
      }
    );
    return () => unsub();
  }, [loadDriveFiles]);

  useEffect(() => {
    setCfgStoreName(settings.storeName);
    setCfgCurrency(settings.currency);
    setCfgNextInvoiceNo(String(settings.nextInvoiceNo));
    setCfgSlotCount(String(settings.slotCount));
    setCfgFooterNote(settings.footerNote);
    setCfgAllowZeroStock(settings.allowZeroStock);
    setCfgDarkMode(settings.darkMode);
  }, [settings]);

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.slotNumber - b.slotNumber),
    [items]
  );

  const alphabeticalItems = useMemo(
    () =>
      [...items].sort((a, b) =>
        a.name.localeCompare(b.name, 'ar', { sensitivity: 'base' })
      ),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return sortedItems;
    return sortedItems.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        String(it.slotNumber).includes(q)
    );
  }, [sortedItems, tableSearch]);

  const inventoryStats = useMemo(() => {
    const totalItems = items.length;
    const totalUnits = items.reduce((sum, it) => sum + Math.max(0, it.stock), 0);
    const lowStock = items.filter((it) => it.stock > 0 && it.stock <= it.minStock).length;
    const outOfStock = items.filter((it) => it.stock <= 0).length;
    return { totalItems, totalUnits, lowStock, outOfStock };
  }, [items]);

  const handleSelectItemOption = (value: string) => {
    setSelectedItemId(value);
    if (value === '__NEW__') {
      setItemName('');
      setItemPrice('');
      setItemQty('50');
      setItemMinStock('5');
      setItemCategory('');
    } else {
      const found = items.find((it) => it.id === value);
      if (found) {
        setItemName(found.name);
        setItemPrice(String(found.price));
        setItemQty('0');
        setItemMinStock(String(found.minStock));
        setItemCategory(found.category || '');
      }
    }
  };

  const handleAddOrRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedExisting =
      selectedItemId !== '__NEW__' ? items.find((it) => it.id === selectedItemId) : undefined;
    const isProtectedExisting = !isAdminUnlocked && Boolean(selectedExisting);
    const name = selectedExisting ? selectedExisting.name : itemName.trim();
    const qty = Math.max(0, parseInt(itemQty, 10) || 0);
    const price = isProtectedExisting && selectedExisting ? selectedExisting.price : parseFloat(itemPrice);
    const minStock = Math.max(0, parseInt(itemMinStock, 10) || 5);
    const category =
      isProtectedExisting && selectedExisting
        ? selectedExisting.category
        : itemCategory.trim() || (isRtl ? 'عام' : 'General');

    if (!name || !Number.isFinite(price) || price < 0) {
      onNotify(t.toastInvalidItemPrice);
      return;
    }

    onAddItem({ name, price, stock: qty, minStock, category, mergeByName: true });
    setSelectedItemId('__NEW__');
    setItemName('');
    setItemPrice('');
    setItemQty('50');
    setItemMinStock('5');
    setItemCategory('');
  };

  const handleQuickRestock = (item: PosItem) => {
    const raw = restockInputs[item.id] ?? '';
    const delta = parseInt(raw, 10);
    if (!Number.isFinite(delta) || delta <= 0) {
      onNotify(t.toastInvalidRestock);
      return;
    }
    onUpdateItem(item.id, { stock: item.stock + delta });
    setRestockInputs((prev) => ({ ...prev, [item.id]: '' }));
    onNotify(t.toastRestocked(item.name, delta));
  };

  const handleGeneralSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextInvoiceNo = Math.max(1, parseInt(cfgNextInvoiceNo, 10) || 1001);
    const slotCount = Math.min(60, Math.max(6, parseInt(cfgSlotCount, 10) || 24));
    onSaveSettings({
      ...settings,
      storeName: cfgStoreName.trim() || (isRtl ? 'متجر كاشير' : 'Kasheer Store'),
      currency: cfgCurrency.trim() || (isRtl ? 'ج.م' : 'EGP'),
      nextInvoiceNo,
      slotCount,
      footerNote: cfgFooterNote.trim(),
      allowZeroStock: cfgAllowZeroStock,
      darkMode: cfgDarkMode,
    });
    onNotify(t.toastSettingsSaved);
  };

  const handleLanguageChange = (language: AppLanguage) => {
    onSaveSettings({ ...settings, language });
  };

  const handleChangePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{8}$/.test(newPin)) {
      onNotify(t.toastPinInvalid);
      return;
    }
    if (newPin !== confirmPin) {
      onNotify(t.toastPinMismatch);
      return;
    }
    onSaveSettings({ ...settings, adminPin: newPin });
    setNewPin('');
    setConfirmPin('');
    onNotify(t.toastPinUpdated);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PosBackupPayload;
        if (!parsed || !Array.isArray(parsed.items) || !Array.isArray(parsed.invoices)) {
          onNotify(t.toastBackupInvalid);
          return;
        }
        onImportBackup(parsed);
      } catch {
        onNotify(t.toastJsonError);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDriveSignIn = async () => {
    setIsDriveSigningIn(true);
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      setDriveUser(user);
      setDriveToken(accessToken);
      await loadDriveFiles(accessToken);
    } catch {
      onNotify(t.toastDriveError);
    } finally {
      setIsDriveSigningIn(false);
    }
  };

  const handleDriveSignOut = async () => {
    await signOutGoogleDrive();
    setDriveUser(null);
    setDriveToken(null);
    setDriveFiles([]);
  };

  const handleDriveUpload = async () => {
    if (!driveToken) return;
    setIsDriveUploading(true);
    try {
      const payload: PosBackupPayload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        items,
        invoices,
        settings,
      };
      const uploaded = await uploadBackupToDrive(driveToken, payload);
      onNotify(t.toastDriveUploaded(uploaded.name));
      await loadDriveFiles(driveToken);
    } catch {
      onNotify(t.toastDriveError);
    } finally {
      setIsDriveUploading(false);
    }
  };

  const handleDriveRestoreFile = async (file: DriveBackupFile) => {
    if (!driveToken) return;
    try {
      const payload = await downloadDriveBackup(driveToken, file.id);
      if (!payload || !Array.isArray(payload.items) || !Array.isArray(payload.invoices)) {
        onNotify(t.toastBackupInvalid);
        return;
      }
      onImportBackup(payload);
    } catch {
      onNotify(t.toastDriveError);
    }
  };

  const handleDriveDeleteFile = (file: DriveBackupFile) => {
    if (!driveToken) return;
    onRequestConfirm({
      title: t.confirmDriveDeleteTitle,
      message: t.confirmDriveDeleteMsg(file.name),
      confirmLabel: t.confirmDriveDeleteBtn,
      variant: 'danger',
      onConfirm: () => {
        void (async () => {
          try {
            await deleteDriveBackup(driveToken, file.id);
            onNotify(t.toastDriveDeleted(file.name));
            await loadDriveFiles(driveToken);
          } catch {
            onNotify(t.toastDriveError);
          }
        })();
      },
    });
  };

  const suggestions = isRtl ? CATEGORY_SUGGESTIONS_AR : CATEGORY_SUGGESTIONS_EN;

  return (
    <section aria-label={t.navSettings} className="w-full space-y-6 px-4 py-6 sm:px-6">
      <datalist id="categorySuggestions">
        {suggestions.map((cat) => (
          <option key={cat} value={cat} />
        ))}
      </datalist>

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            {t.settingsTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.settingsSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isAdminUnlocked && (
            <button
              type="button"
              onClick={onOpenPinModal}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{t.unlockEditDelete}</span>
            </button>
          )}
          <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.syncedBadge}</span>
          </span>
        </div>
      </div>

      {/* Sub-Tabs: General Settings is ONLY shown when Admin Mode is unlocked */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80 w-fit" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inventory'}
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'inventory'
              ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Package className="h-4 w-4" />
          <span>{t.tabInventory}</span>
        </button>

        {isAdminUnlocked && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'general'}
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'general'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Store className="h-4 w-4" />
            <span>{t.tabGeneral}</span>
          </button>
        )}
      </div>

      {/* TAB 1: Unified Prices & Synchronized Inventory */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {t.addOrRestockTitle}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.addOrRestockHint}
              </span>
            </div>

            {(() => {
              const isProtectedExisting = !isAdminUnlocked && selectedItemId !== '__NEW__';
              return (
                <form
                  onSubmit={handleAddOrRestockSubmit}
                  className={`grid grid-cols-1 gap-4 sm:grid-cols-2 items-end ${
                    isProtectedExisting ? 'lg:grid-cols-5' : 'lg:grid-cols-6'
                  }`}
                >
                  <div className="lg:col-span-2 space-y-2">
                    <label htmlFor="unifiedItemSelect" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.itemNameLabel}
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <select
                        id="unifiedItemSelect"
                        value={selectedItemId}
                        onChange={(e) => handleSelectItemOption(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="__NEW__">{t.addNewItemOption}</option>
                        {alphabeticalItems.map((it) => (
                          <option key={it.id} value={it.id}>
                            {it.name}
                          </option>
                        ))}
                      </select>
                      {selectedItemId === '__NEW__' && (
                        <input
                          id="unifiedItemName"
                          type="text"
                          required
                          value={itemName}
                          onChange={(e) => setItemName(e.target.value)}
                          placeholder={t.newItemNamePlaceholder}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      )}
                    </div>
                  </div>

                  {!isProtectedExisting && (
                    <div>
                      <label htmlFor="unifiedItemPrice" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.salePriceLabel} ({settings.currency}) *
                      </label>
                      <input
                        id="unifiedItemPrice"
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        value={itemPrice}
                        onChange={(e) => setItemPrice(e.target.value)}
                        placeholder="0.00"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="unifiedItemQty" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.stockQtyLabel}
                    </label>
                    <input
                      id="unifiedItemQty"
                      type="number"
                      required
                      min="0"
                      step="1"
                      value={itemQty}
                      onChange={(e) => setItemQty(e.target.value)}
                      placeholder="50"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label htmlFor="unifiedItemMinStock" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {isProtectedExisting ? t.alertThresholdTitle : t.alertThresholdCategory}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="unifiedItemMinStock"
                        type="number"
                        min="0"
                        step="1"
                        value={itemMinStock}
                        onChange={(e) => setItemMinStock(e.target.value)}
                        title={t.alertThresholdTitle}
                        className={`${
                          isProtectedExisting ? 'w-full px-3' : 'w-16 px-2'
                        } rounded-lg border border-slate-200 bg-white py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100`}
                      />
                      {!isProtectedExisting && (
                        <input
                          id="unifiedItemCategory"
                          type="text"
                          list="categorySuggestions"
                          value={itemCategory}
                          onChange={(e) => setItemCategory(e.target.value)}
                          placeholder={t.categoryPlaceholder}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{t.saveItemBtn}</span>
                    </button>
                  </div>
                </form>
              );
            })()}
          </div>

          {/* Inventory Summary Grid */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.statTotalItems}</span>
              <strong className="mt-1.5 block text-xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                {inventoryStats.totalItems}
              </strong>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.statTotalUnits}</span>
              <strong className="mt-1.5 block text-xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                {inventoryStats.totalUnits}
              </strong>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <span className="text-xs font-medium text-amber-800 dark:text-amber-300">{t.statLowStock}</span>
              <strong className="mt-1.5 block text-xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                {inventoryStats.lowStock}
              </strong>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/60 p-4 dark:border-red-900/50 dark:bg-red-950/20">
              <span className="text-xs font-medium text-red-800 dark:text-red-300">{t.statOutOfStock}</span>
              <strong className="mt-1.5 block text-xl font-bold text-red-700 dark:text-red-400 tabular-nums">
                {inventoryStats.outOfStock}
              </strong>
            </div>
          </div>

          {/* Unified Prices & Inventory Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {isAdminUnlocked ? t.tableTitleEdit : t.tableTitleReadonly}
              </h3>
              <input
                type="search"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder={t.tableSearchPlaceholder}
                className="w-64 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="overflow-x-auto">
              <table className={`w-full text-sm ${isRtl ? 'text-right' : 'text-left'}`}>
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                    <th className="px-4 py-3">{t.colSlotNo}</th>
                    <th className="px-4 py-3">{t.colItem}</th>
                    <th className="px-4 py-3">{t.colCategory}</th>
                    <th className="px-4 py-3">
                      {t.colCurrentPrice} ({settings.currency})
                    </th>
                    <th className="px-4 py-3">
                      {t.colDiscount} ({settings.currency})
                    </th>
                    <th className="px-4 py-3">{t.colStockQty}</th>
                    {isAdminUnlocked && <th className="px-4 py-3">{t.colQuickRestock}</th>}
                    <th className="px-4 py-3">{t.colStatus}</th>
                    {isAdminUnlocked && (
                      <th className={`px-4 py-3 ${isRtl ? 'text-left' : 'text-right'}`}>{t.colActions}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredItems.map((item) => {
                    const isOut = item.stock <= 0;
                    const isLow = item.stock > 0 && item.stock <= item.minStock;
                    const restockVal = restockInputs[item.id] ?? '';
                    const itemDiscount = item.discount ?? 0;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-2.5 font-mono-num text-xs text-slate-500 dark:text-slate-400">
                          #{item.slotNumber}
                        </td>
                        <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                          {item.name}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                          {item.category || (isRtl ? 'عام' : 'General')}
                        </td>
                        <td className="px-4 py-2.5">
                          {isAdminUnlocked ? (
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.price}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                if (Number.isFinite(val) && val >= 0) {
                                  onUpdateItem(item.id, { price: val });
                                }
                              }}
                              className="w-28 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold text-emerald-700 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-400"
                            />
                          ) : (
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                              {formatMoney(item.price, settings.currency)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          {isAdminUnlocked ? (
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={itemDiscount}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === '') {
                                  onUpdateItem(item.id, { discount: 0 });
                                  return;
                                }
                                const val = parseFloat(raw);
                                if (Number.isFinite(val) && val >= 0) {
                                  onUpdateItem(item.id, { discount: val });
                                }
                              }}
                              aria-label={`${t.colDiscount} ${item.name}`}
                              className="w-24 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold text-amber-700 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-amber-400"
                            />
                          ) : (
                            <span
                              className={`font-semibold tabular-nums ${
                                itemDiscount > 0
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {formatMoney(itemDiscount, settings.currency)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          {isAdminUnlocked ? (
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={item.stock}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10);
                                if (Number.isFinite(val) && val >= 0) {
                                  onUpdateItem(item.id, { stock: val });
                                }
                              }}
                              className="w-24 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                            />
                          ) : (
                            <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                              {item.stock}
                            </span>
                          )}
                        </td>
                        {isAdminUnlocked && (
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min="1"
                                step="1"
                                value={restockVal}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setRestockInputs((prev) => ({ ...prev, [item.id]: v }));
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleQuickRestock(item);
                                  }
                                }}
                                aria-label={`${t.colQuickRestock} ${item.name}`}
                                className="w-20 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                              />
                              <button
                                type="button"
                                onClick={() => handleQuickRestock(item)}
                                title={t.colQuickRestock}
                                className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-600 bg-emerald-600 text-white transition-colors hover:bg-emerald-700 shrink-0 cursor-pointer"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        )}
                        <td className="px-4 py-2.5">
                          {isOut ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                              <XCircle className="h-3.5 w-3.5" />
                              <span>{t.statusOut}</span>
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>{t.statusLow}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{t.statusAvailable}</span>
                            </span>
                          )}
                        </td>
                        {isAdminUnlocked && (
                          <td className={`px-4 py-2.5 ${isRtl ? 'text-left' : 'text-right'}`}>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenSlotModal(item.slotNumber, item)}
                                className="flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>{t.editBtn}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteItem(item)}
                                className="flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{t.deleteBtn}</span>
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Store & Receipt Settings — ONLY visible when Admin Mode is unlocked */}
      {isAdminUnlocked && activeTab === 'general' && (
        <div className="space-y-6">
          {/* Store, Receipt & Language Settings Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-base font-bold text-slate-900 dark:text-slate-50">
              {t.storeReceiptSettingsTitle}
            </h3>

            <form onSubmit={handleGeneralSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cfgStoreName" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.storeNameLabel}
                </label>
                <input
                  id="cfgStoreName"
                  type="text"
                  required
                  value={cfgStoreName}
                  onChange={(e) => setCfgStoreName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="cfgCurrency" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.currencyLabel}
                </label>
                <input
                  id="cfgCurrency"
                  type="text"
                  required
                  value={cfgCurrency}
                  onChange={(e) => setCfgCurrency(e.target.value)}
                  placeholder="ج.م / ر.س / EGP"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="cfgNextInvoiceNo" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.nextInvoiceNoLabel}
                </label>
                <input
                  id="cfgNextInvoiceNo"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={cfgNextInvoiceNo}
                  onChange={(e) => setCfgNextInvoiceNo(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="cfgSlotCount" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.slotCountLabel}
                </label>
                <input
                  id="cfgSlotCount"
                  type="number"
                  min="6"
                  max="60"
                  step="1"
                  required
                  value={cfgSlotCount}
                  onChange={(e) => setCfgSlotCount(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="cfgFooterNote" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.footerNoteLabel}
                </label>
                <input
                  id="cfgFooterNote"
                  type="text"
                  value={cfgFooterNote}
                  onChange={(e) => setCfgFooterNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Language Switcher (Arabic / English) */}
              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <Globe className="h-3.5 w-3.5" />
                  <span>{t.languageLabel}</span>
                </span>
                <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => handleLanguageChange('ar')}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      settings.language === 'ar'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {t.langArabic}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLanguageChange('en')}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      settings.language === 'en'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {t.langEnglish}
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2 space-y-2.5 pt-1">
                <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfgAllowZeroStock}
                    onChange={(e) => setCfgAllowZeroStock(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>{t.allowZeroStockLabel}</span>
                </label>

                <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfgDarkMode}
                    onChange={(e) => setCfgDarkMode(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>{t.enableDarkModeLabel}</span>
                </label>
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
                >
                  {t.saveSettingsBtn}
                </button>
              </div>
            </form>
          </div>

          {/* Google Drive Backup Upload & Restore Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
                  <CloudUpload className="h-4 w-4 text-emerald-600" />
                  <span>{t.driveBackupTitle}</span>
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.driveBackupSubtitle}
                </p>
              </div>

              {driveUser && driveToken && (
                <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                  <span>
                    {t.driveConnectedAs}{' '}
                    <strong className="text-slate-900 dark:text-white">{driveUser.email}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleDriveSignOut}
                    className="flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t.driveSignOutBtn}</span>
                  </button>
                </div>
              )}
            </div>

            {!driveToken ? (
              <div className="space-y-3 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
                <p className="text-xs text-slate-600 dark:text-slate-300">{t.driveAuthPrompt}</p>
                <button
                  type="button"
                  disabled={isDriveSigningIn}
                  onClick={handleDriveSignIn}
                  className="inline-flex items-center gap-3 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  <span>{t.driveSignInBtn}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={isDriveUploading}
                    onClick={handleDriveUpload}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                  >
                    <CloudUpload className="h-4 w-4" />
                    <span>{isDriveUploading ? t.driveUploadingBtn : t.driveUploadBtn}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isDriveLoadingFiles || driveFiles.length === 0}
                    onClick={() => {
                      if (driveFiles[0]) {
                        void handleDriveRestoreFile(driveFiles[0]);
                      }
                    }}
                    className="flex items-center gap-2 rounded-lg border border-emerald-600 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500 dark:bg-slate-800 dark:text-emerald-400 dark:hover:bg-emerald-950/40 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>{t.driveRestoreBtn}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isDriveLoadingFiles}
                    onClick={() => void loadDriveFiles(driveToken)}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isDriveLoadingFiles ? 'animate-spin' : ''}`} />
                    <span>{t.driveRefreshBtn}</span>
                  </button>
                </div>

                {/* Saved Backups List */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                    {t.driveFilesTitle}
                  </div>
                  {driveFiles.length === 0 ? (
                    <p className="px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                      {t.driveNoFiles}
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {driveFiles.map((file) => (
                        <li
                          key={file.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <strong className="block truncate font-mono-num text-slate-900 dark:text-slate-100">
                              {file.name}
                            </strong>
                            {file.modifiedTime && (
                              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                                {new Date(file.modifiedTime).toLocaleString(isRtl ? 'ar-EG' : 'en-US')}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleDriveRestoreFile(file)}
                              className="rounded-md border border-emerald-600 px-2.5 py-1 font-medium text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500 dark:text-emerald-400 dark:hover:bg-emerald-950/40 cursor-pointer"
                            >
                              {t.driveRestoreBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDriveDeleteFile(file)}
                              className="rounded-md border border-red-200 px-2.5 py-1 font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              {t.driveDeleteFileBtn}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Admin-only PIN Change Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
                <KeyRound className="h-4 w-4 text-emerald-600" />
                <span>{t.changePinTitle}</span>
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.changePinHint}
              </span>
            </div>

            <form onSubmit={handleChangePinSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
              <div>
                <label htmlFor="cfgNewPin" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.newPinLabel}
                </label>
                <input
                  id="cfgNewPin"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  minLength={8}
                  pattern="\d{8}"
                  required
                  dir="ltr"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder={t.pinPlaceholder}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-mono-num focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="cfgConfirmPin" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.confirmPinLabel}
                </label>
                <input
                  id="cfgConfirmPin"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  minLength={8}
                  pattern="\d{8}"
                  required
                  dir="ltr"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder={t.confirmPinPlaceholder}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-mono-num focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
                >
                  {t.savePinBtn}
                </button>
              </div>
            </form>
          </div>

          {/* Local Backup & Restore Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-base font-bold text-slate-900 dark:text-slate-50">
              {t.localBackupTitle}
            </h3>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExportBackup}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>{t.downloadBackupBtn}</span>
              </button>

              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>{t.restoreBackupBtn}</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleFileImport}
                  hidden
                />
              </label>

              <button
                type="button"
                onClick={onResetDemoData}
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.resetDemoBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
