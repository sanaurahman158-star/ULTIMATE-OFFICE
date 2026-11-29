import React, { useState, useRef, useEffect } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  FileDown, 
  Upload, 
  Printer, 
  Plus, 
  Trash2, 
  Save, 
  DollarSign, 
  Percent, 
  Hash, 
  ChevronDown, 
  FolderOpen, 
  Copy, 
  Table as TableIcon,
  BarChart3,
  PieChart,
  LineChart,
  Sparkles,
  Calculator,
  Wand2,
  TrendingUp,
  X,
  Activity
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { CellData, SpreadsheetDoc, SheetTab } from '../types/office';
import { 
  colIndexToLetter, 
  letterToColIndex,
  evaluateFormula, 
  exportSheetToCsv, 
  formatCellValue, 
  parseCsvIntoSheet 
} from '../utils/spreadsheetEngine';
import { exportSpreadsheetPdf } from '../utils/pdfExport';
import { Language, translations } from '../utils/translations';

interface SpreadsheetEditorProps {
  spreadsheets: SpreadsheetDoc[];
  activeSpreadsheetId: string;
  onSelectSpreadsheet: (id: string) => void;
  onUpdateSpreadsheet: (updated: SpreadsheetDoc) => void;
  onCreateSpreadsheet: () => void;
  onDeleteSpreadsheet: (id: string) => void;
  currency: string;
  language: Language;
}

