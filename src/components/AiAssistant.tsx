import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  FileSpreadsheet,
  Copy,
  Check,
  Trash2,
  FilePlus,
  RefreshCw,
  AlertCircle,
  X,
  Globe
} from 'lucide-react';
import { SpreadsheetDoc, OfficeDocument } from '../types/office';
import { Language, translations } from '../utils/translations';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  detectedLang?: 'en' | 'ur';
  hasDocumentContent?: boolean;
  documentTitle?: string;
  grounding?: {
    webSearchQueries?: string[];
    groundingChunks?: any[];
  } | null;
}

interface AiAssistantProps {
  spreadsheets: SpreadsheetDoc[];
  documents: OfficeDocument[];
  activeSpreadsheetId?: string;
  activeDocumentId?: string;
  language: Language;
  onCreateDocumentWithContent: (title: string, content: string) => void;
  onCloseDrawer?: () => void;
  isDrawer?: boolean;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({
  spreadsheets,
  documents,
  activeSpreadsheetId,
  activeDocumentId,
  language,
  onCreateDocumentWithContent,
  onCloseDrawer,
  isDrawer = false,
}) => {
  const t = translations[language];
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('uo_ai_chat_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (_e) {
        // fallback
      }
    }
    return [
      {
        id: 'msg-welcome',
        role: 'model',
        text: language === 'ur'
          ? `السلام علیکم! میں **الٹیمیٹ آفس اے آئی اسسٹنٹ** ہوں، جو گوگل جیمنائی (Gemini 3.8 Flash) کے جدید ترین ماڈل سے مربوط ہے۔\n\nمیں آپ کی درج ذیل امور میں مدد کر سکتا ہوں:\n• **دستاویزات تحریر کرنا**: باضابطہ تجارتی خطوط، نوٹس، اور کاروباری معاہدے (اردو اور انگریزی میں)۔\n• **ایکسل شیٹس کا تجزیہ**: ورک بکس، فارمولوں اور مالیاتی حساب کتاب کا فوری جائزہ۔\n• **باہمی سوال و جواب**: دفتری امور اور کاروباری رہنمائی۔\n\nشروع کرنے کے لیے نیچے دیے گئے فوری بٹن پر کلک کریں یا اپنا سوال ٹائپ کریں۔`
          : `Hello! I am your **ULTIMATE OFFICE AI Assistant**, powered by **Google Gemini 3.8 Flash**.\n\nI can assist you with:\n• **Writing & Drafting Documents**: Formal contracts, corporate memos, proposals, and policy notices in English or Urdu.\n• **Analyzing Spreadsheets**: Reviewing workbook cells, auditing formulas, calculating profit trends, and finding discrepancies.\n• **Bilingual Advisory**: Answering business, tax, and operational queries in both English and Urdu (اردو).\n\nSelect a quick action below or type your prompt to get started!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        detectedLang: language,
      }
    ];
  });

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useSearchGrounding, setUseSearchGrounding] = useState(false);
  const [selectedSheetId, setSelectedSheetId] = useState<string>(() => {
    return activeSpreadsheetId || spreadsheets[0]?.id || '';
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [createdDocId, setCreatedDocId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    try {
      localStorage.setItem('uo_ai_chat_history', JSON.stringify(messages));
    } catch (_e) {
      // cache limit fallback
    }
  }, [messages]);

  // Check for pending prompt launched from Dashboard AI Command Card
  useEffect(() => {
    const pending = sessionStorage.getItem('uo_pending_ai_prompt');
    if (pending) {
      sessionStorage.removeItem('uo_pending_ai_prompt');
      handleSendMessage(pending);
    }
  }, []);

  const handleSendMessage = async (promptToSend?: string) => {
    const text = (promptToSend || inputPrompt).trim();
    if (!text || isLoading) return;

    setErrorMessage(null);
    setInputPrompt('');

    const isUrdu = /[\u0600-\u06FF]/.test(text);

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      detectedLang: isUrdu ? 'ur' : 'en',
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      const currentSheet = spreadsheets.find(s => s.id === selectedSheetId);
      const currentDoc = documents.find(d => d.id === activeDocumentId);

      const payload = {
        prompt: text,
        history: messages.slice(-8).map(m => ({
          role: m.role,
          text: m.text
        })),
        language: isUrdu ? 'ur' : language,
        useSearchGrounding,
        context: {
          activeSpreadsheet: currentSheet ? {
            title: currentSheet.title,
            sheets: currentSheet.sheets.map(sh => ({
              name: sh.name,
              rows: sh.rows,
              cols: sh.cols,
              cells: sh.cells
            }))
          } : undefined,
          activeDocument: currentDoc ? {
            title: currentDoc.title,
            author: currentDoc.author,
            content: currentDoc.content
          } : undefined
        }
      };

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to receive response from Gemini AI');
      }

      const replyText = data.text || '';
      const hasDocKeywords = replyText.includes('<h1>') ||
                             replyText.includes('<h2>') ||
                             replyText.includes('### ') ||
                             replyText.includes('MEMORANDUM') ||
                             replyText.includes('AGREEMENT') ||
                             replyText.includes('معاہدہ') ||
                             replyText.includes('دستاویز') ||
                             replyText.length > 300;

      let docTitle = 'AI Generated Document';
      const titleMatch = replyText.match(/^(?:#+\s*|<h1>)(.+?)(?:<\/h1>|\n|$)/m);
      if (titleMatch && titleMatch[1]) {
        docTitle = titleMatch[1].replace(/<[^>]*>?/gm, '').trim();
      }

      const modelMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        detectedLang: /[\u0600-\u06FF]/.test(replyText) ? 'ur' : 'en',
        hasDocumentContent: hasDocKeywords,
        documentTitle: docTitle,
        grounding: data.grounding || null,
      };

      setMessages((prev) => [...prev, modelMessage]);
    } catch (err: any) {
      console.error('AI Chat Error:', err);
      setErrorMessage(err?.message || 'Error communicating with Gemini AI.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm(language === 'ur' ? 'کیا آپ تمام چیٹ ہسٹری صاف کرنا چاہتے ہیں؟' : 'Clear all AI conversation history?')) {
      const resetMsg: ChatMessage[] = [{
        id: `msg-${Date.now()}`,
        role: 'model',
        text: language === 'ur'
          ? 'چیٹ ہسٹری صاف ہو چکی ہے۔ فرمائیے، میں آپ کی کیا مدد کر سکتا ہوں؟'
          : 'Conversation cleared. How can I assist you with your documents or spreadsheets today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        detectedLang: language,
      }];
      setMessages(resetMsg);
      localStorage.removeItem('uo_ai_chat_history');
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleConvertToDocument = (msg: ChatMessage) => {
    const title = msg.documentTitle || (msg.detectedLang === 'ur' ? 'اے آئی دستاویز' : 'AI Generated Document');

    let htmlContent = msg.text;
    if (!htmlContent.includes('<p>') && !htmlContent.includes('<h1>')) {
      htmlContent = htmlContent
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^\s*\•\s*(.*$)/gim, '<li>$1</li>')
        .replace(/^\s*\-\s*(.*$)/gim, '<li>$1</li>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br/>');
      htmlContent = `<p>${htmlContent}</p>`;
    }

    onCreateDocumentWithContent(title, htmlContent);
    setCreatedDocId(msg.id);
    setTimeout(() => setCreatedDocId(null), 3000);
  };

  const quickPromptButtons = [
    {
      label: language === 'ur' ? 'ایکسل شیٹ کا تجزیہ' : 'Analyze Spreadsheet',
      prompt: language === 'ur'
        ? `براہ کرم منتخب شدہ اسپریڈ شیٹ کا باریک بینی سے جائزہ لیں۔ اس میں موجود کل آمدنی، اخراجات، فارمولوں کی درستگی اور منافع کی شرح کا تجزیہ کر کے ایک جامع دفتری رپورٹ پیش کریں۔`
        : `Please perform a detailed financial analysis of the selected spreadsheet workbook. Audit the cell formulas, summarize total revenue, costs, net margins, and identify any financial trends or anomalies.`,
    },
    {
      label: language === 'ur' ? 'باضابطہ دفتری میمورنڈم' : 'Draft Executive Memo',
      prompt: language === 'ur'
        ? `ایک جامع اور باضابطہ کارپوریٹ میمورنڈم (Executive Memorandum) تحریر کریں جس میں آئندہ سہ ماہی کے کاروباری اہداف اور آپریشنل حکمت عملی بیان کی گئی ہو۔ معیاری عنوانات اور پیراگراف استعمال کریں۔`
        : `Draft a formal executive corporate memorandum regarding strategic Q3 operational milestones, budgetary compliance, and team objectives. Format with executive summary, key points, and action items.`,
    },
    {
      label: language === 'ur' ? 'شراکت داری کا معاہدہ' : 'Partnership Agreement',
      prompt: language === 'ur'
        ? `دو کاروباری اداروں کے مابین مشترکہ منصوبے (Joint Venture) کے لیے ایک باضابطہ معاہدہ تحریر کریں جس میں دونوں فریقین کی ذمہ داریاں، منافع کی تقسیم اور رازداری کی شرائط شامل ہوں۔`
        : `Draft a comprehensive commercial business partnership agreement with scope of collaboration, revenue sharing model, term duration, and confidentiality clauses.`,
    },
    {
      label: language === 'ur' ? 'منافع و اخراجات کی منصوبہ بندی' : 'Optimize Profit Margins',
      prompt: language === 'ur'
        ? `ہمارے ادارے کے اخراجات کو کم کرنے اور منافع کی شرح بڑھانے کے لیے قابل عمل کاروباری تجاویز اور مالیاتی حکمت عملی پیش کریں۔`
        : `Provide actionable cost-optimization and margin-expansion strategies based on enterprise financial best practices.`,
    },
  ];

  return (
    <div className={`flex flex-col h-full bg-[#0b0b10] rounded-2xl border border-red-900/35 overflow-hidden shadow-2xl ${isDrawer ? 'max-h-full rounded-none border-y-0 border-r-0' : 'min-h-[640px]'}`}>
      
      {/* Assistant Header */}
      <div className="px-5 py-4 border-b border-white/[0.08] bg-gradient-to-r from-black via-[#1b070a] to-black text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 uo-neon-glow">
            <Sparkles className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-display font-bold tracking-tight">
                {t.aiAssistant}
              </h2>
              <span className="text-[11px] font-mono text-red-400">
                · Gemini 3.8 Flash
              </span>
            </div>
            <p className="text-xs text-zinc-400 line-clamp-1">
              {t.aiAssistantDesc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleClearHistory}
            title={t.clearChat}
            className="p-2 text-zinc-400 hover:text-red-400 hover:bg-white/[0.06] rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {isDrawer && onCloseDrawer && (
            <button
              onClick={onCloseDrawer}
              aria-label="Close AI Drawer"
              className="p-2 text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Spreadsheet Target Context Bar */}
      <div className="px-4 py-2.5 bg-[#09090d] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <span className="font-medium text-zinc-400">Target Workbook:</span>
          <select
            value={selectedSheetId}
            onChange={(e) => setSelectedSheetId(e.target.value)}
            className="bg-zinc-900 border border-white/[0.1] text-zinc-100 text-xs rounded-lg px-2.5 py-1 focus:border-red-500 focus:outline-hidden"
          >
            {spreadsheets.map((sheet) => (
              <option key={sheet.id} value={sheet.id}>
                {sheet.title} ({sheet.sheets.length} sheets)
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 text-zinc-400 text-[11px]">
          <button
            type="button"
            onClick={() => setUseSearchGrounding(!useSearchGrounding)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all ${
              useSearchGrounding
                ? 'bg-red-950/60 text-red-200 border-red-500/50 shadow-[0_0_12px_-3px_rgba(220,38,38,0.5)]'
                : 'bg-zinc-900 text-zinc-400 border-white/[0.08] hover:text-white'
            }`}
            title="Enable live Google search grounding for real-time web facts"
          >
            <Globe className={`w-3.5 h-3.5 ${useSearchGrounding ? 'text-red-400' : 'text-zinc-500'}`} />
            <span>Search Grounding</span>
            <span className="font-mono text-[10px]">
              {useSearchGrounding ? 'ON' : 'OFF'}
            </span>
          </button>
          <span className="hidden sm:inline font-semibold text-zinc-300">English &amp; اردو</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#07070a]">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isMsgUrdu = msg.detectedLang === 'ur' || /[\u0600-\u06FF]/.test(msg.text);

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5 uo-animate-in`}
            >
              <div className="flex items-center gap-2 px-1 text-[11px] text-zinc-500">
                <span className="font-semibold text-zinc-300">{isUser ? 'You' : 'Gemini Assistant'}</span>
                <span>·</span>
                <span>{msg.timestamp}</span>
              </div>

              <div
                dir={isMsgUrdu ? 'rtl' : 'ltr'}
                className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                  isUser
                    ? 'bg-gradient-to-br from-red-700 to-red-800 text-white rounded-br-xs border border-red-500/40 shadow-[0_8px_20px_-6px_rgba(220,38,38,0.4)]'
                    : 'bg-zinc-900/90 text-zinc-100 rounded-bl-xs border border-white/[0.08]'
                } ${isMsgUrdu ? 'font-urdu text-base leading-loose' : ''}`}
              >
                {msg.text}
              </div>

              {!isUser && msg.grounding?.webSearchQueries && msg.grounding.webSearchQueries.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 px-1 pt-1 text-[11px] text-zinc-400">
                  <span className="font-semibold text-red-400 flex items-center gap-1">
                    <Globe className="w-3 h-3" />
                    <span>Search Grounding:</span>
                  </span>
                  <span>{msg.grounding.webSearchQueries.join(' · ')}</span>
                </div>
              )}

              {!isUser && (
                <div className="flex flex-wrap items-center gap-2 pt-1 px-1">
                  <button
                    onClick={() => handleCopyText(msg.id, msg.text)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-white bg-zinc-900 border border-white/[0.08] hover:border-red-500/35 px-2.5 py-1 rounded-lg transition-colors"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  {msg.hasDocumentContent && (
                    <button
                      onClick={() => handleConvertToDocument(msg)}
                      className="flex items-center gap-1.5 text-[11px] font-semibold text-red-300 bg-red-950/40 hover:bg-red-900/50 border border-red-500/35 px-3 py-1 rounded-lg transition-colors"
                    >
                      {createdDocId === msg.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Document Created</span>
                        </>
                      ) : (
                        <>
                          <FilePlus className="w-3.5 h-3.5 text-red-400" />
                          <span>{t.insertIntoDocuments}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-950/70 border border-red-500/35 text-red-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-zinc-900 rounded-2xl rounded-bl-xs px-5 py-3 text-xs text-zinc-300 flex items-center gap-2 border border-white/[0.08]">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-400" />
              <span>{t.aiThinking}</span>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl text-xs text-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">AI Assistant Notice:</strong> {errorMessage}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="px-4 py-2.5 border-t border-white/[0.08] bg-[#0a0a0e] flex items-center gap-2 overflow-x-auto shrink-0">
        <span className="text-[11px] font-semibold text-zinc-500 whitespace-nowrap shrink-0">
          {t.quickPrompts}:
        </span>
        {quickPromptButtons.map((btn, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(btn.prompt)}
            disabled={isLoading}
            className="text-xs text-zinc-300 hover:text-white bg-zinc-900 hover:bg-red-950/50 border border-white/[0.08] hover:border-red-500/40 rounded-lg px-3 py-1.5 whitespace-nowrap transition-all shrink-0 disabled:opacity-50"
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* User Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-4 border-t border-white/[0.08] bg-[#09090d] shrink-0"
      >
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              rows={2}
              placeholder={t.askInUrduOrEnglish}
              className={`w-full px-4 py-2.5 text-sm bg-black/70 border border-white/[0.1] rounded-xl text-white placeholder-zinc-500 focus:border-red-500 focus:outline-hidden resize-none leading-relaxed ${
                /[\u0600-\u06FF]/.test(inputPrompt) ? 'font-urdu text-base' : ''
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={!inputPrompt.trim() || isLoading}
            className="p-3 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white rounded-xl shadow-[0_0_18px_-4px_rgba(220,38,38,0.6)] transition-all shrink-0"
            title="Send prompt to Gemini"
          >
            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-1.5 px-1">
          <span>Press Enter to send, Shift+Enter for newline</span>
          <span className="font-mono">gemini-3.8-flash</span>
        </div>
      </form>
    </div>
  );
};
