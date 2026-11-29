import React, { useState, useEffect } from 'react';
import { 
  Search, 
  FileText, 
  FileSpreadsheet, 
  Layers, 
  FileCheck, 
  Calculator, 
  Database, 
  Sparkles, 
  Cloud, 
  Users, 
  ShieldCheck, 
  Settings, 
  Lock,
  ArrowRight
} from 'lucide-react';
import { ActiveAppView, OfficeDocument, SpreadsheetDoc, PresentationDeck } from '../types/office';
import { Language, translations } from '../utils/translations';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectView: (view: ActiveAppView) => void;
  onOpenDoc?: (id: string) => void;
  onOpenSheet?: (id: string) => void;
  onOpenDeck?: (id: string) => void;
  documents: OfficeDocument[];
  spreadsheets: SpreadsheetDoc[];
  presentations: PresentationDeck[];
  language: Language;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onSelectView,
  onOpenDoc,
  onOpenSheet,
  onOpenDeck,
  documents,
  spreadsheets,
  presentations,
  language,
}) => {
  const [query, setQuery] = useState('');
  const t = translations[language];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // handled in parent or toggle
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const coreModules: { id: ActiveAppView; label: string; desc: string; icon: any; color: string }[] = [
    { id: 'writer', label: 'Ultimate Writer', desc: 'Word processor, page layouts & DOCX/PDF export', icon: FileText, color: 'text-blue-600' },
    { id: 'sheets', label: 'Ultimate Sheets', desc: 'Spreadsheets, formulas, charts & XLSX import/export', icon: FileSpreadsheet, color: 'text-emerald-600' },
    { id: 'presentation', label: 'Ultimate Presentation', desc: 'Slide decks, keynotes, animations & F5 slideshow', icon: Layers, color: 'text-orange-600' },
    { id: 'assistant', label: 'Ultimate AI Assistant', desc: 'Gemini 3.8 Flash, web search grounding & document drafting', icon: Sparkles, color: 'text-indigo-600' },
    { id: 'pdf', label: 'Ultimate PDF Studio', desc: 'PDF converter, digital stamps, annotations & print', icon: FileCheck, color: 'text-red-600' },
    { id: 'cloud', label: 'Ultimate Cloud Drive', desc: 'Centralized file vault, version history & sharing', icon: Cloud, color: 'text-sky-600' },
    { id: 'business', label: 'Ultimate Business', desc: 'Accounting ledger, inventory control & payroll', icon: Calculator, color: 'text-purple-600' },
    { id: 'collaboration', label: 'Collaboration Hub', desc: 'Active team members, workspaces & document reviews', icon: Users, color: 'text-rose-600' },
    { id: 'security', label: 'Advanced Security', desc: 'Role permissions (RBAC), audit trails & AES-256 encryption', icon: ShieldCheck, color: 'text-emerald-600' },
    { id: 'database', label: 'Database Manager', desc: 'Custom structured tables & records management', icon: Database, color: 'text-amber-600' },
  ];

  const filteredModules = coreModules.filter(m => 
    m.label.toLowerCase().includes(query.toLowerCase()) || 
    m.desc.toLowerCase().includes(query.toLowerCase())
  );

  const filteredDocs = documents.filter(d => 
    d.title.toLowerCase().includes(query.toLowerCase())
  );

  const filteredSheets = spreadsheets.filter(s => 
    s.title.toLowerCase().includes(query.toLowerCase())
  );

  const filteredDecks = presentations.filter(p => 
    p.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 p-4 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0d0d12] rounded-2xl max-w-xl w-full shadow-2xl border border-red-900/45 uo-neon-glow overflow-hidden space-y-2 animate-in zoom-in-95 duration-150 text-zinc-100"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08] bg-[#09090d]">
          <Search className="w-5 h-5 text-red-500 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, document name, or jump to a module..."
            className="w-full text-sm text-white placeholder-zinc-500 bg-transparent focus:outline-hidden"
          />
          <kbd className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 text-zinc-400 font-semibold border border-white/[0.08]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto px-2 pb-3 space-y-3">
          
          {filteredModules.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-zinc-500 px-3 py-1">
                Productivity Modules
              </div>
              <div className="space-y-0.5">
                {filteredModules.map(mod => {
                  const Icon = mod.icon;
                  return (
                    <button
                      key={mod.id}
                      onClick={() => {
                        onSelectView(mod.id);
                        onClose();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-red-950/35 border border-transparent hover:border-red-500/30 flex items-center justify-between group transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 text-red-400" />
                        <div>
                          <div className="text-xs font-bold text-zinc-100 group-hover:text-red-400 transition-colors">
                            {mod.label}
                          </div>
                          <div className="text-[11px] text-zinc-400">{mod.desc}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-red-400 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredDocs.length > 0 && query && (
            <div>
              <div className="text-[11px] font-semibold text-zinc-500 px-3 py-1">
                Documents
              </div>
              <div className="space-y-0.5">
                {filteredDocs.slice(0, 4).map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      if (onOpenDoc) onOpenDoc(doc.id);
                      onSelectView('writer');
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-red-950/35 flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-red-400" />
                      <span className="text-xs font-semibold text-zinc-200 group-hover:text-white">
                        {doc.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-500 font-mono">Document</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredSheets.length > 0 && query && (
            <div>
              <div className="text-[11px] font-semibold text-zinc-500 px-3 py-1">
                Spreadsheets
              </div>
              <div className="space-y-0.5">
                {filteredSheets.slice(0, 4).map(sheet => (
                  <button
                    key={sheet.id}
                    onClick={() => {
                      if (onOpenSheet) onOpenSheet(sheet.id);
                      onSelectView('sheets');
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-red-950/35 flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-semibold text-zinc-200 group-hover:text-white">
                        {sheet.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-500 font-mono">Workbook</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredDecks.length > 0 && query && (
            <div>
              <div className="text-[11px] font-semibold text-zinc-500 px-3 py-1">
                Presentations
              </div>
              <div className="space-y-0.5">
                {filteredDecks.slice(0, 4).map(deck => (
                  <button
                    key={deck.id}
                    onClick={() => {
                      if (onOpenDeck) onOpenDeck(deck.id);
                      onSelectView('presentation');
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-red-950/35 flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <Layers className="w-4 h-4 text-red-400" />
                      <span className="text-xs font-semibold text-zinc-200 group-hover:text-white">
                        {deck.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-500 font-mono">Presentation</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-[#09090d] border-t border-white/[0.08] text-[11px] text-zinc-500 flex items-center justify-between">
          <span>{t.search || 'Navigate'} using keyboard or click</span>
          <span className="font-mono">Ctrl+K</span>
        </div>
      </div>
    </div>
  );
};
