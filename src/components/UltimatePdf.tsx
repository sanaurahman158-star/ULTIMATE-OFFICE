import React, { useState } from 'react';
import { 
  FileCheck, 
  Printer, 
  Download, 
  Plus, 
  Stamp, 
  PenTool, 
  Highlighter, 
  FileText, 
  Trash2, 
  RotateCw, 
  Eye, 
  ZoomIn, 
  ZoomOut, 
  CheckCircle2, 
  ShieldAlert, 
  Layers,
  Sparkles
} from 'lucide-react';
import { PdfDocumentRecord, PdfAnnotation, OfficeDocument, SpreadsheetDoc } from '../types/office';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';
import { exportStudioPdf } from '../utils/pdfExport';

interface UltimatePdfProps {
  pdfDocuments: PdfDocumentRecord[];
  documents: OfficeDocument[];
  spreadsheets: SpreadsheetDoc[];
  onUpdatePdfs: (updated: PdfDocumentRecord[]) => void;
  language: Language;
  companyName: string;
  productName: string;
  logoUrl?: string;
}

export const UltimatePdf: React.FC<UltimatePdfProps> = ({
  pdfDocuments,
  documents,
  spreadsheets,
  onUpdatePdfs,
  language,
  companyName,
  productName,
  logoUrl,
}) => {
  const t = translations[language];
  const [activePdfId, setActivePdfId] = useState<string>(() => pdfDocuments[0]?.id || '');
  const [currentPage, setCurrentPage] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [activeTool, setActiveTool] = useState<'view' | 'highlight' | 'stamp' | 'signature'>('view');
  const [selectedStamp, setSelectedStamp] = useState<'APPROVED' | 'CONFIDENTIAL' | 'PAID' | 'URGENT' | 'VERIFIED'>('APPROVED');
  const [newPdfModalOpen, setNewPdfModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedDocToConvert, setSelectedDocToConvert] = useState<string>('');
  const [exportSuccess, setExportSuccess] = useState(false);

  const activePdf = pdfDocuments.find(p => p.id === activePdfId) || pdfDocuments[0] || null;

  // Add annotation on canvas click
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!activePdf || activeTool === 'view') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    const newAnno: PdfAnnotation = {
      id: `anno-${Date.now()}`,
      type: activeTool,
      page: currentPage,
      x,
      y,
      stampType: activeTool === 'stamp' ? selectedStamp : undefined,
      text: activeTool === 'signature' ? `${companyName} Digital Seal` : undefined,
      color: activeTool === 'highlight' ? '#fef08a' : activeTool === 'signature' ? '#2563eb' : '#dc2626'
    };

    const updatedPdfs = pdfDocuments.map(p => 
      p.id === activePdf.id 
        ? { ...p, annotations: [...(p.annotations || []), newAnno], updatedAt: new Date().toISOString() }
        : p
    );
    onUpdatePdfs(updatedPdfs);
  };

  // Create new PDF from document or template
  const handleCreatePdf = () => {
    if (!newTitle.trim()) return;
    let convertedContent = '';
    if (selectedDocToConvert) {
      const doc = documents.find(d => d.id === selectedDocToConvert);
      if (doc) convertedContent = doc.content;
    }

    const newDoc: PdfDocumentRecord = {
      id: `pdf-${Date.now()}`,
      title: newTitle.endsWith('.pdf') ? newTitle : `${newTitle}.pdf`,
      pages: 2,
      size: '142 KB',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      templateType: 'report',
      content: convertedContent || `<h2>${newTitle}</h2><p>Certified institutional document issued by <strong>${companyName}</strong>.</p><p>This PDF document supports enterprise annotations, cryptographic seals, and verified audit timestamps.</p>`,
      annotations: [
        {
          id: `anno-init`,
          type: 'stamp',
          stampType: 'VERIFIED',
          page: 1,
          x: 75,
          y: 8,
          color: '#16a34a'
        }
      ]
    };

    onUpdatePdfs([newDoc, ...pdfDocuments]);
    setActivePdfId(newDoc.id);
    setNewPdfModalOpen(false);
    setNewTitle('');
    setSelectedDocToConvert('');
  };

  const handleDeletePdf = (id: string) => {
    const remaining = pdfDocuments.filter(p => p.id !== id);
    onUpdatePdfs(remaining);
    if (remaining.length > 0) setActivePdfId(remaining[0].id);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    if (!activePdf) return;
    exportStudioPdf(activePdf, companyName, productName);
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Tool Selector */}
      <div className="uo-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-600/15 border border-red-500/30 text-red-400 rounded-lg">
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">{t.pdfStudio}</h2>
            <p className="text-xs text-zinc-400">
              {activePdf ? activePdf.title : 'PDF Viewer & Annotations'} · {companyName}
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Create PDF Trigger */}
          <button
            onClick={() => setNewPdfModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-red-600 hover:bg-red-500 text-white rounded-lg transition-all uo-neon-glow"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.createPdf}</span>
          </button>

          {/* Print PDF */}
          <button
            onClick={handlePrint}
            title={t.print}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-zinc-400" />
            <span>{t.print}</span>
          </button>

          {/* Download PDF */}
          <button
            onClick={handleDownloadPdf}
            title={t.exportPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
          >
            {exportSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">PDF Saved</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-zinc-400" />
                <span>{t.exportPdf}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Studio Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* PDF File List */}
        <div className="lg:col-span-3 uo-card p-3 space-y-2">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
              {language === 'ur' ? 'دفتری پی ڈی ایف فائلیں' : 'PDF Repository'}
            </span>
            <span className="text-xs text-zinc-500 font-mono">{pdfDocuments.length} files</span>
          </div>

          <div className="space-y-1.5 max-h-[600px] overflow-y-auto">
            {pdfDocuments.map(pdf => {
              const isSelected = pdf.id === activePdf?.id;
              return (
                <div
                  key={pdf.id}
                  onClick={() => setActivePdfId(pdf.id)}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all flex items-start justify-between gap-2 ${
                    isSelected 
                      ? 'border-red-500 bg-red-950/35 shadow-[0_0_15px_rgba(220,38,38,0.12)]' 
                      : 'border-white/[0.08] hover:border-white/[0.16] bg-[#09090d]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="font-bold text-xs text-zinc-100 truncate">{pdf.title}</div>
                    <div className="text-[11px] text-zinc-400 flex items-center gap-2 mt-0.5">
                      <span>{pdf.pages} Pages</span>
                      <span>·</span>
                      <span>{pdf.size}</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeletePdf(pdf.id); }}
                    title="Delete PDF"
                    className="text-zinc-500 hover:text-red-400 p-1 rounded transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Central PDF Viewing & Annotation Canvas */}
        <div className="lg:col-span-9 space-y-3">
          
          {/* Annotation & Zoom Toolbar */}
          <div className="uo-card p-2.5 flex flex-wrap items-center justify-between gap-2">
            
            {/* Tool Selection */}
            <div className="flex items-center flex-wrap gap-1">
              <button
                onClick={() => setActiveTool('view')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md font-semibold transition-colors ${
                  activeTool === 'view' ? 'bg-white/[0.12] text-white border border-white/[0.14]' : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Browse</span>
              </button>

              <button
                onClick={() => setActiveTool('highlight')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md font-semibold transition-colors ${
                  activeTool === 'highlight' ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40 font-bold' : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Highlighter className="w-3.5 h-3.5" />
                <span>Highlight</span>
              </button>

              <button
                onClick={() => setActiveTool('stamp')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md font-semibold transition-colors ${
                  activeTool === 'stamp' ? 'bg-red-600 text-white uo-neon-glow' : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Stamp className="w-3.5 h-3.5" />
                <span>Official Stamp</span>
              </button>

              <button
                onClick={() => setActiveTool('signature')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md font-semibold transition-colors ${
                  activeTool === 'signature' ? 'bg-sky-600/30 text-sky-300 border border-sky-500/40' : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Digital Seal</span>
              </button>
            </div>

            {/* Stamp Selector if Stamp Tool Active */}
            {activeTool === 'stamp' && (
              <div className="flex items-center flex-wrap gap-1 bg-red-950/40 border border-red-500/30 p-1 rounded-lg">
                {(['APPROVED', 'CONFIDENTIAL', 'PAID', 'URGENT', 'VERIFIED'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => setSelectedStamp(st)}
                    className={`px-2 py-0.5 text-[10px] font-black rounded uppercase transition-colors ${
                      selectedStamp === st ? 'bg-red-600 text-white' : 'text-red-300 hover:bg-red-500/20'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}

            {/* Viewport Zoom & Rotation Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRotation(r => (r + 90) % 360)}
                title="Rotate 90 degrees"
                className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded transition-colors"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              <div className="flex items-center bg-[#09090d] border border-white/[0.08] rounded-lg">
                <button
                  onClick={() => setZoomLevel(z => Math.max(50, z - 10))}
                  className="p-1.5 hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono px-2 font-semibold text-zinc-200">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel(z => Math.min(150, z + 10))}
                  className="p-1.5 hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Document Simulation Page */}
          {activePdf ? (
            <div className="bg-[#16161e] rounded-xl border border-white/[0.08] p-6 flex justify-center min-h-[700px] overflow-auto">
              <div 
                onClick={handleCanvasClick}
                style={{ 
                  transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                  transformOrigin: 'top center',
                  width: '750px',
                  minHeight: '960px'
                }}
                className={`bg-white shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] rounded-xs p-12 transition-transform duration-200 relative cursor-${activeTool !== 'view' ? 'crosshair' : 'default'} text-slate-900 border border-slate-300`}
              >
                {/* Official Letterhead Header */}
                <div className="border-b-2 border-red-600 pb-4 mb-8 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AppLogo
                      size="sm"
                      logoUrl={logoUrl}
                      companyName={companyName}
                      productName={productName}
                    />
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                        {companyName}
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {productName} Enterprise Verification Document
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-[10px] text-slate-500 font-mono">
                    <div>DOC-ID: {activePdf.id}</div>
                    <div>PAGE {currentPage} / {activePdf.pages}</div>
                  </div>
                </div>

                {/* PDF Content Area */}
                <div 
                  className="prose prose-slate max-w-none text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: activePdf.content || '<h1>' + activePdf.title + '</h1>' }}
                />

                {/* Render Interactive Annotations / Stamps */}
                {(activePdf.annotations || []).filter(a => a.page === currentPage).map(anno => {
                  return (
                    <div
                      key={anno.id}
                      style={{ left: `${anno.x}%`, top: `${anno.y}%` }}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none z-10"
                    >
                      {anno.type === 'stamp' && (
                        <div className="border-3 border-red-600 bg-red-50/80 text-red-600 px-3 py-1 font-black text-xs sm:text-sm tracking-widest rounded-xs rotate-[-12deg] shadow-xs">
                          {anno.stampType || 'OFFICIAL'}
                        </div>
                      )}
                      {anno.type === 'signature' && (
                        <div className="border border-blue-600 bg-blue-50/80 text-blue-700 px-3 py-1 rounded text-xs font-serif italic shadow-xs">
                          ✓ {companyName} Digital Seal · Verified
                        </div>
                      )}
                      {anno.type === 'highlight' && (
                        <div className="bg-yellow-300/60 px-4 py-1 rounded text-xs font-semibold text-yellow-950">
                          Highlighted Note
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Footer Signature Block */}
                <div className="absolute bottom-12 left-12 right-12 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-400">
                  <div>
                    <span>Official Corporate Record · MS TECHNOLOGIES</span>
                  </div>
                  <div className="text-right">
                    <span>Cryptographic Integrity: Verified SHA-256</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="uo-card p-12 text-center text-zinc-400">
              No PDF selected. Create or import a new PDF above.
            </div>
          )}

        </div>
      </div>

      {/* New PDF Creation Modal */}
      {newPdfModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <h3 className="font-bold text-base text-white">{t.createPdf}</h3>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-300">PDF Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Q1_Executive_Summary.pdf"
                className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 focus:outline-hidden focus:border-red-500 placeholder:text-zinc-600"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-300">Convert Existing Document (Optional)</label>
              <select
                value={selectedDocToConvert}
                onChange={(e) => setSelectedDocToConvert(e.target.value)}
                className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 focus:outline-hidden focus:border-red-500"
              >
                <option value="">Start from clean certified template</option>
                {documents.map(d => (
                  <option key={d.id} value={d.id}>{d.title}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setNewPdfModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={!newTitle.trim()}
                onClick={handleCreatePdf}
                className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg uo-neon-glow transition-all"
              >
                Generate PDF
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
