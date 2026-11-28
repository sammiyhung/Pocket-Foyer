import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Monitor,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { BuilderSection, ProjectRecord } from '../../types';
import { generateId, slugifyText } from '../../services/platformService';
import { IMG } from '../../data/seedData';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';
import { TemplateMicrositeRenderer } from '../../components/templates/TemplateMicrositeRenderer';

const SECTION_LIBRARY: Array<{ type: BuilderSection['type']; label: string; defaultTitle: string; defaultBody: string }> = [
  { type: 'hero', label: 'Hero Portal', defaultTitle: 'Step Into Our New Season', defaultBody: 'One focused link introducing what matters most.' },
  { type: 'editorial', label: 'Editorial Story', defaultTitle: 'Behind The Craft', defaultBody: 'Share the narrative, collaborators, and vision.' },
  { type: 'gallery', label: 'Photo Gallery', defaultTitle: 'Visual Highlights', defaultBody: 'Curated still imagery from the studio.' },
  { type: 'timeline', label: 'Schedule / Timeline', defaultTitle: 'Evening Programme', defaultBody: '18:30 Arrivals · 19:30 Dinner · 21:00 Live Set' },
  { type: 'countdown', label: 'Countdown', defaultTitle: 'Opening In 14 Days', defaultBody: 'Doors open promptly at 18:00.' },
  { type: 'product', label: 'Product Spotlight', defaultTitle: 'Numbered First Edition', defaultBody: 'Crafted in small batches with natural materials.' },
  { type: 'audio', label: 'Audio Player', defaultTitle: 'Listen to Track 01', defaultBody: 'Preview the lead movement prior to release day.' },
  { type: 'speakers', label: 'Speaker Showcase', defaultTitle: 'Featured Voices', defaultBody: 'Architects, writers, and independent founders.' },
  { type: 'registration', label: 'Registration Block', defaultTitle: 'Reserve Your Seat', defaultBody: 'Receive an instant demonstration QR pass.' },
  { type: 'faq', label: 'FAQ Accordion', defaultTitle: 'Guest Details', defaultBody: 'Dress code, parking, and accessibility notes.' },
  { type: 'closing', label: 'Closing Threshold', defaultTitle: 'See You Inside', defaultBody: 'Crafted in Pocket Foyer Pro Builder.' },
];

const INTERACTIVE_ELEMENTS: Array<{ id: NonNullable<BuilderSection['interactiveElement']>; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'envelope', label: 'Envelope Reveal' },
  { id: 'flip_card', label: 'Flip Card' },
  { id: 'scratch_reveal', label: 'Scratch Reveal' },
  { id: 'sticker', label: 'Interactive Sticker' },
  { id: 'animated_text', label: 'Animated Text' },
  { id: 'confetti', label: 'Celebration Confetti' },
  { id: 'swipe_gallery', label: 'Swipe Gallery' },
  { id: 'draggable', label: 'Draggable Object' },
];

