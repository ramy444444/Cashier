export type AppView = 'sales' | 'daily' | 'settings';
export type SettingsTab = 'inventory' | 'general';
export type AppLanguage = 'ar' | 'en';

export interface PosItem {
  id: string;
  slotNumber: number;
  name: string;
  code?: string;
  price: number;
  discount?: number;
  stock: number;
  minStock: number;
  category: string;
}

export interface CartItem {
  itemId: string;
  name: string;
  price: number;
  discount?: number;
  qty: number;
}

export interface InvoiceLineItem {
  itemId: string;
  name: string;
  price: number;
  discount?: number;
  qty: number;
  total: number;
}

export interface PosInvoice {
  id: string;
  invoiceNumber: number;
  dateISO: string; // YYYY-MM-DD
  dateDisplay: string; // YYYY/MM/DD
  timeDisplay: string; // HH:MM:SS
  items: InvoiceLineItem[];
  subtotal: number;
  itemsDiscount?: number;
  discount: number;
  total: number;
  paid: number;
  change: number;
  totalUnits: number;
}

export interface PosSettings {
  storeName: string;
  currency: string;
  nextInvoiceNo: number;
  slotCount: number;
  footerNote: string;
  allowZeroStock: boolean;
  darkMode: boolean;
  adminPin: string;
  language: AppLanguage;
}

export interface PosBackupPayload {
  version: number;
  exportedAt: string;
  items: PosItem[];
  invoices: PosInvoice[];
  settings: PosSettings;
}

export interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
}
