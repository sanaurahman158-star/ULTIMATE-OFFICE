export type Language = 'en' | 'ur';

export interface Translations {
  appName: string;
  appTagline: string;
  dashboard: string;
  spreadsheets: string;
  documents: string;
  databases: string;
  accounting: string;
  settings: string;

  // Actions
  save: string;
  saved: string;
  saving: string;
  cancel: string;
  confirm: string;
  delete: string;
  edit: string;
  create: string;
  exportPdf: string;
  exportCsv: string;
  exportDoc: string;
  importCsv: string;
  print: string;
  search: string;
  filter: string;
  all: string;
  resetData: string;
  download: string;

  // Demo Banner & Workspace
  demoNotice: string;
  startCleanWorkspace: string;
  loadDemoData: string;
  demoBadge: string;
  cleanWorkspaceActive: string;

  // Dashboard
  quickLaunch: string;
  newSpreadsheet: string;
  newDocument: string;
  newRecord: string;
  newTransaction: string;
  financialOverview: string;
  totalRevenue: string;
  totalExpenses: string;
  netProfit: string;
  profitMargin: string;
  recentFiles: string;
  recentActivity: string;
  quickNotes: string;
  quickNotesPlaceholder: string;
  storageStatus: string;
  secureSync: string;
  viewAll: string;
  noRecentFiles: string;

  // Spreadsheets
  formulaBar: string;
  formulaPlaceholder: string;
  fxHelp: string;
  fxFunctions: string;
  addSheetTab: string;
  insertRow: string;
  deleteRow: string;
  insertCol: string;
  deleteCol: string;
  cellFormat: string;
  formatGeneral: string;
  formatCurrency: string;
  formatPercent: string;
  formatNumber: string;
  sumFormula: string;
  avgFormula: string;
  minFormula: string;
  maxFormula: string;
  countFormula: string;
  cellsCalculated: string;
  deleteSpreadsheet: string;
  spreadsheetsList: string;

  // Documents
  untitledDocument: string;
  documentTitle: string;
  authorLabel: string;
  wordCount: string;
  characterCount: string;
  readingTime: string;
  pageSimulation: string;
  heading1: string;
  heading2: string;
  heading3: string;
  normalText: string;
  insertTable: string;
  insertDivider: string;
  insertDate: string;
  deleteDocument: string;
  documentsList: string;

  // Databases
  databaseTables: string;
  createNewTable: string;
  tableName: string;
  tableDescription: string;
  addRecordTitle: string;
  editRecordTitle: string;
  totalRecords: string;
  selectOption: string;
  columnName: string;
  columnType: string;
  addColumn: string;
  noRecordsFound: string;

  // Accounting
  ledger: string;
  cashFlow: string;
  income: string;
  expense: string;
  sale: string;
  purchase: string;
  addIncome: string;
  addExpense: string;
  addSale: string;
  addPurchase: string;
  customerBalances: string;
  customerName: string;
  vendorName: string;
  paidAmount: string;
  balanceDue: string;
  totalReceivables: string;
  transactionHistory: string;
  date: string;
  category: string;
  description: string;
  reference: string;
  method: string;
  amount: string;
  status: string;
  completed: string;
  pending: string;
  cleared: string;
  generateInvoice: string;
  invoiceTitle: string;
  pnlReport: string;
  pnlStatement: string;
  operatingIncome: string;
  operatingExpenses: string;
  netOperatingIncome: string;
  billedTo: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  itemDescription: string;
  rate: string;
  quantity: string;
  subtotal: string;
    tax: string;
  grandTotal: string;
  supplierBalances: string;
  totalPayables: string;
  paySupplier: string;

  // Settings & Backup
  systemPreferences: string;
  languageSelect: string;
  currencySelect: string;
  businessProfile: string;
  organizationName: string;
  taxRatePercent: string;
  autoSaveToggle: string;
  autoSaveDesc: string;
  backupRestore: string;
  downloadBackup: string;
  restoreBackup: string;
  backupRestoredSuccess: string;
  invalidBackupFile: string;
  dangerZone: string;
  resetDatabaseNotice: string;
  // Company Branding & Logo Management
  companyBranding: string;
  changeLogo: string;
  uploadLogo: string;
  dragAndDropLogo: string;
  supportedLogoFormats: string;
  logoPreview: string;
  saveLogo: string;
  removeLogo: string;
  restoreDefaultLogo: string;
  defaultLogo: string;
  customLogo: string;
  companyName: string;
  mainProduct: string;
  brandColors: string;
  brandColorsDesc: string;
  logoUpdatedSuccess: string;
  logoRestoredSuccess: string;
  logoRemovedSuccess: string;
  invalidLogoFormat: string;
  logoSizeExceeded: string;
  workstationAccess: string;
  workstationSignIn: string;
  lockWorkstation: string;
  unlockWorkstation: string;