export const ProBuilderPage: React.FC = () => {
  const { state, currentUser, saveProject, pushToast } = usePlatform();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const existingId = searchParams.get('projectId');
  const existingProj = state.projects.find((p) => p.id === existingId);

  const [projectTitle, setProjectTitle] = useState(
    existingProj?.title || 'Custom Studio Experience'
  );
  const [sections, setSections] = useState<BuilderSection[]>(
    existingProj?.builderSections && existingProj.builderSections.length > 0
      ? existingProj.builderSections
      : [
          {
            id: generateId('sec'),
            type: 'hero',
            title: 'Atelier Nuru — Winter Salon',
            subtitle: 'Optional Pro Visual Builder',
            body: 'An evening of spatial installations, live sound, and studio conversation.',
            ctaLabel: 'Reserve a Seat',
            imageUrl: IMG.fashion,
            accentColor: '#6842D9',
            bgTone: 'light',
            animation: 'threshold_reveal',
            visible: true,
            interactiveElement: 'envelope',
          },
          {
            id: generateId('sec'),
            type: 'editorial',
            title: 'Curated Across Three Rooms',
            subtitle: 'Programme',
            body: 'Guests move freely between the textile hall, listening alcove, and courtyard supper table.',
            accentColor: '#DDF44A',
            bgTone: 'dark',
            animation: 'fade_up',
            visible: true,
            interactiveElement: 'flip_card',
          },
        ]
  );

  const [history, setHistory] = useState<BuilderSection[][]>([]);
  const [future, setFuture] = useState<BuilderSection[][]>([]);
  const [selectedId, setSelectedId] = useState<string>(sections[0]?.id || '');
  const [leftTab, setLeftTab] = useState<'layers' | 'library' | 'elements'>('layers');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [mobilePane, setMobilePane] = useState<'build' | 'canvas' | 'inspector'>('canvas');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);

  useEffect(() => {
    if (existingProj) {
      setProjectTitle(existingProj.title);
      if (existingProj.builderSections && existingProj.builderSections.length > 0) {
        setSections(existingProj.builderSections);
        setSelectedId(existingProj.builderSections[0].id);
      }
    }
  }, [existingId]);

  const commitSections = (next: BuilderSection[]) => {
    setHistory((h) => [...h.slice(-19), sections]);
    setFuture([]);
    setSections(next);
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setFuture((f) => [sections, ...f]);
    setHistory((h) => h.slice(0, -1));
    setSections(prev);
  };

  const redo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h, sections]);
    setFuture((f) => f.slice(1));
    setSections(next);
  };

  const selectedSection = useMemo(
    () => sections.find((s) => s.id === selectedId) || sections[0],
    [sections, selectedId]
  );

  const updateSelected = (patch: Partial<BuilderSection>) => {
    if (!selectedSection) return;
    commitSections(sections.map((s) => (s.id === selectedSection.id ? { ...s, ...patch } : s)));
  };

  const addSectionFromLibrary = (item: (typeof SECTION_LIBRARY)[number]) => {
    const newSec: BuilderSection = {
      id: generateId('sec'),
      type: item.type,
      title: item.defaultTitle,
      subtitle: item.label,
      body: item.defaultBody,
      ctaLabel: item.type === 'registration' ? 'Confirm Attendance' : undefined,
      imageUrl: item.type === 'gallery' || item.type === 'product' ? IMG.ceramic : undefined,
      accentColor: '#6842D9',
      bgTone: 'light',
      animation: 'fade_up',
      visible: true,
      interactiveElement: 'none',
    };
    const next = [...sections, newSec];
    commitSections(next);
    setSelectedId(newSec.id);
    setLeftTab('layers');
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    commitSections(copy);
  };

  const handleSaveOrPublish = (publish: boolean) => {
    if (!currentUser) {
      pushToast('info', 'Sign in required', 'Sign in with a Pro or Demo account to save builder projects.');
      navigate('/auth/sign-in?redirect=/builder');
      return;
    }
    const id = existingProj?.id || generateId('prj');
    const slug = existingProj?.slug || `${slugifyText(projectTitle)}-${Math.random().toString(36).slice(2, 5)}`;
    const record: ProjectRecord = {
      id,
      ownerId: currentUser.id,
      templateId: existingProj?.templateId || state.templates[0].id,
      purpose: existingProj?.purpose || 'Custom Pro Builder',
      title: projectTitle,
      slug,
      status: publish ? 'published' : 'draft',
      visibility: 'public',
      createdAt: existingProj?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publishedAt: publish ? new Date().toISOString() : existingProj?.publishedAt,
      content: existingProj?.content || { headline: projectTitle },
      media: existingProj?.media || [{ id: 'med-b', name: 'builder.jpg', type: 'image', url: IMG.fashion, sizeBytes: 200000 }],
      personalisation: existingProj?.personalisation || {
        themeId: 'warm-ivory',
        buttonLabel: 'Open Experience',
        introEnabled: false,
        ambientAudioEnabled: false,
        closingMessage: 'Crafted in Pocket Foyer Pro Builder',
        enabledSections: ['story'],
      },
      registrationSettings: existingProj?.registrationSettings || {
        enabled: false,
        mode: 'none',
        requireQrTicket: false,
        confirmationMessage: 'Recorded!',
        customQuestions: [],
      },
      sharing: {
        socialTitle: projectTitle,
        socialDescription: 'Custom Pocket Foyer Pro Builder experience',
      },
      analytics: existingProj?.analytics || { views: 0, uniqueVisitors: 0, linkShares: 0, conversionClicks: 0 },
      builderMode: true,
      builderSections: sections,
    };

    const res = saveProject(record, true);
    if (!res.ok) {
      pushToast('error', 'Save failed', res.error);
      return;
    }
    pushToast(
      'success',
      publish ? 'Builder project published!' : 'Builder draft saved',
      publish ? `Live at /m/${slug}` : 'Saved to My Experiences.'
    );
    if (publish) {
      navigate(`/m/${slug}`);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F3F1EE] text-[#181522] flex flex-col">
      {/* Top Workspace Bar */}
      <header className="h-14 bg-[#181522] foyer-ambient-dark text-[#FCFBF7] px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              if (history.length > 0) setExitOpen(true);
              else navigate(currentUser ? '/dashboard/experiences' : '/');
            }}
            className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/10 shrink-0 transition-colors"
            aria-label="Exit Pro Builder"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            aria-label="Project title"
            className="bg-transparent font-display text-sm font-semibold border-b border-transparent focus:border-[#DDF44A] outline-none truncate min-w-0 max-w-[140px] sm:max-w-xs"
          />
          <span className="hidden md:inline-block font-mono-tabular text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm border border-[#DDF44A]/45 bg-[#DDF44A]/15 text-[#DDF44A] shrink-0">
            Pro Studio
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-1 bg-white/10 p-1 rounded-lg shrink-0">
          {(
            [
              { id: 'desktop', icon: Monitor },
              { id: 'tablet', icon: Tablet },
              { id: 'mobile', icon: Smartphone },
            ] as const
          ).map((vp) => {
            const Icon = vp.icon;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => setViewport(vp.id)}
                aria-label={`${vp.id} viewport`}
                className={`p-1.5 rounded ${viewport === vp.id ? 'bg-[#DDF44A] text-[#181522]' : 'text-white/75'}`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={undo}
            disabled={history.length === 0}
            aria-label="Undo"
            className="hidden sm:flex w-9 h-9 rounded-lg border border-white/15 items-center justify-center disabled:opacity-30"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={future.length === 0}
            aria-label="Redo"
            className="hidden sm:flex w-9 h-9 rounded-lg border border-white/15 items-center justify-center disabled:opacity-30"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-white/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/10"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Preview</span>
          </button>
          <button
            type="button"
            onClick={() => handleSaveOrPublish(false)}
            className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-white/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/10"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={() => handleSaveOrPublish(true)}
            className="min-h-[36px] px-3 sm:px-4 py-1.5 rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#c8df32]"
          >
            Publish
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Mode Switcher */}
      <div className="lg:hidden grid grid-cols-3 bg-white border-b border-[#181522]/10 shrink-0 text-xs font-semibold">
        {(
          [
            { id: 'build', label: 'Build & Layers' },
            { id: 'canvas', label: 'Canvas' },
            { id: 'inspector', label: 'Inspector' },
          ] as const
        ).map((tabItem) => (
          <button
            key={tabItem.id}
            type="button"
            onClick={() => setMobilePane(tabItem.id)}
            className={`py-3 min-h-[44px] border-b-2 transition-colors ${
              mobilePane === tabItem.id
                ? 'border-[#6842D9] text-[#6842D9] bg-[#F0EBFF]/40'
                : 'border-transparent text-[#5C5768]'
            }`}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {/* 3-Panel Studio Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT PANEL */}
        <aside
          className={`${
            mobilePane === 'build' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-3 bg-white border-b lg:border-b-0 lg:border-r border-[#181522]/10 flex-col min-h-0`}
        >
          <div className="grid grid-cols-3 border-b border-[#181522]/10 text-xs font-semibold shrink-0">
            {(
              [
                { id: 'layers', label: 'Layers' },
                { id: 'library', label: 'Sections' },
                { id: 'elements', label: 'Elements' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setLeftTab(t.id)}
                className={`py-3 min-h-[42px] border-b-2 transition-colors ${
                  leftTab === t.id ? 'border-[#6842D9] text-[#6842D9]' : 'border-transparent text-[#5C5768]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-4 flex-1 min-h-0 overflow-y-auto pf-scroll space-y-2.5">
            {leftTab === 'layers' &&
              sections.map((sec, idx) => {
                const active = sec.id === selectedSection?.id;
                return (
                  <div
                    key={sec.id}
                    className={`p-3 rounded-xl border transition-colors ${
                      active ? 'bg-[#F0EBFF]/70 border-[#6842D9]' : 'bg-[#FCFBF7] border-[#181522]/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(sec.id)}
                      className="w-full text-left"
                    >
                      <div className="text-[10px] uppercase tracking-wider text-[#6842D9] font-semibold">
                        0{idx + 1} · {sec.type}
                      </div>
                      <div className="text-xs font-semibold text-[#181522] truncate mt-0.5">{sec.title}</div>
                    </button>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="min-w-[40px] min-h-[40px] lg:min-w-[34px] lg:min-h-[34px] p-1.5 rounded border border-[#181522]/10 flex items-center justify-center disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === sections.length - 1}
                        aria-label="Move down"
                        className="min-w-[40px] min-h-[40px] lg:min-w-[34px] lg:min-h-[34px] p-1.5 rounded border border-[#181522]/10 flex items-center justify-center disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const dup = { ...sec, id: generateId('sec'), title: `${sec.title} (Copy)` };
                          commitSections([...sections, dup]);
                          setSelectedId(dup.id);
                        }}
                        aria-label="Duplicate section"
                        className="min-w-[40px] min-h-[40px] lg:min-w-[34px] lg:min-h-[34px] p-1.5 rounded border border-[#181522]/10 flex items-center justify-center"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          commitSections(
                            sections.map((s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s))
                          )
                        }
                        aria-label="Toggle visibility"
                        className="min-w-[40px] min-h-[40px] lg:min-w-[34px] lg:min-h-[34px] p-1.5 rounded border border-[#181522]/10 flex items-center justify-center"
                      >
                        {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#5C5768]" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(sec.id);
                          setMobilePane('inspector');
                        }}
                        className="lg:hidden px-3 min-h-[40px] rounded bg-[#F0EBFF] text-[#39216F] text-xs font-semibold"
                      >
                        Edit →
                      </button>
                      <button
                        type="button"
                        disabled={sections.length <= 1}
                        onClick={() => commitSections(sections.filter((s) => s.id !== sec.id))}
                        aria-label="Delete section"
                        className="min-w-[40px] min-h-[40px] lg:min-w-[34px] lg:min-h-[34px] p-1.5 rounded border border-red-200 text-[#DC2626] ml-auto flex items-center justify-center disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

            {leftTab === 'library' &&
              SECTION_LIBRARY.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => addSectionFromLibrary(item)}
                  className="w-full p-3 rounded-xl border border-[#181522]/12 hover:border-[#6842D9] text-left flex items-center justify-between gap-2 bg-[#FCFBF7]"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#181522]">{item.label}</div>
                    <div className="text-[11px] text-[#5C5768] line-clamp-1">{item.defaultBody}</div>
                  </div>
                  <Plus className="w-4 h-4 text-[#6842D9] shrink-0" />
                </button>
              ))}

            {leftTab === 'elements' && (
              <div className="space-y-2">
                <p className="text-[11px] text-[#5C5768]">
                  Attach an interactive element to the currently selected section:
                </p>
                {INTERACTIVE_ELEMENTS.map((el) => (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => updateSelected({ interactiveElement: el.id })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between ${
                      selectedSection?.interactiveElement === el.id
                        ? 'bg-[#6842D9] text-white border-[#6842D9]'
                        : 'bg-[#FCFBF7] border-[#181522]/12'
                    }`}
                  >
                    <span>{el.label}</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* CENTRAL CANVAS */}
        <section
          className={`${
            mobilePane === 'canvas' ? 'flex flex-col' : 'hidden lg:flex lg:flex-col'
          } lg:col-span-6 p-3 sm:p-6 overflow-y-auto pf-scroll items-center bg-[#EAE7E1] foyer-grid-fine min-w-0 relative`}
        >
          <ArchitecturalCornerMarks />
          <div className="hidden lg:flex w-full items-center justify-between text-[11px] font-mono-tabular text-[#5C5768] mb-3 px-1">
            <span>
              STAGE · {viewport === 'mobile' ? 'MOBILE 380PX' : viewport === 'tablet' ? 'TABLET 700PX' : 'DESKTOP FULL'}
            </span>
            <span>{sections.filter((s) => s.visible).length}/{sections.length} VISIBLE BLOCKS</span>
          </div>
          <div className="lg:hidden w-full mb-3 px-3 py-2 rounded-lg bg-white/95 border border-[#181522]/12 flex items-center justify-between gap-2 text-xs shrink-0">
            <span className="truncate text-[#433F50] min-w-0 flex-1">
              Selected: <strong className="text-[#181522]">{selectedSection?.title || 'Section'}</strong>
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={undo}
                disabled={history.length === 0}
                aria-label="Undo"
                className="sm:hidden w-9 h-9 rounded-lg border border-[#181522]/15 flex items-center justify-center disabled:opacity-30"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={future.length === 0}
                aria-label="Redo"
                className="sm:hidden w-9 h-9 rounded-lg border border-[#181522]/15 flex items-center justify-center disabled:opacity-30"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('inspector')}
                className="px-3 min-h-[36px] rounded-lg bg-[#6842D9] text-white font-semibold shrink-0"
              >
                Edit Block →
              </button>
            </div>
          </div>
          <div
            className={`w-full bg-white rounded-xl shadow-xl border border-[#181522]/15 overflow-hidden self-start transition-all ${
              viewport === 'mobile' ? 'max-w-[380px]' : viewport === 'tablet' ? 'max-w-[700px]' : 'max-w-full'
            }`}
          >
            {sections.map((sec) => {
              const selected = sec.id === selectedSection?.id;
              const bg =
                sec.bgTone === 'dark'
                  ? '#181522'
                  : sec.bgTone === 'violet'
                  ? '#39216F'
                  : sec.bgTone === 'citron'
                  ? '#DDF44A'
                  : '#FCFBF7';
              const fg = sec.bgTone === 'dark' || sec.bgTone === 'violet' ? '#FCFBF7' : '#181522';

              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedId(sec.id)}
                  className={`p-5 sm:p-8 border-b border-black/10 cursor-pointer relative transition-opacity ${
                    !sec.visible ? 'opacity-40' : ''
                  } ${selected ? 'ring-2 ring-inset ring-[#6842D9]' : ''}`}
                  style={{ backgroundColor: bg, color: fg }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-widest opacity-65 mb-2">
                    <span>{sec.subtitle || sec.type}</span>
                    <span>
                      {!sec.visible ? 'Hidden · ' : ''}
                      {sec.interactiveElement && sec.interactiveElement !== 'none'
                        ? `Element: ${sec.interactiveElement.replace(/_/g, ' ')}`
                        : sec.animation}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">{sec.title}</h2>
                  {sec.body && <p className="text-sm opacity-85 mt-2.5 leading-relaxed">{sec.body}</p>}
                  {sec.imageUrl && (
                    <div className="mt-5 aspect-[16/9] rounded-xl overflow-hidden border border-black/10">
                      <SafeImage src={sec.imageUrl} alt={sec.title} />
                    </div>
                  )}
                  {sec.ctaLabel && (
                    <div className="mt-5">
                      <span
                        className="inline-block px-5 py-2.5 rounded-lg text-xs font-semibold"
                        style={{
                          backgroundColor: sec.accentColor || '#6842D9',
                          color: sec.accentColor === '#DDF44A' ? '#181522' : '#FFFFFF',
                        }}
                      >
                        {sec.ctaLabel}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* RIGHT INSPECTOR PANEL */}
        <aside
          className={`${
            mobilePane === 'inspector' ? 'block' : 'hidden lg:block'
          } lg:col-span-3 bg-white border-t lg:border-t-0 lg:border-l border-[#181522]/10 p-4 sm:p-5 overflow-y-auto pf-scroll space-y-5`}
        >
          <div>
            <button
              type="button"
              onClick={() => setMobilePane('canvas')}
              className="lg:hidden text-xs font-semibold text-[#6842D9] mb-2 inline-flex items-center gap-1"
            >
              ← Back to Canvas
            </button>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6842D9]">Inspector</div>
            <h2 className="font-display text-lg font-semibold mt-0.5">
              {selectedSection ? `${selectedSection.type.toUpperCase()} Settings` : 'Select a section'}
            </h2>
          </div>

          {selectedSection && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Heading</label>
                <input
                  type="text"
                  value={selectedSection.title}
                  onChange={(e) => updateSelected({ title: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Eyebrow / Subtitle</label>
                <input
                  type="text"
                  value={selectedSection.subtitle || ''}
                  onChange={(e) => updateSelected({ subtitle: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Body Copy</label>
                <textarea
                  rows={3}
                  value={selectedSection.body || ''}
                  onChange={(e) => updateSelected({ body: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Button Label (optional)</label>
                <input
                  type="text"
                  value={selectedSection.ctaLabel || ''}
                  onChange={(e) => updateSelected({ ctaLabel: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                />
              </div>

              <CustomSelect
                label="Surface Tone"
                value={selectedSection.bgTone || 'light'}
                onChange={(v) => updateSelected({ bgTone: v as BuilderSection['bgTone'] })}
                options={[
                  { value: 'light', label: 'Warm White (#FCFBF7)' },
                  { value: 'dark', label: 'Dark Ink (#181522)' },
                  { value: 'violet', label: 'Deep Violet (#39216F)' },
                  { value: 'citron', label: 'Citron (#DDF44A)' },
                ]}
              />

              <CustomSelect
                label="Entrance Animation"
                value={selectedSection.animation}
                onChange={(v) => updateSelected({ animation: v as BuilderSection['animation'] })}
                options={[
                  { value: 'threshold_reveal', label: 'Threshold Reveal' },
                  { value: 'fade_up', label: 'Fade Up' },
                  { value: 'slide_plane', label: 'Slide Plane' },
                  { value: 'none', label: 'None' },
                ]}
              />

              <div>
                <span className="block text-xs font-medium mb-1.5">Button Accent Colour</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { color: '#6842D9', label: 'Violet' },
                    { color: '#DDF44A', label: 'Citron' },
                    { color: '#181522', label: 'Ink' },
                    { color: '#39216F', label: 'Plum' },
                  ].map((sw) => (
                    <button
                      key={sw.color}
                      type="button"
                      onClick={() => updateSelected({ accentColor: sw.color })}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 ${
                        (selectedSection.accentColor || '#6842D9') === sw.color
                          ? 'border-[#6842D9] bg-[#F0EBFF]'
                          : 'border-[#181522]/15 bg-white'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full border border-black/15" style={{ backgroundColor: sw.color }} />
                      <span>{sw.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium mb-1.5">Section Image</span>
                <div className="flex flex-wrap gap-2 items-center">
                  {[IMG.fashion, IMG.fragrance, IMG.wedding, IMG.summit, ''].map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => updateSelected({ imageUrl: imgUrl || undefined })}
                      className={`w-11 h-11 rounded-lg border overflow-hidden text-[10px] ${
                        (selectedSection.imageUrl || '') === imgUrl ? 'ring-2 ring-[#6842D9]' : 'border-[#181522]/15'
                      }`}
                    >
                      {imgUrl ? <img src={imgUrl} alt="" className="w-full h-full object-cover" /> : 'None'}
                    </button>
                  ))}
                  <label className="px-3 h-11 rounded-lg border border-[#181522]/15 bg-[#FCFBF7] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F3F1EE]">
                    <Upload className="w-3.5 h-3.5 text-[#6842D9]" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 4 * 1024 * 1024) {
                          pushToast('error', 'Image exceeds 4MB limit');
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () => updateSelected({ imageUrl: String(reader.result || '') });
                        reader.readAsDataURL(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-[#181522]/10 text-[11px] text-[#5C5768]">
                Supported in prototype: section reordering, live copy, tone, accent colour, custom media upload, visibility, undo/redo, live preview, and publishing.
              </div>
            </div>
          )}
        </aside>
      </div>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`Live Builder Preview · ${projectTitle}`}
        maxWidthClass="max-w-4xl"
      >
        <div className="rounded-xl overflow-hidden border border-[#181522]/15 max-h-[70vh] overflow-y-auto pf-scroll">
          <TemplateMicrositeRenderer
            template={state.templates[0]}
            content={{ headline: projectTitle }}
            builderSections={sections}
            previewMode
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={exitOpen}
        onClose={() => setExitOpen(false)}
        onConfirm={() => {
          handleSaveOrPublish(false);
          navigate(currentUser ? '/dashboard/experiences' : '/');
        }}
        title="Save before leaving Pro Builder?"
        message="You have made section edits in the builder. Save your draft before returning to your workspace?"
        confirmLabel="Save Draft & Exit"
      />
    </div>
  );
};
