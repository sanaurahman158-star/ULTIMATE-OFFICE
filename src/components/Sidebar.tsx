import React from 'react';
import {
  LayoutDashboard,
  FileText,
  FileSpreadsheet,
  Layers,
  Sparkles,
  FileCheck,
  Cloud,
  Calculator,
  Database,
  Users,
  ShieldCheck,
  Settings,
  Palette,
  Lock,
  ChevronLeft,
  ChevronRight,
  X,
  UserCheck
} from 'lucide-react';
import { ActiveAppView, OfficeSettings } from '../types/office';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface SidebarProps {
  activeView: ActiveAppView;
  setActiveView: (view: ActiveAppView) => void;
  language: Language;
  settings: OfficeSettings;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSettings: (initialTab?: 'general' | 'profile' | 'branding' | 'data') => void;
  onOpenLogoManagement: () => void;
  onOpenLockScreen: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  language,
  settings,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenSettings,
  onOpenLogoManagement,
  onOpenLockScreen,
}) => {
  const t = translations[language];
  const isRtl = language === 'ur';

  const coreNav: { id: ActiveAppView; label: string; icon: React.ComponentType<{ className?: string }>; isAi?: boolean }[] = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'assistant', label: t.aiAssistant, icon: Sparkles, isAi: true },
    { id: 'writer', label: t.documents, icon: FileText },
    { id: 'sheets', label: t.spreadsheets, icon: FileSpreadsheet },
  ];

  const suiteNav: { id: ActiveAppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'presentation', label: t.ultimatePresentation || 'Presentation', icon: Layers },
    { id: 'pdf', label: t.ultimatePdf || 'PDF Studio', icon: FileCheck },
    { id: 'business', label: t.ultimateBusiness || 'Business & Ledger', icon: Calculator },
    { id: 'database', label: t.databases, icon: Database },
    { id: 'cloud', label: t.ultimateCloud || 'Cloud Drive', icon: Cloud },
    { id: 'collaboration', label: t.ultimateCollaboration || 'Collaboration', icon: Users },
    { id: 'security', label: t.ultimateSecurity || 'Security & Audit', icon: ShieldCheck },
  ];

  const isNavActive = (id: ActiveAppView) => {
    if (activeView === id) return true;
    if (id === 'writer' && activeView === 'document') return true;
    if (id === 'sheets' && activeView === 'spreadsheet') return true;
    if (id === 'business' && activeView === 'accounting') return true;
    return false;
  };

  const userName = settings.userName || 'Executive Admin';
  const userEmail = settings.userEmail || 'sanaurahman158@gmail.com';
  const userRole = settings.userRole || 'Administrator';
  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase())
    .join('') || 'EA';

  const handleSelect = (id: ActiveAppView) => {
    setActiveView(id);
    onCloseMobile();
  };

  const sidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-[#09090d] border-e border-white/[0.08] text-zinc-200 select-none relative">
        {/* Subtle vertical crimson glow line */}
        <div className="pointer-events-none absolute top-0 right-0 bottom-0 w-px bg-gradient-to-b from-red-600/40 via-red-900/15 to-transparent" />

        {/* Top Brand Lockup */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-between px-4'} h-16 border-b border-white/[0.07] shrink-0`}>
          <button
            onClick={() => handleSelect('dashboard')}
            title={`${settings.productName || 'ULTIMATE OFFICE'} · ${settings.companyName || 'MS TECHNOLOGIES'}`}
            className="flex items-center gap-3 text-left focus:outline-hidden group min-w-0"
          >
            <div className="p-0.5 rounded-xl bg-gradient-to-br from-red-600/50 to-zinc-800/80 shadow-[0_0_18px_-4px_rgba(220,38,38,0.5)] shrink-0">
              <AppLogo
                size="sm"
                logoUrl={settings.logoUrl}
                companyName={settings.companyName || 'MS TECHNOLOGIES'}
                productName={settings.productName || 'ULTIMATE OFFICE'}
              />
            </div>

            {!isCollapsed && (
              <div className="min-w-0">
                <div className="font-display font-extrabold text-sm tracking-tight text-white group-hover:text-red-400 transition-colors truncate">
                  {settings.productName || t.appName}
                </div>
                <div className="text-[11px] font-semibold text-red-500 tracking-wide truncate">
                  {settings.companyName || 'MS TECHNOLOGIES'}
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] transition-all"
              >
                {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            )
          )}
        </div>

        {/* Expand Button when collapsed */}
        {!isMobile && isCollapsed && (
          <div className="flex justify-center py-2 border-b border-white/[0.05]">
            <button
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-950/30 transition-colors"
            >
              {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Core Workspace Group */}
          <div>
            {!isCollapsed && (
              <div className="px-3 mb-2 text-[11px] font-semibold text-zinc-500">
                {language === 'ur' ? 'بنیادی ورک اسپیس' : 'Core Workspace'}
              </div>
            )}
            <div className="space-y-1">
              {coreNav.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    title={isCollapsed ? item.label : undefined}
                    className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-between px-3'} py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group ${
                      active
                        ? 'bg-gradient-to-r from-red-700 via-red-600 to-red-700 text-white shadow-[0_0_20px_-4px_rgba(220,38,38,0.65)] border border-red-400/40'
                        : item.isAi
                          ? 'text-red-200 bg-red-950/25 hover:bg-red-950/45 border border-red-900/35 hover:border-red-500/40'
                          : 'text-zinc-400 hover:text-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                          active
                            ? 'text-white'
                            : item.isAi
                              ? 'text-red-400'
                              : 'text-zinc-400 group-hover:text-red-400'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
                    </div>
                    {!isCollapsed && item.isAi && (
                      <span className={`text-[10px] font-mono font-semibold ${active ? 'text-red-100' : 'text-red-400'}`}>
                        AI
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Enterprise Suite Group */}
          <div>
            {!isCollapsed && (
              <div className="px-3 mb-2 text-[11px] font-semibold text-zinc-500">
                {language === 'ur' ? 'انٹرپرائز ماڈیولز' : 'Enterprise Suite'}
              </div>
            )}
            <div className="space-y-1">
              {suiteNav.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    title={isCollapsed ? item.label : undefined}
                    className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'} py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                      active
                        ? 'bg-gradient-to-r from-red-700 via-red-600 to-red-700 text-white shadow-[0_0_20px_-4px_rgba(220,38,38,0.65)] border border-red-400/40 font-semibold'
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                        active ? 'text-white' : 'text-zinc-500 group-hover:text-red-400'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Profile & Settings Dock */}
        <div className="p-3 border-t border-white/[0.08] bg-[#07070a] space-y-2 shrink-0">
          {/* Quick Utility Row */}
          {!isCollapsed ? (
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => {
                  onOpenSettings('general');
                  onCloseMobile();
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-medium text-zinc-300 hover:text-white bg-white/[0.03] hover:bg-red-950/40 border border-white/[0.06] hover:border-red-500/35 transition-all"
                title={t.settings}
              >
                <Settings className="w-3.5 h-3.5 text-red-400" />
                <span className="truncate">{t.settings}</span>
              </button>
              <button
                onClick={() => {
                  onOpenLogoManagement();
                  onCloseMobile();
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-medium text-zinc-300 hover:text-white bg-white/[0.03] hover:bg-red-950/40 border border-white/[0.06] hover:border-red-500/35 transition-all"
                title={t.changeLogo}
              >
                <Palette className="w-3.5 h-3.5 text-red-400" />
                <span className="truncate">Brand</span>
              </button>
              <button
                onClick={() => {
                  onOpenLockScreen();
                  onCloseMobile();
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-medium text-zinc-300 hover:text-red-300 bg-white/[0.03] hover:bg-red-950/50 border border-white/[0.06] hover:border-red-500/40 transition-all"
                title="Lock Workstation"
              >
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                <span className="truncate">Lock</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <button
                onClick={() => onOpenSettings('general')}
                title={t.settings}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                onClick={onOpenLockScreen}
                title="Lock Workstation"
                className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-950/40 transition-colors"
              >
                <Lock className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Executive Profile Card */}
          <button
            onClick={() => {
              onOpenSettings('profile');
              onCloseMobile();
            }}
            title={`${userName} · ${userEmail}`}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center p-1.5' : 'gap-3 p-2.5'} rounded-xl bg-zinc-900/70 hover:bg-zinc-900 border border-white/[0.08] hover:border-red-500/40 transition-all text-left group`}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-red-900 text-white font-display font-bold text-xs flex items-center justify-center shrink-0 shadow-[0_0_14px_-3px_rgba(220,38,38,0.5)] border border-red-400/30">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate group-hover:text-red-300 transition-colors">
                  {userName}
                </div>
                <div className="text-[11px] text-zinc-400 truncate">
                  {userRole} · {userEmail}
                </div>
              </div>
            )}
            {!isCollapsed && (
              <UserCheck className="w-3.5 h-3.5 text-zinc-500 group-hover:text-red-400 shrink-0 transition-colors" />
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`no-print hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 z-30 ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="no-print fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-xs flex justify-start"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-[280px] max-w-[85vw] h-full shadow-2xl shadow-red-950/50 animate-in duration-200 ${
              isRtl ? 'slide-in-from-right' : 'slide-in-from-left'
            }`}
          >
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
