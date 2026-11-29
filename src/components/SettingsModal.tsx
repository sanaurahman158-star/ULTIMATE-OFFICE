import React, { useRef, useState, useEffect } from 'react';
import {
  X,
  Languages,
  DollarSign,
  Percent,
  Check,
  Eraser,
  Sparkles,
  Download,
  Upload,
  ShieldCheck,
  Palette,
  Trash2,
  RotateCcw,
  Eye,
  AlertCircle,
  User,
  Settings,
  Database
} from 'lucide-react';
import { OfficeSettings } from '../types/office';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: OfficeSettings;
  onUpdateSettings: (updated: OfficeSettings) => void;
  onStartCleanWorkspace: () => void;
  onLoadDemoData: () => void;
  onResetData: () => void;
  onExportBackup: () => void;
  onRestoreBackup: (file: File) => void;
  onOpenLogoManagement?: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  initialTab?: 'general' | 'profile' | 'branding' | 'data';
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onStartCleanWorkspace,
  onLoadDemoData,
  onExportBackup,
  onRestoreBackup,
  onOpenLogoManagement,
  language,
  setLanguage,
  initialTab = 'general',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<'general' | 'profile' | 'branding' | 'data'>(initialTab);
  const [isEditingLogo, setIsEditingLogo] = useState(false);
  const [pendingLogo, setPendingLogo] = useState<string | null>(settings.logoUrl || null);
  const [logoFeedback, setLogoFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;
  const t = translations[language];

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    onUpdateSettings({ ...settings, language: lang });
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const handleLogoFileSelect = (file: File) => {
    setLogoFeedback(null);
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    const isSvgExtension = file.name.toLowerCase().endsWith('.svg');
    const isPngExtension = file.name.toLowerCase().endsWith('.png');
    const isJpgExtension = file.name.toLowerCase().endsWith('.jpg') || file.name.toLowerCase().endsWith('.jpeg');

    if (!validTypes.includes(file.type) && !isSvgExtension && !isPngExtension && !isJpgExtension) {
      setLogoFeedback({
        type: 'error',
        message: t.invalidLogoFormat || 'Invalid format. Please upload PNG, JPG, JPEG, or SVG.',
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setLogoFeedback({
        type: 'error',
        message: t.logoSizeExceeded || 'File size exceeds 5MB limit. Please upload an image under 5MB.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const res = e.target?.result as string;
      if (res) {
        setPendingLogo(res);
        setIsEditingLogo(true);
        setLogoFeedback({
          type: 'success',
          message: language === 'ur' ? 'لوگو لوڈ ہو گیا! پیش منظر دیکھیں اور "لوگو محفوظ کریں" دبائیں۔' : 'Logo preview ready! Review below and click "Save Logo".',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveLogo = () => {
    onUpdateSettings({
      ...settings,
      logoUrl: pendingLogo || undefined,
      logoType: pendingLogo ? 'custom' : 'default',
    });
    setIsEditingLogo(false);
    setLogoFeedback({
      type: 'success',
      message: t.logoUpdatedSuccess || 'Logo saved and applied across entire suite!',
    });
  };

  const handleCancelLogoEdit = () => {
    setPendingLogo(settings.logoUrl || null);
    setIsEditingLogo(false);
    setLogoFeedback(null);
  };

  const handleRemoveLogo = () => {
    setPendingLogo(null);
    onUpdateSettings({
      ...settings,
      logoUrl: undefined,
      logoType: 'default',
    });
    setIsEditingLogo(false);
    setLogoFeedback({
      type: 'success',
      message: t.logoRemovedSuccess || 'Custom logo removed. Default logo active.',
    });
  };

  const handleRestoreDefaultLogo = () => {
    setPendingLogo(null);
    onUpdateSettings({
      ...settings,
      logoUrl: undefined,
      logoType: 'default',
      companyName: 'MS TECHNOLOGIES',
      productName: 'ULTIMATE OFFICE',
      businessName: 'MS TECHNOLOGIES',
    });
    setIsEditingLogo(false);
    setLogoFeedback({
      type: 'success',
      message: t.logoRestoredSuccess || 'Default MS TECHNOLOGIES branding restored.',
    });
  };

  const userName = settings.userName || 'Executive Admin';
  const userEmail = settings.userEmail || 'sanaurahman158@gmail.com';
  const userRole = settings.userRole || 'Administrator';
  const userDepartment = settings.userDepartment || 'Executive Operations';

  const tabs: { id: 'general' | 'profile' | 'branding' | 'data'; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'general', label: language === 'ur' ? 'عمومی' : 'General', icon: Settings },
    { id: 'profile', label: language === 'ur' ? 'پروفائل' : 'Profile', icon: User },
    { id: 'branding', label: language === 'ur' ? 'لوگو و برانڈ' : 'Branding', icon: Palette },
    { id: 'data', label: language === 'ur' ? 'بیک اپ' : 'Data & Backup', icon: Database },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0d0d12] rounded-2xl shadow-2xl border border-red-900/40 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden text-zinc-100 animate-in fade-in zoom-in-95 duration-150"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-gradient-to-r from-black via-[#190609] to-black shrink-0">
          <div>
            <h3 className="text-base font-display font-bold text-white">{t.systemPreferences}</h3>
            <p className="text-xs text-zinc-400">
              {settings.companyName || 'MS TECHNOLOGIES'} · {settings.productName || 'ULTIMATE OFFICE'}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2.5 bg-[#09090d] border-b border-white/[0.07] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-red-600 text-white shadow-[0_0_16px_-4px_rgba(220,38,38,0.6)]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          
          {/* GENERAL TAB */}
          {activeTab === 'general' && (
            <>
              <div>
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5 mb-2">
                  <Languages className="w-4 h-4 text-red-400" />
                  <span>{t.languageSelect}</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleLanguageChange('en')}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      language === 'en'
                        ? 'border-red-500 bg-red-950/40 text-white font-semibold shadow-[0_0_14px_-4px_rgba(220,38,38,0.5)]'
                        : 'border-white/[0.08] bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300'
                    }`}
                  >
                    <div>
                      <div className="text-sm">English</div>
                      <div className="text-[11px] text-zinc-400">Left-to-Right (LTR)</div>
                    </div>
                    {language === 'en' && <Check className="w-4 h-4 text-red-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLanguageChange('ur')}
                    className={`p-3 rounded-xl border text-right flex items-center justify-between transition-all ${
                      language === 'ur'
                        ? 'border-red-500 bg-red-950/40 text-white font-semibold shadow-[0_0_14px_-4px_rgba(220,38,38,0.5)]'
                        : 'border-white/[0.08] bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300'
                    }`}
                  >
                    {language === 'ur' && <Check className="w-4 h-4 text-red-400" />}
                    <div>
                      <div className="text-sm font-urdu font-bold">اردو (Urdu)</div>
                      <div className="text-[11px] text-zinc-400">دائیں سے بائیں (RTL)</div>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5 mb-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span>{t.currencySelect}</span>
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) => onUpdateSettings({ ...settings, currency: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-white/[0.1] rounded-xl bg-zinc-900 text-zinc-100 focus:border-red-500 focus:outline-hidden"
                >
                  <option value="USD">USD ($) - US Dollar</option>
                  <option value="PKR">PKR (₨) - Pakistani Rupee</option>
                  <option value="EUR">EUR (€) - Euro</option>
                  <option value="GBP">GBP (£) - British Pound</option>
                  <option value="AED">AED (د.إ) - UAE Dirham</option>
                  <option value="SAR">SAR (ر.س) - Saudi Riyal</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-red-400" />
                  <span>{t.taxRatePercent}</span>
                </label>
                <input
                  type="number"
                  value={settings.taxRate}
                  onChange={(e) => onUpdateSettings({ ...settings, taxRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs border border-white/[0.1] bg-zinc-900 text-white rounded-xl focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">{t.autoSaveToggle}</div>
                  <div className="text-[11px] text-zinc-400">{t.autoSaveDesc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoSave}
                  onChange={(e) => onUpdateSettings({ ...settings, autoSave: e.target.checked })}
                  className="w-4 h-4 accent-red-600 rounded-sm cursor-pointer"
                />
              </div>
            </>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-black/50 border border-red-900/35">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-red-900 text-white font-display font-bold text-lg flex items-center justify-center shrink-0 border border-red-400/40 uo-neon-glow">
                  {userName.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('') || 'EA'}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-display font-bold text-white truncate">{userName}</div>
                  <div className="text-xs text-zinc-400 truncate">{userEmail}</div>
                  <div className="text-xs text-red-400 font-medium mt-0.5">{userRole} · {userDepartment}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => onUpdateSettings({ ...settings, userName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-white/[0.1] bg-zinc-900 text-white rounded-xl focus:border-red-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Account Email</label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => onUpdateSettings({ ...settings, userEmail: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-white/[0.1] bg-zinc-900 text-white rounded-xl focus:border-red-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Role / Access Level</label>
                  <input
                    type="text"
                    value={userRole}
                    onChange={(e) => onUpdateSettings({ ...settings, userRole: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-white/[0.1] bg-zinc-900 text-white rounded-xl focus:border-red-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Department</label>
                  <input
                    type="text"
                    value={userDepartment}
                    onChange={(e) => onUpdateSettings({ ...settings, userDepartment: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-white/[0.1] bg-zinc-900 text-white rounded-xl focus:border-red-500 focus:outline-hidden"
                  />
                </div>
              </div>
              <p className="text-[11px] text-zinc-500">
                Profile updates are saved automatically to your workspace configuration.
              </p>
            </div>
          )}

          {/* BRANDING TAB */}
          {activeTab === 'branding' && (
            <div className="space-y-4">
              <div className="p-4 bg-black/50 border border-white/[0.08] rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-zinc-950 rounded-xl border border-red-500/30">
                      <AppLogo
                        size="lg"
                        logoUrl={pendingLogo || settings.logoUrl}
                        companyName={settings.companyName || 'MS TECHNOLOGIES'}
                        productName={settings.productName || 'ULTIMATE OFFICE'}
                      />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">
                        {settings.productName || 'ULTIMATE OFFICE'}
                      </div>
                      <div className="text-[11px] text-zinc-400 font-medium">
                        by <strong className="text-red-400">{settings.companyName || 'MS TECHNOLOGIES'}</strong>
                      </div>
                      <div className="text-[10px] font-mono mt-0.5 text-zinc-500">
                        {settings.logoUrl ? 'Custom Uploaded Logo Active' : 'Official MS TECH Brand Logo Active'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t.changeLogo}</span>
                    </button>

                    {onOpenLogoManagement && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenLogoManagement();
                        }}
                        className="text-[10px] text-red-400 hover:underline font-semibold text-center"
                      >
                        Logo Studio →
                      </button>
                    )}
                  </div>

                  <input
                    ref={logoInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
                    className="hidden"
                    onChange={(e) => {
                      const files = e.target.files;
                      if (files && files.length > 0) {
                        handleLogoFileSelect(files[0]);
                        e.target.value = '';
                      }
                    }}
                  />
                </div>

                {logoFeedback && (
                  <div className={`p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                    logoFeedback.type === 'error'
                      ? 'bg-red-950/60 text-red-200 border border-red-500/40'
                      : 'bg-emerald-950/60 text-emerald-200 border border-emerald-500/40'
                  }`}>
                    {logoFeedback.type === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    ) : (
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    <span>{logoFeedback.message}</span>
                  </div>
                )}

                {isEditingLogo && (
                  <div className="p-3 bg-red-950/35 border border-red-500/40 rounded-lg space-y-2">
                    <div className="text-[11px] font-bold text-red-300 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-red-400" />
                      <span>{t.logoPreview} (Pending Save)</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-zinc-400">
                        Apply across sidebar, dashboard, and documents?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCancelLogoEdit}
                          className="px-2.5 py-1 text-xs font-semibold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-md"
                        >
                          {t.cancel}
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveLogo}
                          className="px-3 py-1 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-md"
                        >
                          {t.saveLogo || 'Save Logo'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs">
                  <span className="text-[11px] text-zinc-500">{t.supportedLogoFormats}</span>
                  <div className="flex items-center gap-3">
                    {settings.logoUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="text-[11px] text-red-400 hover:text-red-300 font-medium flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{t.removeLogo}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleRestoreDefaultLogo}
                      className="text-[11px] text-zinc-400 hover:text-white font-medium flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.restoreDefaultLogo}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1">{t.companyName}</label>
                  <input
                    type="text"
                    value={settings.companyName || 'MS TECHNOLOGIES'}
                    onChange={(e) => onUpdateSettings({
                      ...settings,
                      companyName: e.target.value,
                      businessName: e.target.value,
                    })}
                    className="w-full px-3 py-2 text-xs border border-white/[0.1] bg-zinc-900 text-white rounded-xl focus:border-red-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1">{t.mainProduct}</label>
                  <input
                    type="text"
                    value={settings.productName || 'ULTIMATE OFFICE'}
                    onChange={(e) => onUpdateSettings({ ...settings, productName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-white/[0.1] bg-zinc-900 text-white rounded-xl focus:border-red-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {/* DATA & BACKUP TAB */}
          {activeTab === 'data' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-white">Workspace Data Mode</div>
                <p className="text-[11px] text-zinc-400">
                  Switch between an empty clean workspace for real operations, or load illustrative sample records.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Clear all sample data and start with an empty clean workspace?')) {
                        onStartCleanWorkspace();
                        onClose();
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-white/[0.1] rounded-xl transition-colors"
                  >
                    <Eraser className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{t.startCleanWorkspace}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Load sample illustrative records for demo?')) {
                        onLoadDemoData();
                        onClose();
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-200 bg-red-950/40 hover:bg-red-950/70 border border-red-500/40 rounded-xl transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-red-400" />
                    <span>{t.loadDemoData}</span>
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>{t.backupRestore}</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400">DISK SYNC ACTIVE</span>
                </div>

                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  All spreadsheets, documents, tables, and accounting entries persist to disk (<code className="bg-zinc-900 px-1 py-0.5 rounded font-mono text-[10px]">data/office_db.json</code>) and browser storage.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onExportBackup}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 border border-white/[0.1] rounded-xl transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-red-400" />
                    <span>{t.downloadBackup}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{t.restoreBackup}</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        onRestoreBackup(file);
                        e.target.value = '';
                        onClose();
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#09090d] border-t border-white/[0.08] flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl shadow-[0_0_16px_-4px_rgba(220,38,38,0.6)] transition-all"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
