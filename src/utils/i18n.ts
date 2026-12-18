import { AppLanguage } from '../types/pos';

export interface Translations {
  appTitle: string;
  navSales: string;
  navDaily: string;
  navSettings: string;
  todaySalesLabel: string;
  adminOpen: string;
  protectionMode: string;
  adminToggleTitle: string;
  lightMode: string;
  darkMode: string;
  themeToggleTitle: string;
  enterFullscreen: string;
  exitFullscreen: string;
  fullscreenUnavailable: string;
  // Sales View
  searchItemsPlaceholder: string;
  showEmptySlots: string;
  hideEmptySlots: string;
  allCategories: string;
  noMatchingItems: string;
  noMatchingItemsHint: string;
  slotLabel: string;
  addItemLabel: string;
  outOfStockZero: string;
  availableLabel: string;
  editItemTitle: string;
  customerInvoice: string;
  invoiceNumberLabel: string;
  dateLabel: string;
  timeLabel: string;
  emptyInvoice: string;
  emptyInvoiceHint: string;
  colItem: string;
  colQty: string;
  colPrice: string;
  colTotal: string;
  itemsUnitsCount: string;
  itemUnitWord: string;
  pieceWord: string;
  discountLabel: string;
  itemDiscountLabel: string;
  itemsDiscountTotalLabel: string;
  grandTotalLabel: string;
  paidLabel: string;
  changeLabel: string;
  printAndIssue: string;
  saveInvoiceOnly: string;
  clearCart: string;
  decreaseQty: string;
  increaseQty: string;
  removeItem: string;
  // Daily Sales View
  dailySalesTitle: string;
  dailySalesSubtitle: string;
  exportCsv: string;
  unlockDeleteClear: string;
  clearTodaySales: string;
  kpiRevenue: string;
  kpiInvoices: string;
  kpiUnits: string;
  kpiAvg: string;
  issuedInvoicesTitle: string;
  invoiceWord: string;
  noDailySales: string;
  colInvoiceNo: string;
  colDate: string;
  colTime: string;
  colUnits: string;
  colDetails: string;
  colActions: string;
  previewBtn: string;
  deleteBtn: string;
  // Settings View
  settingsTitle: string;
  settingsSubtitle: string;
  unlockEditDelete: string;
  syncedBadge: string;
  tabInventory: string;
  tabGeneral: string;
  addOrRestockTitle: string;
  addOrRestockHint: string;
  itemNameLabel: string;
  itemNamePlaceholder: string;
  addNewItemOption: string;
  newItemNamePlaceholder: string;
  salePriceLabel: string;
  stockQtyLabel: string;
  alertThresholdCategory: string;
  alertThresholdTitle: string;
  categoryPlaceholder: string;
  saveItemBtn: string;
  statTotalItems: string;
  statTotalUnits: string;
  statLowStock: string;
  statOutOfStock: string;
  tableTitleEdit: string;
  tableTitleReadonly: string;
  tableSearchPlaceholder: string;
  colSlotNo: string;
  colCategory: string;
  colCurrentPrice: string;
  colDiscount: string;
  colStockQty: string;
  colQuickRestock: string;
  colStatus: string;
  statusOut: string;
  statusLow: string;
  statusAvailable: string;
  editBtn: string;
  // General Settings
  storeReceiptSettingsTitle: string;
  storeNameLabel: string;
  currencyLabel: string;
  nextInvoiceNoLabel: string;
  slotCountLabel: string;
  footerNoteLabel: string;
  languageLabel: string;
  langArabic: string;
  langEnglish: string;
  allowZeroStockLabel: string;
  enableDarkModeLabel: string;
  saveSettingsBtn: string;
  changePinTitle: string;
  changePinHint: string;
  newPinLabel: string;
  confirmPinLabel: string;
  pinPlaceholder: string;
  confirmPinPlaceholder: string;
  savePinBtn: string;
  localBackupTitle: string;
  downloadBackupBtn: string;
  restoreBackupBtn: string;
  resetDemoBtn: string;
  // Google Drive Backup
  driveBackupTitle: string;
  driveBackupSubtitle: string;
  driveConnectedAs: string;
  driveSignInBtn: string;
  driveSignOutBtn: string;
  driveUploadBtn: string;
  driveUploadingBtn: string;
  driveRefreshBtn: string;
  driveFilesTitle: string;
  driveNoFiles: string;
  driveRestoreBtn: string;
  driveDeleteFileBtn: string;
  driveAuthPrompt: string;
  // Modals
  editItemModalTitle: string;
  fillSlotModalTitle: string;
  categoryLabel: string;
  slotNumberInputLabel: string;
  barcodeOptionalLabel: string;
  cancelBtn: string;
  saveAndSyncBtn: string;
  previewInvoiceTitle: string;
  closeBtn: string;
  printInvoiceBtn: string;
  pinModalTitle: string;
  pinModalDesc: string;
  pinInputLabel: string;
  digitsCountSuffix: string;
  pinDefaultHint: string;
  unlockBtn: string;
  pinMustBe8Digits: string;
  pinIncorrect: string;
  // Notifications & Confirmations
  toastNoCsvInvoices: string;
  toastCsvExported: string;
  toastInvalidItemPrice: string;
  toastInvalidRestock: string;
  toastRestocked: (name: string, delta: number) => string;
  toastSettingsSaved: string;
  toastPinInvalid: string;
  toastPinMismatch: string;
  toastPinUpdated: string;
  toastBackupInvalid: string;
  toastJsonError: string;
  toastStockLimit: (name: string, stock: number) => string;
  toastMaxStock: (stock: number) => string;
  toastExceedsStock: (name: string) => string;
  toastInvoiceSaved: (num: number) => string;
  toastItemUpdated: (name: string) => string;
  toastItemAdded: (name: string, slot: number) => string;
  confirmDeleteItemTitle: string;
  confirmDeleteItemMsg: (name: string) => string;
  confirmDeleteItemBtn: string;
  toastItemDeleted: (name: string) => string;
  confirmDeleteInvTitle: (num: number) => string;
  confirmDeleteInvMsg: string;
  confirmDeleteInvBtn: string;
  toastInvDeleted: (num: number) => string;
  confirmClearSalesTitle: string;
  confirmClearSalesMsg: (date: string) => string;
  confirmClearSalesBtn: string;
  toastSalesCleared: string;
  toastBackupDownloaded: string;
  confirmRestoreTitle: string;
  confirmRestoreMsg: (itemsCount: number, invCount: number) => string;
  confirmRestoreBtn: string;
  toastRestored: string;
  confirmResetTitle: string;
  confirmResetMsg: string;
  confirmResetBtn: string;
  toastResetDone: string;
  toastLockEnabled: string;
  toastAdminUnlocked: string;
  toastDriveUploaded: (fileName: string) => string;
  toastDriveError: string;
  confirmDriveDeleteTitle: string;
  confirmDriveDeleteMsg: (fileName: string) => string;
  confirmDriveDeleteBtn: string;
  toastDriveDeleted: (fileName: string) => string;
  receiptSaleTitle: string;
}

