import { FullOfficeData } from '../types/office';

// Clean fresh workspace without fictional figures
export function getCleanWorkspace(): FullOfficeData {
  return {
    version: '1.1.0',
    lastSaved: new Date().toISOString(),
    settings: {
      language: 'en',
      currency: 'USD',
      businessName: 'MS TECHNOLOGIES',
      companyName: 'MS TECHNOLOGIES',
      productName: 'ULTIMATE OFFICE',
      brandTagline: 'Enterprise Productivity & AI Office Suite',
      brandTheme: 'red-black',
      darkMode: true,
      logoType: 'default',
      taxRate: 15,
      autoSave: true,
      isDemoMode: false,
      userName: 'Executive Admin',
      userEmail: 'sanaurahman158@gmail.com',
      userRole: 'Administrator',
      userDepartment: 'Executive Operations',
    },
    documents: [
      {
        id: `doc-${Date.now()}`,
        title: 'Welcome to ULTIMATE OFFICE',
        titleUrdu: 'الٹیمیٹ آفس میں خوش آمدید',
        author: 'Administrator',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDemo: false,
        content: `<h1>Welcome to ULTIMATE OFFICE</h1><p>This is your clean, private workspace. All data you create in Spreadsheets, Documents, Databases, and Accounting is saved persistently to this server and your local browser storage.</p><p>Use the navigation tabs above to create new documents, spreadsheets, data tables, and financial entries for your real operations.</p>`,
      }
    ],
    spreadsheets: [
      {
        id: `sheet-${Date.now()}`,
        title: 'Master Workbook',
        titleUrdu: 'مین ورک بک',
        updatedAt: new Date().toISOString(),
        activeSheetIndex: 0,
        isDemo: false,
        sheets: [
          {
            id: 'tab-1',
            name: 'Sheet 1',
            rows: 25,
            cols: 10,
            cells: {
              'A1': { value: 'Item / Account', bold: true, bg: '#1e293b', color: '#ffffff', align: 'left', format: 'text' },
              'B1': { value: 'Quantity', bold: true, bg: '#1e293b', color: '#ffffff', align: 'right', format: 'text' },
              'C1': { value: 'Rate', bold: true, bg: '#1e293b', color: '#ffffff', align: 'right', format: 'text' },
              'D1': { value: 'Total', bold: true, bg: '#0f172a', color: '#38bdf8', align: 'right', format: 'text' },
            }
          }
        ]
      }
    ],
    databases: [
      {
        id: 'db-clients',
        name: 'Clients & Accounts',
        nameUrdu: 'گاہک اور کھاتے',
        description: 'Customer contact directory, commercial status, and contractual valuation',
        isDemo: false,
        columns: [
          { id: 'name', label: 'Company / Client Name', labelUrdu: 'کمپنی کا نام', type: 'text' },
          { id: 'contact', label: 'Primary Contact', labelUrdu: 'رابطہ کار', type: 'text' },
          { id: 'phone', label: 'Phone / Mobile', labelUrdu: 'فون نمبر', type: 'text' },
          { id: 'email', label: 'Email Address', labelUrdu: 'ای میل', type: 'text' },
          { id: 'status', label: 'Status', labelUrdu: 'حیثیت', type: 'select', options: ['Active', 'Lead', 'Pending', 'Contract Signed'] },
          { id: 'value', label: 'Account Value', labelUrdu: 'کھاتہ مالیت', type: 'currency' }
        ],
        rows: []
      }
    ],
    accounting: {
      transactions: []
    },
    presentations: [
      {
        id: `deck-${Date.now()}`,
        title: 'Enterprise Keynote 2026',
        titleUrdu: 'کارپوریٹ پریزنٹیشن 2026',
        author: 'MS TECHNOLOGIES',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        theme: 'red-black',
        slides: [
          {
            id: 'slide-1',
            title: 'ULTIMATE OFFICE Ecosystem',
            titleUrdu: 'الٹیمیٹ آفس کا ایکو سسٹم',
            subtitle: 'AI-Powered Productivity Beyond Traditional Office Suites',
            layout: 'title',
            notes: 'Welcome stakeholders and introduce our unified enterprise vision.',
            transition: 'fade',
            theme: 'red-black'
          },
          {
            id: 'slide-2',
            title: 'Strategic Value Pillars',
            titleUrdu: 'اسٹریٹجک ستون',
            subtitle: 'Real-time sync, unified documents, intelligent calculation',
            layout: 'bullet',
            bullets: [
              'Unified word processing, spreadsheets, and presentation decks',
              'Deep Gemini 3.8 Flash AI integration in Urdu and English',
              'Local-first persistent sync with zero data loss guarantee',
              'Integrated commercial inventory, payroll, and financial ledger'
            ],
            notes: 'Highlight how all modules communicate with a shared persistent database.',
            transition: 'slide'
          }
        ]
      }
    ],
    pdfDocuments: [],
    cloudFiles: [
      {
        id: 'file-doc-1',
        name: 'Welcome to ULTIMATE OFFICE.docx',
        type: 'document',
        size: '14.2 KB',
        updatedAt: new Date().toISOString(),
        starred: true,
        version: 1,
        accessRole: 'Owner'
      },
      {
        id: 'file-sheet-1',
        name: 'Master Workbook.xlsx',
        type: 'spreadsheet',
        size: '22.8 KB',
        updatedAt: new Date().toISOString(),
        starred: false,
        version: 1,
        accessRole: 'Owner'
      }
    ],
    inventory: [],
    employees: [],
    comments: [],
    auditLogs: [
      {
        id: 'log-init',
        timestamp: new Date().toISOString(),
        user: 'System Admin',
        action: 'Workspace Initialized Cleanly',
        module: 'Security & Core',
        ip: '127.0.0.1',
        severity: 'info'
      }
    ],
    teamMembers: [
      {
        id: 'user-admin',
        name: 'Executive Administrator',
        email: 'admin@mstechnologies.internal',
        role: 'Admin',
        department: 'Executive Management',
        status: 'online',
        lastSeen: 'Just now'
      }
    ]
  };
}

