/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DailySalesView } from './components/DailySalesView';
import { ConfirmModal, PinModal, ReceiptModal, SlotModal } from './components/Modals';
import { ReceiptPrint } from './components/ReceiptPrint';
import { SalesView } from './components/SalesView';
import { SettingsView } from './components/SettingsView';
import { TopBar } from './components/TopBar';
import {
  AppView,
  CartItem,
  ConfirmDialogState,
  PosBackupPayload,
  PosInvoice,
  PosItem,
  PosSettings,
} from './types/pos';
import { getTranslations } from './utils/i18n';
import {
  DEFAULT_ITEMS,
  DEFAULT_SETTINGS,
  downloadJsonBackup,
  findNextFreeSlot,
  getLocalDateDisplay,
  getLocalDateISO,
  getLocalTimeDisplay,
  loadStoredInvoices,
  loadStoredItems,
  loadStoredSettings,
  saveStoredInvoices,
  saveStoredItems,
  saveStoredSettings,
} from './utils/posStorage';

export default function App() {
  const [items, setItems] = useState<PosItem[]>(() => loadStoredItems());
  const [invoices, setInvoices] = useState<PosInvoice[]>(() => loadStoredInvoices());
  const [settings, setSettings] = useState<PosSettings>(() => loadStoredSettings());
  const [activeView, setActiveView] = useState<AppView>('sales');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);

  // Live Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState<number>(0);
  const [paidAmount, setPaidAmount] = useState<string>('');

  // Live Clock State
  const [now, setNow] = useState<Date>(() => new Date());

  // Modals & Notifications
  const [slotModalState, setSlotModalState] = useState<{
    isOpen: boolean;
    slotNumber: number;
    editingItem?: PosItem;
  }>({ isOpen: false, slotNumber: 1 });
  const [previewInvoice, setPreviewInvoice] = useState<PosInvoice | null>(null);
  const [printingInvoice, setPrintingInvoice] = useState<PosInvoice | null>(null);
  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'OK',
    onConfirm: () => {},
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => Boolean(document.fullscreenElement));

  const t = useMemo(() => getTranslations(settings.language), [settings.language]);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  // Clock ticker
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  // Sync language & direction on <html>
  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    document.title = t.appTitle;
  }, [settings.language, t.appTitle]);

  // Sync browser fullscreen state and enter fullscreen on first user interaction when supported
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    const handleFirstInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-fullscreen-toggle="true"]')) return;
      if (document.fullscreenEnabled && !document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    };
    document.addEventListener('pointerdown', handleFirstInteraction, { once: true });

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('pointerdown', handleFirstInteraction);
    };
  }, []);

  // Persist items, invoices, settings
  useEffect(() => {
    saveStoredItems(items);
  }, [items]);

  useEffect(() => {
    saveStoredInvoices(invoices);
  }, [invoices]);

  useEffect(() => {
    saveStoredSettings(settings);
  }, [settings]);

  const liveDate = getLocalDateDisplay(now);
  const liveTime = getLocalTimeDisplay(now);
  const todayISO = getLocalDateISO(now);

  const todayStats = useMemo(() => {
    const todayInvoices = invoices.filter((inv) => inv.dateISO === todayISO);
    const revenue = todayInvoices.reduce((sum, inv) => sum + inv.total, 0);
    return { count: todayInvoices.length, revenue };
  }, [invoices, todayISO]);

  // Keep cart prices/discounts/names synced if items are edited in Settings
  useEffect(() => {
    setCart((prevCart) =>
      prevCart
        .map((line): CartItem | null => {
          const item = items.find((i) => i.id === line.itemId);
          if (!item) return null;
          const unitDiscount = Math.min(item.price, Math.max(0, item.discount ?? 0));
          return { ...line, name: item.name, price: item.price, discount: unitDiscount };
        })
        .filter((x): x is CartItem => x !== null)
    );
  }, [items]);

  // Cart Handlers
  const handleAddToCart = (item: PosItem) => {
    const existing = cart.find((c) => c.itemId === item.id);
    const nextQty = (existing?.qty || 0) + 1;
    if (!settings.allowZeroStock && nextQty > item.stock) {
      notify(t.toastStockLimit(item.name, item.stock));
      return;
    }
    const unitDiscount = Math.min(item.price, Math.max(0, item.discount ?? 0));
    if (existing) {
      setCart((prev) =>
        prev.map((c) => (c.itemId === item.id ? { ...c, qty: nextQty, discount: unitDiscount } : c))
      );
    } else {
      setCart((prev) => [
        ...prev,
        { itemId: item.id, name: item.name, price: item.price, discount: unitDiscount, qty: 1 },
      ]);
    }
  };

  const handleUpdateCartQty = (itemId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.itemId !== itemId));
      return;
    }
    const item = items.find((i) => i.id === itemId);
    if (item && !settings.allowZeroStock && qty > item.stock) {
      notify(t.toastMaxStock(item.stock));
      return;
    }
    setCart((prev) => prev.map((c) => (c.itemId === itemId ? { ...c, qty } : c)));
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((c) => c.itemId !== itemId));
  };

  const handleClearCart = () => {
    setCart([]);
    setDiscount(0);
    setPaidAmount('');
  };

  const triggerPrintInvoice = (invoice: PosInvoice) => {
    setPrintingInvoice(invoice);
    window.setTimeout(() => {
      window.print();
    }, 90);
  };

  const handleCheckout = (shouldPrint: boolean) => {
    if (cart.length === 0) return;

    if (!settings.allowZeroStock) {
      for (const line of cart) {
        const stockItem = items.find((i) => i.id === line.itemId);
        if (!stockItem || line.qty > stockItem.stock) {
          notify(t.toastExceedsStock(line.name));
          return;
        }
      }
    }

    const checkoutTime = new Date();
    const subtotal = cart.reduce((sum, l) => sum + l.price * l.qty, 0);
    const itemsDiscount = cart.reduce(
      (sum, l) => sum + Math.min(l.price, Math.max(0, l.discount ?? 0)) * l.qty,
      0
    );
    const afterItemsTotal = Math.max(0, subtotal - itemsDiscount);
    const safeManualDiscount = Math.max(0, Math.min(afterItemsTotal, discount));
    const totalDiscount = itemsDiscount + safeManualDiscount;
    const total = Math.max(0, subtotal - totalDiscount);
    const parsedPaid = parseFloat(paidAmount);
    const paid = Number.isFinite(parsedPaid) && parsedPaid > 0 ? parsedPaid : total;
    const change = paid > total ? paid - total : 0;
    const totalUnits = cart.reduce((sum, l) => sum + l.qty, 0);

    const newInvoice: PosInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: settings.nextInvoiceNo,
      dateISO: getLocalDateISO(checkoutTime),
      dateDisplay: getLocalDateDisplay(checkoutTime),
      timeDisplay: getLocalTimeDisplay(checkoutTime),
      items: cart.map((l) => {
        const unitDiscount = Math.min(l.price, Math.max(0, l.discount ?? 0));
        const netUnit = Math.max(0, l.price - unitDiscount);
        return {
          itemId: l.itemId,
          name: l.name,
          price: l.price,
          discount: unitDiscount,
          qty: l.qty,
          total: netUnit * l.qty,
        };
      }),
      subtotal,
      itemsDiscount,
      discount: totalDiscount,
      total,
      paid,
      change,
      totalUnits,
    };

    setItems((prevItems) =>
      prevItems.map((it) => {
        const soldLine = cart.find((c) => c.itemId === it.id);
        if (!soldLine) return it;
        return {
          ...it,
          stock: Math.max(0, it.stock - soldLine.qty),
        };
      })
    );

    setInvoices((prev) => [newInvoice, ...prev]);
    setSettings((prev) => ({ ...prev, nextInvoiceNo: prev.nextInvoiceNo + 1 }));
    handleClearCart();
    notify(t.toastInvoiceSaved(newInvoice.invoiceNumber));

    if (shouldPrint) {
      triggerPrintInvoice(newInvoice);
    }
  };

  // Item / Slot Management
  const handleAddItem = (data: {
    name: string;
    price: number;
    stock: number;
    minStock: number;
    category: string;
    code?: string;
    mergeByName?: boolean;
  }) => {
    if (data.mergeByName) {
      const existing = items.find(
        (it) => it.name.trim().toLowerCase() === data.name.trim().toLowerCase()
      );
      if (existing) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === existing.id
              ? {
                  ...it,
                  stock: it.stock + data.stock,
                  price: isAdminUnlocked ? data.price : it.price,
                  minStock: data.minStock,
                  category: isAdminUnlocked ? data.category || it.category : it.category,
                }
              : it
          )
        );
        notify(t.toastRestocked(existing.name, data.stock));
        return;
      }
    }

    const nextSlot = findNextFreeSlot(items, settings.slotCount);
    const newItem: PosItem = {
      id: `itm-${Date.now()}`,
      slotNumber: nextSlot,
      name: data.name,
      code: data.code,
      price: data.price,
      stock: data.stock,
      minStock: data.minStock,
      category: data.category || (settings.language === 'ar' ? 'عام' : 'General'),
    };
    setItems((prev) => [...prev, newItem]);
    notify(t.toastItemAdded(newItem.name, nextSlot));
  };

  const handleUpdateItem = (itemId: string, patch: Partial<PosItem>) => {
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, ...patch } : it)));
  };

  const handleSaveSlotModal = (data: {
    id?: string;
    name: string;
    price: number;
    discount?: number;
    stock: number;
    category: string;
    slotNumber: number;
    code?: string;
  }) => {
    const safeItemDiscount = Math.max(0, data.discount ?? 0);
    if (data.id) {
      setItems((prev) => {
        const conflicting = prev.find(
          (it) => it.id !== data.id && it.slotNumber === data.slotNumber
        );
        const current = prev.find((it) => it.id === data.id);
        return prev.map((it) => {
          if (it.id === data.id) {
            return {
              ...it,
              name: data.name,
              price: data.price,
              discount: safeItemDiscount,
              stock: data.stock,
              category: data.category,
              slotNumber: data.slotNumber,
              code: data.code,
            };
          }
          if (conflicting && current && it.id === conflicting.id) {
            return { ...it, slotNumber: current.slotNumber };
          }
          return it;
        });
      });
      notify(t.toastItemUpdated(data.name));
    } else {
      setItems((prev) => {
        const withoutConflict = prev.filter((it) => it.slotNumber !== data.slotNumber);
        const newItem: PosItem = {
          id: `itm-${Date.now()}`,
          slotNumber: data.slotNumber,
          name: data.name,
          price: data.price,
          discount: safeItemDiscount,
          stock: data.stock,
          minStock: 5,
          category: data.category,
          code: data.code,
        };
        return [...withoutConflict, newItem];
      });
      notify(t.toastItemAdded(data.name, data.slotNumber));
    }
  };

  const handleDeleteItem = (item: PosItem) => {
    setConfirmDialog({
      isOpen: true,
      title: t.confirmDeleteItemTitle,
      message: t.confirmDeleteItemMsg(item.name),
      confirmLabel: t.confirmDeleteItemBtn,
      variant: 'danger',
      onConfirm: () => {
        setItems((prev) => prev.filter((it) => it.id !== item.id));
        notify(t.toastItemDeleted(item.name));
      },
    });
  };

  const handleDeleteInvoice = (invoice: PosInvoice) => {
    setConfirmDialog({
      isOpen: true,
      title: t.confirmDeleteInvTitle(invoice.invoiceNumber),
      message: t.confirmDeleteInvMsg,
      confirmLabel: t.confirmDeleteInvBtn,
      variant: 'danger',
      onConfirm: () => {
        setInvoices((prev) => prev.filter((inv) => inv.id !== invoice.id));
        notify(t.toastInvDeleted(invoice.invoiceNumber));
      },
    });
  };

  const handleClearDateSales = (dateISO: string) => {
    setConfirmDialog({
      isOpen: true,
      title: t.confirmClearSalesTitle,
      message: t.confirmClearSalesMsg(dateISO),
      confirmLabel: t.confirmClearSalesBtn,
      variant: 'danger',
      onConfirm: () => {
        setInvoices((prev) => prev.filter((inv) => inv.dateISO !== dateISO));
        notify(t.toastSalesCleared);
      },
    });
  };

  const handleExportBackup = () => {
    const payload: PosBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      items,
      invoices,
      settings,
    };
    downloadJsonBackup(payload);
    notify(t.toastBackupDownloaded);
  };

  const handleImportBackup = (payload: PosBackupPayload) => {
    setConfirmDialog({
      isOpen: true,
      title: t.confirmRestoreTitle,
      message: t.confirmRestoreMsg(payload.items.length, payload.invoices.length),
      confirmLabel: t.confirmRestoreBtn,
      variant: 'primary',
      onConfirm: () => {
        setItems(payload.items);
        setInvoices(payload.invoices);
        if (payload.settings) {
          setSettings({ ...DEFAULT_SETTINGS, ...payload.settings });
        }
        handleClearCart();
        notify(t.toastRestored);
      },
    });
  };

  const handleResetDemoData = () => {
    setConfirmDialog({
      isOpen: true,
      title: t.confirmResetTitle,
      message: t.confirmResetMsg,
      confirmLabel: t.confirmResetBtn,
      variant: 'danger',
      onConfirm: () => {
        setItems(DEFAULT_ITEMS);
        setInvoices([]);
        setSettings(DEFAULT_SETTINGS);
        handleClearCart();
        notify(t.toastResetDone);
      },
    });
  };

  const handleToggleAdminLock = () => {
    if (isAdminUnlocked) {
      setIsAdminUnlocked(false);
      notify(t.toastLockEnabled);
    } else {
      setIsPinModalOpen(true);
    }
  };

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) {
          notify(t.fullscreenUnavailable);
          return;
        }
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      notify(t.fullscreenUnavailable);
    }
  }, [notify, t.fullscreenUnavailable]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        storeName={settings.storeName}
        currency={settings.currency}
        language={settings.language}
        activeView={activeView}
        onChangeView={setActiveView}
        todayInvoiceCount={todayStats.count}
        todayRevenue={todayStats.revenue}
        isAdminUnlocked={isAdminUnlocked}
        onToggleAdminLock={handleToggleAdminLock}
        darkMode={settings.darkMode}
        onToggleDarkMode={() => setSettings((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        liveDate={liveDate}
        liveTime={liveTime}
      />

      <main className="no-print pb-12">
        {activeView === 'sales' && (
          <SalesView
            items={items}
            cart={cart}
            settings={settings}
            isAdminUnlocked={isAdminUnlocked}
            liveDate={liveDate}
            liveTime={liveTime}
            discount={discount}
            paidAmount={paidAmount}
            onChangeDiscount={setDiscount}
            onChangePaidAmount={setPaidAmount}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onCheckout={handleCheckout}
            onOpenSlotModal={(slotNumber, editingItem) =>
              setSlotModalState({ isOpen: true, slotNumber, editingItem })
            }
          />
        )}

        {activeView === 'daily' && (
          <DailySalesView
            invoices={invoices}
            settings={settings}
            isAdminUnlocked={isAdminUnlocked}
            onOpenPinModal={() => setIsPinModalOpen(true)}
            onViewInvoice={setPreviewInvoice}
            onDeleteInvoice={handleDeleteInvoice}
            onClearDateSales={handleClearDateSales}
            onNotify={notify}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            items={items}
            invoices={invoices}
            settings={settings}
            isAdminUnlocked={isAdminUnlocked}
            onOpenPinModal={() => setIsPinModalOpen(true)}
            onAddItem={handleAddItem}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
            onOpenSlotModal={(slotNumber, editingItem) =>
              setSlotModalState({ isOpen: true, slotNumber, editingItem })
            }
            onSaveSettings={setSettings}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetDemoData={handleResetDemoData}
            onRequestConfirm={(dialog) => setConfirmDialog({ ...dialog, isOpen: true })}
            onNotify={notify}
          />
        )}
      </main>

      {/* Modals */}
      <SlotModal
        isOpen={slotModalState.isOpen}
        slotNumber={slotModalState.slotNumber}
        editingItem={slotModalState.editingItem}
        currency={settings.currency}
        language={settings.language}
        onClose={() => setSlotModalState((prev) => ({ ...prev, isOpen: false }))}
        onSave={handleSaveSlotModal}
      />

      <ReceiptModal
        invoice={previewInvoice}
        settings={settings}
        onClose={() => setPreviewInvoice(null)}
        onPrint={(inv) => {
          setPreviewInvoice(null);
          triggerPrintInvoice(inv);
        }}
      />

      <PinModal
        isOpen={isPinModalOpen}
        expectedPin={settings.adminPin}
        language={settings.language}
        onClose={() => setIsPinModalOpen(false)}
        onUnlockSuccess={() => {
          setIsAdminUnlocked(true);
          notify(t.toastAdminUnlocked);
        }}
      />

      <ConfirmModal
        dialog={confirmDialog}
        language={settings.language}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Dedicated Print Area */}
      <ReceiptPrint invoice={printingInvoice} settings={settings} />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg dark:border-slate-600 dark:bg-slate-800"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