const AR: Translations = {
  appTitle: 'كاشير — نظام نقاط البيع وإدارة المبيعات',
  navSales: 'صفحة المبيعات',
  navDaily: 'مبيعات اليوم',
  navSettings: 'الإعدادات والمخزون',
  todaySalesLabel: 'مبيعات اليوم:',
  adminOpen: 'وضع الإدارة مفتوح',
  protectionMode: 'وضع الحماية',
  adminToggleTitle: 'فتح أو قفل الخانات المحمية بالرقم السري (8 أرقام)',
  lightMode: 'الوضع النهاري',
  darkMode: 'الوضع الليلي',
  themeToggleTitle: 'تبديل الوضع الليلي / النهاري',
  enterFullscreen: 'ملء الشاشة',
  exitFullscreen: 'إنهاء ملء الشاشة',
  fullscreenUnavailable: 'المتصفح أو الإطار الحالي لا يدعم وضع ملء الشاشة التلقائي (يمكنك استخدام F11)',
  searchItemsPlaceholder: 'ابحث عن صنف بالاسم أو الكود...',
  showEmptySlots: '+ خانات الإدخال السريع',
  hideEmptySlots: 'إخفاء الخانات الفارغة',
  allCategories: 'الكل',
  noMatchingItems: 'لا توجد أصناف مطابقة للبحث',
  noMatchingItemsHint: 'جرّب البحث باسم مختلف أو أظهر خانات الإدخال السريع لإضافة صنف جديد.',
  slotLabel: 'خانة',
  addItemLabel: 'إضافة صنف',
  outOfStockZero: 'نفد (0)',
  availableLabel: 'المتاح',
  editItemTitle: 'تعديل الصنف',
  customerInvoice: 'فاتورة مبيعات للعميل',
  invoiceNumberLabel: 'رقم الفاتورة:',
  dateLabel: 'التاريخ:',
  timeLabel: 'الساعة:',
  emptyInvoice: 'الفاتورة فارغة',
  emptyInvoiceHint: 'اضغط على أي صنف من الخانات لإضافته إلى الفاتورة',
  colItem: 'الصنف',
  colQty: 'الكمية',
  colPrice: 'السعر',
  colTotal: 'الإجمالي',
  itemsUnitsCount: 'عدد الأصناف / القطع:',
  itemUnitWord: 'صنف',
  pieceWord: 'قطعة',
  discountLabel: 'الخصم',
  itemDiscountLabel: 'خصم',
  itemsDiscountTotalLabel: 'خصم الأصناف:',
  grandTotalLabel: 'الإجمالي المستحق:',
  paidLabel: 'المدفوع:',
  changeLabel: 'الباقي:',
  printAndIssue: 'إصدار وطباعة الفاتورة',
  saveInvoiceOnly: 'حفظ الفاتورة فقط',
  clearCart: 'مسح',
  decreaseQty: 'إنقاص الكمية',
  increaseQty: 'زيادة الكمية',
  removeItem: 'إزالة الصنف',
  dailySalesTitle: 'مبيعات اليوم وسجل الفواتير',
  dailySalesSubtitle: 'متابعة الإيرادات اليومية والفواتير الصادرة وتفاصيل الأصناف المباعة',
  exportCsv: 'تصدير تقرير (CSV)',
  unlockDeleteClear: 'إظهار الحذف والتصفير',
  clearTodaySales: 'تصفير مبيعات اليوم',
  kpiRevenue: 'إجمالي مبيعات اليوم',
  kpiInvoices: 'عدد الفواتير',
  kpiUnits: 'إجمالي القطع المباعة',
  kpiAvg: 'متوسط قيمة الفاتورة',
  issuedInvoicesTitle: 'سجل الفواتير الصادرة',
  invoiceWord: 'فاتورة',
  noDailySales: 'لا توجد مبيعات مسجلة لهذا اليوم حتى الآن.',
  colInvoiceNo: 'رقم الفاتورة',
  colDate: 'التاريخ',
  colTime: 'الساعة',
  colUnits: 'عدد القطع',
  colDetails: 'تفاصيل الأصناف',
  colActions: 'إجراءات',
  previewBtn: 'معاينة',
  deleteBtn: 'حذف',
  settingsTitle: 'الإعدادات وإدارة الأسعار والمخزون',
  settingsSubtitle: 'كل تعديل في الأسعار أو الأصناف أو المخزون يتزامن تلقائياً وفوراً مع صفحة المبيعات',
  unlockEditDelete: 'إظهار التعديل والحذف',
  syncedBadge: 'متزامن مع صفحة المبيعات',
  tabInventory: 'الأسعار والمخزون (متزامن)',
  tabGeneral: 'إعدادات المتجر والفاتورة',
  addOrRestockTitle: 'إضافة صنف وتحديد السعر والمخزون',
  addOrRestockHint: 'يظهر الصنف الجديد مباشرة في خانات صفحة المبيعات، وإدخال صنف موجود يزود رصيده ويحدث سعره',
  itemNameLabel: 'اسم الصنف *',
  itemNamePlaceholder: 'مثال: قهوة تركي',
  addNewItemOption: '+ إدخال صنف جديد',
  newItemNamePlaceholder: 'اكتب اسم الصنف الجديد...',
  salePriceLabel: 'سعر البيع',
  stockQtyLabel: 'الكمية بالمخزون / الواردة *',
  alertThresholdCategory: 'حد التنبيه / التصنيف',
  alertThresholdTitle: 'تنبيه حد الطلب',
  categoryPlaceholder: 'التصنيف',
  saveItemBtn: 'حفظ الصنف',
  statTotalItems: 'إجمالي الأصناف',
  statTotalUnits: 'إجمالي الوحدات بالمخزون',
  statLowStock: 'أصناف قاربت على النفاد',
  statOutOfStock: 'أصناف نفدت',
  tableTitleEdit: 'جدول الأسعار والمخزون المتزامن (تعديل مباشر)',
  tableTitleReadonly: 'جدول الأسعار والمخزون المتزامن (للعرض فقط)',
  tableSearchPlaceholder: 'بحث بالاسم أو التصنيف أو رقم الخانة...',
  colSlotNo: 'رقم الخانة',
  colCategory: 'التصنيف',
  colCurrentPrice: 'السعر الحالي',
  colDiscount: 'الخصم',
  colStockQty: 'الكمية بالمخزون',
  colQuickRestock: 'تزويد سريع',
  colStatus: 'الحالة',
  statusOut: 'نفد',
  statusLow: 'قارب على النفاد',
  statusAvailable: 'متوفر',
  editBtn: 'تعديل',
  storeReceiptSettingsTitle: 'بيانات المتجر وإعدادات الفاتورة',
  storeNameLabel: 'اسم المتجر',
  currencyLabel: 'العملة',
  nextInvoiceNoLabel: 'رقم الفاتورة التالي',
  slotCountLabel: 'عدد الخانات القابلة للإدخال في صفحة المبيعات (6 - 60)',
  footerNoteLabel: 'عبارة أسفل الفاتورة',
  languageLabel: 'لغة النظام',
  langArabic: 'العربية',
  langEnglish: 'English',
  allowZeroStockLabel: 'السماح بالبيع حتى إذا كان الرصيد بالمخزون صفر',
  enableDarkModeLabel: 'تفعيل الوضع الليلي الداكن (Dark Mode)',
  saveSettingsBtn: 'حفظ الإعدادات',
  changePinTitle: 'تغيير الرقم السري للإدارة (8 أرقام)',
  changePinHint: 'يتحكم في إظهار إعدادات المتجر وتصفير مبيعات اليوم وأزرار التعديل والحذف',
  newPinLabel: 'الرقم السري الجديد (8 أرقام) *',
  confirmPinLabel: 'تأكيد الرقم السري *',
  pinPlaceholder: '8 أرقام',
  confirmPinPlaceholder: 'أعد إدخال 8 أرقام',
  savePinBtn: 'حفظ الرقم السري',
  localBackupTitle: 'النسخ الاحتياطي المحلي واستعادة البيانات',
  downloadBackupBtn: 'تنزيل نسخة احتياطية (JSON)',
  restoreBackupBtn: 'استعادة من ملف (JSON)',
  resetDemoBtn: 'إعادة تعيين البيانات الافتراضية',
  driveBackupTitle: 'النسخ الاحتياطي على Google Drive',
  driveBackupSubtitle: 'رفع نسخة احتياطية إلى حسابك في Google Drive واستعادتها في أي وقت',
  driveConnectedAs: 'متصل بحساب:',
  driveSignInBtn: 'تسجيل الدخول بحساب Google',
  driveSignOutBtn: 'تسجيل الخروج',
  driveUploadBtn: 'رفع نسخة احتياطية إلى Google Drive',
  driveUploadingBtn: 'جاري الرفع...',
  driveRefreshBtn: 'تحديث قائمة النسخ',
  driveFilesTitle: 'النسخ المحفوظة على Google Drive',
  driveNoFiles: 'لا توجد نسخ احتياطية محفوظة في Google Drive بعد.',
  driveRestoreBtn: 'استعادة نسخة',
  driveDeleteFileBtn: 'حذف',
  driveAuthPrompt: 'قم بتسجيل الدخول بحساب Google لرفع النسخة الاحتياطية أو استعادتها من Google Drive.',
  editItemModalTitle: 'تعديل بيانات الصنف',
  fillSlotModalTitle: 'إدخال صنف في الخانة',
  categoryLabel: 'التصنيف',
  slotNumberInputLabel: 'رقم الخانة',
  barcodeOptionalLabel: 'كود / باركود (اختياري)',
  cancelBtn: 'إلغاء',
  saveAndSyncBtn: 'حفظ ومزامنة',
  previewInvoiceTitle: 'معاينة الفاتورة',
  closeBtn: 'إغلاق',
  printInvoiceBtn: 'طباعة الفاتورة',
  pinModalTitle: 'إدخال الرقم السري (8 أرقام)',
  pinModalDesc: 'أدخل الرقم السري المكون من 8 أرقام لإظهار إعدادات المتجر وتصفير مبيعات اليوم وأزرار التعديل والحذف.',
  pinInputLabel: 'الرقم السري (8 أرقام)',
  digitsCountSuffix: 'أرقام',
  pinDefaultHint: 'الرقم السري الافتراضي:',
  unlockBtn: 'فتح الصلاحيات',
  pinMustBe8Digits: 'يجب إدخال 8 أرقام كاملة',
  pinIncorrect: 'الرقم السري غير صحيح',
  toastNoCsvInvoices: 'لا توجد فواتير في هذا التاريخ لتصديرها',
  toastCsvExported: 'تم تصدير تقرير المبيعات بصيغة CSV',
  toastInvalidItemPrice: 'يرجى إدخال اسم الصنف وسعر صحيح',
  toastInvalidRestock: 'أدخل رقماً صحيحاً أكبر من صفر للتزويد',
  toastRestocked: (name, delta) => `تم تزويد "${name}" بمقدار +${delta}`,
  toastSettingsSaved: 'تم حفظ إعدادات المتجر والفاتورة',
  toastPinInvalid: 'الرقم السري يجب أن يتكون من 8 أرقام فقط',
  toastPinMismatch: 'الرقمان غير متطابقين',
  toastPinUpdated: 'تم تحديث الرقم السري بنجاح',
  toastBackupInvalid: 'ملف النسخة الاحتياطية غير صالح',
  toastJsonError: 'تعذر قراءة ملف JSON',
  toastStockLimit: (name, stock) => `الكمية المتاحة من "${name}" هي ${stock} فقط`,
  toastMaxStock: (stock) => `الرصيد المتاح بالمخزون هو ${stock}`,
  toastExceedsStock: (name) => `الكمية المطلوبة من "${name}" تتجاوز الرصيد المتاح بالمخزون`,
  toastInvoiceSaved: (num) => `تم حفظ الفاتورة #${num}`,
  toastItemUpdated: (name) => `تم تحديث "${name}"`,
  toastItemAdded: (name, slot) => `تمت إضافة "${name}" في الخانة #${slot}`,
  confirmDeleteItemTitle: 'حذف الصنف',
  confirmDeleteItemMsg: (name) => `هل تريد حذف الصنف "${name}" نهائياً من المبيعات والمخزون؟`,
  confirmDeleteItemBtn: 'حذف الصنف',
  toastItemDeleted: (name) => `تم حذف "${name}"`,
  confirmDeleteInvTitle: (num) => `حذف الفاتورة #${num}`,
  confirmDeleteInvMsg: 'هل تريد حذف هذه الفاتورة من سجل المبيعات؟',
  confirmDeleteInvBtn: 'حذف الفاتورة',
  toastInvDeleted: (num) => `تم حذف الفاتورة #${num}`,
  confirmClearSalesTitle: 'تصفير مبيعات اليوم',
  confirmClearSalesMsg: (date) => `سيتم حذف جميع الفواتير المسجلة بتاريخ ${date}. هل أنت متأكد؟`,
  confirmClearSalesBtn: 'تصفير المبيعات',
  toastSalesCleared: 'تم تصفير مبيعات اليوم المحدد',
  toastBackupDownloaded: 'تم تنزيل ملف النسخة الاحتياطية',
  confirmRestoreTitle: 'استعادة نسخة احتياطية',
  confirmRestoreMsg: (itemsCount, invCount) =>
    `سيتم استبدال البيانات الحالية بـ ${itemsCount} صنف و ${invCount} فاتورة. هل تريد المتابعة؟`,
  confirmRestoreBtn: 'استعادة البيانات',
  toastRestored: 'تمت استعادة النسخة الاحتياطية بنجاح',
  confirmResetTitle: 'إعادة تعيين البيانات الافتراضية',
  confirmResetMsg: 'سيتم حذف جميع الفواتير وإرجاع الأصناف والإعدادات للوضع الافتراضي.',
  confirmResetBtn: 'إعادة التعيين',
  toastResetDone: 'تمت إعادة تعيين البيانات الافتراضية',
  toastLockEnabled: 'تم تفعيل وضع الحماية وقفل التعديلات',
  toastAdminUnlocked: 'تم فتح صلاحيات الإدارة بنجاح',
  toastDriveUploaded: (fileName) => `تم رفع النسخة الاحتياطية إلى Google Drive: ${fileName}`,
  toastDriveError: 'حدث خطأ أثناء الاتصال بـ Google Drive. يرجى المحاولة مرة أخرى.',
  confirmDriveDeleteTitle: 'حذف نسخة من Google Drive',
  confirmDriveDeleteMsg: (fileName) => `هل تريد حذف ملف النسخة الاحتياطية "${fileName}" من Google Drive؟`,
  confirmDriveDeleteBtn: 'حذف الملف',
  toastDriveDeleted: (fileName) => `تم حذف "${fileName}" من Google Drive`,
  receiptSaleTitle: 'فاتورة مبيعات',
};