// Illustrative demo sample records clearly tagged
export function getDemoData(): FullOfficeData {
  return {
    version: '1.2.0',
    lastSaved: new Date().toISOString(),
    settings: {
      language: 'en',
      currency: 'USD',
      businessName: 'MS TECHNOLOGIES',
      companyName: 'MS TECHNOLOGIES',
      productName: 'ULTIMATE OFFICE',
      brandTagline: 'Enterprise Productivity & AI Office Suite',
      brandTheme: 'red-black',
      darkMode: true,
      logoType: 'default',
      taxRate: 15,
      autoSave: true,
      isDemoMode: true,
      userName: 'Executive Admin',
      userEmail: 'sanaurahman158@gmail.com',
      userRole: 'Administrator',
      userDepartment: 'Executive Operations',
    },
    documents: [
      {
        id: 'doc-demo-1',
        title: '[Sample] Annual Strategic Plan 2026',
        titleUrdu: '[نمائشی] سالانہ اسٹریٹجک منصوبہ 2026',
        author: 'ULTIMATE OFFICE Executive Team',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDemo: true,
        paperSize: 'A4',
        orientation: 'portrait',
        margins: 'normal',
        headerText: 'MS TECHNOLOGIES · CONFIDENTIAL',
        footerText: 'ULTIMATE OFFICE Suite · Page 1',
        showPageNumbers: true,
        content: `<h1>[Sample Document] Annual Strategic Plan</h1><p><em>Notice: This document contains illustrative sample text for application demonstration purposes.</em></p><p><strong>ULTIMATE OFFICE Suite</strong> is established to streamline operational management, financial accounting, structured database intelligence, and executive communications.</p><h2>1. Primary Objectives</h2><p>In accordance with organizational roadmaps, our core milestones focus on fiscal prudence, multi-currency accounting, and rapid cross-border document delivery.</p><ul><li>Expand customer acquisition rate by 24% year-over-year.</li><li>Deploy automated real-time financial reconciliation ledger.</li><li>Enable full bilingual English and Urdu administrative operations.</li></ul><blockquote>"Precision in accounting and clarity in documentation establish institutional resilience."</blockquote>`,
      },
      {
        id: 'doc-demo-2',
        title: '[Sample] Quarterly Audit Memorandum',
        titleUrdu: '[نمائشی] سہ ماہی آڈٹ میمورنڈم',
        author: 'Finance & Compliance Dept',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        isDemo: true,
        paperSize: 'A4',
        orientation: 'portrait',
        margins: 'normal',
        headerText: 'INTERNAL AUDIT REPORT · Q3',
        footerText: 'MS TECHNOLOGIES FINANCIAL REVIEW',
        showPageNumbers: true,
        content: `<h1>[Sample Document] Quarterly Audit Memorandum</h1><p><em>Notice: Illustrative demo memorandum for testing the Word-like processor.</em></p><p>This document certifies the review of operating expenses, vendor accounts, and invoice disbursements for Q3.</p>`,
      }
    ],
    spreadsheets: [
      {
        id: 'sheet-demo-1',
        title: '[Sample] Financial Budget & Revenue',
        titleUrdu: '[نمائشی] مالیاتی بجٹ اور آمدنی',
        updatedAt: new Date().toISOString(),
        activeSheetIndex: 0,
        isDemo: true,
        sheets: [
          {
            id: 'tab-1',
            name: 'Q1 Revenue',
            nameUrdu: 'پہلی سہ ماہی کی آمدنی',
            rows: 25,
            cols: 10,
            cells: {
              'A1': { value: 'Revenue Stream (Sample)', bold: true, bg: '#1e293b', color: '#ffffff', align: 'left', format: 'text' },
              'B1': { value: 'Jan 2026', bold: true, bg: '#1e293b', color: '#ffffff', align: 'right', format: 'text' },
              'C1': { value: 'Feb 2026', bold: true, bg: '#1e293b', color: '#ffffff', align: 'right', format: 'text' },
              'D1': { value: 'Mar 2026', bold: true, bg: '#1e293b', color: '#ffffff', align: 'right', format: 'text' },
              'E1': { value: 'Total Q1', bold: true, bg: '#0f172a', color: '#38bdf8', align: 'right', format: 'text' },
              
              'A2': { value: 'Software Licenses', bold: false, align: 'left', format: 'text' },
              'B2': { value: 45000, align: 'right', format: 'currency' },
              'C2': { value: 52000, align: 'right', format: 'currency' },
              'D2': { value: 61000, align: 'right', format: 'currency' },
              'E2': { formula: '=SUM(B2:D2)', align: 'right', bold: true, format: 'currency' },

              'A3': { value: 'Cloud Subscriptions', bold: false, align: 'left', format: 'text' },
              'B3': { value: 28000, align: 'right', format: 'currency' },
              'C3': { value: 31000, align: 'right', format: 'currency' },
              'D3': { value: 34500, align: 'right', format: 'currency' },
              'E3': { formula: '=SUM(B3:D3)', align: 'right', bold: true, format: 'currency' },

              'A4': { value: 'Consulting & Services', bold: false, align: 'left', format: 'text' },
              'B4': { value: 14500, align: 'right', format: 'currency' },
              'C4': { value: 16200, align: 'right', format: 'currency' },
              'D4': { value: 19000, align: 'right', format: 'currency' },
              'E4': { formula: '=SUM(B4:D4)', align: 'right', bold: true, format: 'currency' },

              'A5': { value: 'Gross Total', bold: true, bg: '#f1f5f9', align: 'left', format: 'text' },
              'B5': { formula: '=SUM(B2:B4)', bold: true, bg: '#f1f5f9', align: 'right', format: 'currency' },
              'C5': { formula: '=SUM(C2:C4)', bold: true, bg: '#f1f5f9', align: 'right', format: 'currency' },
              'D5': { formula: '=SUM(D2:D4)', bold: true, bg: '#f1f5f9', align: 'right', format: 'currency' },
              'E5': { formula: '=SUM(E2:E4)', bold: true, bg: '#e0f2fe', color: '#0369a1', align: 'right', format: 'currency' },
            }
          }
        ]
      }
    ],
    databases: [
      {
        id: 'db-clients',
        name: 'Clients & Accounts',
        nameUrdu: 'گاہک اور کھاتے',
        description: 'Customer contact directory, commercial status, and contractual valuation',
        isDemo: true,
        columns: [
          { id: 'name', label: 'Company / Client Name', labelUrdu: 'کمپنی کا نام', type: 'text' },
          { id: 'contact', label: 'Primary Contact', labelUrdu: 'رابطہ کار', type: 'text' },
          { id: 'email', label: 'Email Address', labelUrdu: 'ای میل', type: 'text' },
          { id: 'status', label: 'Status', labelUrdu: 'حیثیت', type: 'select', options: ['Active', 'Lead', 'Pending', 'Contract Signed'] },
          { id: 'value', label: 'Annual Value', labelUrdu: 'سالانہ مالیت', type: 'currency' },
          { id: 'joined', label: 'Onboard Date', labelUrdu: 'شامل ہونے کی تاریخ', type: 'date' }
        ],
        rows: [
          { id: 'row-1', name: 'Al-Hasan Trading LLC [Sample]', contact: 'Hasan Raza', email: 'hasan@example.com', status: 'Active', value: 85000, joined: '2025-04-12' },
          { id: 'row-2', name: 'Global Logistics Hub [Sample]', contact: 'Sarah Jenkins', email: 'sarah@example.com', status: 'Active', value: 142000, joined: '2025-06-18' },
          { id: 'row-3', name: 'Crescent Matrix Tech [Sample]', contact: 'Usman Tariq', email: 'usman@example.org', status: 'Contract Signed', value: 96000, joined: '2025-09-05' },
        ]
      },
      {
        id: 'db-inventory',
        name: 'Inventory & Assets',
        nameUrdu: 'اسٹاک اور اثاثے',
        description: 'Office hardware, server equipment, and company property catalog',
        isDemo: true,
        columns: [
          { id: 'sku', label: 'Asset Code', labelUrdu: 'اثاثہ کوڈ', type: 'text' },
          { id: 'item', label: 'Item Description', labelUrdu: 'تفصیل اشیاء', type: 'text' },
          { id: 'category', label: 'Category', labelUrdu: 'کیٹیگری', type: 'select', options: ['Hardware', 'Furniture', 'Networking', 'Software Licenses'] },
          { id: 'qty', label: 'Quantity', labelUrdu: 'تعداد', type: 'number' },
          { id: 'unitPrice', label: 'Unit Cost', labelUrdu: 'فی یونٹ لاگت', type: 'currency' },
          { id: 'location', label: 'Storage / Room', labelUrdu: 'مقام', type: 'text' }
        ],
        rows: [
          { id: 'inv-1', sku: 'HW-M3-01', item: 'Workstation Laptops', category: 'Hardware', qty: 12, unitPrice: 2400, location: 'Floor 3' },
          { id: 'inv-2', sku: 'NET-SW-48', item: 'Network Switch 48-Port', category: 'Networking', qty: 3, unitPrice: 3200, location: 'Server Room' },
        ]
      }
    ],
    accounting: {
      transactions: [
        { 
          id: 'tx-demo-1', 
          date: '2026-03-01', 
          type: 'sale', 
          category: 'Platform Retainer', 
          categoryUrdu: 'گاہک کی پیشگی فیس', 
          amount: 24500, 
          paidAmount: 24500,
          customerOrVendor: 'Al-Hasan Trading LLC',
          description: '[Sample Sale] Monthly platform retainer', 
          reference: 'INV-DEMO-01', 
          paymentMethod: 'Bank Wire', 
          status: 'completed',
          isDemo: true,
        },
        { 
          id: 'tx-demo-2', 
          date: '2026-03-03', 
          type: 'expense', 
          category: 'Payroll & Salaries', 
          categoryUrdu: 'تنخواہیں اور مشاہرہ', 
          amount: 18000, 
          paidAmount: 18000,
          customerOrVendor: 'Core Staff',
          description: '[Sample Expense] Staff salary disbursement', 
          reference: 'PAY-DEMO-01', 
          paymentMethod: 'Bank Direct', 
          status: 'completed',
          isDemo: true,
        },
        { 
          id: 'tx-demo-3', 
          date: '2026-03-05', 
          type: 'sale', 
          category: 'Enterprise License', 
          categoryUrdu: 'لائسنس فیس', 
          amount: 32000, 
          paidAmount: 20000,
          customerOrVendor: 'Global Logistics Hub',
          description: '[Sample Sale] Enterprise multi-seat license', 
          reference: 'INV-DEMO-02', 
          paymentMethod: 'Bank Wire', 
          status: 'completed',
          isDemo: true,
        },
        { 
          id: 'tx-demo-4', 
          date: '2026-03-08', 
          type: 'purchase', 
          category: 'Equipment & Hardware', 
          categoryUrdu: 'سامان اور آلات', 
          amount: 5400, 
          paidAmount: 5400,
          customerOrVendor: 'Dell Tech Supplier',
          description: '[Sample Purchase] Server upgrade components', 
          reference: 'PO-DEMO-99', 
          paymentMethod: 'Corporate Card', 
          status: 'completed',
          isDemo: true,
        }
      ]
    },
    presentations: [
      {
        id: 'deck-demo-1',
        title: '[Sample] MS TECHNOLOGIES Ecosystem Pitch',
        titleUrdu: '[نمائشی] ایم ایس ٹیکنالوجیز کمپنی تعارف',
        author: 'MS TECHNOLOGIES Executive Board',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        theme: 'red-black',
        isDemo: true,
        slides: [
          {
            id: 'slide-demo-1',
            title: 'ULTIMATE OFFICE',
            titleUrdu: 'الٹیمیٹ آفس',
            subtitle: 'The Next-Generation AI-Powered Enterprise Productivity Suite',
            layout: 'title',
            notes: 'Open keynote by articulating the transition beyond legacy desktop software.',
            transition: 'fade',
            theme: 'red-black'
          },
          {
            id: 'slide-demo-2',
            title: 'Enterprise Architecture',
            titleUrdu: 'کارپوریٹ اسٹرکچر',
            subtitle: '10 High-Performance Integrated Office Modules',
            layout: 'bullet',
            bullets: [
              'Ultimate Writer: Rich typography, page layouts, headers, DOCX/PDF export',
              'Ultimate Sheets: Advanced formulas, charts, aggregations, XLSX processing',
              'Ultimate Presentation: Slide designer, animations, Gemini AI generator',
              'Ultimate Cloud & Business: Live ledger, inventory, payroll, and encrypted files'
            ],
            notes: 'Highlight our competitive speed, local persistence, and offline readiness.',
            transition: 'slide'
          },
          {
            id: 'slide-demo-3',
            title: 'Q1 Key Performance Metrics',
            titleUrdu: 'پہلی سہ ماہی کے اہم اشاریے',
            subtitle: 'Demonstrated corporate milestones and growth',
            layout: 'metrics',
            stats: [
              { value: '$124,500', label: 'Q1 Revenue' },
              { value: '99.98%', label: 'Cloud Uptime' },
              { value: '4.9 / 5', label: 'User Satisfaction' },
              { value: '1,420+', label: 'Documents Processed' }
            ],
            notes: 'Present these metrics with high energy to emphasize growth trajectory.',
            transition: 'zoom'
          }
        ]
      }
    ],
    pdfDocuments: [
      {
        id: 'pdf-sample-1',
        title: '[Sample] Corporate Services Agreement.pdf',
        titleUrdu: '[نمائشی] کارپوریٹ سروسز معاہدہ',
        pages: 3,
        size: '184 KB',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        templateType: 'contract',
        annotations: [
          {
            id: 'anno-1',
            type: 'stamp',
            stampType: 'APPROVED',
            page: 1,
            x: 75,
            y: 15,
            color: '#dc2626'
          }
        ]
      }
    ],
    cloudFiles: [
      {
        id: 'cfile-1',
        name: '[Sample] Annual Strategic Plan 2026.docx',
        type: 'document',
        size: '34.8 KB',
        updatedAt: new Date().toISOString(),
        starred: true,
        version: 3,
        accessRole: 'Owner',
        versions: [
          { version: 3, date: 'Today, 11:20 AM', author: 'Executive Admin', size: '34.8 KB' },
          { version: 2, date: 'Yesterday, 04:15 PM', author: 'Strategy Lead', size: '32.1 KB' },
          { version: 1, date: '3 days ago', author: 'Executive Admin', size: '28.0 KB' }
        ]
      },
      {
        id: 'cfile-2',
        name: '[Sample] Financial Budget & Revenue.xlsx',
        type: 'spreadsheet',
        size: '48.2 KB',
        updatedAt: new Date().toISOString(),
        starred: true,
        version: 2,
        accessRole: 'Owner'
      },
      {
        id: 'cfile-3',
        name: '[Sample] MS TECHNOLOGIES Ecosystem Pitch.pptx',
        type: 'presentation',
        size: '1.2 MB',
        updatedAt: new Date().toISOString(),
        starred: false,
        version: 1,
        accessRole: 'Owner'
      },
      {
        id: 'cfile-4',
        name: '[Sample] Corporate Services Agreement.pdf',
        type: 'pdf',
        size: '184 KB',
        updatedAt: new Date().toISOString(),
        starred: false,
        version: 1,
        accessRole: 'Viewer'
      }
    ],
    inventory: [
      {
        id: 'inv-item-1',
        sku: 'MS-HW-01',
        name: 'Workstation Laptops Core i7',
        nameUrdu: 'ورک اسٹیشن لیپ ٹاپ کور آئی سیون',
        category: 'Hardware',
        quantity: 18,
        minStock: 5,
        unitCost: 1200,
        sellingPrice: 1550,
        location: 'Warehouse Floor 2',
        status: 'in-stock'
      },
      {
        id: 'inv-item-2',
        sku: 'MS-NET-04',
        name: 'Gigabit Managed Switches 48P',
        nameUrdu: 'گیگابٹ سوئچ 48 پورٹ',
        category: 'Networking',
        quantity: 4,
        minStock: 6,
        unitCost: 450,
        sellingPrice: 620,
        location: 'Server Room Rack A',
        status: 'low-stock'
      },
      {
        id: 'inv-item-3',
        sku: 'MS-SW-LIC',
        name: 'ULTIMATE OFFICE Enterprise Key Pack',
        nameUrdu: 'الٹیمیٹ آفس لائسنس کیز',
        category: 'Software Licenses',
        quantity: 120,
        minStock: 25,
        unitCost: 80,
        sellingPrice: 150,
        location: 'Digital Cloud Vault',
        status: 'in-stock'
      }
    ],
    employees: [
      {
        id: 'emp-1',
        name: 'Tariq Mansoor',
        nameUrdu: 'طارق منصور',
        role: 'Chief Technology Officer',
        department: 'Engineering & Innovation',
        salary: 12500,
        status: 'active',
        joinDate: '2023-01-15',
        email: 'tariq.m@mstechnologies.internal',
        phone: '+92 300 1234567'
      },
      {
        id: 'emp-2',
        name: 'Ayesha Siddiqui',
        nameUrdu: 'عائشہ صدیقی',
        role: 'Director of Finance & Accounting',
        department: 'Finance & Accounts',
        salary: 11000,
        status: 'active',
        joinDate: '2023-04-10',
        email: 'ayesha.s@mstechnologies.internal',
        phone: '+92 321 7654321'
      },
      {
        id: 'emp-3',
        name: 'Farhan Khalid',
        nameUrdu: 'فرحان خالد',
        role: 'Lead Cloud Architect',
        department: 'Infrastructure',
        salary: 9500,
        status: 'active',
        joinDate: '2024-02-01',
        email: 'farhan.k@mstechnologies.internal',
        phone: '+92 333 9988776'
      }
    ],
    comments: [
      {
        id: 'comment-1',
        targetType: 'document',
        targetId: 'doc-demo-1',
        targetTitle: '[Sample] Annual Strategic Plan 2026',
        author: 'Ayesha Siddiqui',
        authorRole: 'Finance Director',
        text: 'Please review Section 1.3 to confirm Q2 projected margins align with revised tax withholding.',
        createdAt: 'Yesterday, 3:45 PM',
        resolved: false
      },
      {
        id: 'comment-2',
        targetType: 'spreadsheet',
        targetId: 'sheet-demo-1',
        targetTitle: '[Sample] Financial Budget & Revenue',
        author: 'Tariq Mansoor',
        authorRole: 'CTO',
        text: 'Software Licenses revenue row formula has been verified for March 2026 calculations.',
        createdAt: '2 days ago',
        resolved: true
      }
    ],
    auditLogs: [
      {
        id: 'log-1',
        timestamp: new Date().toISOString(),
        user: 'Admin (MS TECHNOLOGIES)',
        action: 'System Security Integrity Verified (AES-256 Active)',
        module: 'Security & Compliance',
        ip: '192.168.1.100',
        severity: 'info'
      },
      {
        id: 'log-2',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        user: 'Ayesha Siddiqui',
        action: 'Financial Ledger Transaction Reconciled ($24,500)',
        module: 'Accounting & Hisab Kitab',
        ip: '192.168.1.104',
        severity: 'info'
      },
      {
        id: 'log-3',
        timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
        user: 'Tariq Mansoor',
        action: 'Presentation Deck Exported to PPTX Format',
        module: 'Ultimate Presentation',
        ip: '192.168.1.108',
        severity: 'info'
      }
    ],
    teamMembers: [
      {
        id: 'tm-1',
        name: 'Executive Administrator',
        email: 'admin@mstechnologies.internal',
        role: 'Admin',
        department: 'Executive Management',
        status: 'online',
        lastSeen: 'Active now'
      },
      {
        id: 'tm-2',
        name: 'Ayesha Siddiqui',
        email: 'ayesha.s@mstechnologies.internal',
        role: 'Finance Director',
        department: 'Finance & Accounts',
        status: 'online',
        lastSeen: '5m ago'
      },
      {
        id: 'tm-3',
        name: 'Tariq Mansoor',
        email: 'tariq.m@mstechnologies.internal',
        role: 'Editor',
        department: 'Engineering & Innovation',
        status: 'busy',
        lastSeen: '12m ago'
      },
      {
        id: 'tm-4',
        name: 'External Audit Officer',
        email: 'auditor@compliance.internal',
        role: 'Auditor',
        department: 'Risk & Compliance',
        status: 'offline',
        lastSeen: 'Yesterday'
      }
    ]
  };
}

