import React, { useMemo, useState } from 'react';
import { Download, Eye, Lock, Trash2 } from 'lucide-react';
import { PosInvoice, PosSettings } from '../types/pos';
import { getTranslations } from '../utils/i18n';
import { exportDailySalesCsv, formatMoney, getLocalDateISO } from '../utils/posStorage';

interface DailySalesViewProps {
  invoices: PosInvoice[];
  settings: PosSettings;
  isAdminUnlocked: boolean;
  onOpenPinModal: () => void;
  onViewInvoice: (invoice: PosInvoice) => void;
  onDeleteInvoice: (invoice: PosInvoice) => void;
  onClearDateSales: (dateISO: string) => void;
  onNotify: (msg: string) => void;
}

export const DailySalesView: React.FC<DailySalesViewProps> = ({
  invoices,
  settings,
  isAdminUnlocked,
  onOpenPinModal,
  onViewInvoice,
  onDeleteInvoice,
  onClearDateSales,
  onNotify,
}) => {
  const t = getTranslations(settings.language);
  const isRtl = settings.language === 'ar';
  const [filterDate, setFilterDate] = useState<string>(() => getLocalDateISO());

  const dayInvoices = useMemo(
    () =>
      invoices
        .filter((inv) => inv.dateISO === filterDate)
        .sort((a, b) => b.invoiceNumber - a.invoiceNumber),
    [invoices, filterDate]
  );

  const metrics = useMemo(() => {
    const revenue = dayInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const count = dayInvoices.length;
    const units = dayInvoices.reduce((sum, inv) => sum + inv.totalUnits, 0);
    const avg = count > 0 ? revenue / count : 0;
    return { revenue, count, units, avg };
  }, [dayInvoices]);

  const handleExportCsv = () => {
    if (dayInvoices.length === 0) {
      onNotify(t.toastNoCsvInvoices);
      return;
    }
    exportDailySalesCsv(dayInvoices, filterDate, settings.currency);
    onNotify(t.toastCsvExported);
  };

  return (
    <section aria-label={t.dailySalesTitle} className="w-full space-y-6 px-4 py-6 sm:px-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            {t.dailySalesTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.dailySalesSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <span>{t.dateLabel}</span>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-900 focus:outline-none dark:text-white tabular-nums"
            />
          </label>

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.exportCsv}</span>
          </button>

          {!isAdminUnlocked ? (
            <button
              type="button"
              onClick={onOpenPinModal}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{t.unlockDeleteClear}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={dayInvoices.length === 0}
              onClick={() => onClearDateSales(filterDate)}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.clearTodaySales}</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
            {t.kpiRevenue}
          </span>
          <strong className="mt-2 block text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {formatMoney(metrics.revenue, settings.currency)}
          </strong>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.kpiInvoices}
          </span>
          <strong className="mt-2 block text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
            {metrics.count}
          </strong>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.kpiUnits}
          </span>
          <strong className="mt-2 block text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
            {metrics.units}
          </strong>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.kpiAvg}
          </span>
          <strong className="mt-2 block text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
            {formatMoney(metrics.avg, settings.currency)}
          </strong>
        </div>
      </div>

      {/* Invoices List Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            {t.issuedInvoicesTitle}
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {dayInvoices.length} {t.invoiceWord}
          </span>
        </div>

        {dayInvoices.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.noDailySales}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className={`w-full text-sm ${isRtl ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <th className="px-4 py-3">{t.colInvoiceNo}</th>
                  <th className="px-4 py-3">{t.colDate}</th>
                  <th className="px-4 py-3">{t.colTime}</th>
                  <th className="px-4 py-3">{t.colUnits}</th>
                  <th className="px-4 py-3">{t.colDetails}</th>
                  <th className={`px-4 py-3 ${isRtl ? 'text-left' : 'text-right'}`}>{t.colTotal}</th>
                  <th className={`px-4 py-3 ${isRtl ? 'text-left' : 'text-right'}`}>{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {dayInvoices.map((inv) => {
                  const summary = inv.items.map((it) => `${it.name} × ${it.qty}`).join(isRtl ? '، ' : ', ');
                  return (
                    <tr
                      key={inv.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                        #{inv.invoiceNumber}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 tabular-nums">
                        {inv.dateDisplay}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-xs text-slate-500 dark:text-slate-400">
                        {inv.timeDisplay}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-200 tabular-nums">
                        {inv.totalUnits}
                      </td>
                      <td className="max-w-md truncate px-4 py-3 text-xs text-slate-600 dark:text-slate-300" title={summary}>
                        {summary}
                      </td>
                      <td className={`px-4 py-3 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums ${isRtl ? 'text-left' : 'text-right'}`}>
                        {formatMoney(inv.total, settings.currency)}
                      </td>
                      <td className={`px-4 py-3 ${isRtl ? 'text-left' : 'text-right'}`}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onViewInvoice(inv)}
                            className="flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>{t.previewBtn}</span>
                          </button>

                          {isAdminUnlocked && (
                            <button
                              type="button"
                              onClick={() => onDeleteInvoice(inv)}
                              title={t.deleteBtn}
                              className="flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>{t.deleteBtn}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
