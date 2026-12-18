import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Grid,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  Save,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { CartItem, PosItem, PosSettings } from '../types/pos';
import { getTranslations } from '../utils/i18n';
import { formatMoney } from '../utils/posStorage';

interface SalesViewProps {
  items: PosItem[];
  cart: CartItem[];
  settings: PosSettings;
  isAdminUnlocked: boolean;
  liveDate: string;
  liveTime: string;
  discount: number;
  paidAmount: string;
  onChangeDiscount: (val: number) => void;
  onChangePaidAmount: (val: string) => void;
  onAddToCart: (item: PosItem) => void;
  onUpdateCartQty: (itemId: string, qty: number) => void;
  onRemoveFromCart: (itemId: string) => void;
  onClearCart: () => void;
  onCheckout: (shouldPrint: boolean) => void;
  onOpenSlotModal: (slotNumber: number, existingItem?: PosItem) => void;
}

export const SalesView: React.FC<SalesViewProps> = ({
  items,
  cart,
  settings,
  isAdminUnlocked,
  liveDate,
  liveTime,
  discount,
  paidAmount,
  onChangeDiscount,
  onChangePaidAmount,
  onAddToCart,
  onUpdateCartQty,
  onRemoveFromCart,
  onClearCart,
  onCheckout,
  onOpenSlotModal,
}) => {
  const t = getTranslations(settings.language);
  const isRtl = settings.language === 'ar';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [showEmptySlots, setShowEmptySlots] = useState<boolean>(false);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    items.forEach((item) => {
      if (item.category?.trim()) unique.add(item.category.trim());
    });
    return ['ALL', ...Array.from(unique)];
  }, [items]);

  const itemBySlot = useMemo(() => {
    const map = new Map<number, PosItem>();
    items.forEach((item) => {
      map.set(item.slotNumber, item);
    });
    return map;
  }, [items]);

  const cartQtyByItemId = useMemo(() => {
    const map = new Map<string, number>();
    cart.forEach((line) => {
      map.set(line.itemId, (map.get(line.itemId) ?? 0) + line.qty);
    });
    return map;
  }, [cart]);

  const maxSlotToShow = useMemo(() => {
    const highestItemSlot = items.reduce((max, it) => Math.max(max, it.slotNumber), 0);
    return Math.max(settings.slotCount, highestItemSlot);
  }, [items, settings.slotCount]);

  const displayedSlots = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const list: { slotNumber: number; item?: PosItem }[] = [];

    for (let slot = 1; slot <= maxSlotToShow; slot++) {
      const item = itemBySlot.get(slot);
      if (item) {
        const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
        const matchesQuery =
          !normalizedQuery ||
          item.name.toLowerCase().includes(normalizedQuery) ||
          (item.code && item.code.toLowerCase().includes(normalizedQuery)) ||
          String(item.slotNumber).includes(normalizedQuery);
        if (matchesCategory && matchesQuery) {
          list.push({ slotNumber: slot, item });
        }
      } else if (showEmptySlots && !normalizedQuery && selectedCategory === 'ALL') {
        list.push({ slotNumber: slot });
      }
    }
    return list;
  }, [itemBySlot, maxSlotToShow, searchQuery, selectedCategory, showEmptySlots]);

  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.price * line.qty, 0),
    [cart]
  );
  const itemsDiscountTotal = useMemo(
    () =>
      cart.reduce(
        (sum, line) => sum + Math.min(line.price, Math.max(0, line.discount ?? 0)) * line.qty,
        0
      ),
    [cart]
  );
  const afterItemsTotal = Math.max(0, subtotal - itemsDiscountTotal);
  const safeDiscount = Math.max(0, Math.min(afterItemsTotal, Number.isFinite(discount) ? discount : 0));
  const grandTotal = Math.max(0, afterItemsTotal - safeDiscount);
  const totalUnits = useMemo(() => cart.reduce((sum, line) => sum + line.qty, 0), [cart]);
  const parsedPaid = parseFloat(paidAmount);
  const changeAmount = Number.isFinite(parsedPaid) && parsedPaid > grandTotal ? parsedPaid - grandTotal : 0;

  return (
    <section aria-label={t.navSales} className="w-full px-4 py-5 sm:px-6">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_450px]">
        {/* Catalog Pane */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search
                className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${
                  isRtl ? 'right-3' : 'left-3'
                }`}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchItemsPlaceholder}
                autoComplete="off"
                className={`w-full rounded-lg border border-slate-200 bg-white py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                  isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={() => setShowEmptySlots((prev) => !prev)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showEmptySlots
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Grid className="h-4 w-4" />
              <span>{showEmptySlots ? t.hideEmptySlots : t.showEmptySlots}</span>
            </button>
          </div>

          {/* Category Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
            role="tablist"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {cat === 'ALL' ? t.allCategories : cat}
              </button>
            ))}
          </div>

          {/* Item Slots Grid */}
          {displayedSlots.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
                {t.noMatchingItems}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {t.noMatchingItemsHint}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {displayedSlots.map(({ slotNumber, item }) => {
                if (!item) {
                  return (
                    <button
                      key={`empty-${slotNumber}`}
                      type="button"
                      onClick={() => onOpenSlotModal(slotNumber)}
                      className="flex min-h-[124px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white/60 p-4 text-slate-500 transition-colors hover:border-emerald-500 hover:bg-emerald-50/40 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400 dark:hover:border-emerald-500 dark:hover:text-emerald-300 cursor-pointer"
                    >
                      <span className="text-xs tabular-nums">
                        {t.slotLabel} #{slotNumber}
                      </span>
                      <span className="flex items-center gap-1 text-sm font-medium">
                        <Plus className="h-4 w-4" />
                        <span>{t.addItemLabel}</span>
                      </span>
                    </button>
                  );
                }

                const inCartQty = cartQtyByItemId.get(item.id) ?? 0;
                const availableStock = Math.max(0, item.stock - inCartQty);
                const isOutOfStock = availableStock <= 0;
                const isLowStock = availableStock > 0 && availableStock <= item.minStock;
                const isDisabled = isOutOfStock && !settings.allowZeroStock;
                const rawDiscount = item.discount ?? 0;
                const effectiveDiscount = rawDiscount > 0 ? Math.min(item.price, rawDiscount) : 0;
                const hasDiscount = effectiveDiscount > 0;
                const netPrice = Math.max(0, item.price - effectiveDiscount);

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (!isDisabled) onAddToCart(item);
                    }}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && !isDisabled) {
                        e.preventDefault();
                        onAddToCart(item);
                      }
                    }}
                    aria-disabled={isDisabled}
                    className={`group relative flex min-h-[124px] flex-col justify-between rounded-xl border p-3.5 transition-all select-none ${
                      isRtl ? 'text-right' : 'text-left'
                    } ${
                      isDisabled
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100/80 opacity-65 dark:border-slate-800 dark:bg-slate-900/50'
                        : 'cursor-pointer border-slate-200 bg-white hover:border-emerald-500 hover:shadow-sm active:scale-[0.99] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="tabular-nums">#{item.slotNumber}</span>
                        <span className="mx-1" aria-hidden="true">·</span>
                        <span>{item.category || (isRtl ? 'عام' : 'General')}</span>
                      </div>
                      {isAdminUnlocked && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenSlotModal(item.slotNumber, item);
                          }}
                          title={t.editItemTitle}
                          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.name}
                    </h3>

                    <div className="mt-3 flex items-end justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                      <div className="flex flex-col">
                        {hasDiscount && (
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium tabular-nums">
                            <span className="text-slate-400 line-through dark:text-slate-500">
                              {formatMoney(item.price, settings.currency)}
                            </span>
                            <span className="font-semibold text-amber-700 dark:text-amber-400">
                              {t.itemDiscountLabel}: {formatMoney(effectiveDiscount, settings.currency)}
                            </span>
                          </div>
                        )}
                        <strong className="text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {formatMoney(netPrice, settings.currency)}
                        </strong>
                      </div>

                      <span
                        className={`flex items-center gap-1 text-xs font-medium tabular-nums shrink-0 ${
                          isOutOfStock
                            ? 'text-red-600 dark:text-red-400'
                            : isLowStock
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isOutOfStock ? (
                          <XCircle className="h-3.5 w-3.5 shrink-0" />
                        ) : isLowStock ? (
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                        <span>{isOutOfStock ? t.outOfStockZero : `${t.availableLabel}: ${availableStock}`}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Customer Invoice Pane */}
        <aside aria-label={t.customerInvoice} className="lg:sticky lg:top-20 space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            {/* Invoice Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                  {settings.storeName}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.customerInvoice}</p>
              </div>
              <div className={`space-y-1 text-xs text-slate-600 dark:text-slate-300 ${isRtl ? 'text-left' : 'text-right'}`}>
                <div>
                  <span className="text-slate-400">{t.invoiceNumberLabel} </span>
                  <strong className="font-mono-num text-slate-900 dark:text-white">
                    #{settings.nextInvoiceNo}
                  </strong>
                </div>
                <div className="tabular-nums">
                  <span className="text-slate-400">{t.dateLabel} </span>
                  <span>{liveDate}</span>
                </div>
                <div className="font-mono-num">
                  <span className="text-slate-400">{t.timeLabel} </span>
                  <span>{liveTime}</span>
                </div>
              </div>
            </div>

            {/* Invoice Items */}
            <div className="my-4 max-h-[340px] overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <ReceiptText className="h-10 w-10 text-slate-300 dark:text-slate-600" />
                  <p className="mt-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.emptyInvoice}
                  </p>
                  <small className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t.emptyInvoiceHint}
                  </small>
                </div>
              ) : (
                <table className={`w-full text-sm ${isRtl ? 'text-right' : 'text-left'}`}>
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="pb-2 font-medium">{t.colItem}</th>
                      <th className="pb-2 text-center font-medium">{t.colQty}</th>
                      <th className={`pb-2 font-medium ${isRtl ? 'text-left' : 'text-right'}`}>{t.colPrice}</th>
                      <th className={`pb-2 font-medium ${isRtl ? 'text-left' : 'text-right'}`}>{t.colTotal}</th>
                      <th className="pb-2 w-7"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {cart.map((line) => {
                      const unitDiscount = Math.min(line.price, Math.max(0, line.discount ?? 0));
                      const netUnitPrice = Math.max(0, line.price - unitDiscount);
                      const lineTotal = netUnitPrice * line.qty;

                      return (
                        <tr key={line.itemId} className="group">
                          <td className={`py-2.5 font-medium text-slate-900 dark:text-slate-100 ${isRtl ? 'pl-2' : 'pr-2'}`}>
                            <div>{line.name}</div>
                            {unitDiscount > 0 && (
                              <div className="mt-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400 tabular-nums">
                                {t.itemDiscountLabel}: -{formatMoney(unitDiscount * line.qty, settings.currency)}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5">
                            <div className="mx-auto flex w-fit items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1 py-0.5 dark:border-slate-700 dark:bg-slate-800">
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(line.itemId, line.qty - 1)}
                                aria-label={t.decreaseQty}
                                className="rounded p-1 text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[24px] text-center text-xs font-semibold tabular-nums">
                                {line.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(line.itemId, line.qty + 1)}
                                aria-label={t.increaseQty}
                                className="rounded p-1 text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </td>
                          <td className={`py-2.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums ${isRtl ? 'text-left' : 'text-right'}`}>
                            {unitDiscount > 0 ? (
                              <div className="flex flex-col">
                                <span className="text-[10px] text-slate-400 line-through">
                                  {line.price.toFixed(2)}
                                </span>
                                <span className="text-slate-700 dark:text-slate-200 font-medium">
                                  {netUnitPrice.toFixed(2)}
                                </span>
                              </div>
                            ) : (
                              line.price.toFixed(2)
                            )}
                          </td>
                          <td className={`py-2.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums ${isRtl ? 'text-left' : 'text-right'}`}>
                            {lineTotal.toFixed(2)}
                          </td>
                          <td className={`py-2.5 ${isRtl ? 'text-left' : 'text-right'}`}>
                            <button
                              type="button"
                              onClick={() => onRemoveFromCart(line.itemId)}
                              aria-label={t.removeItem}
                              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Totals & Payment Calculator */}
            <div className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>{t.itemsUnitsCount}</span>
                <strong className="tabular-nums">
                  {cart.length} {t.itemUnitWord} · {totalUnits} {t.pieceWord}
                </strong>
              </div>

              {itemsDiscountTotal > 0 && (
                <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-400">
                  <span>{t.itemsDiscountTotalLabel}</span>
                  <strong className="tabular-nums">-{formatMoney(itemsDiscountTotal, settings.currency)}</strong>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
                <label htmlFor="invoiceDiscountInput">
                  {t.discountLabel} ({settings.currency}):
                </label>
                <input
                  id="invoiceDiscountInput"
                  type="number"
                  min="0"
                  step="any"
                  value={discount === 0 ? '' : discount}
                  onChange={(e) => onChangeDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder="0.00"
                  className="w-28 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-medium text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5 dark:bg-slate-800/70">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  {t.grandTotalLabel}
                </span>
                <strong className="text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {formatMoney(grandTotal, settings.currency)}
                </strong>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                <div className="flex items-center gap-2">
                  <label htmlFor="paidInput" className="text-slate-600 dark:text-slate-300">
                    {t.paidLabel}
                  </label>
                  <input
                    id="paidInput"
                    type="number"
                    min="0"
                    step="any"
                    value={paidAmount}
                    onChange={(e) => onChangePaidAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-28 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs font-semibold text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  <span>{t.changeLabel} </span>
                  <strong className="text-slate-900 dark:text-white tabular-nums">
                    {formatMoney(changeAmount, settings.currency)}
                  </strong>
                </div>
              </div>
            </div>

            {settings.footerNote && (
              <p className="mt-4 border-t border-dashed border-slate-200 pt-3 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {settings.footerNote}
              </p>
            )}
          </div>

          {/* Invoice Action Buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={() => onCheckout(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>{t.printAndIssue}</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => onCheckout(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white px-3 py-2.5 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500 dark:bg-slate-900 dark:text-emerald-400 dark:hover:bg-emerald-950/40 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{t.saveInvoiceOnly}</span>
              </button>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={onClearCart}
                className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>{t.clearCart}</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