  // AI Assistant
  aiAssistant: string;
  aiAssistantDesc: string;
  askInUrduOrEnglish: string;
  writeDocumentPrompt: string;
  analyzeSpreadsheetPrompt: string;
  insertIntoDocuments: string;
  insertIntoActiveDocument: string;
  analyzingWorkbook: string;
  selectSpreadsheetToAnalyze: string;
  aiThinking: string;
  quickPrompts: string;
  clearChat: string;

  // Ecosystem Modules
  ultimateWriter: string;
  ultimateSheets: string;
  ultimatePresentation: string;
  ultimateAi: string;
  ultimatePdf: string;
  ultimateCloud: string;
  ultimateBusiness: string;
  ultimateCollaboration: string;
  ultimateSecurity: string;

  // Presentation Suite
  presentations: string;
  newPresentation: string;
  presentSlideshow: string;
  addSlide: string;
  deleteSlide: string;
  slideLayout: string;
  slideTheme: string;
  generateAiPresentation: string;
  speakerNotes: string;
  exitFullscreen: string;
  exportPptx: string;

  // PDF Studio
  pdfStudio: string;
  createPdf: string;
  pdfAnnotations: string;
  addStamp: string;
  addSignature: string;
  exportPdfDocument: string;

  // Cloud Drive
  cloudDrive: string;
  allFiles: string;
  starredFiles: string;
  storageQuota: string;
  versionHistory: string;
  shareFile: string;
  rollbackVersion: string;

  // Business Suite
  inventoryManagement: string;
  employeePayroll: string;
  salesInvoices: string;
  stockLevel: string;
  reorderAlert: string;
  runPayroll: string;

  // Collaboration & Security
  teamPresence: string;
  documentComments: string;
  addComment: string;
  resolveComment: string;
  rolePermissions: string;
  auditTrail: string;
  encryptionStatus: string;
  searchEverything: string;
  keyboardShortcuts: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: 'ULTIMATE OFFICE',
    appTagline: 'Enterprise Productivity & Business Suite',
    dashboard: 'Dashboard',
    spreadsheets: 'Spreadsheets',
    documents: 'Documents',
    databases: 'Databases',
    accounting: 'Accounting',
    settings: 'Settings',

    // Actions
    save: 'Save Changes',
    saved: 'Saved & Secured',
    saving: 'Saving...',
    cancel: 'Cancel',
    confirm: 'Confirm',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    exportPdf: 'Export PDF',
    exportCsv: 'Export CSV',
    exportDoc: 'Export Word',
    importCsv: 'Import CSV',
    print: 'Print Document',
    search: 'Search records, files, entries...',
    filter: 'Filter',
    all: 'All',
    resetData: 'Reset Demo Data',
    download: 'Download',

    // Demo Banner
    demoNotice: 'Demo Mode: Illustrative sample records are shown below. Not real financial figures.',
    startCleanWorkspace: 'Start Clean Workspace',
    loadDemoData: 'Load Sample Records',
    demoBadge: 'DEMO',
    cleanWorkspaceActive: 'Real Workspace Active (Persistent)',

    // Dashboard
    quickLaunch: 'Quick Launch',
    newSpreadsheet: 'New Spreadsheet',
    newDocument: 'New Document',
    newRecord: 'Add Data Entry',
    newTransaction: 'New Transaction',
    financialOverview: 'Financial Performance Snapshot',
    totalRevenue: 'Total Revenue',
    totalExpenses: 'Total Expenses',
    netProfit: 'Net Operating Profit',
    profitMargin: 'Operating Margin',
    recentFiles: 'Office Workbooks & Documents',
    recentActivity: 'Ledger Audit Stream',
    quickNotes: 'Executive Scratchpad',
    quickNotesPlaceholder: 'Quick meeting notes, strategic agenda items, key phone numbers...',
    storageStatus: 'Encrypted Local & Server Sync',
    secureSync: 'Real-time Persistent Storage Active',
    viewAll: 'View All',
    noRecentFiles: 'No documents yet. Create one above.',

