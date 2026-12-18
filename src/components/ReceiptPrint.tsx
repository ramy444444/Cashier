import React from 'react';
import { PosInvoice, PosSettings } from '../types/pos';
import { getTranslations } from '../utils/i18n';
import { formatMoney } from '../utils/posStorage';

interface ReceiptPrintProps {
  invoice: PosInvoice | null;
  settings: PosSettings;
}

export const ReceiptPrint: React.FC<ReceiptPrintProps> = ({ invoice, settings }) => {
  if (!invoice) return null;
  const t = getTranslations(settings.language);
  const isRtl = settings.language === 'ar';

  return (
    <div id="printArea" className="print-only" dir={isRtl ? 'rtl' : 'ltr'}>
      <div style={{ textAlign: 'center', borderBottom: '1px dashed #000', paddingBottom: '8px', marginBottom: '8px' }}>
        <div style={{ fontSize: '16px', fontWeight: 700 }}>{settings.storeName}</div>
        <div style={{ fontSize: '16px', fontWeight: 700, marginTop: '2px' }}>{invoice.invoiceNumber}</div>
        <div style={{ fontSize: '11px', marginTop: '2px' }}>{t.receiptSaleTitle}</div>
        <div style={{ fontSize: '11px', marginTop: '4px' }}>
          {invoice.dateDisplay} | {invoice.timeDisplay}
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #000' }}>
            <th style={{ textAlign: isRtl ? 'right' : 'left', padding: '4px 0' }}>{t.colItem}</th>
            <th style={{ textAlign: 'center', padding: '4px 0' }}>{t.colQty}</th>
            <th style={{ textAlign: isRtl ? 'left' : 'right', padding: '4px 0' }}>{t.colPrice}</th>
            <th style={{ textAlign: isRtl ? 'left' : 'right', padding: '4px 0' }}>{t.colTotal}</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => {
            const unitDiscount = Math.min(item.price, Math.max(0, item.discount ?? 0));
            const netUnit = Math.max(0, item.price - unitDiscount);
            return (
              <tr key={`${item.itemId}-${index}`} style={{ borderBottom: '1px dotted #ccc' }}>
                <td style={{ padding: '4px 0' }}>
                  <div>{item.name}</div>
                  {unitDiscount > 0 && (
                    <div style={{ fontSize: '9px' }}>
                      {t.itemDiscountLabel}: -{formatMoney(unitDiscount * item.qty, settings.currency)}
                    </div>
                  )}
                </td>
                <td style={{ textAlign: 'center', padding: '4px 0' }}>{item.qty}</td>
                <td style={{ textAlign: isRtl ? 'left' : 'right', padding: '4px 0' }}>
                  {unitDiscount > 0 ? (
                    <>
                      <span style={{ textDecoration: 'line-through', fontSize: '9px', display: 'block' }}>
                        {item.price.toFixed(2)}
                      </span>
                      <span>{netUnit.toFixed(2)}</span>
                    </>
                  ) : (
                    item.price.toFixed(2)
                  )}
                </td>
                <td style={{ textAlign: isRtl ? 'left' : 'right', padding: '4px 0', fontWeight: 600 }}>{item.total.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div style={{ borderTop: '1px dashed #000', marginTop: '8px', paddingTop: '8px', fontSize: '12px' }}>
        {(invoice.itemsDiscount ?? 0) > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', fontSize: '11px' }}>
            <span>{t.itemsDiscountTotalLabel}</span>
            <span>-{formatMoney(invoice.itemsDiscount ?? 0, settings.currency)}</span>
          </div>
        )}
        {invoice.discount - (invoice.itemsDiscount ?? 0) > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span>{t.discountLabel}:</span>
            <span>-{formatMoney(invoice.discount - (invoice.itemsDiscount ?? 0), settings.currency)}</span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '14px' }}>
          <span>{t.grandTotalLabel}</span>
          <span>{formatMoney(invoice.total, settings.currency)}</span>
        </div>
        {invoice.paid > 0 && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '11px' }}>
              <span>{t.paidLabel}</span>
              <span>{formatMoney(invoice.paid, settings.currency)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span>{t.changeLabel}</span>
              <span>{formatMoney(invoice.change, settings.currency)}</span>
            </div>
          </>
        )}
      </div>

      {settings.footerNote && (
        <div style={{ borderTop: '1px dashed #000', marginTop: '10px', paddingTop: '8px', textAlign: 'center', fontSize: '11px' }}>
          {settings.footerNote}
        </div>
      )}
    </div>
  );
};