const EN: Translations = {
  appTitle: 'Kasheer — Point of Sale & Inventory',
  navSales: 'Sales POS',
  navDaily: 'Daily Sales',
  navSettings: 'Settings & Stock',
  todaySalesLabel: "Today's Sales:",
  adminOpen: 'Admin Unlocked',
  protectionMode: 'Protected Mode',
  adminToggleTitle: 'Lock or unlock admin actions with 8-digit PIN',
  lightMode: 'Light Mode',
  darkMode: 'Dark Mode',
  themeToggleTitle: 'Switch Light / Dark mode',
  enterFullscreen: 'Fullscreen',
  exitFullscreen: 'Exit Fullscreen',
  fullscreenUnavailable: 'Fullscreen mode is restricted in this frame (press F11 or open in a new tab)',
  searchItemsPlaceholder: 'Search item by name or code...',
  showEmptySlots: '+ Quick Entry Slots',
  hideEmptySlots: 'Hide Empty Slots',
  allCategories: 'All',
  noMatchingItems: 'No matching items found',
  noMatchingItemsHint: 'Try searching another term or show quick entry slots to add a new item.',
  slotLabel: 'Slot',
  addItemLabel: 'Add Item',
  outOfStockZero: 'Out (0)',
  availableLabel: 'Stock',
  editItemTitle: 'Edit Item',
  customerInvoice: 'Customer Sales Receipt',
  invoiceNumberLabel: 'Invoice #:',
  dateLabel: 'Date:',
  timeLabel: 'Time:',
  emptyInvoice: 'Invoice is empty',
  emptyInvoiceHint: 'Click any item slot to add it to the invoice',
  colItem: 'Item',
  colQty: 'Qty',
  colPrice: 'Price',
  colTotal: 'Total',
  itemsUnitsCount: 'Items / Units:',
  itemUnitWord: 'items',
  pieceWord: 'units',
  discountLabel: 'Discount',
  itemDiscountLabel: 'Discount',
  itemsDiscountTotalLabel: 'Items Discount:',
  grandTotalLabel: 'Total Due:',
  paidLabel: 'Paid:',
  changeLabel: 'Change:',
  printAndIssue: 'Issue & Print Invoice',
  saveInvoiceOnly: 'Save Invoice Only',
  clearCart: 'Clear',
  decreaseQty: 'Decrease quantity',
  increaseQty: 'Increase quantity',
  removeItem: 'Remove item',
  dailySalesTitle: 'Daily Sales & Invoice Log',
  dailySalesSubtitle: 'Track daily revenue, issued invoices, and sold item details',
  exportCsv: 'Export CSV',
  unlockDeleteClear: 'Unlock Delete & Clear',
  clearTodaySales: 'Clear Day Sales',
  kpiRevenue: "Today's Revenue",
  kpiInvoices: 'Invoices Count',
  kpiUnits: 'Total Units Sold',
  kpiAvg: 'Average Invoice',
  issuedInvoicesTitle: 'Issued Invoices Log',
  invoiceWord: 'invoices',
  noDailySales: 'No sales recorded for this date yet.',
  colInvoiceNo: 'Invoice #',
  colDate: 'Date',
  colTime: 'Time',
  colUnits: 'Units',
  colDetails: 'Items Summary',
  colActions: 'Actions',
  previewBtn: 'Preview',
  deleteBtn: 'Delete',
  settingsTitle: 'Settings, Pricing & Inventory',
  settingsSubtitle: 'Every change in prices, items, or stock syncs immediately with the Sales POS',
  unlockEditDelete: 'Unlock Edit & Delete',
  syncedBadge: 'Synced with Sales POS',
  tabInventory: 'Prices & Inventory (Synced)',
  tabGeneral: 'Store & Receipt Settings',
  addOrRestockTitle: 'Add Item or Restock & Set Price',
  addOrRestockHint: 'New items appear directly in Sales slots; existing item names add stock and update price',
  itemNameLabel: 'Item Name *',
  itemNamePlaceholder: 'e.g. Turkish Coffee',
  addNewItemOption: '+ Enter New Item',
  newItemNamePlaceholder: 'Type new item name...',
  salePriceLabel: 'Sale Price',
  stockQtyLabel: 'Stock / Incoming Qty *',
  alertThresholdCategory: 'Alert Min / Category',
  alertThresholdTitle: 'Low stock alert threshold',
  categoryPlaceholder: 'Category',
  saveItemBtn: 'Save Item',
  statTotalItems: 'Total Items',
  statTotalUnits: 'Total Units in Stock',
  statLowStock: 'Low Stock Items',
  statOutOfStock: 'Out of Stock Items',
  tableTitleEdit: 'Synchronized Prices & Inventory (Live Edit)',
  tableTitleReadonly: 'Synchronized Prices & Inventory (Read-Only)',
  tableSearchPlaceholder: 'Search by name, category, or slot...',
  colSlotNo: 'Slot #',
  colCategory: 'Category',
  colCurrentPrice: 'Current Price',
  colDiscount: 'Discount',
  colStockQty: 'Stock Qty',
  colQuickRestock: 'Quick Restock',
  colStatus: 'Status',
  statusOut: 'Out of Stock',
  statusLow: 'Low Stock',
  statusAvailable: 'In Stock',
  editBtn: 'Edit',
  storeReceiptSettingsTitle: 'Store Info & Receipt Settings',
  storeNameLabel: 'Store Name',
  currencyLabel: 'Currency',
  nextInvoiceNoLabel: 'Next Invoice Number',
  slotCountLabel: 'Quick Entry Slot Count in Sales Page (6 - 60)',
  footerNoteLabel: 'Receipt Footer Note',
  languageLabel: 'Interface Language',
  langArabic: 'العربية',
  langEnglish: 'English',
  allowZeroStockLabel: 'Allow sales even when stock quantity is zero',
  enableDarkModeLabel: 'Enable Dark Mode',
  saveSettingsBtn: 'Save Settings',
  changePinTitle: 'Change Admin PIN (8 Digits)',
  changePinHint: 'Controls access to Store Settings, clearing daily sales, editing, and deleting',
  newPinLabel: 'New PIN (8 digits) *',
  confirmPinLabel: 'Confirm PIN *',
  pinPlaceholder: '8 digits',
  confirmPinPlaceholder: 'Re-enter 8 digits',
  savePinBtn: 'Save PIN',
  localBackupTitle: 'Local Backup & Data Restore',
  downloadBackupBtn: 'Download Backup (JSON)',
  restoreBackupBtn: 'Restore from File (JSON)',
  resetDemoBtn: 'Reset Default Data',
  driveBackupTitle: 'Google Drive Backup & Restore',
  driveBackupSubtitle: 'Upload a backup to your Google Drive account or restore from a saved backup anytime',
  driveConnectedAs: 'Connected as:',
  driveSignInBtn: 'Sign in with Google',
  driveSignOutBtn: 'Sign out',
  driveUploadBtn: 'Upload Backup to Google Drive',
  driveUploadingBtn: 'Uploading...',
  driveRefreshBtn: 'Refresh Backups',
  driveFilesTitle: 'Saved Backups in Google Drive',
  driveNoFiles: 'No backups found in Google Drive yet.',
  driveRestoreBtn: 'Restore Backup',
  driveDeleteFileBtn: 'Delete',
  driveAuthPrompt: 'Sign in with Google to upload or restore backups from Google Drive.',
  editItemModalTitle: 'Edit Item Details',
  fillSlotModalTitle: 'Add Item to Slot',
  categoryLabel: 'Category',
  slotNumberInputLabel: 'Slot Number',
  barcodeOptionalLabel: 'Code / Barcode (Optional)',
  cancelBtn: 'Cancel',
  saveAndSyncBtn: 'Save & Sync',
  previewInvoiceTitle: 'Invoice Preview',
  closeBtn: 'Close',
  printInvoiceBtn: 'Print Invoice',
  pinModalTitle: 'Enter Admin PIN (8 Digits)',
  pinModalDesc: 'Enter the 8-digit Admin PIN to unlock Store Settings, clearing daily sales, editing, and deleting.',
  pinInputLabel: 'Admin PIN (8 digits)',
  digitsCountSuffix: 'digits',
  pinDefaultHint: 'Default PIN:',
  unlockBtn: 'Unlock Admin',
  pinMustBe8Digits: 'Please enter all 8 digits',
  pinIncorrect: 'Incorrect PIN',
  toastNoCsvInvoices: 'No invoices found on this date to export',
  toastCsvExported: 'Sales report exported as CSV',
  toastInvalidItemPrice: 'Please enter a valid item name and price',
  toastInvalidRestock: 'Enter a valid number greater than zero to restock',
  toastRestocked: (name, delta) => `Restocked "${name}" by +${delta}`,
  toastSettingsSaved: 'Store & receipt settings saved',
  toastPinInvalid: 'PIN must be exactly 8 numeric digits',
  toastPinMismatch: 'PIN entries do not match',
  toastPinUpdated: 'Admin PIN updated successfully',
  toastBackupInvalid: 'Invalid backup file format',
  toastJsonError: 'Failed to parse JSON file',
  toastStockLimit: (name, stock) => `Only ${stock} units available for "${name}"`,
  toastMaxStock: (stock) => `Available stock is ${stock}`,
  toastExceedsStock: (name) => `Requested quantity for "${name}" exceeds available stock`,
  toastInvoiceSaved: (num) => `Invoice #${num} saved`,
  toastItemUpdated: (name) => `Updated "${name}"`,
  toastItemAdded: (name, slot) => `Added "${name}" to Slot #${slot}`,
  confirmDeleteItemTitle: 'Delete Item',
  confirmDeleteItemMsg: (name) => `Are you sure you want to permanently delete "${name}" from Sales and Inventory?`,
  confirmDeleteItemBtn: 'Delete Item',
  toastItemDeleted: (name) => `Deleted "${name}"`,
  confirmDeleteInvTitle: (num) => `Delete Invoice #${num}`,
  confirmDeleteInvMsg: 'Are you sure you want to delete this invoice from the sales log?',
  confirmDeleteInvBtn: 'Delete Invoice',
  toastInvDeleted: (num) => `Deleted Invoice #${num}`,
  confirmClearSalesTitle: 'Clear Day Sales',
  confirmClearSalesMsg: (date) => `All invoices recorded on ${date} will be deleted. Continue?`,
  confirmClearSalesBtn: 'Clear Sales',
  toastSalesCleared: 'Cleared sales for the selected date',
  toastBackupDownloaded: 'Backup JSON file downloaded',
  confirmRestoreTitle: 'Restore Backup',
  confirmRestoreMsg: (itemsCount, invCount) =>
    `Current data will be replaced with ${itemsCount} items and ${invCount} invoices. Continue?`,
  confirmRestoreBtn: 'Restore Data',
  toastRestored: 'Backup restored successfully',
  confirmResetTitle: 'Reset Default Data',
  confirmResetMsg: 'All invoices will be deleted and items/settings will reset to defaults.',
  confirmResetBtn: 'Reset Data',
  toastResetDone: 'Default data restored',
  toastLockEnabled: 'Protection mode enabled; edits locked',
  toastAdminUnlocked: 'Admin mode unlocked',
  toastDriveUploaded: (fileName) => `Uploaded backup to Google Drive: ${fileName}`,
  toastDriveError: 'Google Drive error occurred. Please try again.',
  confirmDriveDeleteTitle: 'Delete Google Drive Backup',
  confirmDriveDeleteMsg: (fileName) => `Delete backup file "${fileName}" from Google Drive?`,
  confirmDriveDeleteBtn: 'Delete File',
  toastDriveDeleted: (fileName) => `Deleted "${fileName}" from Google Drive`,
  receiptSaleTitle: 'Sales Invoice',
};

export function getTranslations(language: AppLanguage): Translations {
  return language === 'en' ? EN : AR;
}
