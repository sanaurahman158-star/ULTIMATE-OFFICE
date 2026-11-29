import React, { useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Database,
  Calculator,
  TrendingUp,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  ShieldCheck,
  StickyNote,
  Users,
  Sparkles,
  Palette,
  Layers,
  Cloud,
  FileCheck,
  Send,
  ChevronRight,
  UserCheck,
  Settings
} from 'lucide-react';
import { ActiveAppView, FullOfficeData } from '../types/office';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface DashboardOverviewProps {
  data: FullOfficeData;
  setData: React.Dispatch<React.SetStateAction<FullOfficeData>>;
  setActiveView: (view: ActiveAppView) => void;
  language: Language;
  onOpenDocument: (docId: string) => void;
  onOpenSpreadsheet: (sheetId: string) => void;
  onCreateDocument: () => void;
  onCreateSpreadsheet: () => void;
  onOpenLogoManagement?: () => void;
  onOpenSettings?: (tab?: 'general' | 'profile' | 'branding' | 'data') => void;
  onOpenAiDrawer?: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  data,
  setActiveView,
  language,
  onOpenDocument,
  onOpenSpreadsheet,
  onCreateDocument,
  onCreateSpreadsheet,
  onOpenLogoManagement,
  onOpenSettings,
  onOpenAiDrawer,
}) => {
  const t = translations[language];
  const [scratchpadText, setScratchpadText] = useState(() => {
    return localStorage.getItem('uo_scratchpad') ||
      '• Review quarterly operational targets\n• Prepare customer invoices & verify receivables\n• Save documents and spreadsheets';
  });
  const [quickAiInput, setQuickAiInput] = useState('');

  const handleScratchpadChange = (val: string) => {
    setScratchpadText(val);
    localStorage.setItem('uo_scratchpad', val);
  };

  // Financial calculations
  const transactions = data.accounting.transactions || [];
  const totalInflows = transactions
    .filter(tx => tx.type === 'income' || tx.type === 'sale')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const totalOutflows = transactions
    .filter(tx => tx.type === 'expense' || tx.type === 'purchase')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const netProfit = totalInflows - totalOutflows;
  const profitMargin = totalInflows > 0 ? ((netProfit / totalInflows) * 100).toFixed(1) : '0.0';

  const currencySymbols: Record<string, string> = {
    USD: '$',
    PKR: '₨ ',
    EUR: '€',
    GBP: '£',
    AED: 'AED ',
    SAR: 'SAR ',
  };
  const sym = currencySymbols[data.settings.currency] || '$';
  const totalDbRecords = data.databases.reduce((sum, db) => sum + (db.rows?.length || 0), 0);
  const companyName = data.settings.companyName || 'MS TECHNOLOGIES';
  const productName = data.settings.productName || 'ULTIMATE OFFICE';
  const userName = data.settings.userName || 'Executive Admin';
  const userEmail = data.settings.userEmail || 'sanaurahman158@gmail.com';
  const userRole = data.settings.userRole || 'Administrator';

  const handleQuickAiLaunch = (promptText?: string) => {
    const query = (promptText ?? quickAiInput).trim();
    if (query) {
      sessionStorage.setItem('uo_pending_ai_prompt', query);
      setQuickAiInput('');
    }
    setActiveView('assistant');
  };

  const ecosystemModules: {
    id: ActiveAppView;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    count: string;
    highlight?: boolean;
  }[] = [
    { id: 'writer', label: 'Ultimate Writer', desc: 'DOCX & Page Layouts', icon: FileText, count: `${data.documents.length} Docs` },
    { id: 'sheets', label: 'Ultimate Sheets', desc: 'XLSX & Data Analytics', icon: FileSpreadsheet, count: `${data.spreadsheets.length} Sheets` },
    { id: 'assistant', label: 'Ultimate AI', desc: 'Gemini & Search Grounding', icon: Sparkles, count: 'AI Engine', highlight: true },
    { id: 'presentation', label: 'Presentation', desc: 'Slide Decks & F5 Mode', icon: Layers, count: `${data.presentations?.length || 0} Decks` },
    { id: 'pdf', label: 'PDF Studio', desc: 'Stamps & Annotations', icon: FileCheck, count: `${data.pdfDocuments?.length || 0} PDFs` },
    { id: 'business', label: 'Business ERP', desc: 'Ledger, Stock & Payroll', icon: Calculator, count: `${transactions.length} Tx` },
    { id: 'database', label: 'Databases', desc: 'Relational Tables', icon: Database, count: `${data.databases.length} Tables` },
    { id: 'cloud', label: 'Cloud Drive', desc: 'Vault & Version History', icon: Cloud, count: `${data.cloudFiles?.length || 0} Files` },
    { id: 'collaboration', label: 'Collaboration', desc: 'Team Reviews & Chat', icon: Users, count: `${data.teamMembers?.length || 0} Members` },
    { id: 'security', label: 'Security', desc: 'RBAC & Audit Logs', icon: ShieldCheck, count: 'AES-256' },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* 1. Premium Dark Red & Black AI Command Hero */}
      <section className="uo-hero-mesh uo-animate-in rounded-2xl border border-red-900/35 p-6 sm:p-7 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] relative overflow-hidden">
        {/* Top subtle neon beam */}
        <div className="pointer-events-none absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-red-500/70 to-transparent" />

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <button
              onClick={onOpenLogoManagement}
              title="Click to customize Company Logo & Branding"
              className="group relative p-1.5 bg-zinc-950 rounded-2xl border border-red-500/30 shadow-[0_0_24px_-6px_rgba(220,38,38,0.55)] shrink-0 hover:scale-105 transition-transform duration-200"
            >
              <AppLogo
                size="lg"
                logoUrl={data.settings.logoUrl}
                companyName={companyName}
                productName={productName}
              />
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                <Palette className="w-3 h-3" />
              </span>
            </button>

            <div className="min-w-0">
              {/* Clean unboxed metadata */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-1.5">
                <span className="font-semibold text-red-400">{companyName}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {new Date().toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-US', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <span aria-hidden="true">·</span>
                <span>{data.settings.isDemoMode ? 'Sample Mode' : 'Live Workspace'}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight text-balance">
                {language === 'ur'
                  ? `خوش آمدید، ${productName}`
                  : `Welcome to ${productName}`}
              </h2>

              <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
                {data.settings.brandTagline || t.appTagline}
              </p>
            </div>
          </div>

          {/* Primary Action & Quick Creation Row */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setActiveView('assistant')}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-red-700 via-red-600 to-red-700 hover:from-red-600 hover:to-red-500 rounded-xl border border-red-400/50 uo-neon-glow transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.aiAssistant}</span>
            </button>

            <button
              onClick={onCreateDocument}
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white bg-zinc-900/90 hover:bg-zinc-800 border border-white/[0.1] hover:border-red-500/40 rounded-xl transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-red-400" />
              <span>{t.newDocument}</span>
            </button>

            <button
              onClick={onCreateSpreadsheet}
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white bg-zinc-900/90 hover:bg-zinc-800 border border-white/[0.1] hover:border-red-500/40 rounded-xl transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-red-400" />
              <span>{t.newSpreadsheet}</span>
            </button>

            <button
              onClick={() => setActiveView('business')}
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white bg-zinc-900/90 hover:bg-zinc-800 border border-white/[0.1] hover:border-red-500/40 rounded-xl transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-red-400" />
              <span>{t.newTransaction}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Modern Animated KPI Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveView('business')}
          style={{ animationDelay: '40ms' }}
          className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5 cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
            <span className="font-medium">{t.totalRevenue}</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-950/60 border border-emerald-500/25 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-display font-bold font-mono-tabular text-white">
            {sym}{totalInflows.toLocaleString()}
          </div>
          <div className="text-xs text-zinc-400 mt-2">
            {transactions.filter(tx => tx.type === 'income' || tx.type === 'sale').length} inflows recorded
          </div>
        </div>

        <div
          onClick={() => setActiveView('business')}
          style={{ animationDelay: '90ms' }}
          className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5 cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
            <span className="font-medium">{t.totalExpenses}</span>
            <div className="w-8 h-8 rounded-lg bg-red-950/70 border border-red-500/30 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-display font-bold font-mono-tabular text-white">
            {sym}{totalOutflows.toLocaleString()}
          </div>
          <div className="text-xs text-zinc-400 mt-2">
            {transactions.filter(tx => tx.type === 'expense' || tx.type === 'purchase').length} expenses &amp; purchases
          </div>
        </div>

        <div
          onClick={() => setActiveView('business')}
          style={{ animationDelay: '140ms' }}
          className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5 cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
            <span className="font-medium">{t.netProfit}</span>
            <div className="w-8 h-8 rounded-lg bg-red-950/60 border border-red-500/30 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-display font-bold font-mono-tabular ${netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {sym}{netProfit.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-2">
            <span>{t.profitMargin}:</span>
            <span className="font-mono-tabular font-semibold text-zinc-200">{profitMargin}%</span>
          </div>
        </div>

        <div
          onClick={() => setActiveView('database')}
          style={{ animationDelay: '190ms' }}
          className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5 cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
            <span className="font-medium">{t.databases}</span>
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-white/[0.1] group-hover:border-red-500/40 flex items-center justify-center text-red-400 group-hover:scale-110 transition-all">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-display font-bold font-mono-tabular text-white">
            {totalDbRecords}
          </div>
          <div className="text-xs text-zinc-400 mt-2">
            Across {data.databases.length} structured tables
          </div>
        </div>
      </section>

      {/* 3. Featured Interactive Sections: AI Assistant, Documents & Spreadsheets */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* AI Assistant Command Spotlight */}
        <div
          style={{ animationDelay: '230ms' }}
          className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5 flex flex-col justify-between border-red-900/40 bg-gradient-to-b from-[#16080b] via-[#0d0d12] to-[#09090d]"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 uo-neon-glow">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-display font-bold text-white">{t.aiAssistant}</h3>
                  <div className="text-[11px] text-zinc-400">Gemini 3.8 Flash · Bilingual</div>
                </div>
              </div>
              {onOpenAiDrawer && (
                <button
                  onClick={onOpenAiDrawer}
                  className="text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
                >
                  Open Drawer
                </button>
              )}
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              {language === 'ur'
                ? 'دستاویزات لکھیں، ایکسل شیٹس کا تجزیہ کریں، یا اردو اور انگریزی میں فوری کاروباری رہنمائی حاصل کریں۔'
                : 'Draft executive documents, audit spreadsheet formulas, and get bilingual Urdu & English advisory.'}
            </p>

            {/* Quick Prompt Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleQuickAiLaunch();
              }}
              className="flex items-center gap-2 mb-4"
            >
              <input
                type="text"
                value={quickAiInput}
                onChange={(e) => setQuickAiInput(e.target.value)}
                placeholder={language === 'ur' ? 'یہاں سوال پوچھیں...' : 'Ask AI anything in English or Urdu...'}
                className="flex-1 px-3 py-2 text-xs bg-black/60 border border-white/[0.1] focus:border-red-500 rounded-xl text-white placeholder-zinc-500 focus:outline-hidden"
              />
              <button
                type="submit"
                aria-label="Send prompt to AI Assistant"
                className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors shadow-sm shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/[0.07]">
            {[
              {
                label: language === 'ur' ? 'اسپریڈ شیٹ کا تجزیہ کریں' : 'Analyze Active Spreadsheet',
                prompt: 'Analyze the active spreadsheet workbook, verify formulas, and summarize totals.',
              },
              {
                label: language === 'ur' ? 'کارپوریٹ میمو تیار کریں' : 'Draft Executive Memorandum',
                prompt: 'Draft a formal executive corporate memorandum for quarterly operations.',
              },
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickAiLaunch(item.prompt)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-zinc-300 hover:text-white bg-white/[0.03] hover:bg-red-950/40 border border-white/[0.06] hover:border-red-500/35 transition-all group"
              >
                <span className="truncate">{item.label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-red-400 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Documents Section Card */}
        <div
          style={{ animationDelay: '280ms' }}
          className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-zinc-900 border border-white/[0.1] flex items-center justify-center text-red-400">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-display font-bold text-white">{t.documents}</h3>
                  <div className="text-[11px] text-zinc-400">{data.documents.length} saved files</div>
                </div>
              </div>
              <button
                onClick={onCreateDocument}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600/90 hover:bg-red-600 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.create}</span>
              </button>
            </div>

            {data.documents.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                No documents yet. Create your first document to begin writing.
              </div>
            ) : (
              <div className="space-y-2">
                {data.documents.slice(0, 4).map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      onOpenDocument(doc.id);
                      setActiveView('writer');
                    }}
                    className="w-full text-left flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] hover:border-red-500/35 transition-all group"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-semibold text-zinc-200 group-hover:text-white truncate">
                        {language === 'ur' && doc.titleUrdu ? doc.titleUrdu : doc.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                        {doc.author} · {new Date(doc.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-red-400 shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView('writer')}
            className="mt-4 pt-3 border-t border-white/[0.07] w-full text-xs font-semibold text-zinc-400 hover:text-red-400 flex items-center justify-between transition-colors"
          >
            <span>Open Ultimate Writer</span>
            <span>→</span>
          </button>
        </div>

        {/* Spreadsheets Section Card */}
        <div
          style={{ animationDelay: '330ms' }}
          className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-zinc-900 border border-white/[0.1] flex items-center justify-center text-emerald-400">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-display font-bold text-white">{t.spreadsheets}</h3>
                  <div className="text-[11px] text-zinc-400">{data.spreadsheets.length} active workbooks</div>
                </div>
              </div>
              <button
                onClick={onCreateSpreadsheet}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600/90 hover:bg-red-600 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.create}</span>
              </button>
            </div>

            {data.spreadsheets.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                No spreadsheets yet. Create a workbook for formulas and XLSX export.
              </div>
            ) : (
              <div className="space-y-2">
                {data.spreadsheets.slice(0, 4).map((sheet) => (
                  <button
                    key={sheet.id}
                    onClick={() => {
                      onOpenSpreadsheet(sheet.id);
                      setActiveView('sheets');
                    }}
                    className="w-full text-left flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] hover:border-red-500/35 transition-all group"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-semibold text-zinc-200 group-hover:text-white truncate">
                        {language === 'ur' && sheet.titleUrdu ? sheet.titleUrdu : sheet.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                        {sheet.sheets.length} sheets · {new Date(sheet.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-red-400 shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView('sheets')}
            className="mt-4 pt-3 border-t border-white/[0.07] w-full text-xs font-semibold text-zinc-400 hover:text-red-400 flex items-center justify-between transition-colors"
          >
            <span>Open Ultimate Sheets</span>
            <span>→</span>
          </button>
        </div>
      </section>

      {/* 4. 10-Module Productivity Ecosystem Launcher */}
      <section style={{ animationDelay: '380ms' }} className="uo-card uo-animate-in rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-display font-bold text-white">
              {companyName} Productivity Suite
            </h3>
            <p className="text-xs text-zinc-400">
              Launch any integrated module across documents, finance, data, and AI
            </p>
          </div>
          <span className="text-xs text-zinc-500 font-mono-tabular">10 Modules Ready</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {ecosystemModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                onClick={() => setActiveView(mod.id)}
                className={`text-left p-3.5 rounded-xl border transition-all duration-200 group flex flex-col justify-between hover:-translate-y-0.5 ${
                  mod.highlight
                    ? 'bg-red-950/25 border-red-700/45 hover:border-red-500 hover:shadow-[0_0_22px_-6px_rgba(220,38,38,0.55)]'
                    : 'bg-white/[0.02] border-white/[0.07] hover:bg-white/[0.05] hover:border-red-500/45 hover:shadow-[0_0_18px_-6px_rgba(220,38,38,0.35)]'
                }`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <div className={`p-2 rounded-lg border ${
                    mod.highlight
                      ? 'bg-red-600/20 border-red-500/40 text-red-400'
                      : 'bg-zinc-900 border-white/[0.08] text-zinc-300 group-hover:text-red-400 group-hover:border-red-500/30'
                  } transition-colors`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-mono-tabular text-zinc-500">
                    {mod.count}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-xs text-zinc-100 group-hover:text-red-400 transition-colors truncate">
                    {mod.label}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                    {mod.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Financial Overview, Notes & Profile / Ledger Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Columns: Financial Ratio & Recent Transactions */}
        <div className="lg:col-span-2 space-y-5">
          <div style={{ animationDelay: '400ms' }} className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-display font-bold text-white">{t.financialOverview}</h3>
                <p className="text-xs text-zinc-400">Operating Cash Flow Ratio</p>
              </div>
              <button
                onClick={() => setActiveView('business')}
                className="text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
              >
                {t.viewAll} →
              </button>
            </div>

            <div className="space-y-3">
              <div className="w-full h-3 bg-zinc-900 rounded-full overflow-hidden flex border border-white/[0.06]">
                <div
                  style={{ width: `${totalInflows + totalOutflows > 0 ? (totalInflows / (totalInflows + totalOutflows)) * 100 : 50}%` }}
                  className="bg-emerald-500 h-full transition-all duration-300"
                  title={`Inflows: ${sym}${totalInflows}`}
                />
                <div
                  style={{ width: `${totalInflows + totalOutflows > 0 ? (totalOutflows / (totalInflows + totalOutflows)) * 100 : 50}%` }}
                  className="bg-red-600 h-full transition-all duration-300"
                  title={`Outflows: ${sym}${totalOutflows}`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                  <span>Revenue &amp; Sales: <strong className="text-zinc-100 font-mono-tabular">{sym}{totalInflows.toLocaleString()}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-red-600" />
                  <span>Expenses &amp; Purchases: <strong className="text-zinc-100 font-mono-tabular">{sym}{totalOutflows.toLocaleString()}</strong></span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ animationDelay: '440ms' }} className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-400" />
                <h3 className="text-sm font-display font-bold text-white">{t.recentActivity}</h3>
              </div>
              <button
                onClick={() => setActiveView('business')}
                className="text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
              >
                Open Ledger →
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="py-6 text-center text-xs text-zinc-500">
                No transactions recorded yet. Add your first income or expense in Business &amp; Ledger.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div className="min-w-0 pr-3">
                      <div className="font-medium text-zinc-200 truncate">{tx.description}</div>
                      <div className="text-[11px] text-zinc-500">{tx.date} · {tx.paymentMethod}</div>
                    </div>
                    <div className={`font-mono-tabular font-semibold shrink-0 ${
                      tx.type === 'income' || tx.type === 'sale' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {tx.type === 'income' || tx.type === 'sale' ? '+' : '-'}{sym}{tx.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Profile Card & Executive Scratchpad */}
        <div className="space-y-5">
          {/* Account Profile & Settings Quick Card */}
          <div style={{ animationDelay: '420ms' }} className="uo-card uo-card-interactive uo-animate-in rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-red-400" />
                <h3 className="text-sm font-display font-bold text-white">
                  {language === 'ur' ? 'پروفائل اور ترتیبات' : 'Profile & Account'}
                </h3>
              </div>
              {onOpenSettings && (
                <button
                  onClick={() => onOpenSettings('profile')}
                  className="text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
                >
                  Edit →
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-black/50 border border-white/[0.07]">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-600 to-red-900 text-white font-display font-bold text-sm flex items-center justify-center shrink-0 border border-red-400/40 shadow-[0_0_16px_-4px_rgba(220,38,38,0.5)]">
                {userName.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('') || 'EA'}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{userName}</div>
                <div className="text-[11px] text-zinc-400 truncate">{userEmail}</div>
                <div className="text-[11px] text-red-400 font-medium mt-0.5 truncate">
                  {userRole} · {companyName}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {onOpenSettings && (
                <button
                  onClick={() => onOpenSettings('general')}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-red-500/35 transition-all"
                >
                  <Settings className="w-3.5 h-3.5 text-red-400" />
                  <span>{t.settings}</span>
                </button>
              )}
              {onOpenLogoManagement && (
                <button
                  onClick={onOpenLogoManagement}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-red-500/35 transition-all"
                >
                  <Palette className="w-3.5 h-3.5 text-red-400" />
                  <span>{t.changeLogo}</span>
                </button>
              )}
            </div>
          </div>

          {/* Executive Scratchpad */}
          <div style={{ animationDelay: '460ms' }} className="uo-card uo-animate-in rounded-2xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-red-400" />
                <h3 className="text-sm font-display font-bold text-white">{t.quickNotes}</h3>
              </div>
              <span className="text-[11px] text-zinc-500 font-mono">Auto-saved</span>
            </div>
            <textarea
              value={scratchpadText}
              onChange={(e) => handleScratchpadChange(e.target.value)}
              placeholder={t.quickNotesPlaceholder}
              rows={5}
              className="w-full text-xs text-zinc-200 bg-black/50 p-3 rounded-xl border border-white/[0.08] focus:border-red-500/60 focus:outline-hidden resize-none leading-relaxed placeholder-zinc-600"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
