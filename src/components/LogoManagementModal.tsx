import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Trash2, 
  RotateCcw, 
  Check, 
  AlertCircle, 
  Building2, 
  Palette, 
  Sparkles, 
  ShieldCheck, 
  Eye, 
  FileCheck2,
  Smartphone,
  Laptop,
  FileText
} from 'lucide-react';
import { OfficeSettings } from '../types/office';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface LogoManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: OfficeSettings;
  onUpdateSettings: (updated: OfficeSettings) => void;
  language: Language;
}

export const LogoManagementModal: React.FC<LogoManagementModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  language,
}) => {
  const t = translations[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Local staging state for pending logo before saving
  const [pendingLogo, setPendingLogo] = useState<string | null>(settings.logoUrl || null);
  const [companyName, setCompanyName] = useState<string>(settings.companyName || 'MS TECHNOLOGIES');
  const [productName, setProductName] = useState<string>(settings.productName || 'ULTIMATE OFFICE');
  const [brandTagline, setBrandTagline] = useState<string>(
    settings.brandTagline || (language === 'ur' ? 'جدید دفتری نظام اور اے آئی معاون' : 'Enterprise Productivity & AI Office Suite')
  );

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  if (!isOpen) return null;

  // Validate and process file to base64
  const processFile = (file: File) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    // Supported formats: PNG, JPG, JPEG, SVG
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    const isSvgExtension = file.name.toLowerCase().endsWith('.svg');
    const isPngExtension = file.name.toLowerCase().endsWith('.png');
    const isJpgExtension = file.name.toLowerCase().endsWith('.jpg') || file.name.toLowerCase().endsWith('.jpeg');

    if (!validTypes.includes(file.type) && !isSvgExtension && !isPngExtension && !isJpgExtension) {
      setErrorMessage(t.invalidLogoFormat || 'Invalid file format. Please upload PNG, JPG, JPEG, or SVG.');
      return;
    }

    // Max size: 5MB
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage(t.logoSizeExceeded || 'File size exceeds 5MB limit. Please upload an image under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        setPendingLogo(result);
        setIsDirty(true);
        setSuccessMessage(
          language === 'ur'
            ? 'لوگو منتخب ہو گیا! نیچے پیش منظر دیکھیں اور محفوظ کریں پر کلک کریں۔'
            : 'Logo preview loaded! Review below and click "Save Logo" to apply.'
        );
      }
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read file. Please try another image.');
    };
    reader.readAsDataURL(file);
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // Save changes permanently
  const handleSaveLogo = () => {
    const updatedSettings: OfficeSettings = {
      ...settings,
      logoUrl: pendingLogo || undefined,
      logoType: pendingLogo ? 'custom' : 'default',
      companyName: companyName.trim() || 'MS TECHNOLOGIES',
      productName: productName.trim() || 'ULTIMATE OFFICE',
      businessName: companyName.trim() || 'MS TECHNOLOGIES',
      brandTagline: brandTagline.trim(),
    };

    onUpdateSettings(updatedSettings);
    setIsDirty(false);
    setSuccessMessage(t.logoUpdatedSuccess || 'Company logo and branding saved and applied across all modules!');

    // Close after short feedback
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  // Cancel and discard changes
  const handleCancel = () => {
    setPendingLogo(settings.logoUrl || null);
    setCompanyName(settings.companyName || 'MS TECHNOLOGIES');
    setProductName(settings.productName || 'ULTIMATE OFFICE');
    setIsDirty(false);
    onClose();
  };

  // Remove custom logo
  const handleRemoveLogo = () => {
    setPendingLogo(null);
    setIsDirty(true);
    setSuccessMessage(t.logoRemovedSuccess || 'Custom logo removed. Ready to revert to default official logo.');
  };

  // Restore default MS TECHNOLOGIES logo
  const handleRestoreDefault = () => {
    setPendingLogo(null);
    setCompanyName('MS TECHNOLOGIES');
    setProductName('ULTIMATE OFFICE');
    setBrandTagline(language === 'ur' ? 'جدید دفتری نظام اور اے آئی معاون' : 'Enterprise Productivity & AI Office Suite');
    setIsDirty(true);
    setSuccessMessage(t.logoRestoredSuccess || 'Default MS TECHNOLOGIES brand logo restored.');
  };

  const isCustomActive = Boolean(pendingLogo);

  return (
    <div
      onClick={handleCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0d0d12] rounded-2xl shadow-2xl border border-red-900/40 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8 text-zinc-100"
      >
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-black via-[#190609] to-black text-white flex items-center justify-between border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 uo-neon-glow">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>{t.companyBranding}</span>
                <span className="text-[11px] font-mono text-red-400 font-semibold">
                  · MS TECHNOLOGIES
                </span>
              </h3>
              <p className="text-xs text-zinc-400">
                {language === 'ur'
                  ? 'کمپنی کا لوگو اور برانڈنگ اپ لوڈ کریں جو پورے نظام میں دکھائی دے گا'
                  : 'Manage custom logo, branding colors, and identity across ULTIMATE OFFICE'}
              </p>
            </div>
          </div>

          <button
            onClick={handleCancel}
            className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">

          {errorMessage && (
            <div className="flex items-center gap-2 p-3 text-xs bg-red-950/60 text-red-200 border border-red-500/40 rounded-xl">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2 p-3 text-xs bg-emerald-950/60 text-emerald-200 border border-emerald-500/40 rounded-xl">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Company Branding Profile */}
          <div className="p-4 bg-black/50 border border-white/[0.08] rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Building2 className="w-4 h-4 text-red-500" />
                <span>{language === 'ur' ? 'کمپنی برانڈنگ پروفائل' : 'Company Branding Identity'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
                <span className="w-3 h-3 rounded-full bg-red-600 inline-block" />
                <span className="w-3 h-3 rounded-full bg-zinc-900 border border-white/20 inline-block" />
                <span className="text-zinc-300">{t.brandColorsDesc}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[11px] font-semibold text-zinc-300 block mb-1">
                  {t.companyName}
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => {
                    setCompanyName(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="e.g. MS TECHNOLOGIES"
                  className="w-full px-3 py-2 text-xs border border-white/[0.1] rounded-xl bg-zinc-900 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-300 block mb-1">
                  {t.mainProduct}
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => {
                    setProductName(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="e.g. ULTIMATE OFFICE"
                  className="w-full px-3 py-2 text-xs border border-white/[0.1] rounded-xl bg-zinc-900 text-white focus:border-red-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Upload Area */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-red-500" />
                <span>{t.uploadLogo}</span>
              </label>
              <span className="text-[11px] text-zinc-500">
                {t.supportedLogoFormats}
              </span>
            </div>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-red-500 bg-red-950/30'
                  : 'border-white/[0.12] hover:border-red-500/60 hover:bg-white/[0.02]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const files = e.target.files;
                  if (files && files.length > 0) {
                    processFile(files[0]);
                  }
                }}
              />

              <div className="w-12 h-12 mx-auto rounded-full bg-red-950/60 border border-red-500/35 text-red-400 flex items-center justify-center mb-3">
                <Upload className="w-6 h-6" />
              </div>

              <div className="text-xs font-semibold text-white mb-1">
                {t.dragAndDropLogo}
              </div>
              <p className="text-[11px] text-zinc-400 max-w-sm mx-auto">
                {language === 'ur'
                  ? 'PNG، JPG، JPEG یا ویکٹر SVG منتخب کریں۔ لوگو تمام اسکرینز اور دستاویزات پر خودکار فٹ ہو جائے گا۔'
                  : 'Upload your official brand logo in transparent PNG, JPG, or SVG format (Max 5MB).'}
              </p>

              <button
                type="button"
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 border border-white/[0.1] rounded-lg"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-red-400" />
                <span>{language === 'ur' ? 'کمپیوٹر یا موبائل سے منتخب کریں' : 'Browse Files'}</span>
              </button>
            </div>
          </div>

          {/* Live Preview Across All Device & Surface Sizes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-red-400" />
                <span>{t.logoPreview}</span>
              </label>

              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-red-400 font-semibold">
                  {isCustomActive ? t.customLogo : t.defaultLogo}
                </span>

                {isCustomActive && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    title="Remove custom logo"
                    className="flex items-center gap-1 text-[11px] text-red-400 hover:text-red-300 font-medium px-2 py-0.5 hover:bg-red-950/40 rounded"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{t.removeLogo}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleRestoreDefault}
                  title="Restore default MS TECHNOLOGIES logo"
                  className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white font-medium px-2 py-0.5 hover:bg-white/[0.06] rounded"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.restoreDefaultLogo}</span>
                </button>
              </div>
            </div>

            {/* Context Previews Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-black/50 p-3 rounded-xl border border-white/[0.08] flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-400 mb-2">
                  <Laptop className="w-3 h-3" />
                  <span>Desktop Sidebar</span>
                </div>

                <div className="bg-[#09090d] p-2.5 rounded-lg border border-white/[0.08] flex items-center gap-2.5">
                  <AppLogo
                    size="sm"
                    logoUrl={pendingLogo || undefined}
                    companyName={companyName}
                    productName={productName}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate leading-none">
                      {productName}
                    </div>
                    <div className="text-[10px] text-red-400 truncate leading-tight mt-0.5">
                      {companyName}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/50 p-3 rounded-xl border border-white/[0.08] flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-400 mb-2">
                  <Smartphone className="w-3 h-3" />
                  <span>Mobile Header</span>
                </div>

                <div className="bg-black p-2.5 rounded-lg border border-red-900/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AppLogo
                      size="xs"
                      logoUrl={pendingLogo || undefined}
                      companyName={companyName}
                      productName={productName}
                    />
                    <span className="text-xs font-bold text-white tracking-tight truncate">
                      {productName}
                    </span>
                  </div>
                  <span className="text-[9px] text-red-400 font-mono font-bold">MS</span>
                </div>
              </div>

              <div className="bg-black/50 p-3 rounded-xl border border-white/[0.08] flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-400 mb-2">
                  <FileText className="w-3 h-3" />
                  <span>Print &amp; Document Head</span>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center gap-2">
                  <AppLogo
                    size="md"
                    logoUrl={pendingLogo || undefined}
                    companyName={companyName}
                    productName={productName}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {companyName}
                    </div>
                    <div className="text-[9px] text-red-600 font-semibold truncate">
                      OFFICIAL RECORD
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* High-res Showcase */}
            <div className="p-4 bg-gradient-to-r from-black via-[#170508] to-black text-white rounded-xl border border-red-900/40 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <AppLogo
                  size="xl"
                  logoUrl={pendingLogo || undefined}
                  companyName={companyName}
                  productName={productName}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-display font-extrabold tracking-tight text-white">{productName}</span>
                  </div>
                  <div className="text-xs font-medium text-zinc-400 mt-0.5">
                    Developed by <strong className="text-red-400">{companyName}</strong>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1 font-mono">
                    <span className="text-red-400 font-semibold">#DC2626 Crimson</span> · <span className="text-zinc-300 font-semibold">#050507 Obsidian</span>
                  </div>
                </div>
              </div>

              <div className="text-right text-[11px] text-zinc-400 shrink-0">
                <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Persistent Sync Active</span>
                </div>
                <span>{isDirty ? 'Pending Save' : 'Synced across suite'}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer with Save and Cancel Buttons */}
        <div className="px-6 py-4 bg-[#09090d] border-t border-white/[0.08] flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-red-500" />
            <span>{language === 'ur' ? 'تبدیلیاں خودکار طور پر سرور اور براؤزر میں محفوظ ہوں گی' : 'Changes save permanently to database & browser cache'}</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleCancel}
              className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-white/[0.1] rounded-xl transition-colors"
            >
              {t.cancel}
            </button>

            <button
              type="button"
              onClick={handleSaveLogo}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-xl uo-neon-glow transition-all"
            >
              <Check className="w-4 h-4" />
              <span>{t.saveLogo || 'Save Logo'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
