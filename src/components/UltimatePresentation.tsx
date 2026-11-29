import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Plus, 
  Trash2, 
  Copy, 
  Layout, 
  Palette, 
  Sparkles, 
  Download, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Check, 
  FileText, 
  Type, 
  List, 
  Columns, 
  BarChart3, 
  Quote as QuoteIcon, 
  Save,
  Clock,
  Layers
} from 'lucide-react';
import { PresentationDeck, PresentationSlide, SlideLayout, SlideTransition } from '../types/office';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface UltimatePresentationProps {
  decks: PresentationDeck[];
  activeDeckId?: string;
  onUpdateDeck: (updated: PresentationDeck) => void;
  onCreateDeck: () => void;
  onDeleteDeck: (id: string) => void;
  language: Language;
  companyName: string;
  productName: string;
  logoUrl?: string;
}

export const UltimatePresentation: React.FC<UltimatePresentationProps> = ({
  decks,
  activeDeckId,
  onUpdateDeck,
  onCreateDeck,
  onDeleteDeck,
  language,
  companyName,
  productName,
  logoUrl,
}) => {
  const t = translations[language];
  const activeDeck = decks.find(d => d.id === activeDeckId) || decks[0] || null;
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [slideTimer, setSlideTimer] = useState(0);

  const currentSlide: PresentationSlide | undefined = activeDeck?.slides[activeSlideIndex] || activeDeck?.slides[0];

  // Slideshow timer
  useEffect(() => {
    let interval: any;
    if (isFullscreen) {
      interval = setInterval(() => {
        setSlideTimer(prev => prev + 1);
      }, 1000);
    } else {
      setSlideTimer(0);
    }
    return () => clearInterval(interval);
  }, [isFullscreen]);

  // Keyboard navigation for fullscreen slideshow
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFullscreen || !activeDeck) return;
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        e.preventDefault();
        if (activeSlideIndex < activeDeck.slides.length - 1) {
          setActiveSlideIndex(prev => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (activeSlideIndex > 0) {
          setActiveSlideIndex(prev => prev - 1);
        }
      } else if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, activeSlideIndex, activeDeck]);

  if (!activeDeck) {
    return (
      <div className="uo-card p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-600/15 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto mb-4">
          <Layers className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">No Presentation Decks Available</h3>
        <p className="text-sm text-zinc-400 mb-6 max-w-md mx-auto">
          Create an executive keynote presentation with custom themes, transitions, and AI slide generation.
        </p>
        <button
          onClick={onCreateDeck}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg uo-neon-glow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newPresentation}</span>
        </button>
      </div>
    );
  }

  // Slide mutators
  const updateCurrentSlide = (updates: Partial<PresentationSlide>) => {
    if (!currentSlide) return;
    const updatedSlides = activeDeck.slides.map((s, idx) => 
      idx === activeSlideIndex ? { ...s, ...updates } : s
    );
    onUpdateDeck({ ...activeDeck, slides: updatedSlides, updatedAt: new Date().toISOString() });
  };

  const handleAddSlide = (layout: SlideLayout = 'bullet') => {
    const newSlide: PresentationSlide = {
      id: `slide-${Date.now()}`,
      title: language === 'ur' ? 'نیا موضوع' : 'New Presentation Topic',
      subtitle: language === 'ur' ? 'تفصیلی ذیلی عنوان' : 'Strategic executive overview & key drivers',
      layout,
      bullets: [
        language === 'ur' ? 'پہلا اسٹریٹجک نکتہ' : 'Key institutional initiative',
        language === 'ur' ? 'دوسرا اہم ہدف' : 'Measurable performance indicator',
        language === 'ur' ? 'تیسرا متوقع نتیجہ' : 'Projected operational milestone'
      ],
      notes: 'Presenter speaking notes for this slide topic.',
      transition: 'fade',
      theme: activeDeck.theme || 'red-black'
    };
    const updatedSlides = [...activeDeck.slides, newSlide];
    onUpdateDeck({ ...activeDeck, slides: updatedSlides, updatedAt: new Date().toISOString() });
    setActiveSlideIndex(updatedSlides.length - 1);
  };

  const handleDuplicateSlide = (index: number) => {
    const target = activeDeck.slides[index];
    if (!target) return;
    const duplicated: PresentationSlide = {
      ...target,
      id: `slide-${Date.now()}`,
      title: `${target.title} (Copy)`,
    };
    const updatedSlides = [...activeDeck.slides];
    updatedSlides.splice(index + 1, 0, duplicated);
    onUpdateDeck({ ...activeDeck, slides: updatedSlides, updatedAt: new Date().toISOString() });
    setActiveSlideIndex(index + 1);
  };

  const handleDeleteSlide = (index: number) => {
    if (activeDeck.slides.length <= 1) {
      alert(language === 'ur' ? 'پریزنٹیشن میں کم از کم ایک سلائیڈ ضروری ہے' : 'A deck must have at least one slide.');
      return;
    }
    const updatedSlides = activeDeck.slides.filter((_, idx) => idx !== index);
    onUpdateDeck({ ...activeDeck, slides: updatedSlides, updatedAt: new Date().toISOString() });
    setActiveSlideIndex(Math.max(0, index - 1));
  };

  // AI Slide Generation via Gemini backend
  const handleGenerateAiDeck = async () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingAi(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Create a professional presentation slide deck in ${language === 'ur' ? 'Urdu' : 'English'} on the topic: "${aiPrompt}".
Output a JSON array of 4-6 slides with this exact structure:
[
  {
    "title": "Slide Title",
    "subtitle": "Subtitle or summary phrase",
    "layout": "title" or "bullet" or "metrics",
    "bullets": ["Point 1", "Point 2", "Point 3", "Point 4"],
    "notes": "Speaker talking points",
    "stats": [{"value": "$100K", "label": "Growth"}]
  }
]
Return ONLY the raw JSON array inside a markdown code block.`,
          language,
        }),
      });

      const data = await res.json();
      if (data.success && data.text) {
        const text = data.text;
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsedSlides = JSON.parse(jsonMatch[0]);
          const newDeckSlides: PresentationSlide[] = parsedSlides.map((s: any, idx: number) => ({
            id: `ai-slide-${Date.now()}-${idx}`,
            title: s.title || `Slide ${idx + 1}`,
            subtitle: s.subtitle || '',
            layout: (s.layout === 'metrics' || s.layout === 'title' ? s.layout : 'bullet') as SlideLayout,
            bullets: Array.isArray(s.bullets) ? s.bullets : [],
            stats: Array.isArray(s.stats) ? s.stats : undefined,
            notes: s.notes || 'AI generated speaking notes.',
            transition: 'fade',
            theme: activeDeck.theme || 'red-black'
          }));

          if (newDeckSlides.length > 0) {
            onUpdateDeck({
              ...activeDeck,
              title: aiPrompt,
              slides: newDeckSlides,
              updatedAt: new Date().toISOString()
            });
            setActiveSlideIndex(0);
            setAiModalOpen(false);
            setAiPrompt('');
          }
        }
      }
    } catch (err) {
      console.error('Error generating presentation slides:', err);
      alert('Could not generate AI slides. Please ensure Gemini is configured.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // PPTX / JSON Export
  const handleExportDeck = () => {
    const exportData = {
      presentationTitle: activeDeck.title,
      company: companyName,
      product: productName,
      exportedAt: new Date().toISOString(),
      theme: activeDeck.theme,
      slides: activeDeck.slides
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDeck.title.replace(/[^a-zA-Z0-9]/g, '_')}_presentation.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Themes
  const themes: { id: string; name: string; bg: string; text: string; accent: string }[] = [
    { id: 'red-black', name: 'MS TECHNOLOGIES (Red & Black)', bg: 'bg-zinc-950', text: 'text-white', accent: 'text-red-500' },
    { id: 'slate', name: 'Executive Titanium Slate', bg: 'bg-slate-900', text: 'text-white', accent: 'text-sky-400' },
    { id: 'light', name: 'Clean Editorial Light', bg: 'bg-white', text: 'text-slate-900', accent: 'text-red-600' },
    { id: 'emerald', name: 'Corporate Emerald', bg: 'bg-emerald-950', text: 'text-white', accent: 'text-emerald-400' }
  ];

  const currentTheme = themes.find(t => t.id === activeDeck.theme) || themes[0];

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="uo-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-600/15 border border-red-500/30 text-red-400 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={activeDeck.title}
                onChange={(e) => onUpdateDeck({ ...activeDeck, title: e.target.value })}
                className="font-bold text-base text-white bg-transparent border-b border-transparent hover:border-white/20 focus:border-red-500 focus:outline-hidden px-1"
              />
              {activeDeck.isDemo && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950/50 border border-amber-500/30 text-amber-400 font-bold uppercase">
                  DEMO
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 px-1">
              {activeDeck.slides.length} {language === 'ur' ? 'سلائیڈز' : 'Slides'} · {companyName} {productName}
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* AI Generator Trigger */}
          <button
            onClick={() => setAiModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-red-950/50 hover:bg-red-950/80 text-red-300 border border-red-500/35 rounded-lg transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-red-400" />
            <span>{t.generateAiPresentation}</span>
          </button>

          {/* Theme Selector */}
          <select
            value={activeDeck.theme || 'red-black'}
            onChange={(e) => onUpdateDeck({ ...activeDeck, theme: e.target.value })}
            className="text-xs font-semibold bg-[#09090d] border border-white/[0.12] rounded-lg px-2.5 py-1.5 text-zinc-200 focus:outline-hidden focus:border-red-500"
          >
            {themes.map(th => (
              <option key={th.id} value={th.id}>{th.name}</option>
            ))}
          </select>

          {/* Export Deck */}
          <button
            onClick={handleExportDeck}
            title={t.exportPptx}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            <span>{t.exportPptx}</span>
          </button>

          {/* Present Slideshow */}
          <button
            onClick={() => setIsFullscreen(true)}
            className="flex items-center gap-2 px-4 py-1.5 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-lg uo-neon-glow transition-all hover:scale-102"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t.presentSlideshow}</span>
          </button>
        </div>
      </div>

      {/* Main Slide Workspace: Thumbnails + Canvas + Properties */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left Thumbnails Strip */}
        <div className="lg:col-span-3 uo-card p-3 space-y-3 flex flex-col max-h-[750px]">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
              {language === 'ur' ? 'سلائیڈز کی فہرست' : 'Slide Deck'}
            </span>
            <button
              onClick={() => handleAddSlide('bullet')}
              className="flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addSlide}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {activeDeck.slides.map((slide, idx) => {
              const isSelected = idx === activeSlideIndex;
              return (
                <div
                  key={slide.id}
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`group relative rounded-lg border-2 p-3 cursor-pointer transition-all ${
                    isSelected 
                      ? 'border-red-500 bg-red-950/30 shadow-[0_0_16px_rgba(220,38,38,0.15)]' 
                      : 'border-white/[0.08] hover:border-white/[0.16] bg-[#09090d]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400 mb-1.5">
                    <span>Slide {idx + 1}</span>
                    <span className="capitalize text-[10px] bg-white/[0.06] border border-white/[0.08] px-1.5 rounded text-zinc-300">
                      {slide.layout}
                    </span>
                  </div>
                  
                  {/* Miniature Thumbnail Preview */}
                  <div className="h-16 rounded bg-zinc-950 border border-white/[0.06] text-white p-2 flex flex-col justify-between overflow-hidden text-[9px]">
                    <div className="font-bold truncate text-red-400">{slide.title || 'Untitled'}</div>
                    <div className="text-zinc-400 truncate text-[8px]">{slide.subtitle}</div>
                  </div>

                  {/* Actions on hover */}
                  <div className="absolute top-2 right-2 hidden group-hover:flex items-center gap-1 bg-[#121218]/95 p-1 rounded border border-white/[0.12] shadow-lg">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDuplicateSlide(idx); }}
                      title="Duplicate slide"
                      className="p-1 hover:text-red-400 text-zinc-400 transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteSlide(idx); }}
                      title="Delete slide"
                      className="p-1 hover:text-red-400 text-zinc-400 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Central Slide Canvas Editor */}
        <div className="lg:col-span-9 space-y-4">
          
          {/* Slide Layout & Tools Bar */}
          <div className="uo-card p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center flex-wrap gap-1">
              <span className="text-xs font-semibold text-zinc-400 px-2">{t.slideLayout}:</span>
              {[
                { id: 'title', label: 'Title', icon: Type },
                { id: 'bullet', label: 'Bullets', icon: List },
                { id: 'metrics', label: 'Metrics', icon: BarChart3 },
                { id: 'split', label: '2-Columns', icon: Columns },
                { id: 'quote', label: 'Quote', icon: QuoteIcon }
              ].map(lay => {
                const Icon = lay.icon;
                const isCurrent = currentSlide?.layout === lay.id;
                return (
                  <button
                    key={lay.id}
                    onClick={() => updateCurrentSlide({ layout: lay.id as SlideLayout })}
                    className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                      isCurrent 
                        ? 'bg-red-600 text-white uo-neon-glow' 
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{lay.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={currentSlide?.transition || 'fade'}
                onChange={(e) => updateCurrentSlide({ transition: e.target.value as SlideTransition })}
                className="text-xs font-semibold bg-[#09090d] border border-white/[0.12] rounded-md px-2 py-1 text-zinc-200 focus:outline-hidden focus:border-red-500"
              >
                <option value="fade">Transition: Fade</option>
                <option value="slide">Transition: Slide</option>
                <option value="zoom">Transition: Zoom</option>
                <option value="flip">Transition: Flip</option>
              </select>

              <button
                onClick={() => setShowNotes(!showNotes)}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md font-semibold border transition-colors ${
                  showNotes ? 'bg-amber-950/50 text-amber-300 border-amber-500/40' : 'bg-white/[0.04] text-zinc-300 border-white/[0.08] hover:bg-white/[0.08]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{t.speakerNotes}</span>
              </button>
            </div>
          </div>

          {/* Interactive Slide Canvas (16:9 Aspect Ratio) */}
          <div className="relative rounded-2xl border border-slate-800 shadow-2xl overflow-hidden aspect-video flex flex-col justify-between p-8 sm:p-12 transition-all duration-300 bg-zinc-950 text-white">
            
            {/* Top Slide Header (Branding & Number) */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
              <div className="flex items-center gap-2.5">
                <AppLogo
                  size="xs"
                  logoUrl={logoUrl}
                  companyName={companyName}
                  productName={productName}
                />
                <span className="text-xs font-bold text-zinc-400 tracking-wider uppercase">
                  {companyName} · {productName}
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-red-500 bg-red-950/60 border border-red-800/60 px-2 py-0.5 rounded">
                SLIDE {activeSlideIndex + 1} / {activeDeck.slides.length}
              </span>
            </div>

            {/* Slide Body based on Layout */}
            <div className="flex-1 flex flex-col justify-center my-6">
              {currentSlide?.layout === 'title' && (
                <div className="text-center space-y-4 max-w-2xl mx-auto">
                  <input
                    type="text"
                    value={currentSlide.title}
                    onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                    placeholder="Enter Keynote Presentation Title..."
                    className="w-full text-3xl sm:text-4xl font-extrabold text-white text-center bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-red-500 focus:outline-hidden pb-2"
                  />
                  <textarea
                    rows={2}
                    value={currentSlide.subtitle || ''}
                    onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                    placeholder="Enter executive subtitle or presentation thesis..."
                    className="w-full text-base sm:text-lg text-zinc-400 text-center bg-transparent border border-transparent hover:border-zinc-700 focus:border-red-500 focus:outline-hidden p-2 rounded resize-none"
                  />
                  <div className="pt-4 flex items-center justify-center gap-3 text-xs text-red-400 font-semibold uppercase tracking-widest">
                    <span>Enterprise Solution</span>
                    <span>·</span>
                    <span>AI-Powered Suite</span>
                  </div>
                </div>
              )}

              {currentSlide?.layout === 'bullet' && (
                <div className="space-y-6">
                  <div>
                    <input
                      type="text"
                      value={currentSlide.title}
                      onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                      placeholder="Slide Title..."
                      className="text-2xl sm:text-3xl font-bold text-white bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-red-500 focus:outline-hidden pb-1 w-full"
                    />
                    <input
                      type="text"
                      value={currentSlide.subtitle || ''}
                      onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                      placeholder="Subtitle or section purpose..."
                      className="text-sm text-zinc-400 bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-red-500 focus:outline-hidden pb-1 w-full mt-1"
                    />
                  </div>

                  <div className="space-y-3 pl-2">
                    {(currentSlide.bullets || []).map((bullet, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-3 group">
                        <div className="w-2 h-2 rounded-full bg-red-500 mt-2 shrink-0 group-hover:scale-125 transition-transform" />
                        <input
                          type="text"
                          value={bullet}
                          onChange={(e) => {
                            const nextBullets = [...(currentSlide.bullets || [])];
                            nextBullets[bIdx] = e.target.value;
                            updateCurrentSlide({ bullets: nextBullets });
                          }}
                          className="flex-1 text-sm sm:text-base text-zinc-200 bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-red-500 focus:outline-hidden pb-0.5"
                        />
                        <button
                          onClick={() => {
                            const nextBullets = (currentSlide.bullets || []).filter((_, idx) => idx !== bIdx);
                            updateCurrentSlide({ bullets: nextBullets });
                          }}
                          className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 text-xs px-1"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => {
                        const nextBullets = [...(currentSlide.bullets || []), 'New strategic point...'];
                        updateCurrentSlide({ bullets: nextBullets });
                      }}
                      className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 mt-2"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Bullet Item</span>
                    </button>
                  </div>
                </div>
              )}

              {currentSlide?.layout === 'metrics' && (
                <div className="space-y-6">
                  <div>
                    <input
                      type="text"
                      value={currentSlide.title}
                      onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                      className="text-2xl sm:text-3xl font-bold text-white bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-red-500 focus:outline-hidden pb-1 w-full"
                    />
                    <p className="text-sm text-zinc-400 mt-1">{currentSlide.subtitle || 'Key Performance Indicators'}</p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {(currentSlide.stats || [
                      { value: '$124.5K', label: 'Q1 Revenue' },
                      { value: '99.98%', label: 'Cloud Uptime' },
                      { value: '4.9 / 5', label: 'User Score' },
                      { value: '1,420+', label: 'Active Seats' }
                    ]).map((stat, sIdx) => (
                      <div key={sIdx} className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 text-center hover:border-red-600/50 transition-colors">
                        <input
                          type="text"
                          value={stat.value}
                          onChange={(e) => {
                            const nextStats = [...(currentSlide.stats || [])];
                            nextStats[sIdx] = { ...stat, value: e.target.value };
                            updateCurrentSlide({ stats: nextStats });
                          }}
                          className="text-2xl sm:text-3xl font-black text-red-500 text-center bg-transparent w-full focus:outline-hidden"
                        />
                        <input
                          type="text"
                          value={stat.label}
                          onChange={(e) => {
                            const nextStats = [...(currentSlide.stats || [])];
                            nextStats[sIdx] = { ...stat, label: e.target.value };
                            updateCurrentSlide({ stats: nextStats });
                          }}
                          className="text-xs font-semibold text-zinc-400 text-center bg-transparent w-full mt-1 focus:outline-hidden"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentSlide?.layout === 'quote' && (
                <div className="max-w-2xl mx-auto text-center space-y-4">
                  <QuoteIcon className="w-10 h-10 text-red-500 mx-auto opacity-70" />
                  <textarea
                    rows={3}
                    value={currentSlide.quote?.text || currentSlide.title}
                    onChange={(e) => updateCurrentSlide({ 
                      quote: { text: e.target.value, author: currentSlide.quote?.author || companyName }
                    })}
                    className="w-full text-xl sm:text-2xl font-serif italic text-zinc-100 text-center bg-transparent border border-transparent hover:border-zinc-700 focus:border-red-500 focus:outline-hidden p-2 rounded resize-none"
                  />
                  <input
                    type="text"
                    value={currentSlide.quote?.author || 'Executive Leadership'}
                    onChange={(e) => updateCurrentSlide({ 
                      quote: { text: currentSlide.quote?.text || currentSlide.title, author: e.target.value }
                    })}
                    className="text-sm font-bold text-red-400 text-center bg-transparent w-full focus:outline-hidden"
                  />
                </div>
              )}
            </div>

            {/* Bottom Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-800/80 text-[10px] text-zinc-500">
              <span>Confidential & Proprietary · {companyName}</span>
              <span>{new Date().getFullYear()} Enterprise Keynote</span>
            </div>
          </div>

          {/* Speaker Notes Drawer */}
          {showNotes && (
            <div className="bg-amber-950/25 border border-amber-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <span>{t.speakerNotes} (Visible only to presenter)</span>
                </span>
                <button onClick={() => setShowNotes(false)} className="text-amber-400 text-xs hover:underline">
                  Hide
                </button>
              </div>
              <textarea
                rows={3}
                value={currentSlide?.notes || ''}
                onChange={(e) => updateCurrentSlide({ notes: e.target.value })}
                placeholder="Type talking points, key metrics, and strategic prompts to speak during this slide..."
                className="w-full text-xs text-amber-100 bg-[#09090d] border border-amber-500/30 rounded-lg p-2.5 focus:outline-hidden focus:border-amber-400 placeholder:text-zinc-600"
              />
            </div>
          )}
        </div>
      </div>

      {/* FULLSCREEN PRESENTATION SLIDESHOW MODE (F5) */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between p-6 sm:p-12 select-none animate-in fade-in duration-200">
          {/* Top Presenter Bar */}
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <div className="flex items-center gap-3">
              <AppLogo
                size="xs"
                logoUrl={logoUrl}
                companyName={companyName}
                productName={productName}
              />
              <span className="font-bold text-white">{activeDeck.title}</span>
              <span className="bg-red-600/30 text-red-400 border border-red-600/50 px-2 py-0.5 rounded font-mono">
                Slide {activeSlideIndex + 1} of {activeDeck.slides.length}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 font-mono text-zinc-300">
                <Clock className="w-3.5 h-3.5 text-red-400" />
                <span>
                  {Math.floor(slideTimer / 60)}:{(slideTimer % 60).toString().padStart(2, '0')}
                </span>
              </div>
              <button
                onClick={() => setIsFullscreen(false)}
                title={t.exitFullscreen}
                className="flex items-center gap-1 px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white rounded font-semibold text-xs"
              >
                <X className="w-4 h-4" />
                <span>{t.exitFullscreen}</span>
              </button>
            </div>
          </div>

          {/* Central Fullscreen Slide Presentation View */}
          <div className="flex-1 flex flex-col justify-center max-w-5xl mx-auto w-full my-8 text-white">
            {currentSlide?.layout === 'title' && (
              <div className="text-center space-y-6">
                <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tight">
                  {currentSlide.title}
                </h1>
                <p className="text-2xl text-zinc-400 font-medium max-w-3xl mx-auto leading-relaxed">
                  {currentSlide.subtitle}
                </p>
                <div className="pt-6">
                  <span className="px-4 py-1.5 rounded-full bg-red-600 text-white font-bold text-sm tracking-wider uppercase">
                    {companyName}
                  </span>
                </div>
              </div>
            )}

            {currentSlide?.layout === 'bullet' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl sm:text-5xl font-extrabold text-white">
                    {currentSlide.title}
                  </h2>
                  {currentSlide.subtitle && (
                    <p className="text-xl text-zinc-400 mt-2 font-medium">
                      {currentSlide.subtitle}
                    </p>
                  )}
                </div>
                <div className="space-y-5 pl-4">
                  {(currentSlide.bullets || []).map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="w-3 h-3 rounded-full bg-red-500 mt-2.5 shrink-0" />
                      <p className="text-2xl text-zinc-200 leading-snug">
                        {bullet}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentSlide?.layout === 'metrics' && (
              <div className="space-y-8">
                <h2 className="text-4xl sm:text-5xl font-extrabold text-white text-center">
                  {currentSlide.title}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4">
                  {(currentSlide.stats || []).map((st, idx) => (
                    <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center">
                      <div className="text-4xl sm:text-5xl font-black text-red-500 mb-2">
                        {st.value}
                      </div>
                      <div className="text-sm font-bold text-zinc-400">
                        {st.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentSlide?.layout === 'quote' && (
              <div className="text-center space-y-6 max-w-3xl mx-auto">
                <QuoteIcon className="w-16 h-16 text-red-500 mx-auto opacity-70" />
                <p className="text-3xl sm:text-4xl font-serif italic text-zinc-100 leading-relaxed">
                  "{currentSlide.quote?.text || currentSlide.title}"
                </p>
                <div className="text-lg font-bold text-red-400">
                  — {currentSlide.quote?.author || companyName}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Presenter Controls */}
          <div className="flex items-center justify-between text-zinc-400 text-xs pt-4 border-t border-zinc-800">
            <div>
              <span className="hidden sm:inline">Use [Arrow Keys] or [Space] to navigate · [ESC] to exit</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                disabled={activeSlideIndex <= 0}
                onClick={() => setActiveSlideIndex(prev => Math.max(0, prev - 1))}
                className="flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 text-white rounded font-semibold text-xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>
              <button
                disabled={activeSlideIndex >= activeDeck.slides.length - 1}
                onClick={() => setActiveSlideIndex(prev => Math.min(activeDeck.slides.length - 1, prev + 1))}
                className="flex items-center gap-1 px-4 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-30 text-white rounded font-bold text-xs"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Slide Generation Modal */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-red-600/15 border border-red-500/30 text-red-400 rounded-lg">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">{t.generateAiPresentation}</h3>
                  <p className="text-xs text-zinc-400">Powered by Gemini AI (English & اردو)</p>
                </div>
              </div>
              <button onClick={() => setAiModalOpen(false)} className="text-zinc-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-300">Presentation Topic or Executive Brief</label>
              <textarea
                rows={3}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder={language === 'ur' ? 'مثال: 2026 میں کمپنی کا نیا اسٹریٹجک پلان اور اہداف...' : 'e.g., Company Q1 Growth Strategy, SaaS Product Launch, Enterprise Pitch...'}
                className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-3 focus:outline-hidden focus:border-red-500 placeholder:text-zinc-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setAiModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={isGeneratingAi || !aiPrompt.trim()}
                onClick={handleGenerateAiDeck}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg uo-neon-glow transition-all"
              >
                {isGeneratingAi ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Generating Slide Deck...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Presentation</span>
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