    // Spreadsheets
    formulaBar: 'fx',
    formulaPlaceholder: 'Type a formula (e.g. =SUM(A1:A5), =B2*1.15) or cell value',
    fxHelp: 'Formulas: SUM, AVERAGE, MIN, MAX, COUNT, IF, +, -, *, /',
    fxFunctions: 'Functions',
    addSheetTab: '+ Add Sheet',
    insertRow: 'Insert Row',
    deleteRow: 'Delete Row',
    insertCol: 'Insert Column',
    deleteCol: 'Delete Column',
    cellFormat: 'Format',
    formatGeneral: 'General Text',
    formatCurrency: 'Currency ($)',
    formatPercent: 'Percentage (%)',
    formatNumber: 'Standard Number',
    sumFormula: 'Sum',
    avgFormula: 'Average',
    minFormula: 'Minimum',
    maxFormula: 'Maximum',
    countFormula: 'Count',
    cellsCalculated: 'Formulas recomputed',
    deleteSpreadsheet: 'Delete Spreadsheet',
    spreadsheetsList: 'Spreadsheet Workbooks',

    // Documents
    untitledDocument: 'Untitled Document',
    documentTitle: 'Document Title',
    authorLabel: 'Author',
    wordCount: 'words',
    characterCount: 'characters',
    readingTime: 'min read',
    pageSimulation: 'Standard A4 Page View',
    heading1: 'Heading 1',
    heading2: 'Heading 2',
    heading3: 'Heading 3',
    normalText: 'Normal Text',
    insertTable: 'Insert Table',
    insertDivider: 'Page Divider',
    insertDate: 'Current Date',
    deleteDocument: 'Delete Document',
    documentsList: 'Office Documents',

    // Databases
    databaseTables: 'Data Tables',
    createNewTable: 'Create Custom Table',
    tableName: 'Table Name',
    tableDescription: 'Description / Purpose',
    addRecordTitle: 'Add Record',
    editRecordTitle: 'Edit Record',
    totalRecords: 'Total Records',
    selectOption: 'Select option...',
    columnName: 'Column Header',
    columnType: 'Data Type',
    addColumn: 'Add Column',
    noRecordsFound: 'No records match search criteria.',

    // Accounting
    ledger: 'General Ledger',
    cashFlow: 'Cash Flow & Income / Expense',
    income: 'Income',
    expense: 'Expense',
    sale: 'Sale (Revenue)',
    purchase: 'Purchase (Procurement)',
    addIncome: '+ Log Income',
    addExpense: '- Log Expense',
    addSale: '+ Record Sale',
    addPurchase: '- Record Purchase',
    customerBalances: 'Customer Accounts & Balances',
    customerName: 'Customer / Client Name',
    vendorName: 'Vendor / Supplier Name',
    paidAmount: 'Paid Amount',
    balanceDue: 'Outstanding Balance',
    totalReceivables: 'Total Accounts Receivable',
    transactionHistory: 'Transaction Audit Trail',
    date: 'Date',
    category: 'Category',
    description: 'Description',
    reference: 'Reference #',
    method: 'Payment Method',
    amount: 'Amount',
    status: 'Status',
    completed: 'Completed',
    pending: 'Pending',
    cleared: 'Cleared',
    generateInvoice: 'Create Invoice',
    invoiceTitle: 'Commercial Billing Invoice',
    pnlReport: 'Profit & Loss Statement (P&L)',
    pnlStatement: 'Financial Statement of Income & Expense',
    operatingIncome: 'Total Operating Income & Sales',
    operatingExpenses: 'Total Expenses & Purchases',
    netOperatingIncome: 'Net Operating Income / (Loss)',
    billedTo: 'Billed To Client',
    invoiceNumber: 'Invoice Number',
    invoiceDate: 'Invoice Date',
    dueDate: 'Payment Due Date',
    itemDescription: 'Service / Deliverable Description',
    rate: 'Unit Rate',
    quantity: 'Qty',
    subtotal: 'Subtotal',
    tax: 'Sales Tax',
    grandTotal: 'Total Payable',
    supplierBalances: 'Supplier Accounts & Payables',
    totalPayables: 'Total Accounts Payable',
    paySupplier: 'Record Supplier Payment',

    // Settings & Backup
    systemPreferences: 'Suite Configuration & Preferences',
    languageSelect: 'Application Language (زبان)',
    currencySelect: 'Default Financial Currency',
    businessProfile: 'Company / Organization Profile',
    organizationName: 'Business Legal Name',
    taxRatePercent: 'Default Tax Rate (%)',
    autoSaveToggle: 'Persistent Auto-Save',
    autoSaveDesc: 'Automatically commit modifications to server disk and browser store',
    backupRestore: 'Data Backup & Disaster Recovery',
    downloadBackup: 'Download Full Backup (.json)',
    restoreBackup: 'Restore Backup File (.json)',
    backupRestoredSuccess: 'System backup restored and synchronized successfully!',
    invalidBackupFile: 'Invalid backup file. Please select a valid ULTIMATE OFFICE backup.',
    dangerZone: 'Maintenance & Reset',
    resetDatabaseNotice: 'Re-initialize the office database with demo enterprise records.',

