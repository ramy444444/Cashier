import { PosBackupPayload, PosInvoice, PosItem, PosSettings } from '../types/pos';

const STORAGE_KEYS = {
  ITEMS: 'kasheer_pos_items_v1',
  INVOICES: 'kasheer_pos_invoices_v1',
  SETTINGS: 'kasheer_pos_settings_v1',
};

export const DEFAULT_SETTINGS: PosSettings = {
  storeName: 'متجر كاشير',
  currency: 'ج.م',
  nextInvoiceNo: 1001,
  slotCount: 24,
  footerNote: 'شكراً لزيارتكم ونتمنى لكم يوماً سعيداً',
  allowZeroStock: false,
  darkMode: false,
  adminPin: '12345678',
  language: 'ar',
};

export const DEFAULT_ITEMS: PosItem[] = [
  { id: 'itm-1', slotNumber: 1, name: 'قهوة تركي سادة', code: '101', price: 25, stock: 42, minStock: 8, category: 'مشروبات' },
  { id: 'itm-2', slotNumber: 2, name: 'شاي بالنعناع', code: '102', price: 15, stock: 65, minStock: 10, category: 'مشروبات' },
  { id: 'itm-3', slotNumber: 3, name: 'عصير برتقال طازج', code: '103', price: 35, stock: 28, minStock: 6, category: 'مشروبات' },
  { id: 'itm-4', slotNumber: 4, name: 'مياه معدنية صغيرة', code: '104', price: 8, stock: 120, minStock: 20, category: 'مشروبات' },
  { id: 'itm-5', slotNumber: 5, name: 'ساندوتش جبنة رومي', code: '201', price: 30, stock: 18, minStock: 5, category: 'مأكولات' },
  { id: 'itm-6', slotNumber: 6, name: 'كرواسون زبدة', code: '202', price: 28, stock: 22, minStock: 5, category: 'مأكولات' },
  { id: 'itm-7', slotNumber: 7, name: 'باتيه بالجبنة البيضاء', code: '203', price: 22, stock: 4, minStock: 5, category: 'مأكولات' },
  { id: 'itm-8', slotNumber: 8, name: 'تشيز كيك فراولة', code: '301', price: 55, stock: 12, minStock: 4, category: 'حلويات' },
  { id: 'itm-9', slotNumber: 9, name: 'مولتن كيك شوكولاتة', code: '302', price: 60, stock: 9, minStock: 4, category: 'حلويات' },
  { id: 'itm-10', slotNumber: 10, name: 'بسبوسة بالمكسرات', code: '303', price: 40, stock: 0, minStock: 5, category: 'حلويات' },
  { id: 'itm-11', slotNumber: 11, name: 'سكر أبيض 1 كجم', code: '401', price: 38, stock: 34, minStock: 8, category: 'بقالة' },
  { id: 'itm-12', slotNumber: 12, name: 'زيت ذرة 800 مل', code: '402', price: 85, stock: 16, minStock: 5, category: 'بقالة' },
  { id: 'itm-13', slotNumber: 13, name: 'لبن كامل الدسم 1 لتر', code: '403', price: 44, stock: 25, minStock: 6, category: 'بقالة' },
  { id: 'itm-14', slotNumber: 14, name: 'مناديل ورقية 550 منديل', code: '501', price: 26, stock: 40, minStock: 10, category: 'أدوات منزلية' },
];

export function getLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalDateDisplay(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}/${month}/${day}`;
}

export function getLocalTimeDisplay(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

export function formatMoney(amount: number, currency: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${safe.toFixed(2)} ${currency}`;
}

export function loadStoredItems(): PosItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ITEMS);
    if (!raw) return DEFAULT_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_ITEMS;
  } catch {
    return DEFAULT_ITEMS;
  }
}

export function saveStoredItems(items: PosItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadStoredInvoices(): PosInvoice[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INVOICES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredInvoices(invoices: PosInvoice[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadStoredSettings(): PosSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: PosSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function findNextFreeSlot(items: PosItem[], maxSlots: number): number {
  const occupied = new Set(items.map((item) => item.slotNumber));
  for (let i = 1; i <= maxSlots; i++) {
    if (!occupied.has(i)) return i;
  }
  const maxExisting = items.reduce((max, item) => Math.max(max, item.slotNumber), maxSlots);
  return maxExisting + 1;
}

export function exportDailySalesCsv(invoices: PosInvoice[], dateISO: string, currency: string): void {
  const headers = ['رقم الفاتورة', 'التاريخ', 'الساعة', 'عدد القطع', 'الأصناف', 'الخصم', `الإجمالي (${currency})`];
  const rows = invoices.map((inv) => {
    const itemsText = inv.items.map((i) => `${i.name} × ${i.qty}`).join(' | ');
    return [
      `#${inv.invoiceNumber}`,
      inv.dateDisplay,
      inv.timeDisplay,
      String(inv.totalUnits),
      `"${itemsText.replace(/"/g, '""')}"`,
      inv.discount.toFixed(2),
      inv.total.toFixed(2),
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sales-${dateISO}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJsonBackup(payload: PosBackupPayload): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kasheer-backup-${getLocalDateISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
