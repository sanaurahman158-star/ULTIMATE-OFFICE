import React from 'react';
import {
  Languages,
  Settings,
  RefreshCw,
  Menu,
  Save,
  Sparkles,
  Eraser,
  Search,
  User
} from 'lucide-react';
import { ActiveAppView, OfficeSettings } from '../types/office';
import { Language, translations } from '../utils/translations';

interface TopBarProps {
  activeView: ActiveAppView;
  setActiveView: (view: ActiveAppView) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  isSaving: boolean;
  lastSaved: string;
  isDemoMode: boolean;
  settings: OfficeSettings;
  onStartCleanWorkspace: () => void;
  onLoadDemoData: () => void;
  onManualSave: () => void;
  onOpenSettings: (tab?: 'general' | 'profile' | 'branding' | 'data') => void;
  onOpenLogoManagement: () => void;
  onOpenLockScreen?: () => void;
  onToggleAiDrawer?: () => void;
  isAiDrawerOpen?: boolean;
  onOpenCommandPalette?: () => void;
  onOpenMobileSidebar?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  language,
  setLanguage,
  isSaving,
  isDemoMode,
  settings,
  onStartCleanWorkspace,
  onLoadDemoData,
  onManualSave,
  onOpenSettings,
  onToggleAiDrawer,
  isAiDrawerOpen,
  onOpenCommandPalette,
  onOpenMobileSidebar,
}) => {
  const t = translations[language];

  const viewTitles: Record<ActiveAppView, string> = {
    dashboard: t.dashboard,
    writer: t.documents,
    document: t.documents,
    sheets: t.spreadsheets,
    spreadsheet: t.spreadsheets,
    presentation: t.ultimatePresentation || 'Presentation',
    assistant: t.aiAssistant,
    pdf: t.ultimatePdf || 'PDF Studio',
    cloud: t.ultimateCloud || 'Cloud Drive',
    business: t.ultimateBusiness || 'Business & Ledger',
    accounting: t.accounting,
    collaboration: t.ultimateCollaboration || 'Collaboration',
    security: t.ultimateSecurity || 'Security & Audit',
    database: t.databases,
    settings: t.settings,
  };

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'ur' : 'en';
    setLanguage(nextLang);
    document.documentElement.dir = nextLang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = nextLang;
  };

  const userName = settings.userName || 'Executive Admin';

  return (
    <header className="no-print sticky top-0 z-30 bg-[#09090d]/90 backdrop-blur-md border-b border-white/[0.08] select-none">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left Zone: Mobile Menu + Breadcrumb Trail */}
        <div className="flex items-center gap-3 min-w-0">
          {onOpenMobileSidebar && (
            <button
              onClick={onOpenMobileSidebar}
              aria-label="Open menu"
              className="lg:hidden p-2 text-zinc-300 hover:text-white hover:bg-white/[0.06] rounded-xl border border-white/[0.08] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="hidden sm:inline font-display font-bold text-zinc-400 whitespace-nowrap shrink-0">
              {settings.companyName || 'MS TECHNOLOGIES'}
            </span>
            <span className="hidden sm:inline text-zinc-600" aria-hidden="true">/</span>
            <h1 className="font-display font-bold text-white truncate whitespace-nowrap">
              {viewTitles[activeView] || t.dashboard}
            </h1>
          </div>

          {/* Workspace Data Mode Switch */}
          <div className="hidden xl:flex items-center gap-2 ps-3 border-s border-white/[0.08] shrink-0">
            <span className="text-xs text-zinc-400 whitespace-nowrap">
              {isDemoMode ? 'Sample Workspace' : 'Live Workspace'}
            </span>
            {isDemoMode ? (
              <button
                onClick={onStartCleanWorkspace}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:text-white bg-white/[0.04] hover:bg-red-950/50 border border-white/[0.08] hover:border-red-500/40 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Eraser className="w-3 h-3 text-red-400" />
                <span>{t.startCleanWorkspace}</span>
              </button>
            ) : (
              <button
                onClick={onLoadDemoData}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3 h-3 text-red-400" />
                <span>{t.loadDemoData}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Zone: Search, Save, Language, AI Drawer, Profile & Settings */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenCommandPalette && (
            <button
              onClick={onOpenCommandPalette}
              title="Search Suite (Ctrl+K)"
              className="hidden md:flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900/80 hover:bg-zinc-900 rounded-xl border border-white/[0.08] hover:border-red-500/40 transition-all whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-red-500" />
              <span className="text-zinc-400">{t.search}</span>
              <kbd className="font-mono text-[10px] bg-black/60 border border-white/[0.08] px-1.5 py-0.5 rounded text-zinc-400">
                Ctrl+K
              </kbd>
            </button>
          )}

          {/* Save Button */}
          <button
            onClick={onManualSave}
            title="Save changes to persistent storage"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-white/[0.08] bg-zinc-900/70 hover:bg-zinc-800 hover:border-red-500/35 text-zinc-200 transition-all whitespace-nowrap shrink-0"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-400" />
                <span className="hidden sm:inline text-red-300">{t.saving}</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5 text-zinc-400" />
                <span className="hidden sm:inline">{t.save}</span>
              </>
            )}
          </button>

          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            title={language === 'en' ? 'Switch to Urdu (اردو)' : 'انگریزی میں تبدیل کریں'}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-white/[0.08] bg-zinc-900/70 hover:bg-zinc-800 hover:border-red-500/35 text-zinc-200 transition-all whitespace-nowrap shrink-0"
          >
            <Languages className="w-3.5 h-3.5 text-red-400" />
            <span>{language === 'en' ? 'اردو' : 'English'}</span>
          </button>

          {/* AI Assistant Quick Drawer Toggle */}
          {onToggleAiDrawer && (
            <button
              onClick={onToggleAiDrawer}
              title="Open AI Assistant Side Drawer"
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap shrink-0 ${
                isAiDrawerOpen
                  ? 'bg-red-600 text-white border-red-400 shadow-[0_0_20px_-4px_rgba(220,38,38,0.7)]'
                  : 'bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white border-red-500/50 shadow-[0_0_16px_-4px_rgba(220,38,38,0.5)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">{t.aiAssistant}</span>
            </button>
          )}

          {/* Profile Trigger */}
          <button
            onClick={() => onOpenSettings('profile')}
            title="Profile & Account"
            className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-white/[0.08] bg-zinc-900/70 hover:bg-zinc-800 hover:border-red-500/40 text-xs font-medium text-zinc-200 transition-all whitespace-nowrap shrink-0"
          >
            <User className="w-3.5 h-3.5 text-red-400" />
            <span className="max-w-[110px] truncate">{userName}</span>
          </button>

          {/* Settings Trigger */}
          <button
            onClick={() => onOpenSettings('general')}
            title={t.settings}
            aria-label={t.settings}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-xl border border-transparent hover:border-white/[0.08] transition-colors shrink-0"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