export const SpreadsheetEditor: React.FC<SpreadsheetEditorProps> = ({
  spreadsheets,
  activeSpreadsheetId,
  onSelectSpreadsheet,
  onUpdateSpreadsheet,
  onCreateSpreadsheet,
  onDeleteSpreadsheet,
  currency,
  language,
}) => {
  const t = translations[language];

  // Active spreadsheet
  const spreadsheet = spreadsheets.find(s => s.id === activeSpreadsheetId) || spreadsheets[0];
  const activeTab: SheetTab = spreadsheet?.sheets[spreadsheet.activeSheetIndex] || spreadsheet?.sheets[0] || {
    id: 'tab-1',
    name: 'Sheet 1',
    rows: 25,
    cols: 10,
    cells: {}
  };

  const [selectedCell, setSelectedCell] = useState<string>('A1');
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [cellInput, setCellInput] = useState<string>('');
  const [fxMenuOpen, setFxMenuOpen] = useState(false);
  const [workbookMenuOpen, setWorkbookMenuOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Ultimate Sheets Modals
  const [chartModalOpen, setChartModalOpen] = useState(false);
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie'>('bar');
  const [selectedChartCol, setSelectedChartCol] = useState('B');

  const [analysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [aiFormulaModalOpen, setAiFormulaModalOpen] = useState(false);
  const [aiFormulaPrompt, setAiFormulaPrompt] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);

  const activeCellData: CellData = activeTab?.cells[selectedCell] || {};

  // Keep formula bar in sync with selected cell
  useEffect(() => {
    if (activeCellData.formula) {
      setCellInput(activeCellData.formula);
    } else if (activeCellData.value !== undefined) {
      setCellInput(String(activeCellData.value));
    } else {
      setCellInput('');
    }
  }, [selectedCell, activeCellData]);

  if (!spreadsheet) {
    return (
      <div className="uo-card p-8 text-center space-y-4">
        <TableIcon className="w-12 h-12 text-zinc-600 mx-auto" />
        <h3 className="text-base font-bold text-white">No Spreadsheet Available</h3>
        <p className="text-xs text-zinc-400">Create an Excel-like workbook with formulas and multi-sheet tabs.</p>
        <button
          onClick={onCreateSpreadsheet}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-500 uo-neon-glow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newSpreadsheet}</span>
        </button>
      </div>
    );
  }

  // Update specific cell in active sheet
  const updateCell = (cellAddress: string, data: Partial<CellData>) => {
    const updatedCells = {
      ...activeTab.cells,
      [cellAddress]: {
        ...(activeTab.cells[cellAddress] || {}),
        ...data,
      },
    };

    const updatedSheets = [...spreadsheet.sheets];
    updatedSheets[spreadsheet.activeSheetIndex] = {
      ...activeTab,
      cells: updatedCells,
    };

    onUpdateSpreadsheet({
      ...spreadsheet,
      sheets: updatedSheets,
      updatedAt: new Date().toISOString(),
    });
  };

  // Commit formula or value from formula bar / inline edit
  const commitCellInput = (val: string) => {
    const trimmed = val.trim();
    if (trimmed.startsWith('=')) {
      updateCell(selectedCell, {
        formula: trimmed.toUpperCase(),
        value: undefined,
      });
    } else {
      const num = Number(trimmed);
      const isNum = !isNaN(num) && trimmed !== '';
      updateCell(selectedCell, {
        value: isNum ? num : trimmed,
        formula: undefined,
        format: isNum ? (activeCellData.format || 'number') : 'text',
      });
    }
  };

  // Update format attributes (bold, align, format, etc.)
  const updateActiveCellFormat = (attrs: Partial<CellData>) => {
    updateCell(selectedCell, attrs);
  };

  // Insert predefined formula
  const insertFx = (formulaName: string) => {
    const colMatch = selectedCell.match(/[A-Z]+/);
    const col = colMatch ? colMatch[0] : 'A';
    const rowMatch = selectedCell.match(/\d+/);
    const row = rowMatch ? parseInt(rowMatch[0], 10) : 1;
    const startRow = Math.max(1, row - 4);
    const endRow = Math.max(1, row - 1);
    
    const range = `${col}${startRow}:${col}${endRow}`;
    const formulaStr = `=${formulaName}(${range})`;
    setCellInput(formulaStr);
    commitCellInput(formulaStr);
    setFxMenuOpen(false);
  };

  // Sheet Tabs Management
  const handleAddSheetTab = () => {
    const newIndex = spreadsheet.sheets.length + 1;
    const newTab: SheetTab = {
      id: `tab-${Date.now()}`,
      name: `Sheet ${newIndex}`,
      rows: 25,
      cols: 10,
      cells: {},
    };
    onUpdateSpreadsheet({
      ...spreadsheet,
      sheets: [...spreadsheet.sheets, newTab],
      activeSheetIndex: spreadsheet.sheets.length,
    });
  };

  const handleDuplicateSheetTab = (index: number) => {
    const target = spreadsheet.sheets[index];
    if (!target) return;
    const duplicate: SheetTab = {
      ...target,
      id: `tab-${Date.now()}`,
      name: `${target.name} (Copy)`,
      cells: JSON.parse(JSON.stringify(target.cells)),
    };
    const updated = [...spreadsheet.sheets];
    updated.splice(index + 1, 0, duplicate);
    onUpdateSpreadsheet({
      ...spreadsheet,
      sheets: updated,
      activeSheetIndex: index + 1,
    });
  };

  const handleDeleteSheetTab = (index: number) => {
    if (spreadsheet.sheets.length <= 1) {
      alert('A workbook must have at least one sheet tab.');
      return;
    }
    const updated = spreadsheet.sheets.filter((_, idx) => idx !== index);
    onUpdateSpreadsheet({
      ...spreadsheet,
      sheets: updated,
      activeSheetIndex: Math.max(0, index - 1),
    });
  };

  // Real XLSX Export using SheetJS
  const handleExportXlsx = () => {
    const wb = XLSX.utils.book_new();
    spreadsheet.sheets.forEach(sh => {
      const data: any[][] = [];
      for (let r = 1; r <= sh.rows; r++) {
        const row: any[] = [];
        for (let c = 1; c <= sh.cols; c++) {
          const addr = `${colIndexToLetter(c)}${r}`;
          const cell = sh.cells[addr];
          if (cell?.formula) {
            row.push(evaluateFormula(cell.formula, sh.cells));
          } else if (cell?.value !== undefined) {
            row.push(cell.value);
          } else {
            row.push('');
          }
        }
        data.push(row);
      }
      const ws = XLSX.utils.aoa_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, sh.name);
    });
    XLSX.writeFile(wb, `${(spreadsheet.title || 'Workbook').replace(/[^a-zA-Z0-9_-]/g, '_')}.xlsx`);
  };

  // Real XLSX / CSV Import using SheetJS
  const handleWorkbookUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const arrayBuffer = evt.target?.result as ArrayBuffer;
        const wb = XLSX.read(arrayBuffer, { type: 'array' });
        const newSheets: SheetTab[] = wb.SheetNames.map((sheetName, sIdx) => {
          const ws = wb.Sheets[sheetName];
          const rowsJson: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
          const numRows = Math.max(25, rowsJson.length + 5);
          let maxCols = 10;
          rowsJson.forEach(r => { if (Array.isArray(r) && r.length > maxCols) maxCols = r.length; });
          maxCols = Math.max(10, maxCols + 2);
          
          const cells: Record<string, CellData> = {};
          rowsJson.forEach((row, rIdx) => {
            if (Array.isArray(row)) {
              row.forEach((val, cIdx) => {
                if (val !== undefined && val !== null && val !== '') {
                  const addr = `${colIndexToLetter(cIdx + 1)}${rIdx + 1}`;
                  const isNum = typeof val === 'number';
                  cells[addr] = {
                    value: val,
                    format: isNum ? 'number' : 'text',
                    bold: rIdx === 0
                  };
                }
              });
            }
          });

          return {
            id: `tab-${Date.now()}-${sIdx}`,
            name: sheetName,
            rows: numRows,
            cols: maxCols,
            cells
          };
        });

        if (newSheets.length > 0) {
          onUpdateSpreadsheet({
            ...spreadsheet,
            sheets: newSheets,
            activeSheetIndex: 0,
            updatedAt: new Date().toISOString()
          });
        }
      } catch (err) {
        console.error('Failed to parse workbook:', err);
        alert('Could not parse Excel workbook file.');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  // CSV Export Download
  const handleExportCsv = () => {
    const csvContent = exportSheetToCsv(activeTab.rows, activeTab.cols, activeTab.cells, currency);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${spreadsheet.title || 'spreadsheet'}_${activeTab.name}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // AI Formula Generator via Gemini
  const handleGenerateAiFormula = async () => {
    if (!aiFormulaPrompt.trim()) return;
    setIsAiThinking(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `You are an expert Excel formula engineer. The user wants a formula for their spreadsheet: "${aiFormulaPrompt}".
Selected cell is: ${selectedCell}.
Active sheet has columns A through J, rows 1 through 25.
Return ONLY the exact Excel formula starting with '=' (e.g. =SUM(B2:B10) or =IF(C2>100, C2*0.15, 0)), followed by a brief 1-line explanation.
Format:
FORMULA: =...
EXPLANATION: ...`,
          language
        })
      });
      const data = await res.json();
      if (data.success && data.text) {
        const formulaMatch = data.text.match(/FORMULA:\s*(=[^\n]+)/i);
        if (formulaMatch) {
          const formula = formulaMatch[1].trim();
          setCellInput(formula);
          commitCellInput(formula);
          setAiFormulaModalOpen(false);
          setAiFormulaPrompt('');
        } else {
          const rawMatch = data.text.match(/(=[A-Z0-9_:*+\-/()., "]+)/);
          if (rawMatch) {
            setCellInput(rawMatch[1]);
            commitCellInput(rawMatch[1]);
            setAiFormulaModalOpen(false);
            setAiFormulaPrompt('');
          }
        }
      }
    } catch (err) {
      console.error('Error generating AI formula:', err);
      alert('Could not generate AI formula. Please check Gemini config.');
    } finally {
      setIsAiThinking(false);
    }
  };

  // Calculate Data Analysis statistics on active sheet numbers
  const calculateAnalysisStats = () => {
    const nums: number[] = [];
    Object.values(activeTab.cells).forEach(cell => {
      let val = cell.value;
      if (cell.formula) {
        const computed = evaluateFormula(cell.formula, activeTab.cells);
        if (typeof computed === 'number') val = computed;
      }
      if (typeof val === 'number' && !isNaN(val)) {
        nums.push(val);
      }
    });

    if (nums.length === 0) {
      return { count: 0, sum: 0, avg: 0, min: 0, max: 0, variance: 0 };
    }

    const count = nums.length;
    const sum = nums.reduce((a, b) => a + b, 0);
    const avg = sum / count;
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const variance = nums.reduce((acc, n) => acc + Math.pow(n - avg, 2), 0) / count;

    return { count, sum, avg, min, max, variance: Math.round(variance * 100) / 100 };
  };

  const analysisStats = calculateAnalysisStats();

  // Extract values for Chart Modal
  const getChartData = () => {
    const colIdx = letterToColIndex(selectedChartCol);
    const items: { label: string; value: number }[] = [];
    for (let r = 1; r <= Math.min(15, activeTab.rows); r++) {
      const labelAddr = `A${r}`;
      const valAddr = `${selectedChartCol}${r}`;
      const label = activeTab.cells[labelAddr]?.value?.toString() || `Row ${r}`;
      let val = activeTab.cells[valAddr]?.value;
      if (activeTab.cells[valAddr]?.formula) {
        val = evaluateFormula(activeTab.cells[valAddr]!.formula!, activeTab.cells);
      }
      const num = Number(val);
      if (!isNaN(num) && num > 0) {
        items.push({ label, value: num });
      }
    }
    return items;
  };

  const chartData = getChartData();
  const maxChartVal = Math.max(...chartData.map(d => d.value), 1);

  // Explicit save action
  const handleManualSave = () => {
    onUpdateSpreadsheet({
      ...spreadsheet,
      updatedAt: new Date().toISOString(),
    });
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 2000);
  };

  return (
    <div className="bg-[#0c0c10] rounded-2xl border border-white/[0.08] shadow-2xl flex flex-col h-[calc(100vh-8.5rem)] min-h-[550px] overflow-hidden">
      
      {/* Top Header & Export Ribbon */}
      <div className="px-4 py-2.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-[#09090d] shrink-0">
        
        {/* Left: Workbook Selector & Title */}
        <div className="flex items-center gap-2">
          {/* Workbooks Dropdown Switcher */}
          <div className="relative">
            <button
              onClick={() => setWorkbookMenuOpen(!workbookMenuOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.1] transition-colors whitespace-nowrap"
              title="Switch or manage spreadsheets"
            >
              <FolderOpen className="w-3.5 h-3.5 text-red-500" />
              <span className="hidden sm:inline">{spreadsheets.length} Workbooks</span>
              <ChevronDown className="w-3 h-3 text-zinc-500" />
            </button>

            {workbookMenuOpen && (
              <div className="absolute left-0 mt-1 w-64 bg-[#121218] border border-white/[0.12] rounded-xl shadow-2xl py-1.5 z-50 text-xs">
                <div className="px-3 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center justify-between">
                  <span>{t.spreadsheetsList}</span>
                  <button
                    onClick={() => {
                      onCreateSpreadsheet();
                      setWorkbookMenuOpen(false);
                    }}
                    className="text-red-400 hover:text-red-300 font-bold"
                  >
                    + New
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto">
                  {spreadsheets.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        onSelectSpreadsheet(s.id);
                        setWorkbookMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-white/[0.05] ${
                        s.id === spreadsheet.id ? 'bg-red-950/50 text-red-300 font-semibold border-l-2 border-red-500' : 'text-zinc-300'
                      }`}
                    >
                      <span className="truncate pr-2">
                        {language === 'ur' && s.titleUrdu ? s.titleUrdu : s.title}
                      </span>
                      {s.isDemo && (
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
            value={spreadsheet.title}
            onChange={(e) => onUpdateSpreadsheet({ ...spreadsheet, title: e.target.value })}
            className="text-sm sm:text-base font-bold text-white bg-transparent hover:bg-white/[0.04] focus:bg-white/[0.06] px-2 py-1 rounded-md border border-transparent hover:border-white/[0.1] focus:border-red-500 focus:outline-hidden transition-all max-w-[200px] sm:max-w-[320px] truncate"
            title="Click to rename workbook"
          />

          <button
            onClick={onCreateSpreadsheet}
            title={t.newSpreadsheet}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.08] rounded-md transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          {/* AI Formula Assistant Trigger */}
          <button
            onClick={() => setAiFormulaModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-red-950/50 hover:bg-red-600/30 text-red-300 border border-red-500/35 rounded-lg transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-red-400" />
            <span>AI Formula</span>
          </button>

          {/* Charts Generator Trigger */}
          <button
            onClick={() => setChartModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap"
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Charts</span>
          </button>

          {/* Data Analysis Trigger */}
          <button
            onClick={() => setAnalysisModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap"
          >
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Analytics</span>
          </button>

          {/* File Picker input hidden for XLSX / CSV */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleWorkbookUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Import Excel (.xlsx) or CSV"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Import</span>
          </button>

          {/* Real XLSX Export */}
          <button
            onClick={handleExportXlsx}
            title="Export Excel Workbook (.xlsx)"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline font-bold">XLSX</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCsv}
            title={t.exportCsv}
            className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <span className="hidden sm:inline">CSV</span>
          </button>

          {/* Save Button */}
          <button
            onClick={handleManualSave}
            title="Save spreadsheet"
            className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap ${
              saveFeedback
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                : 'bg-red-600 hover:bg-red-500 text-white border-red-500/50 uo-neon-glow'
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{saveFeedback ? 'Saved!' : t.save}</span>
          </button>
        </div>
      </div>

      {/* Formatting & Style Toolbar */}
      <div className="px-4 py-2 border-b border-white/[0.08] flex flex-wrap items-center gap-1.5 bg-[#111117] shrink-0 text-zinc-300 select-none">
        <button
          onClick={() => updateActiveCellFormat({ bold: !activeCellData.bold })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.bold ? 'bg-red-600/25 text-red-300 font-bold' : ''}`}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => updateActiveCellFormat({ italic: !activeCellData.italic })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.italic ? 'bg-red-600/25 text-red-300' : ''}`}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => updateActiveCellFormat({ underline: !activeCellData.underline })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.underline ? 'bg-red-600/25 text-red-300' : ''}`}
          title="Underline"
        >
          <Underline className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />

        <button
          onClick={() => updateActiveCellFormat({ align: 'left' })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.align === 'left' ? 'bg-red-600/25 text-red-300' : ''}`}
          title="Align Left"
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => updateActiveCellFormat({ align: 'center' })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.align === 'center' ? 'bg-red-600/25 text-red-300' : ''}`}
          title="Align Center"
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          onClick={() => updateActiveCellFormat({ align: 'right' })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.align === 'right' ? 'bg-red-600/25 text-red-300' : ''}`}
          title="Align Right"
        >
          <AlignRight className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />

        <button
          onClick={() => updateActiveCellFormat({ format: 'currency' })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.format === 'currency' ? 'bg-emerald-950/60 border border-emerald-500/30' : ''}`}
          title="Currency"
        >
          <DollarSign className="w-4 h-4 text-emerald-400" />
        </button>
        <button
          onClick={() => updateActiveCellFormat({ format: 'percent' })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.format === 'percent' ? 'bg-sky-950/60 border border-sky-500/30' : ''}`}
          title="Percentage"
        >
          <Percent className="w-4 h-4 text-sky-400" />
        </button>
        <button
          onClick={() => updateActiveCellFormat({ format: 'number' })}
          className={`p-1.5 rounded-md hover:bg-white/[0.08] transition-colors ${activeCellData.format === 'number' ? 'bg-white/[0.12]' : ''}`}
          title="Number"
        >
          <Hash className="w-4 h-4 text-zinc-400" />
        </button>
      </div>

      {/* Formula Bar */}
      <div className="px-4 py-1.5 border-b border-white/[0.08] flex items-center gap-2 bg-[#09090d] shrink-0">
        <div className="text-xs font-mono font-bold text-red-400 bg-[#14141c] border border-red-500/30 rounded px-2.5 py-1 min-w-[50px] text-center">
          {selectedCell}
        </div>

        {/* fx functions menu */}
        <div className="relative">
          <button
            onClick={() => setFxMenuOpen(!fxMenuOpen)}
            className="flex items-center gap-1 text-xs font-serif italic font-bold text-red-400 bg-[#14141c] border border-white/[0.1] hover:border-red-500/40 rounded px-2 py-1"
            title="Formula Functions"
          >
            <span>fx</span>
            <ChevronDown className="w-3 h-3 text-zinc-500" />
          </button>

          {fxMenuOpen && (
            <div className="absolute left-0 mt-1 w-48 bg-[#121218] border border-white/[0.12] rounded-xl shadow-2xl py-1 z-50 text-xs">
              <div className="px-3 py-1 text-[10px] font-bold text-zinc-500 uppercase">Math & Stats</div>
              {['SUM', 'AVERAGE', 'COUNT', 'MIN', 'MAX', 'PRODUCT', 'IF', 'ROUND'].map((fn) => (
                <button
                  key={fn}
                  onClick={() => insertFx(fn)}
                  className="w-full text-left px-3 py-1.5 hover:bg-white/[0.06] flex items-center justify-between font-mono"
                >
                  <span className="font-bold text-zinc-100">{fn}</span>
                  <span className="text-[10px] text-zinc-500">Function</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Formula Input */}
        <input
          type="text"
          value={cellInput}
          onChange={(e) => setCellInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              commitCellInput(cellInput);
              const rowMatch = selectedCell.match(/\d+/);
              const colMatch = selectedCell.match(/[A-Z]+/);
              if (rowMatch && colMatch) {
                const nextRow = Math.min(activeTab.rows, parseInt(rowMatch[0], 10) + 1);
                setSelectedCell(`${colMatch[0]}${nextRow}`);
              }
            }
          }}
          onBlur={() => commitCellInput(cellInput)}
          placeholder={t.formulaPlaceholder}
          className="flex-1 text-xs font-mono text-zinc-100 bg-[#14141c] border border-white/[0.1] rounded px-3 py-1 focus:outline-hidden focus:border-red-500 focus:ring-1 focus:ring-red-500/40"
        />
      </div>

      {/* Spreadsheet Grid Viewport */}
      <div className="flex-1 overflow-auto bg-[#09090d] select-none">
        <table className="border-collapse table-fixed w-max bg-[#0e0e14]">
          <thead className="sticky top-0 z-10 bg-[#15151d] text-zinc-400 font-mono text-xs">
            <tr>
              <th className="w-10 border-b border-r border-white/[0.1] p-1 text-center bg-[#191923]"></th>
              {Array.from({ length: activeTab.cols }).map((_, colIdx) => (
                <th 
                  key={colIdx} 
                  className="w-28 border-b border-r border-white/[0.1] p-1.5 font-semibold text-center uppercase tracking-wider"
                >
                  {colIndexToLetter(colIdx + 1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: activeTab.rows }).map((_, rIdx) => {
              const rowNum = rIdx + 1;
              return (
                <tr key={rowNum} className="hover:bg-white/[0.02]">
                  {/* Row Header Index */}
                  <td className="sticky left-0 z-5 w-10 border-b border-r border-white/[0.1] p-1 text-center bg-[#15151d] text-zinc-500 font-mono text-[11px] font-semibold">
                    {rowNum}
                  </td>
                  {/* Cells */}
                  {Array.from({ length: activeTab.cols }).map((_, cIdx) => {
                    const colLetter = colIndexToLetter(cIdx + 1);
                    const addr = `${colLetter}${rowNum}`;
                    const cell = activeTab.cells[addr];
                    const isSelected = selectedCell === addr;
                    const isEditing = editingCell === addr;

                    let displayVal = '';
                    if (cell) {
                      if (cell.formula) {
                        displayVal = formatCellValue(evaluateFormula(cell.formula, activeTab.cells), cell.format, currency);
                      } else if (cell.value !== undefined) {
                        displayVal = formatCellValue(cell.value, cell.format, currency);
                      }
                    }

                    return (
                      <td
                        key={addr}
                        onClick={() => {
                          setSelectedCell(addr);
                          setEditingCell(null);
                        }}
                        onDoubleClick={() => {
                          setSelectedCell(addr);
                          setEditingCell(addr);
                        }}
                        style={{
                          fontWeight: cell?.bold ? 'bold' : 'normal',
                          fontStyle: cell?.italic ? 'italic' : 'normal',
                          textDecoration: cell?.underline ? 'underline' : 'none',
                          color: cell?.color || undefined,
                          backgroundColor: cell?.bg || undefined,
                          textAlign: cell?.align || (cell?.format === 'currency' || cell?.format === 'number' ? 'right' : 'left'),
                        }}
                        className={`h-7 border-b border-r border-white/[0.08] px-2 text-xs text-zinc-200 truncate overflow-hidden cursor-cell transition-colors font-sans ${
                          isSelected ? 'outline-2 outline-red-500 bg-red-950/25 z-1 relative' : ''
                        }`}
                      >
                        {isEditing ? (
                          <input
                            autoFocus
                            type="text"
                            defaultValue={cell?.formula || cell?.value?.toString() || ''}
                            onBlur={(e) => {
                              commitCellInput(e.target.value);
                              setEditingCell(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                commitCellInput(e.currentTarget.value);
                                setEditingCell(null);
                              } else if (e.key === 'Escape') {
                                setEditingCell(null);
                              }
                            }}
                            className="w-full h-full p-0 border-none outline-hidden bg-[#181822] text-white text-xs font-mono"
                          />
                        ) : (
                          displayVal
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bottom Tabs Bar */}
      <div className="px-4 py-1.5 border-t border-white/[0.08] flex items-center justify-between bg-[#09090d] shrink-0 select-none">
        <div className="flex items-center gap-1 overflow-x-auto">
          {spreadsheet.sheets.map((sheet, idx) => {
            const isTabActive = idx === spreadsheet.activeSheetIndex;
            return (
              <div
                key={sheet.id}
                onClick={() => onUpdateSpreadsheet({ ...spreadsheet, activeSheetIndex: idx })}
                className={`group flex items-center gap-2 px-3 py-1 text-xs font-medium rounded-t border-t border-x cursor-pointer transition-colors ${
                  isTabActive
                    ? 'bg-[#16161e] border-red-500/40 text-red-400 font-bold z-1'
                    : 'bg-white/[0.03] border-transparent text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
                }`}
              >
                <span>{sheet.name}</span>
                {spreadsheet.sheets.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSheetTab(idx);
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-400 text-zinc-500"
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}

          <button
            onClick={handleAddSheetTab}
            className="p-1 hover:bg-white/[0.08] rounded text-zinc-400 hover:text-white transition-colors"
            title={t.addSheetTab}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="text-[11px] text-zinc-500 font-mono hidden sm:block">
          {activeTab.rows} Rows × {activeTab.cols} Columns · {currency}
        </div>
      </div>

      {/* Embedded Chart Modal */}
      {chartModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base text-white">Embedded Chart Visualization</h3>
              </div>
              <button onClick={() => setChartModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-zinc-300">Column to Chart:</span>
                <select
                  value={selectedChartCol}
                  onChange={(e) => setSelectedChartCol(e.target.value)}
                  className="bg-[#09090d] text-white border border-white/[0.12] rounded px-2 py-1 font-mono font-bold focus:border-red-500 focus:outline-hidden"
                >
                  {['B', 'C', 'D', 'E', 'F'].map(col => (
                    <option key={col} value={col}>Column {col}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1">
                {(['bar', 'line', 'pie'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setChartType(type)}
                    className={`px-3 py-1 text-xs font-bold rounded capitalize transition-colors ${
                      chartType === type ? 'bg-red-600 text-white' : 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.1]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Chart SVG Graphic */}
            <div className="bg-[#09090d] rounded-xl p-6 border border-white/[0.08] min-h-[220px] flex items-end gap-3 justify-center">
              {chartData.length > 0 ? (
                chartData.map((item, idx) => {
                  const pct = Math.max(10, Math.round((item.value / maxChartVal) * 100));
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 max-w-[60px]">
                      <span className="text-[10px] font-mono font-bold text-zinc-300 truncate w-full text-center">
                        {item.value}
                      </span>
                      <div 
                        style={{ height: `${pct * 1.5}px` }}
                        className="w-full bg-gradient-to-t from-red-700 to-red-500 rounded-t-md hover:from-red-600 hover:to-red-400 transition-all shadow-[0_0_12px_rgba(220,38,38,0.4)]"
                      />
                      <span className="text-[10px] text-zinc-400 truncate w-full text-center font-semibold">
                        {item.label}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="text-xs text-zinc-500 self-center">
                  No positive numeric records found in Column {selectedChartCol}
                </div>
              )}
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setChartModalOpen(false)}
                className="px-4 py-1.5 text-xs font-bold bg-white/[0.08] hover:bg-white/[0.15] text-white rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Data Analysis Modal */}
      {analysisModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-base text-white">Workbook Data Analysis</h3>
              </div>
              <button onClick={() => setAnalysisModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#09090d] p-3 rounded-xl border border-white/[0.08]">
                <div className="text-zinc-400 font-semibold">Numeric Entries</div>
                <div className="text-xl font-bold font-mono text-white mt-1">{analysisStats.count} cells</div>
              </div>
              <div className="bg-[#09090d] p-3 rounded-xl border border-white/[0.08]">
                <div className="text-zinc-400 font-semibold">Total Gross Sum</div>
                <div className="text-xl font-bold font-mono text-red-400 mt-1">{currency} {analysisStats.sum.toLocaleString()}</div>
              </div>
              <div className="bg-[#09090d] p-3 rounded-xl border border-white/[0.08]">
                <div className="text-zinc-400 font-semibold">Arithmetic Average</div>
                <div className="text-xl font-bold font-mono text-white mt-1">{currency} {Math.round(analysisStats.avg).toLocaleString()}</div>
              </div>
              <div className="bg-[#09090d] p-3 rounded-xl border border-white/[0.08]">
                <div className="text-zinc-400 font-semibold">Variance</div>
                <div className="text-xl font-bold font-mono text-white mt-1">{analysisStats.variance}</div>
              </div>
              <div className="bg-[#09090d] p-3 rounded-xl border border-white/[0.08]">
                <div className="text-zinc-400 font-semibold">Minimum Value</div>
                <div className="text-xl font-bold font-mono text-white mt-1">{currency} {analysisStats.min}</div>
              </div>
              <div className="bg-[#09090d] p-3 rounded-xl border border-white/[0.08]">
                <div className="text-zinc-400 font-semibold">Maximum Value</div>
                <div className="text-xl font-bold font-mono text-white mt-1">{currency} {analysisStats.max}</div>
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setAnalysisModalOpen(false)}
                className="px-4 py-1.5 text-xs font-bold bg-white/[0.08] hover:bg-white/[0.15] text-white rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Formula Generator Modal */}
      {aiFormulaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-red-400" />
                <h3 className="font-bold text-base text-white">AI Formula Assistant</h3>
              </div>
              <button onClick={() => setAiFormulaModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-400">
              Describe the calculation you want in English or Urdu. The AI will generate the formula for cell <strong className="text-red-400 font-mono">{selectedCell}</strong>.
            </p>

            <textarea
              rows={3}
              value={aiFormulaPrompt}
              onChange={(e) => setAiFormulaPrompt(e.target.value)}
              placeholder="e.g., Sum column B from row 2 to 10, then subtract column C..."
              className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-3 focus:outline-hidden focus:border-red-500"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setAiFormulaModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={isAiThinking || !aiFormulaPrompt.trim()}
                onClick={handleGenerateAiFormula}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg uo-neon-glow"
              >
                {isAiThinking ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Calculating Formula...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Insert Formula</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