    // Company Branding & Logo Management
    companyBranding: 'Company Branding & Logo',
    changeLogo: 'Change Logo',
    uploadLogo: 'Upload Custom Logo',
    dragAndDropLogo: 'Drag and drop your logo here, or browse files',
    supportedLogoFormats: 'Supported formats: PNG, JPG, JPEG, SVG (Max 5MB)',
    logoPreview: 'Logo Live Preview',
    saveLogo: 'Save Logo',
    removeLogo: 'Remove Custom Logo',
    restoreDefaultLogo: 'Restore Default Logo',
    defaultLogo: 'MS TECHNOLOGIES Official Logo',
    customLogo: 'Custom Uploaded Logo',
    companyName: 'Company Name',
    mainProduct: 'Main Product',
    brandColors: 'Brand Colors',
    brandColorsDesc: 'Executive Red & Obsidian Black',
    logoUpdatedSuccess: 'Company logo updated and applied across the entire office suite!',
    logoRestoredSuccess: 'Default MS TECHNOLOGIES logo restored successfully.',
    logoRemovedSuccess: 'Custom logo removed. Reverted to official brand logo.',
    invalidLogoFormat: 'Invalid file format. Please upload a PNG, JPG, JPEG, or SVG file.',
    logoSizeExceeded: 'File size exceeds 5MB limit. Please upload an image under 5MB.',
    workstationAccess: 'Workstation Access',
    workstationSignIn: 'Sign In / Unlock Workspace',
    lockWorkstation: 'Lock Workstation',
    unlockWorkstation: 'Unlock Workstation',

    // AI Assistant
    aiAssistant: 'AI Assistant',
    aiAssistantDesc: 'Powered by Gemini 3.8 Flash for intelligent document drafting, spreadsheet analytics, and bilingual enterprise advisory.',
    askInUrduOrEnglish: 'Ask questions, draft documents, or analyze sheets in English or اردو...',
    writeDocumentPrompt: 'Draft Document',
    analyzeSpreadsheetPrompt: 'Analyze Spreadsheets',
    insertIntoDocuments: 'Create Document with this Content',
    insertIntoActiveDocument: 'Insert into Current Document',
    analyzingWorkbook: 'Gemini is analyzing workbook data and formulas...',
    selectSpreadsheetToAnalyze: 'Select Spreadsheet to Analyze',
    aiThinking: 'Gemini is processing your query...',
    quickPrompts: 'Executive Quick Actions',
    clearChat: 'Clear Chat History',

    // Ecosystem Modules
    ultimateWriter: 'Ultimate Writer',
    ultimateSheets: 'Ultimate Sheets',
    ultimatePresentation: 'Ultimate Presentation',
    ultimateAi: 'Ultimate AI',
    ultimatePdf: 'Ultimate PDF',
    ultimateCloud: 'Ultimate Cloud',
    ultimateBusiness: 'Ultimate Business',
    ultimateCollaboration: 'Collaboration Hub',
    ultimateSecurity: 'Advanced Security',

    // Presentation Suite
    presentations: 'Keynote & Slides',
    newPresentation: 'New Slide Deck',
    presentSlideshow: 'Present Slideshow (F5)',
    addSlide: '+ Add Slide',
    deleteSlide: 'Delete Slide',
    slideLayout: 'Slide Layout',
    slideTheme: 'Presentation Theme',
    generateAiPresentation: 'AI Presentation Generator',
    speakerNotes: 'Speaker Notes',
    exitFullscreen: 'Exit Slideshow (ESC)',
    exportPptx: 'Export PowerPoint (.pptx)',

    // PDF Studio
    pdfStudio: 'PDF Studio & Converter',
    createPdf: 'Create PDF',
    pdfAnnotations: 'Annotations & Stamps',
    addStamp: 'Add Official Stamp',
    addSignature: 'Digital Signature Stamp',
    exportPdfDocument: 'Export / Print PDF',

    // Cloud Drive
    cloudDrive: 'Enterprise Cloud Drive',
    allFiles: 'All Enterprise Files',
    starredFiles: 'Starred & Important',
    storageQuota: 'Cloud Storage Status',
    versionHistory: 'Version History & Revisions',
    shareFile: 'Share & Permissions',
    rollbackVersion: 'Restore Version',

