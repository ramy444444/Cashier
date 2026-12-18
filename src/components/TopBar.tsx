import React from 'react';
import { BarChart3, Lock, LockOpen, Maximize2, Minimize2, Moon, Settings, ShoppingCart, Sun } from 'lucide-react';
import { AppLanguage, AppView } from '../types/pos';
import { getTranslations } from '../utils/i18n';
import { formatMoney } from '../utils/posStorage';

interface TopBarProps {
  storeName: string;
  currency: string;
  language: AppLanguage;
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  todayInvoiceCount: number;
  todayRevenue: number;
  isAdminUnlocked: boolean;
  onToggleAdminLock: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  liveDate: string;
  liveTime: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  storeName,
  currency,
  language,
  activeView,
  onChangeView,
  todayInvoiceCount,
  todayRevenue,
  isAdminUnlocked,
  onToggleAdminLock,
  darkMode,
  onToggleDarkMode,
  isFullscreen,
  onToggleFullscreen,
  liveDate,
  liveTime,
}) => {
  const t = getTranslations(language);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="M6 8h.01M10 8h.01M14 8h4M6 12h12M6 16h8" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
            {storeName || (language === 'en' ? 'Kasheer' : 'كاشير')}
          </span>
        </div>

        {/* Zone 2: Primary Navigation */}
        <nav className="flex items-center gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => onChangeView('sales')}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'sales'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <ShoppingCart className="h-4 w-4" />
            <span>{t.navSales}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('daily')}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'daily'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>{t.navDaily}</span>
            <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
              ({todayInvoiceCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('settings')}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'settings'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>{t.navSettings}</span>
          </button>
        </nav>

        {/* Zone 3: Quick Status & Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {activeView !== 'sales' && (
              <>
                <span>{t.todaySalesLabel}</span>
                <strong className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {formatMoney(todayRevenue, currency)}
                </strong>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="tabular-nums">{liveDate}</span>
            <span aria-hidden="true">·</span>
            <strong className="font-mono-num text-slate-700 dark:text-slate-200">{liveTime}</strong>
          </div>

          <button
            type="button"
            onClick={onToggleAdminLock}
            title={t.adminToggleTitle}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isAdminUnlocked
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isAdminUnlocked ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            <span>{isAdminUnlocked ? t.adminOpen : t.protectionMode}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={darkMode}
            title={t.themeToggleTitle}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{darkMode ? t.lightMode : t.darkMode}</span>
          </button>

          <button
            type="button"
            data-fullscreen-toggle="true"
            onClick={onToggleFullscreen}
            aria-pressed={isFullscreen}
            title={isFullscreen ? t.exitFullscreen : t.enterFullscreen}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span>{isFullscreen ? t.exitFullscreen : t.enterFullscreen}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
