import React, { useState } from 'react';
import { 
  Cloud, 
  FileText, 
  FileSpreadsheet, 
  Layers, 
  FileCheck, 
  HardDrive, 
  Star, 
  Clock, 
  Share2, 
  Download, 
  Trash2, 
  RefreshCw, 
  Upload, 
  History, 
  CheckCircle2, 
  ShieldCheck, 
  Search,
  Filter,
  Users
} from 'lucide-react';
import { CloudFile, FileVersion } from '../types/office';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface UltimateCloudProps {
  files: CloudFile[];
  onUpdateFiles: (updated: CloudFile[]) => void;
  language: Language;
  companyName: string;
  productName: string;
  lastSaved: string;
}

export const UltimateCloud: React.FC<UltimateCloudProps> = ({
  files,
  onUpdateFiles,
  language,
  companyName,
  productName,
  lastSaved,
}) => {
  const t = translations[language];
  const [filterType, setFilterType] = useState<'all' | 'document' | 'spreadsheet' | 'presentation' | 'pdf' | 'starred'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFileForHistory, setSelectedFileForHistory] = useState<CloudFile | null>(null);
  const [selectedFileForShare, setSelectedFileForShare] = useState<CloudFile | null>(null);
  const [shareEmail, setShareEmail] = useState('');
  const [shareRole, setShareRole] = useState<'Editor' | 'Viewer'>('Editor');

  const filteredFiles = files.filter(f => {
    if (filterType === 'starred') {
      if (!f.starred) return false;
    } else if (filterType !== 'all') {
      if (f.type !== filterType) return false;
    }
    if (searchQuery) {
      return f.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const toggleStar = (id: string) => {
    onUpdateFiles(files.map(f => f.id === id ? { ...f, starred: !f.starred } : f));
  };

  const handleDeleteFile = (id: string) => {
    onUpdateFiles(files.filter(f => f.id !== id));
  };

  const handleShareFile = () => {
    if (!selectedFileForShare || !shareEmail.trim()) return;
    const currentShared = selectedFileForShare.sharedWith || [];
    const updated = files.map(f => 
      f.id === selectedFileForShare.id 
        ? { ...f, sharedWith: [...currentShared, `${shareEmail} (${shareRole})`] }
        : f
    );
    onUpdateFiles(updated);
    setShareEmail('');
    setSelectedFileForShare(null);
  };

  const handleRollbackVersion = (version: FileVersion) => {
    if (!selectedFileForHistory) return;
    alert(`Rollback to Version ${version.version} restored successfully for ${selectedFileForHistory.name}`);
    setSelectedFileForHistory(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Cloud Status Strip */}
      <div className="uo-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-950/60 border border-red-500/30 text-red-400 rounded-xl">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">{t.cloudDrive}</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-bold uppercase">
                SYNCED
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              AES-256 Cloud Vault · {companyName} {productName}
            </p>
          </div>
        </div>

        {/* Quota & Sync Details */}
        <div className="flex items-center gap-6">
          <div className="hidden sm:block text-right">
            <div className="text-xs font-semibold text-zinc-300">Storage Used: 24.8 MB / 10 GB</div>
            <div className="w-36 h-2 bg-white/[0.06] rounded-full mt-1 overflow-hidden border border-white/[0.08]">
              <div className="h-full bg-gradient-to-r from-red-700 to-red-500 rounded-full w-[4%]" />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Synced: {new Date(lastSaved).toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="uo-card p-3 flex flex-wrap items-center justify-between gap-3">
        {/* Type Tabs */}
        <div className="flex items-center flex-wrap gap-1">
          {[
            { id: 'all', label: t.allFiles, icon: HardDrive },
            { id: 'document', label: 'Documents', icon: FileText },
            { id: 'spreadsheet', label: 'Sheets', icon: FileSpreadsheet },
            { id: 'presentation', label: 'Presentations', icon: Layers },
            { id: 'pdf', label: 'PDFs', icon: FileCheck },
            { id: 'starred', label: t.starredFiles, icon: Star }
          ].map(tab => {
            const Icon = tab.icon;
            const isCurrent = filterType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isCurrent 
                    ? 'bg-red-600 text-white font-bold uo-neon-glow' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-500 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search drive files..."
            className="w-full text-xs text-white bg-[#09090d] pl-8 pr-3 py-2 border border-white/[0.1] rounded-lg focus:outline-hidden focus:border-red-500"
          />
        </div>
      </div>

      {/* Files Grid / Table */}
      <div className="uo-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#09090d] border-b border-white/[0.08] text-zinc-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 w-8"></th>
                <th className="py-3 px-4">File Name</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Last Modified</th>
                <th className="py-3 px-4">Access Role</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredFiles.map(file => {
                const getIcon = () => {
                  switch(file.type) {
                    case 'document': return <FileText className="w-4 h-4 text-sky-400" />;
                    case 'spreadsheet': return <FileSpreadsheet className="w-4 h-4 text-emerald-400" />;
                    case 'presentation': return <Layers className="w-4 h-4 text-orange-400" />;
                    case 'pdf': return <FileCheck className="w-4 h-4 text-red-400" />;
                    default: return <HardDrive className="w-4 h-4 text-zinc-400" />;
                  }
                };

                return (
                  <tr key={file.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3 px-4">
                      <button 
                        onClick={() => toggleStar(file.id)}
                        className="text-zinc-600 hover:text-amber-400"
                      >
                        <Star className={`w-4 h-4 ${file.starred ? 'text-amber-400 fill-amber-400' : ''}`} />
                      </button>
                    </td>
                    <td className="py-3 px-4 font-semibold text-white flex items-center gap-2.5">
                      {getIcon()}
                      <span>{file.name}</span>
                    </td>
                    <td className="py-3 px-4 text-zinc-400 font-mono">{file.size}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => setSelectedFileForHistory(file)}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 font-semibold border border-white/[0.08]"
                      >
                        v{file.version}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-zinc-400 font-mono">{new Date(file.updatedAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-zinc-300">
                        {file.accessRole || 'Owner'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedFileForShare(file)}
                          title={t.shareFile}
                          className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.08] rounded"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setSelectedFileForHistory(file)}
                          title={t.versionHistory}
                          className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.08] rounded"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteFile(file.id)}
                          title="Delete File"
                          className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-950/40 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredFiles.length === 0 && (
          <div className="py-12 text-center text-zinc-500 text-xs">
            No files found matching the criteria.
          </div>
        )}
      </div>

      {/* Version History Modal */}
      {selectedFileForHistory && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-white">{t.versionHistory}</h3>
                <p className="text-xs text-zinc-400 truncate max-w-xs">{selectedFileForHistory.name}</p>
              </div>
              <button onClick={() => setSelectedFileForHistory(null)} className="text-zinc-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto divide-y divide-white/[0.08]">
              {(selectedFileForHistory.versions || [
                { version: 1, date: 'Created initially', author: 'Administrator', size: selectedFileForHistory.size }
              ]).map((ver, idx) => (
                <div key={idx} className="pt-2 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">Version {ver.version}</div>
                    <div className="text-[11px] text-zinc-400">{ver.date} · {ver.author}</div>
                  </div>
                  <button
                    onClick={() => handleRollbackVersion(ver)}
                    className="px-2.5 py-1 text-[11px] font-semibold text-red-300 hover:bg-red-950/60 rounded border border-red-500/35"
                  >
                    {t.rollbackVersion}
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedFileForHistory(null)}
                className="px-4 py-1.5 text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.15] text-white rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share & Permissions Modal */}
      {selectedFileForShare && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-white">{t.shareFile}</h3>
                <p className="text-xs text-zinc-400 truncate max-w-xs">{selectedFileForShare.name}</p>
              </div>
              <button onClick={() => setSelectedFileForShare(null)} className="text-zinc-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-300">Team Member Email</label>
                <input
                  type="email"
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  placeholder="collaborator@mstechnologies.internal"
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden focus:border-red-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">Access Permission</label>
                <select
                  value={shareRole}
                  onChange={(e) => setShareRole(e.target.value as any)}
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2 mt-1 focus:outline-hidden"
                >
                  <option value="Editor">Editor (Can edit & save)</option>
                  <option value="Viewer">Viewer (Read-only)</option>
                </select>
              </div>

              {selectedFileForShare.sharedWith && selectedFileForShare.sharedWith.length > 0 && (
                <div className="pt-2">
                  <div className="text-[11px] font-bold text-zinc-400 uppercase mb-1">Shared With:</div>
                  <div className="space-y-1">
                    {selectedFileForShare.sharedWith.map((sw, i) => (
                      <div key={i} className="text-xs text-zinc-300 bg-[#09090d] px-2.5 py-1.5 rounded border border-white/[0.08]">
                        {sw}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedFileForShare(null)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={!shareEmail.trim()}
                onClick={handleShareFile}
                className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg uo-neon-glow"
              >
                Share File
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
