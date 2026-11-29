import React, { useState, useRef, useEffect } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  AlignJustify, 
  List, 
  ListOrdered, 
  Heading1, 
  Heading2, 
  Heading3, 
  Quote, 
  Table, 
  Minus, 
  Calendar, 
  FileDown, 
  Printer, 
  Undo2, 
  Redo2, 
  RemoveFormatting,
  ZoomIn,
  ZoomOut,
  FolderOpen,
  Plus,
  Trash2,
  Save,
  FileText,
  ChevronDown,
  Sparkles,
  Image as ImageIcon,
  Layout,
  Upload,
  CheckCircle2,
  Wand2,
  Languages,
  X
} from 'lucide-react';
import { OfficeDocument, PaperSize, PageOrientation, PageMargins } from '../types/office';
import { exportDocumentPdf } from '../utils/pdfExport';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface DocumentEditorProps {
  documents: OfficeDocument[];
  activeDocumentId: string;
  onSelectDocument: (id: string) => void;
  onUpdateDocument: (updated: OfficeDocument) => void;
  onCreateDocument: () => void;
  onDeleteDocument: (id: string) => void;
  language: Language;
  logoUrl?: string;
  companyName?: string;
  productName?: string;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  documents,
  activeDocumentId,
  onSelectDocument,
  onUpdateDocument,
  onCreateDocument,
  onDeleteDocument,
  language,
  logoUrl,
  companyName = 'MS TECHNOLOGIES',
  productName = 'ULTIMATE OFFICE',
}) => {
  const t = translations[language];
  const document = documents.find(d => d.id === activeDocumentId) || documents[0];

  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [fontFamily, setFontFamily] = useState<string>('DM Sans');
  const [fontSize, setFontSize] = useState<string>('3');
  const [stats, setStats] = useState({ words: 0, chars: 0, minutes: 1 });
  const [docListOpen, setDocListOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const [layoutModalOpen, setLayoutModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInstruction, setAiInstruction] = useState('');

  // Page layout state
  const paperSize: PaperSize = document?.paperSize || 'A4';
  const orientation: PageOrientation = document?.orientation || 'portrait';
  const margins: PageMargins = document?.margins || 'normal';
  const headerText = document?.headerText ?? `${companyName} · OFFICIAL DOCUMENT`;
  const footerText = document?.footerText ?? `${productName} Suite · Confidential`;
  const showPageNumbers = document?.showPageNumbers ?? true;

  // Load content into editor on mount or document switch
  useEffect(() => {
    if (editorRef.current && document && editorRef.current.innerHTML !== document.content) {
      editorRef.current.innerHTML = document.content;
      calculateStats();
    }
  }, [document?.id]);

  const calculateStats = () => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    setStats({ words, chars, minutes });
  };

  const handleInput = () => {
    if (!editorRef.current || !document) return;
    const content = editorRef.current.innerHTML;
    calculateStats();
    onUpdateDocument({
      ...document,
      content,
      updatedAt: new Date().toISOString(),
    });
  };

  const exec = (command: string, value: string | undefined = undefined) => {
    window.document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleInput();
  };

  if (!document) {
    return (
      <div className="uo-card p-8 text-center space-y-4">
        <FileText className="w-12 h-12 text-zinc-600 mx-auto" />
        <h3 className="text-base font-bold text-white">No Document Available</h3>
        <p className="text-xs text-zinc-400">Create a new Word-like document to start writing corporate reports or notes.</p>
        <button
          onClick={onCreateDocument}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-500 uo-neon-glow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newDocument}</span>
        </button>
      </div>
    );
  }

  // Insert Table in document
  const handleInsertTable = () => {
    const tableHtml = `
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; border: 1px solid #cbd5e1;">
        <thead>
          <tr style="background-color: #f8fafc;">
            <th style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; font-weight: bold;">Section / Item</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; font-weight: bold;">Responsible</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: right; font-weight: bold;">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px;">Financial Compliance Review</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px;">Executive Office</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: right;">Verified</td>
          </tr>
          <tr>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px;">Operational Delivery</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px;">Lead Operations</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: right;">In Progress</td>
          </tr>
        </tbody>
      </table>
      <p><br></p>
    `;
    exec('insertHTML', tableHtml);
  };

  // Image Insertion
  const handleInsertImageFromUrl = () => {
    const url = window.prompt('Enter Image URL (e.g. https://... or data:image/...):');
    if (url) {
      exec('insertHTML', `<img src="${url}" alt="Embedded Image" style="max-width: 100%; height: auto; border-radius: 8px; margin: 16px 0; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);" /><p><br></p>`);
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        exec('insertHTML', `<img src="${dataUrl}" alt="${file.name}" style="max-width: 100%; height: auto; border-radius: 8px; margin: 16px 0; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);" /><p><br></p>`);
      };
      reader.readAsDataURL(file);
    }
  };

  // Import Document (.docx / .html / .txt)
  const handleImportDocFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
      const newDoc: OfficeDocument = {
        id: `doc-${Date.now()}`,
        title: cleanTitle,
        author: companyName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        content: text.includes('<') ? text : `<p>${text.replace(/\n/g, '<br/>')}</p>`,
      };
      onUpdateDocument(newDoc);
      if (editorRef.current) {
        editorRef.current.innerHTML = newDoc.content;
        calculateStats();
      }
    };
    reader.readAsText(file);
  };

  // AI Assistant Action directly on Document
  const handleAiAction = async (type: 'expand' | 'summarize' | 'executive' | 'grammar' | 'translate') => {
    const currentHtml = editorRef.current?.innerHTML || '';
    const currentText = editorRef.current?.innerText || '';
    if (!currentText.trim()) return;

    setIsAiLoading(true);
    let promptText = '';
    if (type === 'expand') {
      promptText = `Expand and elaborate the following document content with more comprehensive enterprise details, operational scope, and structured points:\n\n${currentText}`;
    } else if (type === 'summarize') {
      promptText = `Provide a concise executive summary of the following document:\n\n${currentText}`;
    } else if (type === 'executive') {
      promptText = `Rewrite the following text into professional, authoritative corporate executive tone suitable for ${companyName}:\n\n${currentText}`;
    } else if (type === 'grammar') {
      promptText = `Proofread, correct any grammatical/spelling errors, and polish the following document content without altering key facts:\n\n${currentText}`;
    } else if (type === 'translate') {
      const isUrdu = /[\u0600-\u06FF]/.test(currentText);
      promptText = isUrdu 
        ? `Translate the following Urdu document into crisp, professional English:\n\n${currentText}`
        : `Translate the following English document into eloquent, professional Urdu (نستعلیق انداز):\n\n${currentText}`;
    }

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText, language }),
      });
      const data = await res.json();
      if (data.success && data.text) {
        const formatted = data.text.includes('<p>') 
          ? data.text 
          : `<p>${data.text.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br/>')}</p>`;
        
        if (type === 'summarize') {
          exec('insertHTML', `<blockquote><strong>Executive Summary:</strong><br/>${formatted}</blockquote><hr/>`);
        } else {
          if (editorRef.current) {
            editorRef.current.innerHTML = formatted;
            handleInput();
          }
        }
      }
    } catch (err) {
      console.error('Error in AI writing:', err);
      alert('AI assistant could not complete request. Please ensure Gemini is active.');
    } finally {
      setIsAiLoading(false);
      setAiModalOpen(false);
    }
  };

  // Export DOCX / Word
  const handleExportWord = (extension: 'docx' | 'doc' = 'docx') => {
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>${document.title}</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #1e293b; padding: 24pt; }
        h1 { font-size: 20pt; color: #0f172a; margin-bottom: 12pt; border-bottom: 2pt solid #dc2626; padding-bottom: 6pt; }
        h2 { font-size: 15pt; color: #1e293b; margin-top: 14pt; }
        table { border-collapse: collapse; width: 100%; margin: 12pt 0; }
        th, td { border: 1px solid #cbd5e1; padding: 6pt; }
        blockquote { border-left: 3pt solid #dc2626; margin: 10pt 0; padding-left: 10pt; color: #475569; font-style: italic; }
      </style>
      </head><body>
      <div style="font-size:9pt; color:#64748b; margin-bottom:12pt; text-transform:uppercase;">${headerText}</div>
      <h1>${document.title}</h1>`;
    const footer = `<div style="font-size:9pt; color:#64748b; margin-top:24pt; border-top:1px solid #cbd5e1; padding-top:6pt;">${footerText}</div></body></html>`;
    const sourceHtml = header + (editorRef.current?.innerHTML || '') + footer;
    
    const mimeType = extension === 'docx' 
      ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
      : 'application/msword';

    const blob = new Blob(['\ufeff' + sourceHtml], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = `${(document.title || 'document').replace(/[^a-zA-Z0-9_-]/g, '_')}.${extension}`;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
  };

  // Explicit Save
  const handleManualSave = () => {
    if (editorRef.current) {
      onUpdateDocument({
        ...document,
        content: editorRef.current.innerHTML,
        updatedAt: new Date().toISOString(),
      });
    }
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 2000);
  };

  // Delete Document
  const handleDeleteCurrentDocument = () => {
    if (window.confirm(`Are you sure you want to delete "${document.title}"?`)) {
      onDeleteDocument(document.id);
    }
  };

  // Paper styling calculation
  const getPageDimensions = () => {
    const isLandscape = orientation === 'landscape';
    switch (paperSize) {
      case 'Letter':
        return isLandscape ? 'max-w-[1100px] min-h-[850px]' : 'max-w-[850px] min-h-[1100px]';
      case 'Legal':
        return isLandscape ? 'max-w-[1400px] min-h-[850px]' : 'max-w-[850px] min-h-[1400px]';
      case 'A4':
      default:
        return isLandscape ? 'max-w-[1050px] min-h-[820px]' : 'max-w-[820px] min-h-[1050px]';
    }
  };

  const getMarginClass = () => {
    switch (margins) {
      case 'narrow': return 'p-6 sm:p-8';
      case 'wide': return 'p-12 sm:p-18';
      case 'normal':
      default:
        return 'p-8 sm:p-14';
    }
  };

  return (
    <div className="bg-[#0c0c10] rounded-2xl border border-white/[0.08] shadow-2xl flex flex-col h-[calc(100vh-8.5rem)] min-h-[550px] overflow-hidden">
      
      {/* Top Bar: Title & Primary Actions */}
      <div className="px-4 py-2.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-[#09090d] shrink-0">
        
        {/* Left: Document Switcher & Title */}
        <div className="flex items-center gap-2">
          {/* Document list dropdown */}
          <div className="relative">
            <button
              onClick={() => setDocListOpen(!docListOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.1] transition-colors whitespace-nowrap"
              title="Switch or manage documents"
            >
              <FolderOpen className="w-3.5 h-3.5 text-red-500" />
              <span className="hidden sm:inline">{documents.length} Docs</span>
              <ChevronDown className="w-3 h-3 text-zinc-500" />
            </button>

            {docListOpen && (
              <div className="absolute left-0 mt-1 w-64 bg-[#121218] border border-white/[0.12] rounded-xl shadow-2xl py-1.5 z-50 text-xs">
                <div className="px-3 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center justify-between">
                  <span>{t.documentsList}</span>
                  <button
                    onClick={() => {
                      onCreateDocument();
                      setDocListOpen(false);
                    }}
                    className="text-red-400 hover:text-red-300 font-bold"
                  >
                    + New
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto">
                  {documents.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => {
                        onSelectDocument(d.id);
                        setDocListOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-white/[0.05] ${
                        d.id === document.id ? 'bg-red-950/50 text-red-300 font-semibold border-l-2 border-red-500' : 'text-zinc-300'
                      }`}
                    >
                      <span className="truncate pr-2">
                        {language === 'ur' && d.titleUrdu ? d.titleUrdu : d.title}
                      </span>
                      {d.isDemo && (
                        <span className="text-[10px] text-amber-400 font-mono bg-amber-950/50 border border-amber-500/30 px-1 rounded-xs">Demo</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Title Editor */}
          <input
            type="text"
            value={document.title}
            onChange={(e) => onUpdateDocument({ ...document, title: e.target.value })}
            placeholder={t.documentTitle}
            className="text-sm sm:text-base font-bold text-white bg-transparent hover:bg-white/[0.04] focus:bg-white/[0.06] px-2 py-1 rounded-md border border-transparent hover:border-white/[0.1] focus:border-red-500 focus:outline-hidden transition-all max-w-[180px] sm:max-w-[300px] truncate"
          />

          <button
            onClick={onCreateDocument}
            title={t.newDocument}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.08] rounded-md transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden lg:flex items-center gap-2 text-xs text-zinc-400 mr-2 font-mono-tabular">
            <span>{stats.words} {t.wordCount}</span>
            <span>·</span>
            <span>{stats.chars} {t.characterCount}</span>
          </div>

          {/* Page Layout Settings */}
          <button
            onClick={() => setLayoutModalOpen(true)}
            title="Page Layout (Size, Margins, Orientation)"
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <Layout className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Layout ({paperSize})</span>
          </button>

          {/* Import DOCX / File */}
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Import Word, HTML or Text Document"
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".docx,.doc,.html,.txt"
            onChange={handleImportDocFile}
            className="hidden"
          />

          {/* Export DOCX */}
          <button
            onClick={() => handleExportWord('docx')}
            title="Export Microsoft Word (.docx)"
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">DOCX</span>
          </button>

          {/* Export PDF */}
          <button
            onClick={() => exportDocumentPdf(document, companyName || 'MS TECHNOLOGIES')}
            title={t.exportPdf}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden sm:inline">PDF</span>
          </button>

          {/* Print */}
          <button
            onClick={() => window.print()}
            title={t.print}
            className="p-1.5 text-zinc-300 hover:text-white hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Save */}
          <button
            onClick={handleManualSave}
            title="Save document"
            className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap ${
              saveFeedback
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                : 'bg-red-600 hover:bg-red-500 text-white border-red-500/50 uo-neon-glow'
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{saveFeedback ? 'Saved!' : t.save}</span>
          </button>

          {/* Delete Document */}
          {documents.length > 1 && (
            <button
              onClick={handleDeleteCurrentDocument}
              title={t.deleteDocument}
              className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-950/40 rounded-lg border border-transparent hover:border-red-500/30 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Ribbon Toolbar */}
      <div className="px-4 py-2 border-b border-white/[0.08] flex flex-wrap items-center gap-1.5 bg-[#111117] shrink-0 text-zinc-300 select-none">
        
        {/* Undo / Redo */}
        <button
          onClick={() => exec('undo')}
          className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => exec('redo')}
          className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />

        {/* Font Family Selector */}
        <select
          value={fontFamily}
          onChange={(e) => {
            setFontFamily(e.target.value);
            exec('fontName', e.target.value);
          }}
          className="text-xs bg-[#09090d] border border-white/[0.1] rounded-md px-2 py-1 text-zinc-200 focus:outline-hidden focus:border-red-500"
        >
          <option value="DM Sans">Modern Sans (DM Sans)</option>
          <option value="Plus Jakarta Sans">Executive Sans (Jakarta)</option>
          <option value="Georgia">Editorial Serif (Georgia)</option>
          <option value="JetBrains Mono">Monospace Code</option>
          <option value="Noto Nastaliq Urdu">Urdu Nastaliq (اردو)</option>
        </select>

        {/* Font Size Selector */}
        <select
          value={fontSize}
          onChange={(e) => {
            setFontSize(e.target.value);
            exec('fontSize', e.target.value);
          }}
          className="text-xs bg-[#09090d] border border-white/[0.1] rounded-md px-2 py-1 text-zinc-200 focus:outline-hidden focus:border-red-500"
        >
          <option value="1">10px</option>
          <option value="2">12px</option>
          <option value="3">14px (Normal)</option>
          <option value="4">16px</option>
          <option value="5">18px (H3)</option>
          <option value="6">24px (H2)</option>
          <option value="7">32px (H1)</option>
        </select>

        <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />

        {/* Styling buttons */}
        <button onClick={() => exec('bold')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Bold (Ctrl+B)">
          <Bold className="w-4 h-4" />
        </button>
        <button onClick={() => exec('italic')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Italic (Ctrl+I)">
          <Italic className="w-4 h-4" />
        </button>
        <button onClick={() => exec('underline')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Underline (Ctrl+U)">
          <Underline className="w-4 h-4" />
        </button>
        <button onClick={() => exec('strikeThrough')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Strikethrough">
          <Strikethrough className="w-4 h-4" />
        </button>

        {/* Alignments */}
        <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />
        <button onClick={() => exec('justifyLeft')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Align Left">
          <AlignLeft className="w-4 h-4" />
        </button>
        <button onClick={() => exec('justifyCenter')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Align Center">
          <AlignCenter className="w-4 h-4" />
        </button>
        <button onClick={() => exec('justifyRight')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Align Right">
          <AlignRight className="w-4 h-4" />
        </button>
        <button onClick={() => exec('justifyFull')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Justify">
          <AlignJustify className="w-4 h-4" />
        </button>

        {/* Headings */}
        <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />
        <button onClick={() => exec('formatBlock', '<h1>')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Heading 1">
          <Heading1 className="w-4 h-4" />
        </button>
        <button onClick={() => exec('formatBlock', '<h2>')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Heading 2">
          <Heading2 className="w-4 h-4" />
        </button>
        <button onClick={() => exec('formatBlock', '<h3>')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Heading 3">
          <Heading3 className="w-4 h-4" />
        </button>

        {/* Inserts: Table, Image, Divider, Date */}
        <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />
        <button onClick={handleInsertTable} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title={t.insertTable}>
          <Table className="w-4 h-4" />
        </button>
        <button onClick={handleInsertImageFromUrl} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Insert Image from URL">
          <ImageIcon className="w-4 h-4" />
        </button>
        <button onClick={() => imageInputRef.current?.click()} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title="Upload Image">
          <Upload className="w-4 h-4" />
        </button>
        <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />

        <button onClick={() => exec('insertHorizontalRule')} className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors" title={t.insertDivider}>
          <Minus className="w-4 h-4" />
        </button>

        {/* AI WRITING ASSISTANT RIBBON BUTTONS */}
        <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />
        <div className="flex items-center gap-1 bg-red-950/40 border border-red-500/30 rounded-lg p-0.5">
          <button
            disabled={isAiLoading}
            onClick={() => handleAiAction('expand')}
            className="px-2 py-1 text-[11px] font-bold text-red-300 hover:bg-red-600/30 hover:text-white rounded transition-colors flex items-center gap-1"
            title="Expand and elaborate document with AI"
          >
            <Sparkles className="w-3 h-3 text-red-400" />
            <span>AI Expand</span>
          </button>
          <button
            disabled={isAiLoading}
            onClick={() => handleAiAction('summarize')}
            className="px-2 py-1 text-[11px] font-bold text-red-300 hover:bg-red-600/30 hover:text-white rounded transition-colors"
            title="Insert executive summary"
          >
            Summarize
          </button>
          <button
            disabled={isAiLoading}
            onClick={() => handleAiAction('executive')}
            className="px-2 py-1 text-[11px] font-bold text-red-300 hover:bg-red-600/30 hover:text-white rounded transition-colors"
            title="Refine to executive tone"
          >
            Executive Tone
          </button>
          <button
            disabled={isAiLoading}
            onClick={() => handleAiAction('grammar')}
            className="px-2 py-1 text-[11px] font-bold text-red-300 hover:bg-red-600/30 hover:text-white rounded transition-colors"
            title="Fix grammar, spelling, and phrasing"
          >
            Grammar
          </button>
          <button
            disabled={isAiLoading}
            onClick={() => handleAiAction('translate')}
            className="px-2 py-1 text-[11px] font-bold text-red-300 hover:bg-red-600/30 hover:text-white rounded transition-colors"
            title="Translate Urdu ⇄ English"
          >
            Urdu ⇄ Eng
          </button>
        </div>

        {isAiLoading && (
          <span className="text-xs font-semibold text-red-400 animate-pulse flex items-center gap-1 ml-2">
            <Wand2 className="w-3.5 h-3.5" />
            <span>AI Processing...</span>
          </span>
        )}

        <button
          onClick={() => exec('removeFormat')}
          className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-400 hover:text-white ml-auto transition-colors"
          title="Clear Formatting"
        >
          <RemoveFormatting className="w-4 h-4" />
        </button>
      </div>

      {/* Document Viewport with Configurable Paper Layout (Crisp Printable White Paper on Dark Desk) */}
      <div className="flex-1 overflow-auto bg-[#16161e] p-4 sm:p-8 flex justify-center">
        <div 
          style={{ 
            transform: `scale(${zoomLevel / 100})`, 
            transformOrigin: 'top center',
            transition: 'transform 0.15s ease'
          }}
          className={`print-page w-full ${getPageDimensions()} bg-white ${getMarginClass()} shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] rounded-sm border border-zinc-300 print:shadow-none print:border-none print:p-0 print:m-0 flex flex-col justify-between`}
        >
          {/* Header Line */}
          <div className="border-b border-slate-200 pb-3 mb-6 flex items-center justify-between select-none text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <AppLogo
                size="xs"
                logoUrl={logoUrl}
                companyName={companyName}
                productName={productName}
              />
              <span className="font-bold text-slate-700 tracking-wider uppercase">
                {headerText}
              </span>
            </div>
            <div className="font-mono text-[10px]">
              {new Date().toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-US')}
            </div>
          </div>

          {/* ContentEditable Page */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyUp={calculateStats}
            dir={language === 'ur' ? 'rtl' : 'ltr'}
            style={{ fontFamily }}
            className="flex-1 outline-hidden prose prose-slate max-w-none leading-relaxed text-slate-800 focus:outline-hidden"
          />

          {/* Footer Line */}
          <div className="border-t border-slate-200 pt-3 mt-8 flex items-center justify-between select-none text-[10px] text-slate-400 font-mono">
            <span>{footerText}</span>
            {showPageNumbers && <span>Page 1 of 1</span>}
          </div>
        </div>
      </div>

      {/* Bottom Status & Zoom Bar */}
      <div className="px-4 py-1.5 border-t border-white/[0.08] flex items-center justify-between bg-[#09090d] text-xs text-zinc-400 shrink-0 select-none">
        <div className="flex items-center gap-3">
          <span className="font-mono uppercase">{paperSize} ({orientation})</span>
          <span>·</span>
          <span>{document.author}</span>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoomLevel(Math.max(60, zoomLevel - 10))}
            className="p-1 hover:bg-white/[0.08] rounded-md text-zinc-300"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[11px] w-10 text-center text-zinc-200">{zoomLevel}%</span>
          <button
            onClick={() => setZoomLevel(Math.min(150, zoomLevel + 10))}
            className="p-1 hover:bg-white/[0.08] rounded-md text-zinc-300"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Page Layout Settings Modal */}
      {layoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">Page Setup & Layout</h3>
              <button onClick={() => setLayoutModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-zinc-300 block mb-1">Paper Size</label>
                <select
                  value={paperSize}
                  onChange={(e) => onUpdateDocument({ ...document, paperSize: e.target.value as PaperSize })}
                  className="w-full bg-[#09090d] text-white border border-white/[0.12] rounded-lg p-2 focus:border-red-500 focus:outline-hidden"
                >
                  <option value="A4">A4 (210 x 297 mm)</option>
                  <option value="Letter">Letter (8.5 x 11 in)</option>
                  <option value="Legal">Legal (8.5 x 14 in)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-zinc-300 block mb-1">Orientation</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => onUpdateDocument({ ...document, orientation: 'portrait' })}
                    className={`flex-1 py-2 rounded-lg font-bold border transition-colors ${orientation === 'portrait' ? 'bg-red-950/60 text-red-300 border-red-500' : 'border-white/[0.1] text-zinc-400 hover:text-white'}`}
                  >
                    Portrait
                  </button>
                  <button
                    onClick={() => onUpdateDocument({ ...document, orientation: 'landscape' })}
                    className={`flex-1 py-2 rounded-lg font-bold border transition-colors ${orientation === 'landscape' ? 'bg-red-950/60 text-red-300 border-red-500' : 'border-white/[0.1] text-zinc-400 hover:text-white'}`}
                  >
                    Landscape
                  </button>
                </div>
              </div>

              <div>
                <label className="font-semibold text-zinc-300 block mb-1">Margins</label>
                <div className="flex gap-2">
                  {(['normal', 'narrow', 'wide'] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => onUpdateDocument({ ...document, margins: m })}
                      className={`flex-1 py-2 rounded-lg font-bold capitalize border transition-colors ${margins === m ? 'bg-red-950/60 text-red-300 border-red-500' : 'border-white/[0.1] text-zinc-400 hover:text-white'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold text-zinc-300 block mb-1">Header Text</label>
                <input
                  type="text"
                  value={headerText}
                  onChange={(e) => onUpdateDocument({ ...document, headerText: e.target.value })}
                  className="w-full bg-[#09090d] text-white border border-white/[0.12] rounded-lg p-2 focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-semibold text-zinc-300 block mb-1">Footer Text</label>
                <input
                  type="text"
                  value={footerText}
                  onChange={(e) => onUpdateDocument({ ...document, footerText: e.target.value })}
                  className="w-full bg-[#09090d] text-white border border-white/[0.12] rounded-lg p-2 focus:border-red-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setLayoutModalOpen(false)}
                className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-lg uo-neon-glow"
              >
                Apply Layout
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
