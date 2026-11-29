import { useState, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { 
  ActiveAppView, 
  FullOfficeData, 
  OfficeDocument, 
  SpreadsheetDoc,
  PresentationDeck,
  PdfDocumentRecord,
  CloudFile,
  InventoryItem,
  EmployeeRecord,
  DocumentComment
} from './types/office';
import { Language, translations } from './utils/translations';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { DashboardOverview } from './components/DashboardOverview';
import { SpreadsheetEditor } from './components/SpreadsheetEditor';
import { DocumentEditor } from './components/DocumentEditor';
import { DatabaseManager } from './components/DatabaseManager';
import { AccountingManager } from './components/AccountingManager';
import { AiAssistant } from './components/AiAssistant';
import { SettingsModal } from './components/SettingsModal';
import { LogoManagementModal } from './components/LogoManagementModal';
import { WorkstationLockScreen } from './components/WorkstationLockScreen';
import { AppLogo } from './components/AppLogo';
import { UltimatePresentation } from './components/UltimatePresentation';
import { UltimatePdf } from './components/UltimatePdf';
import { UltimateCloud } from './components/UltimateCloud';
import { UltimateBusiness } from './components/UltimateBusiness';
import { UltimateCollaboration } from './components/UltimateCollaboration';
import { UltimateSecurity } from './components/UltimateSecurity';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { getDemoData, getCleanWorkspace } from './utils/workspaceDefaults';

// Default initial state matching clean fallback
const defaultOfficeData: FullOfficeData = getDemoData();

export default function App() {
  const [data, setData] = useState<FullOfficeData>(() => {
    try {
      const cached = localStorage.getItem('uo_data_cache_v2');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.settings) {
          if (parsed.settings.businessName === 'Apex Enterprise Solutions') {
            parsed.settings.businessName = 'MS TECHNOLOGIES';
          }
          if (!parsed.settings.companyName) {
            parsed.settings.companyName = 'MS TECHNOLOGIES';
          }
          if (!parsed.settings.productName) {
            parsed.settings.productName = 'ULTIMATE OFFICE';
          }
        }
        return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return defaultOfficeData;
  });

  const [activeView, setActiveView] = useState<ActiveAppView>('dashboard');
  const [language, setLanguage] = useState<Language>(() => {
    return data.settings?.language || 'en';
  });
  const t = translations[language];
  const [isSaving, setIsSaving] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<'general' | 'profile' | 'branding' | 'data'>('general');
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const openSettingsTab = (tab: 'general' | 'profile' | 'branding' | 'data' = 'general') => {
    setSettingsInitialTab(tab);
    setSettingsModalOpen(true);
  };

  // Selected sub-items
  const [activeDocId, setActiveDocId] = useState<string>(() => data.documents[0]?.id || '');
  const [activeSheetId, setActiveSheetId] = useState<string>(() => data.spreadsheets[0]?.id || '');
  const [activeDeckId, setActiveDeckId] = useState<string>(() => data.presentations?.[0]?.id || '');

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync RTL / LTR on language changes
  useEffect(() => {
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Initial load from backend server
  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          const serverData: FullOfficeData = res.data;
          // Clean any old Apex names
          if (serverData.settings) {
            if (serverData.settings.businessName === 'Apex Enterprise Solutions') {
              serverData.settings.businessName = 'MS TECHNOLOGIES';
            }
            if (!serverData.settings.companyName) {
              serverData.settings.companyName = 'MS TECHNOLOGIES';
            }
            if (!serverData.settings.productName) {
              serverData.settings.productName = 'ULTIMATE OFFICE';
            }
          }
          setData(serverData);
          localStorage.setItem('uo_data_cache_v2', JSON.stringify(serverData));
          
          if (serverData.settings?.language) {
            setLanguage(serverData.settings.language);
          }
          if (serverData.documents?.length && !activeDocId) {
            setActiveDocId(serverData.documents[0].id);
          }
          if (serverData.spreadsheets?.length && !activeSheetId) {
            setActiveSheetId(serverData.spreadsheets[0].id);
          }
          if (serverData.presentations?.length && !activeDeckId) {
            setActiveDeckId(serverData.presentations[0].id);
          }
        }
      })
      .catch(err => {
        console.warn('Backend load fallback to local store:', err);
      });
  }, []);

  // Update selection if active doc/sheet/deck disappears
  useEffect(() => {
    if (!data.documents.some(d => d.id === activeDocId) && data.documents.length > 0) {
      setActiveDocId(data.documents[0].id);
    }
  }, [data.documents, activeDocId]);

  useEffect(() => {
    if (!data.spreadsheets.some(s => s.id === activeSheetId) && data.spreadsheets.length > 0) {
      setActiveSheetId(data.spreadsheets[0].id);
    }
  }, [data.spreadsheets, activeSheetId]);

  useEffect(() => {
    if (data.presentations && !data.presentations.some(p => p.id === activeDeckId) && data.presentations.length > 0) {
      setActiveDeckId(data.presentations[0].id);
    }
  }, [data.presentations, activeDeckId]);

  // Global Ctrl+K / Cmd+K Command Palette listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Persistent auto-save debouncer
  const scheduleSave = (updatedData: FullOfficeData) => {
    try {
      localStorage.setItem('uo_data_cache_v2', JSON.stringify(updatedData));
    } catch (_e) {
      // cache issue fallback
    }

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    setIsSaving(true);

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await fetch('/api/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedData),
        });
      } catch (err) {
        console.warn('Backend save offline, browser store persistent:', err);
      } finally {
        setIsSaving(false);
      }
    }, 600);
  };

  const handleUpdateData = (updater: (prev: FullOfficeData) => FullOfficeData) => {
    setData((prev) => {
      const next = updater(prev);
      scheduleSave(next);
      return next;
    });
  };

  // Immediate manual save action
  const handleManualSave = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem('uo_data_cache_v2', JSON.stringify(data));
      await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (err) {
      console.warn('Manual save sync warning:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Workspace Switchers: Clean vs Demo
  const handleStartCleanWorkspace = async () => {
    try {
      const res = await fetch('/api/clean-workspace', { method: 'POST' });
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
        localStorage.setItem('uo_data_cache_v2', JSON.stringify(json.data));
        setActiveDocId(json.data.documents[0]?.id || '');
        setActiveSheetId(json.data.spreadsheets[0]?.id || '');
        return;
      }
    } catch (_e) {
      // fallback
    }
    const clean = getCleanWorkspace();
    setData(clean);
    localStorage.setItem('uo_data_cache_v2', JSON.stringify(clean));
    setActiveDocId(clean.documents[0]?.id || '');
    setActiveSheetId(clean.spreadsheets[0]?.id || '');
  };

  const handleLoadDemoData = async () => {
    try {
      const res = await fetch('/api/load-demo', { method: 'POST' });
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
        localStorage.setItem('uo_data_cache_v2', JSON.stringify(json.data));
        setActiveDocId(json.data.documents[0]?.id || '');
        setActiveSheetId(json.data.spreadsheets[0]?.id || '');
        return;
      }
    } catch (_e) {
      // fallback
    }
    const demo = getDemoData();
    setData(demo);
    localStorage.setItem('uo_data_cache_v2', JSON.stringify(demo));
    setActiveDocId(demo.documents[0]?.id || '');
    setActiveSheetId(demo.spreadsheets[0]?.id || '');
  };

  // Full System Backup Export
  const handleExportBackup = () => {
    const backupJson = JSON.stringify(data, null, 2);
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ultimate_office_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Full System Backup Restore with strict schema validation
  const handleRestoreBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);

        // Validation of core sections
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          !Array.isArray(parsed.documents) ||
          !Array.isArray(parsed.spreadsheets) ||
          !Array.isArray(parsed.databases) ||
          !parsed.accounting ||
          !Array.isArray(parsed.accounting.transactions)
        ) {
          showToast('error', t.invalidBackupFile || 'Invalid backup file. Please select a valid ULTIMATE OFFICE backup.');
          return;
        }

        // Clean any old Apex names if present in imported file
        if (parsed.settings?.businessName === 'Apex Enterprise Solutions') {
          parsed.settings.businessName = 'MS TECHNOLOGIES';
        }

        setData(parsed);
        scheduleSave(parsed);
        if (parsed.settings?.language) {
          setLanguage(parsed.settings.language);
        }
        if (parsed.documents?.length > 0) {
          setActiveDocId(parsed.documents[0].id);
        }
        if (parsed.spreadsheets?.length > 0) {
          setActiveSheetId(parsed.spreadsheets[0].id);
        }

        showToast('success', t.backupRestoredSuccess || 'System backup restored and synchronized successfully!');
      } catch (err) {
        console.error('Failed to parse backup JSON:', err);
        showToast('error', t.invalidBackupFile || 'Invalid backup file. Please select a valid ULTIMATE OFFICE backup.');
      }
    };
    reader.readAsText(file);
  };

  // Document actions
  const handleUpdateDocument = (updatedDoc: OfficeDocument) => {
    handleUpdateData((prev) => ({
      ...prev,
      documents: prev.documents.map(d => d.id === updatedDoc.id ? updatedDoc : d),
    }));
  };

  const handleCreateDocument = () => {
    const newDocNum = data.documents.length + 1;
    const newDoc: OfficeDocument = {
      id: `doc-${Date.now()}`,
      title: `Executive Document ${newDocNum}`,
      author: data.settings.businessName || 'ULTIMATE OFFICE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDemo: false,
      content: `<h1>Executive Document</h1><p>Start drafting your corporate memorandum, strategic brief, or formal operational notice...</p>`,
    };

    handleUpdateData((prev) => ({
      ...prev,
      documents: [newDoc, ...prev.documents],
    }));
    setActiveDocId(newDoc.id);
    setActiveView('document');
  };

  const handleCreateDocumentFromAi = (title: string, htmlContent: string) => {
    const isUrdu = /[\u0600-\u06FF]/.test(title + htmlContent);
    const newDoc: OfficeDocument = {
      id: `doc-${Date.now()}`,
      title: title || (isUrdu ? 'اے آئی دستاویز' : 'AI Generated Document'),
      titleUrdu: isUrdu ? title : undefined,
      author: `${data.settings.businessName} (AI Assistant)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDemo: false,
      content: htmlContent,
    };

    handleUpdateData((prev) => ({
      ...prev,
      documents: [newDoc, ...prev.documents],
    }));
    setActiveDocId(newDoc.id);
    setActiveView('document');
    setIsAiDrawerOpen(false);
  };

  const handleDeleteDocument = (id: string) => {
    const remaining = data.documents.filter(d => d.id !== id);
    handleUpdateData((prev) => ({
      ...prev,
      documents: remaining,
    }));
    if (remaining.length > 0) {
      setActiveDocId(remaining[0].id);
    }
  };

  // Spreadsheet actions
  const handleUpdateSpreadsheet = (updatedSheet: SpreadsheetDoc) => {
    handleUpdateData((prev) => ({
      ...prev,
      spreadsheets: prev.spreadsheets.map(s => s.id === updatedSheet.id ? updatedSheet : s),
    }));
  };

  const handleCreateSpreadsheet = () => {
    const newSheetNum = data.spreadsheets.length + 1;
    const newSheet: SpreadsheetDoc = {
      id: `sheet-${Date.now()}`,
      title: `Workbook ${newSheetNum}`,
      updatedAt: new Date().toISOString(),
      activeSheetIndex: 0,
      isDemo: false,
      sheets: [
        {
          id: `tab-1`,
          name: 'Sheet 1',
          rows: 25,
          cols: 10,
          cells: {
            'A1': { value: 'Item / Account', bold: true, bg: '#1e293b', color: '#ffffff', align: 'left', format: 'text' },
            'B1': { value: 'Quantity', bold: true, bg: '#1e293b', color: '#ffffff', align: 'right', format: 'text' },
            'C1': { value: 'Rate', bold: true, bg: '#1e293b', color: '#ffffff', align: 'right', format: 'text' },
            'D1': { value: 'Total', bold: true, bg: '#0f172a', color: '#38bdf8', align: 'right', format: 'text' },
          }
        }
      ]
    };

    handleUpdateData((prev) => ({
      ...prev,
      spreadsheets: [newSheet, ...prev.spreadsheets],
    }));
    setActiveSheetId(newSheet.id);
    setActiveView('spreadsheet');
  };

  const handleDeleteSpreadsheet = (id: string) => {
    const remaining = data.spreadsheets.filter(s => s.id !== id);
    handleUpdateData((prev) => ({
      ...prev,
      spreadsheets: remaining,
    }));
    if (remaining.length > 0) {
      setActiveSheetId(remaining[0].id);
    }
  };

  // Presentation Deck Actions
  const handleCreateDeck = () => {
    const newNum = (data.presentations?.length || 0) + 1;
    const newDeck: PresentationDeck = {
      id: `deck-${Date.now()}`,
      title: `Executive Presentation ${newNum}`,
      author: data.settings.businessName || 'MS TECHNOLOGIES',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      theme: 'executive',
      isDemo: false,
      slides: [
        {
          id: `slide-${Date.now()}-1`,
          title: `Executive Presentation ${newNum}`,
          subtitle: `Strategic Portfolio Briefing · ${data.settings.companyName || 'MS TECHNOLOGIES'}`,
          layout: 'title',
          transition: 'fade',
          theme: 'executive'
        },
        {
          id: `slide-${Date.now()}-2`,
          title: 'Key Operational Milestones',
          layout: 'bullet',
          transition: 'slide',
          theme: 'executive',
          bullets: [
            'End-to-end office productivity suite deployed across company divisions',
            'Automated inventory monitoring and customer ledger reconciliation',
            'Gemini AI deep intelligence applied across financial reporting and documents'
          ]
        }
      ]
    };

    handleUpdateData((prev) => ({
      ...prev,
      presentations: [newDeck, ...(prev.presentations || [])],
    }));
    setActiveDeckId(newDeck.id);
    setActiveView('presentation');
  };

  const handleUpdateDeck = (updatedDeck: PresentationDeck) => {
    handleUpdateData((prev) => ({
      ...prev,
      presentations: (prev.presentations || []).map(d => d.id === updatedDeck.id ? updatedDeck : d),
    }));
  };

  const handleDeleteDeck = (id: string) => {
    const remaining = (data.presentations || []).filter(d => d.id !== id);
    handleUpdateData((prev) => ({
      ...prev,
      presentations: remaining,
    }));
    if (remaining.length > 0) {
      setActiveDeckId(remaining[0].id);
    }
  };

  // PDF Document Actions
  const handleUpdatePdfs = (updated: PdfDocumentRecord[]) => {
    handleUpdateData((prev) => ({
      ...prev,
      pdfDocuments: updated,
    }));
  };

  // Cloud Files Actions
  const handleUpdateCloudFiles = (updated: CloudFile[]) => {
    handleUpdateData((prev) => ({
      ...prev,
      cloudFiles: updated,
    }));
  };

  // Business Suite Actions
  const handleUpdateInventory = (updated: InventoryItem[]) => {
    handleUpdateData((prev) => ({
      ...prev,
      inventory: updated,
    }));
  };

  const handleUpdateEmployees = (updated: EmployeeRecord[]) => {
    handleUpdateData((prev) => ({
      ...prev,
      employees: updated,
    }));
  };

  // Collaboration Comments Actions
  const handleUpdateComments = (updated: DocumentComment[]) => {
    handleUpdateData((prev) => ({
      ...prev,
      comments: updated,
    }));
  };

  return (
    <div className={`min-h-screen bg-[#050507] text-zinc-100 flex font-sans ${language === 'ur' ? 'font-urdu' : ''}`}>
      
      {/* Professional Left Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        language={language}
        settings={data.settings}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onOpenSettings={openSettingsTab}
        onOpenLogoManagement={() => setLogoModalOpen(true)}
        onOpenLockScreen={() => setIsLocked(true)}
      />

      {/* Right Main Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <TopBar
          activeView={activeView}
          setActiveView={setActiveView}
          language={language}
          setLanguage={(l) => {
            setLanguage(l);
            handleUpdateData(prev => ({
              ...prev,
              settings: { ...prev.settings, language: l }
            }));
          }}
          isSaving={isSaving}
          lastSaved={data.lastSaved}
          isDemoMode={data.settings.isDemoMode}
          settings={data.settings}
          onStartCleanWorkspace={handleStartCleanWorkspace}
          onLoadDemoData={handleLoadDemoData}
          onManualSave={handleManualSave}
          onOpenSettings={openSettingsTab}
          onOpenLogoManagement={() => setLogoModalOpen(true)}
          onOpenLockScreen={() => setIsLocked(true)}
          onToggleAiDrawer={() => setIsAiDrawerOpen(!isAiDrawerOpen)}
          isAiDrawerOpen={isAiDrawerOpen}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        {/* Main App Content Viewport */}
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeView === 'dashboard' && (
            <DashboardOverview
              data={data}
              setData={setData}
              setActiveView={setActiveView}
              language={language}
              onOpenDocument={(id) => {
                setActiveDocId(id);
                setActiveView('writer');
              }}
              onOpenSpreadsheet={(id) => {
                setActiveSheetId(id);
                setActiveView('sheets');
              }}
              onCreateDocument={handleCreateDocument}
              onCreateSpreadsheet={handleCreateSpreadsheet}
              onOpenLogoManagement={() => setLogoModalOpen(true)}
              onOpenSettings={openSettingsTab}
              onOpenAiDrawer={() => setIsAiDrawerOpen(true)}
            />
          )}

        {(activeView === 'spreadsheet' || activeView === 'sheets') && (
          <SpreadsheetEditor
            spreadsheets={data.spreadsheets}
            activeSpreadsheetId={activeSheetId}
            onSelectSpreadsheet={setActiveSheetId}
            onUpdateSpreadsheet={handleUpdateSpreadsheet}
            onCreateSpreadsheet={handleCreateSpreadsheet}
            onDeleteSpreadsheet={handleDeleteSpreadsheet}
            currency={data.settings.currency}
            language={language}
          />
        )}

        {(activeView === 'document' || activeView === 'writer') && (
          <DocumentEditor
            documents={data.documents}
            activeDocumentId={activeDocId}
            onSelectDocument={setActiveDocId}
            onUpdateDocument={handleUpdateDocument}
            onCreateDocument={handleCreateDocument}
            onDeleteDocument={handleDeleteDocument}
            language={language}
            logoUrl={data.settings.logoUrl}
            companyName={data.settings.companyName || 'MS TECHNOLOGIES'}
            productName={data.settings.productName || 'ULTIMATE OFFICE'}
          />
        )}

        {activeView === 'presentation' && (
          <UltimatePresentation
            decks={data.presentations || []}
            activeDeckId={activeDeckId}
            onUpdateDeck={handleUpdateDeck}
            onCreateDeck={handleCreateDeck}
            onDeleteDeck={handleDeleteDeck}
            language={language}
            companyName={data.settings.companyName || 'MS TECHNOLOGIES'}
            productName={data.settings.productName || 'ULTIMATE OFFICE'}
            logoUrl={data.settings.logoUrl}
          />
        )}

        {activeView === 'pdf' && (
          <UltimatePdf
            pdfDocuments={data.pdfDocuments || []}
            documents={data.documents}
            spreadsheets={data.spreadsheets}
            onUpdatePdfs={handleUpdatePdfs}
            language={language}
            companyName={data.settings.companyName || 'MS TECHNOLOGIES'}
            productName={data.settings.productName || 'ULTIMATE OFFICE'}
            logoUrl={data.settings.logoUrl}
          />
        )}

        {activeView === 'cloud' && (
          <UltimateCloud
            files={data.cloudFiles || []}
            onUpdateFiles={handleUpdateCloudFiles}
            language={language}
            companyName={data.settings.companyName || 'MS TECHNOLOGIES'}
            productName={data.settings.productName || 'ULTIMATE OFFICE'}
            lastSaved={data.lastSaved}
          />
        )}

        {(activeView === 'business' || activeView === 'accounting') && (
          <UltimateBusiness
            transactions={data.accounting.transactions}
            onUpdateTransactions={(updated) => handleUpdateData(prev => ({ ...prev, accounting: { transactions: updated } }))}
            inventory={data.inventory || []}
            onUpdateInventory={handleUpdateInventory}
            employees={data.employees || []}
            onUpdateEmployees={handleUpdateEmployees}
            currency={data.settings.currency}
            businessName={data.settings.businessName}
            companyName={data.settings.companyName || 'MS TECHNOLOGIES'}
            logoUrl={data.settings.logoUrl}
            taxRate={data.settings.taxRate}
            language={language}
          />
        )}

        {activeView === 'collaboration' && (
          <UltimateCollaboration
            teamMembers={data.teamMembers || []}
            comments={data.comments || []}
            onUpdateComments={handleUpdateComments}
            documents={data.documents}
            spreadsheets={data.spreadsheets}
            presentations={data.presentations || []}
            language={language}
            companyName={data.settings.companyName || 'MS TECHNOLOGIES'}
            productName={data.settings.productName || 'ULTIMATE OFFICE'}
          />
        )}

        {activeView === 'security' && (
          <UltimateSecurity
            auditLogs={data.auditLogs || []}
            onTriggerLock={() => setIsLocked(true)}
            onExportBackup={handleExportBackup}
            language={language}
            companyName={data.settings.companyName || 'MS TECHNOLOGIES'}
            productName={data.settings.productName || 'ULTIMATE OFFICE'}
          />
        )}

        {activeView === 'database' && (
          <DatabaseManager
            databases={data.databases}
            onUpdateDatabases={(updated) => handleUpdateData(prev => ({ ...prev, databases: updated }))}
            currency={data.settings.currency}
            language={language}
          />
        )}

        {activeView === 'assistant' && (
          <AiAssistant
            spreadsheets={data.spreadsheets}
            documents={data.documents}
            activeSpreadsheetId={activeSheetId}
            activeDocumentId={activeDocId}
            language={language}
            onCreateDocumentWithContent={handleCreateDocumentFromAi}
          />
        )}
      </main>

      {/* Universal Command Palette Modal (Ctrl+K) */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectView={(v) => {
          setActiveView(v);
          setIsCommandPaletteOpen(false);
        }}
        onOpenDoc={(id) => {
          setActiveDocId(id);
          setActiveView('writer');
          setIsCommandPaletteOpen(false);
        }}
        onOpenSheet={(id) => {
          setActiveSheetId(id);
          setActiveView('sheets');
          setIsCommandPaletteOpen(false);
        }}
        onOpenDeck={(id) => {
          setActiveDeckId(id);
          setActiveView('presentation');
          setIsCommandPaletteOpen(false);
        }}
        documents={data.documents}
        spreadsheets={data.spreadsheets}
        presentations={data.presentations || []}
        language={language}
      />

      {/* Sliding AI Assistant Drawer */}
      {isAiDrawerOpen && (
        <div 
          onClick={() => setIsAiDrawerOpen(false)}
          className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-black/40 backdrop-blur-2xs animate-in fade-in duration-150"
        >
          <div 
            className="w-full sm:w-[500px] h-full shadow-2xl animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <AiAssistant
              spreadsheets={data.spreadsheets}
              documents={data.documents}
              activeSpreadsheetId={activeSheetId}
              activeDocumentId={activeDocId}
              language={language}
              onCreateDocumentWithContent={handleCreateDocumentFromAi}
              onCloseDrawer={() => setIsAiDrawerOpen(false)}
              isDrawer={true}
            />
          </div>
        </div>
      )}

      {/* Non-blocking System Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed top-20 end-6 z-50 max-w-sm px-4 py-3 rounded-xl border shadow-2xl text-xs font-semibold animate-in fade-in slide-in-from-top-2 duration-200 flex items-center gap-2.5 bg-[#111117] text-white border-red-500/40 uo-neon-glow">
          <span className={`w-2 h-2 rounded-full shrink-0 ${toastMessage.type === 'success' ? 'bg-emerald-400' : 'bg-red-500'}`} />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Floating AI Assistant Trigger Button */}
      {!isAiDrawerOpen && activeView !== 'assistant' && (
        <button
          onClick={() => setIsAiDrawerOpen(true)}
          title="Open AI Assistant"
          className="no-print fixed bottom-6 end-6 z-40 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white rounded-full border border-red-400/50 uo-neon-glow transition-all hover:scale-105 group"
        >
          <Sparkles className="w-4 h-4 text-white group-hover:rotate-12 transition-transform" />
          <span className="text-xs font-semibold">{t.aiAssistant}</span>
        </button>
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        settings={data.settings}
        onUpdateSettings={(updated) => handleUpdateData(prev => ({ ...prev, settings: updated }))}
        onStartCleanWorkspace={handleStartCleanWorkspace}
        onLoadDemoData={handleLoadDemoData}
        onResetData={handleLoadDemoData}
        onExportBackup={handleExportBackup}
        onRestoreBackup={handleRestoreBackup}
        onOpenLogoManagement={() => setLogoModalOpen(true)}
        language={language}
        setLanguage={setLanguage}
        initialTab={settingsInitialTab}
      />

      {/* Logo Management Modal */}
      <LogoManagementModal
        isOpen={logoModalOpen}
        onClose={() => setLogoModalOpen(false)}
        settings={data.settings}
        onUpdateSettings={(updated) => handleUpdateData(prev => ({ ...prev, settings: updated }))}
        language={language}
      />

      {/* Workstation Lock / Login Screen */}
      <WorkstationLockScreen
        isOpen={isLocked}
        onUnlock={() => setIsLocked(false)}
        settings={data.settings}
        language={language}
      />

      {/* Subtle Footer */}
      <footer className="no-print py-4 border-t border-white/[0.08] bg-[#07070a] text-xs text-zinc-400">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AppLogo
              size="xs"
              logoUrl={data.settings.logoUrl}
              companyName={data.settings.companyName || 'MS TECHNOLOGIES'}
              productName={data.settings.productName || 'ULTIMATE OFFICE'}
            />
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-zinc-200 tracking-tight">
                {data.settings.productName || t.appName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-zinc-400 font-medium">
                {data.settings.companyName || 'MS TECHNOLOGIES'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-zinc-500">
            <span className="text-zinc-400">Persistent Storage Active</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">v{data.version}</span>
          </div>
        </div>
      </footer>

      </div>
    </div>
  );
}