    // Business Suite
    inventoryManagement: 'Inventory & Asset Control',
    employeePayroll: 'Staff Directory & Payroll',
    salesInvoices: 'Billing & Invoices',
    stockLevel: 'Stock Units',
    reorderAlert: 'Reorder Alert',
    runPayroll: 'Process Monthly Payroll',

    // Collaboration & Security
    teamPresence: 'Active Team Workstations',
    documentComments: 'Document Comments & Reviews',
    addComment: 'Post Comment',
    resolveComment: 'Resolve',
    rolePermissions: 'Access Control & RBAC',
    auditTrail: 'Security Audit Trail',
    encryptionStatus: 'AES-256 Storage Encryption',
    searchEverything: 'Search Suite (Ctrl+K)',
    keyboardShortcuts: 'Keyboard Shortcuts',
  },
  ur: {
    appName: 'الٹیمیٹ آفس',
    appTagline: 'جدید بزنس اور پیداواری آفس سوٹ',
    dashboard: 'ڈیش بورڈ',
    spreadsheets: 'ایکسل شیٹس',
    documents: 'دستاویزات',
    databases: 'ڈیٹا بیس',
    accounting: 'حساب کتاب و مالیات',
    settings: 'ترتیبات',

    // Actions
    save: 'تبدیلیاں محفوظ کریں',
    saved: 'محفوظ ہو چکا',
    saving: 'محفوظ ہو رہا ہے...',
    cancel: 'منسوخ کریں',
    confirm: 'تصدیق کریں',
    delete: 'حذف کریں',
    edit: 'ترمیم کریں',
    create: 'نیا بنائیں',
    exportPdf: 'پی ڈی ایف ڈاؤن لوڈ',
    exportCsv: 'سی ایس وی ڈاؤن لوڈ',
    exportDoc: 'ورڈ ڈاؤن لوڈ',
    importCsv: 'سی ایس وی اپ لوڈ',
    print: 'پرنٹ کریں',
    search: 'ریکارڈز، فائلز، ڈیٹا تلاش کریں...',
    filter: 'فلٹر',
    all: 'سب',
    resetData: 'ڈیمو ڈیٹا بحال کریں',
    download: 'ڈاؤن لوڈ',

    // Demo Banner
    demoNotice: 'ڈیمو موڈ: نمائشی اور فرضی ریکارڈز برائے نمائش۔ یہ آپ کا اصل مالیاتی حساب نہیں ہے۔',
    startCleanWorkspace: 'صاف ورک اسپیس شروع کریں',
    loadDemoData: 'نمائشی ریکارڈز لوڈ کریں',
    demoBadge: 'ڈیمو',
    cleanWorkspaceActive: 'حقیقی ورک اسپیس فعال ہے (مستقل محفوظ)',

    // Dashboard
    quickLaunch: 'فوری آغاز',
    newSpreadsheet: 'نئی ایکسل شیٹ',
    newDocument: 'نئی دستاویز',
    newRecord: 'نیا ڈیٹا داخل کریں',
    newTransaction: 'نئی ٹرانزیکشن',
    financialOverview: 'مالیاتی کارکردگی کا جائزہ',
    totalRevenue: 'کل آمدنی و فروخت',
    totalExpenses: 'کل اخراجات و خریداری',
    netProfit: 'خالص منافع',
    profitMargin: 'منافع کی شرح',
    recentFiles: 'دفتری کتب اور دستاویزات',
    recentActivity: 'کھاتہ جاتی سرگرمیاں',
    quickNotes: 'فوری دفتری نوٹس',
    quickNotesPlaceholder: 'میٹنگ نوٹس، اہم فون نمبرز، کاروباری نکات...',
    storageStatus: 'محفوظ لوکل و سرور بیک اپ',
    secureSync: 'ریئل ٹائم ڈیٹا اسٹوریج فعال ہے',
    viewAll: 'تمام دیکھیں',
    noRecentFiles: 'فی الحال کوئی دستاویز موجود نہیں، اوپر سے نئی بنائیں',

    // Spreadsheets
    formulaBar: 'fx',
    formulaPlaceholder: 'فارمولا درج کریں (مثال: =SUM(A1:A5) یا =B2*1.15) یا قیمت',
    fxHelp: 'فارمولاز: SUM, AVERAGE, MIN, MAX, COUNT, IF, +, -, *, /',
    fxFunctions: 'فنکشنز',
    addSheetTab: '+ نئی شیٹ',
    insertRow: 'سطر شامل کریں',
    deleteRow: 'سطر خارج کریں',
    insertCol: 'کالم شامل کریں',
    deleteCol: 'کالم خارج کریں',
    cellFormat: 'فارمیٹ',
    formatGeneral: 'عام ٹیکسٹ',
    formatCurrency: 'کرنسی رقم',
    formatPercent: 'فیصد شرح (%)',
    formatNumber: 'معیاری عدد',
    sumFormula: 'کل جمع (SUM)',
    avgFormula: 'اوسط (AVERAGE)',
    minFormula: 'کم از کم (MIN)',
    maxFormula: 'زیادہ سے زیادہ (MAX)',
    countFormula: 'شمار (COUNT)',
    cellsCalculated: 'حساب مکمل',
    deleteSpreadsheet: 'اسپریڈ شیٹ خارج کریں',
    spreadsheetsList: 'ایکسل ورک بکس',

    // Documents
    untitledDocument: 'غیر عنوان شدہ دستاویز',
    documentTitle: 'دستاویز کا عنوان',
    authorLabel: 'مصنف / ادارہ',
    wordCount: 'الفاظ',
    characterCount: 'حروف',
    readingTime: 'منٹ مطالعہ',
    pageSimulation: 'معیاری A4 صفحہ منظر',
    heading1: 'بڑا عنوان (H1)',
    heading2: 'درمیانہ عنوان (H2)',
    heading3: 'ذیلی عنوان (H3)',
    normalText: 'عام عبارت',
    insertTable: 'جدول شامل کریں',
    insertDivider: 'صفحہ خط',
    insertDate: 'آج کی تاریخ',
    deleteDocument: 'دستاویز خارج کریں',
    documentsList: 'دفتری دستاویزات',

    // Databases
    databaseTables: 'ڈیٹا ٹیبلز',
    createNewTable: 'نیا کسٹم جدول بنائیں',
    tableName: 'جدول کا نام',
    tableDescription: 'تفصیل و مقصد',
    addRecordTitle: 'نیا ریکارڈ داخل کریں',
    editRecordTitle: 'ریکارڈ میں ترمیم کریں',
    totalRecords: 'کل ریکارڈز',
    selectOption: 'انتخاب کریں...',
    columnName: 'کالم کا نام',
    columnType: 'ڈیٹا کی قسم',
    addColumn: 'کالم شامل کریں',
    noRecordsFound: 'کوئی ریکارڈ نہیں ملا',

    // Accounting
    ledger: 'کھاتہ بہی (جنرل لیجر)',
    cashFlow: 'نقد آمدنی و اخراجات کا بہاؤ',
    income: 'آمدنی',
    expense: 'اخراجات',
    sale: 'فروخت (سیل)',
    purchase: 'خریداری (پرچیز)',
    addIncome: '+ آمدنی درج کریں',
    addExpense: '- خرچ درج کریں',
    addSale: '+ فروخت درج کریں',
    addPurchase: '- خریداری درج کریں',
    customerBalances: 'گاہکوں کے کھاتے اور بقایا جات',
    customerName: 'گاہک / کلائنٹ کا نام',
    vendorName: 'سپلائر / وینڈر کا نام',
    paidAmount: 'ادا شدہ رقم',
    balanceDue: 'بقایا واجب الادا رقم',
    totalReceivables: 'کل واجب الوصول بقایا جات',
    transactionHistory: 'لین دین کی تاریخ',
    date: 'تاریخ',
    category: 'کیٹیگری',
    description: 'تفصیل',
    reference: 'انوائس / حوالہ نمبر',
    method: 'ادائیگی کا ذریعہ',
    amount: 'رقم',
    status: 'حیثیت',
    completed: 'مکمل',
    pending: 'زیر التواء',
    cleared: 'کلیئر شدہ',
    generateInvoice: 'انوائس تیار کریں',
    invoiceTitle: 'تجارتی بلنگ انوائس',
    pnlReport: 'نفع و نقصان کا گوشوارہ (P&L)',
    pnlStatement: 'مالیاتی گوشوارہ آمدنی و اخراجات',
    operatingIncome: 'کل عملیاتی آمدنی و فروخت',
    operatingExpenses: 'کل عملیاتی اخراجات و خریداری',
    netOperatingIncome: 'خالص منافع / (نقصان)',
    billedTo: 'بل بنام (گاہک)',
    invoiceNumber: 'انوائس نمبر',
    invoiceDate: 'انوائس کی تاریخ',
    dueDate: 'آخری تاریخ ادائیگی',
    itemDescription: 'خدمات یا مصنوعات کی تفصیل',
    rate: 'فی یونٹ قیمت',
    quantity: 'تعداد',
    subtotal: 'ذیلی میزان',
    tax: 'سیلز ٹیکس',
    grandTotal: 'کل واجب الادا رقم',
    supplierBalances: 'سپلائرز کے کھاتے اور واجبات',
    totalPayables: 'کل واجب الادا رقم (Payables)',
    paySupplier: 'سپلائر کو ادائیگی درج کریں',

    // Settings & Backup
    systemPreferences: 'نظام کی ترتیبات و ترجیحات',
    languageSelect: 'درخواست کی زبان (Language)',
    currencySelect: 'بنیادی مالیاتی کرنسی',
    businessProfile: 'کمپنی / ادارے کا پروفائل',
    organizationName: 'ادارے کا قانونی نام',
    taxRatePercent: 'پہلے سے طے شدہ ٹیکس شرح (%)',
    autoSaveToggle: 'خودکار محفوظ کا نظام',
    autoSaveDesc: 'تبدیلیاں خودکار طور پر سرور اور براؤزر میں محفوظ رکھیں',
    backupRestore: 'ڈیٹا بیک اپ اور سسٹم بحالی',
    downloadBackup: 'مکمل سسٹم بیک اپ ڈاؤن لوڈ کریں (.json)',
    restoreBackup: 'بیک اپ فائل بحال کریں (.json)',
    backupRestoredSuccess: 'سسٹم بیک اپ کامیابی سے بحال ہو گیا ہے!',
    invalidBackupFile: 'ناقص بیک اپ فائل۔ برائے مہربانی درست الٹیمیٹ آفس بیک اپ منتخب کریں۔',
    dangerZone: 'ڈیٹا بحالی و انتظام',
    resetDatabaseNotice: 'تمام دفتری ڈیٹا کو فیکٹری ڈیمو ڈیٹا پر واپس لائیں',

    // Company Branding & Logo Management
    companyBranding: 'کمپنی برانڈنگ و لوگو کا نظام',
    changeLogo: 'لوگو تبدیل کریں',
    uploadLogo: 'نیا لوگو اپ لوڈ کریں',
    dragAndDropLogo: 'اپنا لوگو یہاں ڈریگ اینڈ ڈراپ کریں یا فائل منتخب کریں',
    supportedLogoFormats: 'فارمیٹس: PNG, JPG, JPEG, SVG (زیادہ سے زیادہ 5MB)',
    logoPreview: 'لوگو کا لائیو پیش منظر',
    saveLogo: 'لوگو محفوظ کریں',
    removeLogo: 'اپ لوڈ شدہ لوگو حذف کریں',
    restoreDefaultLogo: 'اصل ڈیفالٹ لوگو بحال کریں',
    defaultLogo: 'MS TECHNOLOGIES سرکاری لوگو',
    customLogo: 'صارف کا کسٹم لوگو',
    companyName: 'کمپنی کا نام',
    mainProduct: 'مرکزی پراڈکٹ',
    brandColors: 'برانڈ کے رنگ',
    brandColorsDesc: 'شاہی سرخ اور سیاہ (Red & Black)',
    logoUpdatedSuccess: 'کمپنی کا نیا لوگو محفوظ ہو گیا اور پورے نظام میں لاگو کر دیا گیا!',
    logoRestoredSuccess: 'اصل MS TECHNOLOGIES لوگو بحال ہو گیا۔',
    logoRemovedSuccess: 'کسٹم لوگو حذف کر دیا گیا۔ ڈیفالٹ برانڈ لوگو لاگو ہے۔',
    invalidLogoFormat: 'غلط فائل فارمیٹ! برائے مہربانی PNG, JPG, JPEG یا SVG فائل منتخب کریں۔',
    logoSizeExceeded: 'فائل کا سائز 5MB سے زیادہ ہے، برائے مہربانی چھوٹی تصویر منتخب کریں۔',
    workstationAccess: 'ورک اسٹیشن رسائی',
    workstationSignIn: 'سائن ان / ان لاک ورک اسپیس',
    lockWorkstation: 'ورک اسپیس لاک کریں',
    unlockWorkstation: 'ورک اسپیس ان لاک کریں',

    // AI Assistant
    aiAssistant: 'اے آئی معاون',
    aiAssistantDesc: 'گوگل جیمنائی 3.8 فلیش سے چلنے والا دفتری معاون جو دستاویزات لکھنے، شیٹس کا جائزہ لینے اور سوالات کے جوابات کے لیے حاضر ہے۔',
    askInUrduOrEnglish: 'اردو یا انگریزی میں سوال پوچھیں، دستاویز تحریر کروائیں یا ایکسل کا تجزیہ کریں...',
    writeDocumentPrompt: 'دستاویز تحریر کریں',
    analyzeSpreadsheetPrompt: 'ایکسل شیٹ کا تجزیہ کریں',
    insertIntoDocuments: 'اس مواد سے نئی دستاویز بنائیں',
    insertIntoActiveDocument: 'موجودہ دستاویز میں شامل کریں',
    analyzingWorkbook: 'جیمنائی ورک بک ڈیٹا اور فارمولوں کا تجزیہ کر رہا ہے...',
    selectSpreadsheetToAnalyze: 'تجزیہ کے لیے اسپریڈ شیٹ منتخب کریں',
    aiThinking: 'جیمنائی جواب تیار کر رہا ہے...',
    quickPrompts: 'فوری دفتری تجاویز',
    clearChat: 'چیٹ ہسٹری صاف کریں',

    // Ecosystem Modules
    ultimateWriter: 'الٹیمیٹ رائٹر (ورڈ پروسیسر)',
    ultimateSheets: 'الٹیمیٹ شیٹس (ایکسل)',
    ultimatePresentation: 'الٹیمیٹ پریزنٹیشن (پاورپوائنٹ)',
    ultimateAi: 'الٹیمیٹ اے آئی معاون',
    ultimatePdf: 'الٹیمیٹ پی ڈی ایف اسٹوڈیو',
    ultimateCloud: 'الٹیمیٹ کلاؤڈ ڈرائیو',
    ultimateBusiness: 'الٹیمیٹ بزنس سوٹ',
    ultimateCollaboration: 'ٹیم تعاون کا مرکز',
    ultimateSecurity: 'اعلیٰ سیکیورٹی و آڈٹ',

    // Presentation Suite
    presentations: 'پریزنٹیشن و سلائیڈز',
    newPresentation: 'نئی پریزنٹیشن بنائیں',
    presentSlideshow: 'سلائیڈ شو چلائیں (F5)',
    addSlide: '+ نئی سلائیڈ',
    deleteSlide: 'سلائیڈ خارج کریں',
    slideLayout: 'سلائیڈ لے آؤٹ',
    slideTheme: 'پریزنٹیشن تھیم',
    generateAiPresentation: 'اے آئی پریزنٹیشن جنریٹر',
    speakerNotes: 'مقرر کے نوٹس',
    exitFullscreen: 'سلائیڈ شو بند کریں (ESC)',
    exportPptx: 'پاورپوائنٹ ڈاؤن لوڈ (.pptx)',

    // PDF Studio
    pdfStudio: 'پی ڈی ایف اسٹوڈیو و کنورٹر',
    createPdf: 'نیا پی ڈی ایف بنائیں',
    pdfAnnotations: 'نوٹس و مہریں',
    addStamp: 'سرکاری مہر لگائیں',
    addSignature: 'ڈیجیٹل دستخط',
    exportPdfDocument: 'پی ڈی ایف ڈاؤن لوڈ / پرنٹ',

    // Cloud Drive
    cloudDrive: 'کارپوریٹ کلاؤڈ ڈرائیو',
    allFiles: 'تمام دفتری فائلیں',
    starredFiles: 'پسندیدہ فائلیں',
    storageQuota: 'اسٹوریج گنجائش',
    versionHistory: 'ورژن ہسٹری',
    shareFile: 'فائل شیئرنگ و اجازت نامے',
    rollbackVersion: 'سابقہ ورژن بحال کریں',

    // Business Suite
    inventoryManagement: 'اسٹاک و اثاثہ جات کنٹرول',
    employeePayroll: 'ملازمین و ماہانہ تنخواہیں',
    salesInvoices: 'انوائسز و تجارتی بل',
    stockLevel: 'موجودہ اسٹاک',
    reorderAlert: 'دوبارہ آرڈر کی وارننگ',
    runPayroll: 'ماہانہ تنخواہیں جاری کریں',

    // Collaboration & Security
    teamPresence: 'آن لائن ٹیم ممبران',
    documentComments: 'تبصرے اور جائزے',
    addComment: 'تبصرہ شامل کریں',
    resolveComment: 'حل شدہ',
    rolePermissions: 'رسائی کنٹرول و کردار',
    auditTrail: 'سیکیورٹی آڈٹ ٹریل',
    encryptionStatus: '256-بٹ سیکیورٹی انکرپشن',
    searchEverything: 'پوری ایپ میں تلاش کریں (Ctrl+K)',
    keyboardShortcuts: 'کی بورڈ شارٹ کٹس',
  }
};
