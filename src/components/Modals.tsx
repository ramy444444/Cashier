import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Printer, X } from 'lucide-react';
import { AppLanguage, ConfirmDialogState, PosInvoice, PosItem, PosSettings } from '../types/pos';
import { getTranslations } from '../utils/i18n';
import { formatMoney } from '../utils/posStorage';

interface SlotModalProps {
  isOpen: boolean;
  slotNumber: number;
  editingItem?: PosItem;
  currency: string;
  language: AppLanguage;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    price: number;
    discount?: number;
    stock: number;
    category: string;
    slotNumber: number;
    code?: string;
  }) => void;
}

export const SlotModal: React.FC<SlotModalProps> = ({
  isOpen,
  slotNumber,
  editingItem,
  currency,
  language,
  onClose,
  onSave,
}) => {
  const t = getTranslations(language);
  const isRtl = language === 'ar';

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('0');
  const [stock, setStock] = useState('20');
  const [category, setCategory] = useState(isRtl ? 'عام' : 'General');
  const [slotInput, setSlotInput] = useState('');
  const [code, setCode] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setName(editingItem.name);
      setPrice(String(editingItem.price));
      setDiscount(String(editingItem.discount ?? 0));
      setStock(String(editingItem.stock));
      setCategory(editingItem.category || (isRtl ? 'عام' : 'General'));
      setSlotInput(String(editingItem.slotNumber));
      setCode(editingItem.code || '');
    } else {
      setName('');
      setPrice('');
      setDiscount('0');
      setStock('20');
      setCategory(isRtl ? 'عام' : 'General');
      setSlotInput(String(slotNumber));
      setCode('');
    }
  }, [isOpen, editingItem, slotNumber, isRtl]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parseFloat(price);
    const parsedDiscount = Math.max(0, parseFloat(discount) || 0);
    const parsedStock = Math.max(0, parseInt(stock, 10) || 0);
    const parsedSlot = Math.max(1, parseInt(slotInput, 10) || slotNumber);
    if (!name.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0) return;

    onSave({
      id: editingItem?.id,
      name: name.trim(),
      price: parsedPrice,
      discount: parsedDiscount,
      stock: parsedStock,
      category: category.trim() || (isRtl ? 'عام' : 'General'),
      slotNumber: parsedSlot,
      code: code.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="slotModalTitle"
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3 id="slotModalTitle" className="text-base font-bold text-slate-900 dark:text-slate-50">
            {editingItem ? t.editItemModalTitle : `${t.fillSlotModalTitle} #${slotNumber}`}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="slotModalName" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.itemNameLabel}
            </label>
            <input
              id="slotModalName"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.itemNamePlaceholder}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="slotModalPrice" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.salePriceLabel} ({currency}) *
              </label>
              <input
                id="slotModalPrice"
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="slotModalDiscount" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.colDiscount} ({currency})
              </label>
              <input
                id="slotModalDiscount"
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-amber-700 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-amber-400"
              />
            </div>

            <div>
              <label htmlFor="slotModalStock" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.colStockQty} *
              </label>
              <input
                id="slotModalStock"
                type="number"
                required
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="slotModalCategory" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.categoryLabel}
              </label>
              <input
                id="slotModalCategory"
                type="text"
                list="categorySuggestions"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="slotModalSlotInput" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.slotNumberInputLabel}
              </label>
              <input
                id="slotModalSlotInput"
                type="number"
                min="1"
                step="1"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="slotModalCode" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.barcodeOptionalLabel}
            </label>
            <input
              id="slotModalCode"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="105"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-mono-num focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              {t.saveAndSyncBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ReceiptModalProps {
  invoice: PosInvoice | null;
  settings: PosSettings;
  onClose: () => void;
  onPrint: (invoice: PosInvoice) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  invoice,
  settings,
  onClose,
  onPrint,
}) => {
  if (!invoice) return null;
  const t = getTranslations(settings.language);
  const isRtl = settings.language === 'ar';

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receiptModalTitle"
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3 id="receiptModalTitle" className="text-base font-bold text-slate-900 dark:text-slate-50">
            {t.previewInvoiceTitle} #{invoice.invoiceNumber}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-center border-b border-dashed border-slate-300 pb-3 dark:border-slate-700">
            <strong className="block text-base font-bold text-slate-900 dark:text-slate-50">{settings.storeName}</strong>
            <strong className="mt-0.5 block text-base font-bold text-slate-900 dark:text-slate-50 font-mono-num tabular-nums">
              {invoice.invoiceNumber}
            </strong>
            <div className="mt-1 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{invoice.dateDisplay}</span>
              <span>·</span>
              <span className="font-mono-num">{invoice.timeDisplay}</span>
            </div>
          </div>

          <table className={`my-3 w-full text-xs ${isRtl ? 'text-right' : 'text-left'}`}>
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="pb-1.5">{t.colItem}</th>
                <th className="pb-1.5 text-center">{t.colQty}</th>
                <th className={`pb-1.5 ${isRtl ? 'text-left' : 'text-right'}`}>{t.colPrice}</th>
                <th className={`pb-1.5 ${isRtl ? 'text-left' : 'text-right'}`}>{t.colTotal}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {invoice.items.map((line, idx) => {
                const unitDiscount = Math.min(line.price, Math.max(0, line.discount ?? 0));
                const netUnit = Math.max(0, line.price - unitDiscount);
                return (
                  <tr key={`${line.itemId}-${idx}`}>
                    <td className="py-1.5 font-medium text-slate-800 dark:text-slate-200">
                      <div>{line.name}</div>
                      {unitDiscount > 0 && (
                        <div className="text-[10px] text-amber-700 dark:text-amber-400 tabular-nums">
                          {t.itemDiscountLabel}: -{formatMoney(unitDiscount * line.qty, settings.currency)}
                        </div>
                      )}
                    </td>
                    <td className="py-1.5 text-center tabular-nums">{line.qty}</td>
                    <td className={`py-1.5 tabular-nums ${isRtl ? 'text-left' : 'text-right'}`}>
                      {unitDiscount > 0 ? (
                        <div>
                          <span className="block text-[10px] text-slate-400 line-through">
                            {line.price.toFixed(2)}
                          </span>
                          <span>{netUnit.toFixed(2)}</span>
                        </div>
                      ) : (
                        line.price.toFixed(2)
                      )}
                    </td>
                    <td className={`py-1.5 font-semibold tabular-nums ${isRtl ? 'text-left' : 'text-right'}`}>{line.total.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="space-y-1 border-t border-dashed border-slate-300 pt-3 text-xs dark:border-slate-700">
            {(invoice.itemsDiscount ?? 0) > 0 && (
              <div className="flex justify-between text-amber-700 dark:text-amber-400">
                <span>{t.itemsDiscountTotalLabel}</span>
                <span className="tabular-nums">-{formatMoney(invoice.itemsDiscount ?? 0, settings.currency)}</span>
              </div>
            )}
            {invoice.discount - (invoice.itemsDiscount ?? 0) > 0 && (
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>{t.discountLabel}:</span>
                <span className="tabular-nums">
                  -{formatMoney(invoice.discount - (invoice.itemsDiscount ?? 0), settings.currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white">
              <span>{t.grandTotalLabel}</span>
              <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                {formatMoney(invoice.total, settings.currency)}
              </span>
            </div>
            {invoice.paid > 0 && (
              <>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t.paidLabel}</span>
                  <span className="tabular-nums">{formatMoney(invoice.paid, settings.currency)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t.changeLabel}</span>
                  <span className="tabular-nums">{formatMoney(invoice.change, settings.currency)}</span>
                </div>
              </>
            )}
          </div>

          {settings.footerNote && (
            <p className="mt-3 border-t border-dashed border-slate-300 pt-2 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              {settings.footerNote}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
          >
            {t.closeBtn}
          </button>
          <button
            type="button"
            onClick={() => onPrint(invoice)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>{t.printInvoiceBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface PinModalProps {
  isOpen: boolean;
  expectedPin: string;
  language: AppLanguage;
  onClose: () => void;
  onUnlockSuccess: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  expectedPin,
  language,
  onClose,
  onUnlockSuccess,
}) => {
  const t = getTranslations(language);
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPinInput('');
      setShowPin(false);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 8) {
      setError(t.pinMustBe8Digits);
      return;
    }
    if (pinInput !== expectedPin) {
      setError(t.pinIncorrect);
      return;
    }
    onUnlockSuccess();
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pinModalTitle"
        className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3 id="pinModalTitle" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
            <KeyRound className="h-4 w-4 text-emerald-600" />
            <span>{t.pinModalTitle}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {t.pinModalDesc}
          </p>

          <div>
            <label htmlFor="pinModalInput" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.pinInputLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="pinModalInput"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={8}
                autoFocus
                autoComplete="off"
                dir="ltr"
                value={pinInput}
                onChange={(e) => {
                  setError('');
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 8));
                }}
                placeholder="••••••••"
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-center font-mono-num text-base tracking-[0.35em] text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                className="rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                {pinInput.length} / 8 {t.digitsCountSuffix}
              </span>
              {error && <span className="font-medium text-red-600 dark:text-red-400">{error}</span>}
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
            {t.pinDefaultHint} <strong dir="ltr" className="font-mono-num">12345678</strong>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              {t.unlockBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  dialog: ConfirmDialogState;
  language: AppLanguage;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ dialog, language, onClose }) => {
  if (!dialog.isOpen) return null;
  const t = getTranslations(language);

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">{dialog.title}</h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{dialog.message}</p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
          >
            {t.cancelBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              dialog.onConfirm();
              onClose();
            }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer ${
              dialog.variant === 'danger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {dialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
