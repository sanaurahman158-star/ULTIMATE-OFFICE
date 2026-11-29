import React, { useState } from 'react';
import { 
  Database, 
  Plus, 
  Search, 
  FileDown, 
  Trash2, 
  Edit3, 
  ChevronUp, 
  ChevronDown, 
  X, 
  Check, 
  FolderPlus,
  Filter
} from 'lucide-react';
import { ColumnType, DatabaseColumn, DatabaseTable } from '../types/office';
import { exportDatabasePdf } from '../utils/pdfExport';
import { Language, translations } from '../utils/translations';

interface DatabaseManagerProps {
  databases: DatabaseTable[];
  onUpdateDatabases: (updated: DatabaseTable[]) => void;
  currency: string;
  language: Language;
}

export const DatabaseManager: React.FC<DatabaseManagerProps> = ({
  databases,
  onUpdateDatabases,
  currency,
  language,
}) => {
  const t = translations[language];
  const [selectedTableId, setSelectedTableId] = useState<string>(databases[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Modals state
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [recordFormData, setRecordFormData] = useState<Record<string, any>>({});

  const [newTableModalOpen, setNewTableModalOpen] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTableDesc, setNewTableDesc] = useState('');
  const [newTableCols, setNewTableCols] = useState<{ label: string; type: ColumnType }[]>([
    { label: 'Name', type: 'text' },
    { label: 'Status', type: 'select' },
    { label: 'Amount', type: 'currency' },
  ]);

  const activeTable = databases.find(db => db.id === selectedTableId) || databases[0];

  if (!activeTable) {
    return <div className="uo-card p-8 text-center text-zinc-400">No database table available.</div>;
  }

  // Currency symbols
  const currencySymbols: Record<string, string> = {
    USD: '$',
    PKR: '₨ ',
    EUR: '€',
    GBP: '£',
    AED: 'AED ',
    SAR: 'SAR ',
  };
  const sym = currencySymbols[currency] || '$';

  // Sort & Filter rows
  const filteredRows = (activeTable.rows || []).filter(row => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(query)
    );
  }).sort((a, b) => {
    if (!sortCol) return 0;
    const valA = a[sortCol];
    const valB = b[sortCol];
    if (valA === valB) return 0;
    if (valA === undefined) return 1;
    if (valB === undefined) return -1;
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortDir === 'asc' ? valA - valB : valB - valA;
    }
    return sortDir === 'asc' 
      ? String(valA).localeCompare(String(valB)) 
      : String(valB).localeCompare(String(valA));
  });

  const handleSort = (colId: string) => {
    if (sortCol === colId) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(colId);
      setSortDir('asc');
    }
  };

  // Open Add Record
  const handleOpenAddRecord = () => {
    const initial: Record<string, any> = {};
    activeTable.columns.forEach(col => {
      if (col.type === 'number' || col.type === 'currency') initial[col.id] = 0;
      else if (col.type === 'date') initial[col.id] = new Date().toISOString().slice(0, 10);
      else if (col.type === 'select' && col.options?.length) initial[col.id] = col.options[0];
      else if (col.type === 'boolean') initial[col.id] = false;
      else initial[col.id] = '';
    });
    setRecordFormData(initial);
    setEditingRecordId(null);
    setRecordModalOpen(true);
  };

  // Open Edit Record
  const handleOpenEditRecord = (row: Record<string, any>) => {
    setRecordFormData({ ...row });
    setEditingRecordId(row.id);
    setRecordModalOpen(true);
  };

  // Save Record
  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    let updatedRows = [...activeTable.rows];
    if (editingRecordId) {
      updatedRows = updatedRows.map(r => r.id === editingRecordId ? { ...recordFormData, id: editingRecordId } : r);
    } else {
      const newRow = {
        ...recordFormData,
        id: `row-${Date.now()}`,
      };
      updatedRows.push(newRow);
    }

    const updatedDatabases = databases.map(db => 
      db.id === activeTable.id ? { ...db, rows: updatedRows } : db
    );
    onUpdateDatabases(updatedDatabases);
    setRecordModalOpen(false);
  };

  // Delete Record
  const handleDeleteRecord = (rowId: string) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    const updatedRows = activeTable.rows.filter(r => r.id !== rowId);
    const updatedDatabases = databases.map(db => 
      db.id === activeTable.id ? { ...db, rows: updatedRows } : db
    );
    onUpdateDatabases(updatedDatabases);
  };

  // Create New Custom Table
  const handleCreateCustomTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName.trim()) return;

    const cols: DatabaseColumn[] = newTableCols.map((c, i) => ({
      id: `col_${i}_${c.label.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      label: c.label,
      type: c.type,
      options: c.type === 'select' ? ['Active', 'Pending', 'Closed'] : undefined,
    }));

    const newTable: DatabaseTable = {
      id: `db-${Date.now()}`,
      name: newTableName,
      description: newTableDesc || 'Custom Enterprise Dataset',
      columns: cols,
      rows: [],
    };

    onUpdateDatabases([...databases, newTable]);
    setSelectedTableId(newTable.id);
    setNewTableModalOpen(false);
    setNewTableName('');
    setNewTableDesc('');
  };

  // Export CSV of Table
  const handleExportCsv = () => {
    const headers = activeTable.columns.map(c => `"${c.label}"`).join(',');
    const rows = activeTable.rows.map(r => 
      activeTable.columns.map(c => `"${String(r[c.id] ?? '').replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    const csvData = `${headers}\n${rows}`;
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeTable.name.replace(/\s+/g, '_')}_records.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Controls & Table Selection Tabs */}
      <div className="uo-card p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Table Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {databases.map(db => (
              <button
                key={db.id}
                onClick={() => setSelectedTableId(db.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 border ${
                  db.id === activeTable.id
                    ? 'bg-red-600/20 text-white border-red-500/40 shadow-[0_0_16px_-4px_rgba(220,38,38,0.45)]'
                    : 'bg-white/[0.03] text-zinc-300 border-white/[0.06] hover:bg-white/[0.07]'
                }`}
              >
                <Database className={`w-3.5 h-3.5 ${db.id === activeTable.id ? 'text-red-400' : 'text-zinc-400'}`} />
                <span>{language === 'ur' && db.nameUrdu ? db.nameUrdu : db.name}</span>
                <span className="text-[10px] opacity-75 font-mono">({db.rows.length})</span>
              </button>
            ))}

            <button
              onClick={() => setNewTableModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/[0.06] rounded-lg border border-dashed border-white/[0.15] transition-colors whitespace-nowrap shrink-0"
            >
              <FolderPlus className="w-3.5 h-3.5 text-red-400" />
              <span>{t.createNewTable}</span>
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden sm:inline">{t.exportCsv}</span>
            </button>

            <button
              onClick={() => exportDatabasePdf(activeTable)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5 text-red-400" />
              <span>{t.exportPdf}</span>
            </button>

            <button
              onClick={handleOpenAddRecord}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-all uo-neon-glow whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addRecordTitle}</span>
            </button>
          </div>

        </div>

        {/* Search & Meta Bar */}
        <div className="mt-4 pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.search}
              className="w-full pl-9 pr-3 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.1] rounded-lg focus:border-red-500 focus:outline-hidden"
            />
          </div>

          <div className="text-xs text-zinc-400">
            <span>{t.totalRecords}: <strong className="font-mono text-white">{filteredRows.length}</strong></span>
          </div>
        </div>
      </div>

      {/* Main Database Table Grid */}
      <div className="uo-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#09090d] border-b border-white/[0.08] text-zinc-400 font-semibold select-none">
                {activeTable.columns.map((col) => (
                  <th
                    key={col.id}
                    onClick={() => handleSort(col.id)}
                    className="px-4 py-3 cursor-pointer hover:bg-white/[0.04] transition-colors whitespace-nowrap"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{language === 'ur' && col.labelUrdu ? col.labelUrdu : col.label}</span>
                      {sortCol === col.id ? (
                        sortDir === 'asc' ? <ChevronUp className="w-3 h-3 text-red-400" /> : <ChevronDown className="w-3 h-3 text-red-400" />
                      ) : (
                        <span className="opacity-0 hover:opacity-50">↕</span>
                      )}
                    </div>
                  </th>
                ))}
                <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={activeTable.columns.length + 1} className="p-8 text-center text-zinc-500">
                    {t.noRecordsFound}
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.03] transition-colors group">
                    {activeTable.columns.map((col) => {
                      const val = row[col.id];
                      return (
                        <td key={col.id} className="px-4 py-3 text-zinc-300 whitespace-nowrap font-medium">
                          {col.type === 'currency' ? (
                            <span className="font-mono-tabular font-semibold text-white">
                              {sym}{Number(val || 0).toLocaleString()}
                            </span>
                          ) : col.type === 'date' ? (
                            <span className="font-mono text-zinc-400">{val || '—'}</span>
                          ) : col.type === 'select' ? (
                            <span className="text-zinc-200">
                              {val || '—'}
                            </span>
                          ) : (
                            String(val ?? '—')
                          )}
                        </td>
                      );
                    })}

                    {/* Actions */}
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5 opacity-90 group-hover:opacity-100">
                        <button
                          onClick={() => handleOpenEditRecord(row)}
                          className="p-1 text-zinc-400 hover:text-white rounded-md hover:bg-white/[0.08]"
                          title={t.edit}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRecord(row.id)}
                          className="p-1 text-zinc-400 hover:text-red-400 rounded-md hover:bg-red-950/40"
                          title={t.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Record Modal */}
      {recordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#111117] rounded-2xl shadow-2xl border border-white/[0.12] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">
                {editingRecordId ? t.editRecordTitle : t.addRecordTitle}
              </h3>
              <button
                onClick={() => setRecordModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="p-6 space-y-4">
              {activeTable.columns.map((col) => (
                <div key={col.id} className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300 block">
                    {language === 'ur' && col.labelUrdu ? col.labelUrdu : col.label}
                  </label>

                  {col.type === 'select' ? (
                    <select
                      value={recordFormData[col.id] || ''}
                      onChange={(e) => setRecordFormData({ ...recordFormData, [col.id]: e.target.value })}
                      className="w-full px-3 py-2 text-xs text-white border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden bg-[#09090d]"
                    >
                      {(col.options || ['Active', 'Pending', 'Closed']).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : col.type === 'date' ? (
                    <input
                      type="date"
                      value={recordFormData[col.id] || ''}
                      onChange={(e) => setRecordFormData({ ...recordFormData, [col.id]: e.target.value })}
                      className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                    />
                  ) : col.type === 'number' || col.type === 'currency' ? (
                    <input
                      type="number"
                      step="any"
                      value={recordFormData[col.id] ?? ''}
                      onChange={(e) => setRecordFormData({ ...recordFormData, [col.id]: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                    />
                  ) : (
                    <input
                      type="text"
                      value={recordFormData[col.id] || ''}
                      onChange={(e) => setRecordFormData({ ...recordFormData, [col.id]: e.target.value })}
                      className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                    />
                  )}
                </div>
              ))}

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setRecordModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors uo-neon-glow"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Custom Table Modal */}
      {newTableModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#111117] rounded-2xl shadow-2xl border border-white/[0.12] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">{t.createNewTable}</h3>
              <button
                onClick={() => setNewTableModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomTable} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  {t.tableName} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Suppliers & Vendors"
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  {t.tableDescription}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Master directory of registered international vendors"
                  value={newTableDesc}
                  onChange={(e) => setNewTableDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                />
              </div>

              {/* Columns builder */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-200">Columns Schema</span>
                  <button
                    type="button"
                    onClick={() => setNewTableCols([...newTableCols, { label: `Column ${newTableCols.length + 1}`, type: 'text' }])}
                    className="text-xs font-semibold text-red-400 hover:text-red-300"
                  >
                    + Add Column
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {newTableCols.map((col, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={col.label}
                        onChange={(e) => {
                          const updated = [...newTableCols];
                          updated[idx].label = e.target.value;
                          setNewTableCols(updated);
                        }}
                        className="flex-1 px-2.5 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-md"
                        placeholder="Column Name"
                      />
                      <select
                        value={col.type}
                        onChange={(e) => {
                          const updated = [...newTableCols];
                          updated[idx].type = e.target.value as ColumnType;
                          setNewTableCols(updated);
                        }}
                        className="text-xs text-white border border-white/[0.12] rounded-md px-2 py-1.5 bg-[#09090d]"
                      >
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="currency">Currency</option>
                        <option value="date">Date</option>
                        <option value="select">Select / Status</option>
                      </select>
                      {newTableCols.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setNewTableCols(newTableCols.filter((_, i) => i !== idx))}
                          className="text-zinc-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setNewTableModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg uo-neon-glow"
                >
                  {t.create}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
