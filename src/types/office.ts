export type CellFormat = 'text' | 'number' | 'currency' | 'percent';

export interface CellData {
  value?: string | number;
  formula?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
  bg?: string;
  align?: 'left' | 'center' | 'right';
  format?: CellFormat;
}

export interface SheetTab {
  id: string;
  name: string;
  nameUrdu?: string;
  rows: number;
  cols: number;
  cells: Record<string, CellData>;
}

export interface SpreadsheetDoc {
  id: string;
  title: string;
  titleUrdu?: string;
  updatedAt: string;
  activeSheetIndex: number;
  sheets: SheetTab[];
  isDemo?: boolean;
}

export interface OfficeDocument {
  id: string;
  title: string;
  titleUrdu?: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  content: string;
  isDemo?: boolean;
}

export type ColumnType = 'text' | 'number' | 'select' | 'currency' | 'date' | 'boolean';

export interface DatabaseColumn {
  id: string;
  label: string;
  labelUrdu?: string;
  type: ColumnType;
  options?: string[];
}

export interface DatabaseTable {
  id: string;
  name: string;
  nameUrdu?: string;
  description?: string;
  columns: DatabaseColumn[];
  rows: Record<string, any>[];
  isDemo?: boolean;
}

export type TransactionType = 'income' | 'expense' | 'sale' | 'purchase';

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  category: string;
  categoryUrdu?: string;
  amount: number;
  paidAmount?: number;
  customerOrVendor?: string;
  description: string;
  reference: string;
  paymentMethod: string;
  status: 'completed' | 'pending' | 'cleared';
  isDemo?: boolean;
}

export interface CustomerBalance {
  customerName: string;
  totalSales: number;
  totalPaid: number;
  balanceDue: number;
  lastTransactionDate: string;
}

export interface SupplierBalance {
  supplierName: string;
  totalPurchases: number;
  totalPaid: number;
  balancePayable: number;
  lastTransactionDate: string;
}

export type PaperSize = 'A4' | 'Letter' | 'Legal';
export type PageOrientation = 'portrait' | 'landscape';
export type PageMargins = 'normal' | 'narrow' | 'wide';

export interface OfficeDocument {
  id: string;
  title: string;
  titleUrdu?: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  content: string;
  isDemo?: boolean;
  paperSize?: PaperSize;
  orientation?: PageOrientation;
  margins?: PageMargins;
  headerText?: string;
  footerText?: string;
  showPageNumbers?: boolean;
}

// Presentation Models
export type SlideLayout = 'title' | 'bullet' | 'split' | 'metrics' | 'quote' | 'team';
export type SlideTransition = 'fade' | 'slide' | 'zoom' | 'flip';

export interface PresentationSlide {
  id: string;
  title: string;
  titleUrdu?: string;
  subtitle?: string;
  bullets?: string[];
  layout: SlideLayout;
  notes?: string;
  transition?: SlideTransition;
  theme?: string;
  bgGradient?: string;
  stats?: { value: string; label: string }[];
  splitContent?: { left: string; right: string };
  quote?: { text: string; author: string };
}

export interface PresentationDeck {
  id: string;
  title: string;
  titleUrdu?: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  theme: string;
  slides: PresentationSlide[];
  isDemo?: boolean;
}

// PDF Models
export interface PdfAnnotation {
  id: string;
  type: 'highlight' | 'note' | 'stamp' | 'signature';
  page: number;
  x: number;
  y: number;
  text?: string;
  color?: string;
  stampType?: 'APPROVED' | 'CONFIDENTIAL' | 'PAID' | 'URGENT' | 'VERIFIED';
}

export interface PdfDocumentRecord {
  id: string;
  title: string;
  titleUrdu?: string;
  pages: number;
  size: string;
  createdAt: string;
  updatedAt: string;
  annotations: PdfAnnotation[];
  content?: string;
  templateType?: 'invoice' | 'contract' | 'memorandum' | 'report' | 'custom';
}

// Cloud Drive Models
export interface FileVersion {
  version: number;
  date: string;
  author: string;
  size: string;
}

export interface CloudFile {
  id: string;
  name: string;
  type: 'document' | 'spreadsheet' | 'presentation' | 'pdf' | 'backup' | 'other';
  size: string;
  updatedAt: string;
  sharedWith?: string[];
  starred?: boolean;
  version: number;
  versions?: FileVersion[];
  accessRole?: 'Owner' | 'Editor' | 'Viewer';
  isLocalOnly?: boolean;
}

// Business Suite Models
export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  nameUrdu?: string;
  category: string;
  quantity: number;
  minStock: number;
  unitCost: number;
  sellingPrice: number;
  location?: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
}

export interface EmployeeRecord {
  id: string;
  name: string;
  nameUrdu?: string;
  role: string;
  department: string;
  salary: number;
  status: 'active' | 'on-leave' | 'contract';
  joinDate: string;
  email: string;
  phone: string;
}

// Collaboration Models
export interface DocumentComment {
  id: string;
  targetType: 'document' | 'spreadsheet' | 'presentation';
  targetId: string;
  targetTitle: string;
  author: string;
  authorRole: string;
  text: string;
  createdAt: string;
  resolved: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Finance Director' | 'Editor' | 'Auditor' | 'Staff';
  department: string;
  status: 'online' | 'busy' | 'offline';
  lastSeen: string;
}

// Security & Audit Models
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  ip: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface SecurityRole {
  name: string;
  canEditDocs: boolean;
  canEditLedger: boolean;
  canExportData: boolean;
  canManageUsers: boolean;
  canAccessAi: boolean;
}

export interface OfficeSettings {
  language: 'en' | 'ur';
  currency: string;
  businessName: string;
  companyName?: string;
  productName?: string;
  brandTagline?: string;
  brandTheme?: 'red-black' | 'indigo' | 'slate';
  darkMode?: boolean;
  logoUrl?: string;
  logoType?: 'default' | 'custom';
  taxRate: number;
  autoSave: boolean;
  isDemoMode: boolean;
  autoBackupInterval?: 'realtime' | 'hourly' | 'daily';
  defaultPaperSize?: PaperSize;
  userName?: string;
  userEmail?: string;
  userRole?: string;
  userDepartment?: string;
}

export interface FullOfficeData {
  version: string;
  lastSaved: string;
  settings: OfficeSettings;
  documents: OfficeDocument[];
  spreadsheets: SpreadsheetDoc[];
  databases: DatabaseTable[];
  accounting: {
    transactions: Transaction[];
  };
  presentations?: PresentationDeck[];
  pdfDocuments?: PdfDocumentRecord[];
  cloudFiles?: CloudFile[];
  inventory?: InventoryItem[];
  employees?: EmployeeRecord[];
  comments?: DocumentComment[];
  auditLogs?: AuditLogEntry[];
  teamMembers?: TeamMember[];
}

export type ActiveAppView = 
  | 'dashboard' 
  | 'spreadsheet' 
  | 'document' 
  | 'database' 
  | 'accounting' 
  | 'assistant' 
  | 'settings'
  | 'writer'
  | 'sheets'
  | 'presentation'
  | 'pdf'
  | 'cloud'
  | 'business'
  | 'collaboration'
  | 'security';

