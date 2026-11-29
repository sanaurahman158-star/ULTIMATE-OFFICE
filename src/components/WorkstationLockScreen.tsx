import React, { useState } from 'react';
import { Lock, Unlock, KeyRound, ShieldCheck, ArrowRight, UserCheck, Sparkles, Building2 } from 'lucide-react';
import { AppLogo } from './AppLogo';
import { Language, translations } from '../utils/translations';
import { OfficeSettings } from '../types/office';

interface WorkstationLockScreenProps {
  isOpen: boolean;
  onUnlock: () => void;
  settings: OfficeSettings;
  language: Language;
}

export const WorkstationLockScreen: React.FC<WorkstationLockScreenProps> = ({
  isOpen,
  onUnlock,
  settings,
  language,
}) => {
  const [pin, setPin] = useState('');
  const username = settings.userName || 'Executive Admin';
  const userRole = settings.userRole || 'Executive Workstation';
  const t = translations[language];

  if (!isOpen) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    onUnlock();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507] p-4 animate-in fade-in duration-200">
      
      {/* Background Tech Circuit Ambient Lines */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#dc2626_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(185,28,28,0.18)_0%,transparent_65%)]" />

      <div className="relative w-full max-w-md bg-[#0d0d12]/95 border border-red-500/25 rounded-3xl p-8 shadow-[0_0_50px_-15px_rgba(220,38,38,0.45)] backdrop-blur-md text-white text-center">
        
        {/* Top Company Label */}
        <div className="inline-flex items-center gap-1.5 text-red-400 text-xs font-bold tracking-widest uppercase mb-6">
          <Building2 className="w-3.5 h-3.5 text-red-500" />
          <span>{settings.companyName || 'MS TECHNOLOGIES'}</span>
        </div>

        {/* Prominent Logo */}
        <div className="flex justify-center mb-5">
          <div className="p-3 bg-[#08080b] rounded-2xl border border-red-500/30 shadow-[0_0_25px_-6px_rgba(220,38,38,0.4)]">
            <AppLogo 
              size="2xl" 
              logoUrl={settings.logoUrl} 
              companyName={settings.companyName || 'MS TECHNOLOGIES'}
              productName={settings.productName || 'ULTIMATE OFFICE'}
            />
          </div>
        </div>

        {/* Product Title */}
        <h2 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
          <span>{settings.productName || 'ULTIMATE OFFICE'}</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-red-600 text-white font-bold">
            PRO
          </span>
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          {settings.brandTagline || (language === 'ur' ? 'کاروباری نظام و محفوظ ورک اسپیس' : 'Enterprise Productivity & AI Office Suite')}
        </p>

        {/* User Badge */}
        <div className="mt-6 p-3 bg-white/[0.03] rounded-xl border border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-left">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-red-900 border border-red-500/40 flex items-center justify-center text-white font-bold text-xs">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">{username}</div>
              <div className="text-[10px] text-zinc-400">{userRole}</div>
            </div>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 font-semibold">
            Secured
          </span>
        </div>

        {/* Sign In Form */}
        <form onSubmit={handleUnlock} className="mt-5 space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
              <KeyRound className="w-4 h-4" />
            </div>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder={language === 'ur' ? 'پاس ورڈ یا پن (یا براہ راست ان لاک دبائیں)' : 'Password or PIN (optional for instant unlock)'}
              className="w-full pl-9 pr-4 py-2.5 bg-[#07070a] border border-white/[0.12] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-hidden focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs tracking-wide uo-neon-glow transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            <Unlock className="w-4 h-4" />
            <span>{language === 'ur' ? 'ورک اسپیس میں داخل ہوں' : 'Unlock & Enter Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Footer Security Note */}
        <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-zinc-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-red-500" />
            <span>256-Bit Storage Security</span>
          </div>
          <span>MS TECHNOLOGIES © 2026</span>
        </div>

      </div>
    </div>
  );
};
