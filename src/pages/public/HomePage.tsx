import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  Eye,
  Mail,
  MessageCircle,
  QrCode,
  Share2,
  Sliders,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePlatform } from '../../context/PlatformContext';
import { IMG } from '../../data/seedData';
import { SplashIntro } from '../../components/ui/SplashIntro';
import { SafeImage } from '../../components/ui/SafeImage';
import { ArchitecturalCornerMarks, SectionIndexHeader } from '../../components/ui/FoyerIcon';
import { ExperienceLab } from '../../components/home/ExperienceLab';
import { LiveDemoStudio } from '../../components/home/LiveDemoStudio';

const HERO_MICROSITES = [
  {
    id: 'hero-wedding',
    kind: 'Wedding Invitation',
    title: 'Amara & Dapo',
    meta: 'April 24 · Ikoyi Conservatory',
    image: IMG.wedding,
    accent: '#6842D9',
    slug: 'conservatory-vows',
  },
  {
    id: 'hero-product',
    kind: 'Fragrance Launch',
    title: 'Solstice Extrait',
    meta: 'Maison Kora · Edition of 500',
    image: IMG.fragrance,
    accent: '#DDF44A',
    slug: 'solstice-edition',
  },
  {
    id: 'hero-music',
    kind: 'Music Release',
    title: 'Echoes & Voids',
    meta: 'Seyi & The Velvet Brass · LP',
    image: IMG.music,
    accent: '#39216F',
    slug: 'resonance-lp',
  },
  {
    id: 'hero-business',
    kind: 'Business Showcase',
    title: 'Oba & Olive Menu',
    meta: 'Autumn Tasting · 20 Seats',
    image: IMG.bistro,
    accent: '#181522',
    slug: 'hearth-tasting',
  },
  {
    id: 'hero-birthday',
    kind: 'Birthday Soirée',
    title: "Zuri's 30th Terrace",
    meta: 'March 19 · Rooftop Dinner',
    image: IMG.birthday,
    accent: '#6842D9',
    slug: 'terrace-thirty',
  },
];

const PURPOSE_OPTIONS = [
  {
    id: 'occasion',
    label: 'An occasion',
    headline: 'Weddings, naming ceremonies, and milestone gatherings.',
    detail: 'Welcome guests with envelope reveals, dress-code notes, venue maps, and frictionless RSVP tracking.',
    image: IMG.wedding,
    useCaseSlug: 'weddings-celebrations',
    categoryQuery: 'Weddings & Celebrations',
    tone: 'light' as const,
  },
  {
    id: 'celebration',
    label: 'A celebration',
    headline: 'Birthdays, anniversaries, and private rooftop dinners.',
    detail: 'Add scratch-off surprises, dinner menus, and instant attendance check-in without bloated event platforms.',
    image: IMG.birthday,
    useCaseSlug: 'weddings-celebrations',
    categoryQuery: 'Weddings & Celebrations',
    tone: 'citron' as const,
  },
  {
    id: 'business',
    label: 'A business',
    headline: 'Menus, architectural studios, and boutique showcases.',
    detail: 'Give your studio, restaurant, or property listing a focused editorial room that converts enquiries.',
    image: IMG.bistro,
    useCaseSlug: 'business-brands',
    categoryQuery: 'Business & Brands',
    tone: 'light' as const,
  },
  {
    id: 'product',
    label: 'A product',
    headline: 'Fragrance drops, fashion capsules, and limited editions.',
    detail: 'Spotlight craftsmanship with interactive angle rotation, lookbook spreads, and priority waitlists.',
    image: IMG.fragrance,
    useCaseSlug: 'products-launches',
    categoryQuery: 'Products & Promotions',
    tone: 'dark' as const,
  },
  {
    id: 'release',
    label: 'A release',
    headline: 'Albums, short films, exhibitions, and debut books.',
    detail: 'Turn launch day into a listening room or premiere foyer with playable audio and screening RSVPs.',
    image: IMG.music,
    useCaseSlug: 'entertainment-releases',
    categoryQuery: 'Entertainment & Releases',
    tone: 'dark' as const,
  },
  {
    id: 'event',
    label: 'An event',
    headline: 'Design forums, workshops, and cultural conferences.',
    detail: 'Organise multi-session schedules, speaker lineups, and express QR pass validation at the door.',
    image: IMG.summit,
    useCaseSlug: 'events-conferences',
    categoryQuery: 'Events & Conferences',
    tone: 'light' as const,
  },
  {
    id: 'story',
    label: 'A personal story',
    headline: 'Retirement tributes, keepsake letters, and digital memories.',
    detail: 'Preserve photographs, timelines, and heartfelt messages behind one quiet, lasting link.',
    image: IMG.ceramic,
    useCaseSlug: 'personal-stories',
    categoryQuery: 'Personal Stories',
    tone: 'citron' as const,
  },
  {
    id: 'unexpected',
    label: 'Something unexpected',
    headline: 'Time capsules, mystery trips, and experimental drops.',
    detail: 'Build anticipation with scratch reveals, countdown apertures, and playful interactive surprises.',
    image: IMG.fashion,
    useCaseSlug: 'personal-stories',
    categoryQuery: 'Unconventional Experiences',
    tone: 'dark' as const,
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Choose an experience',
    desc: 'Pick a purpose-built architectural room tailored to weddings, tastings, product drops, forums, or releases—already balanced for mobile and desktop.',
    previewTitle: 'Select "Hearth Tasting"',
    previewMeta: 'Business & Brands · Free',
    previewImg: IMG.bistro,
  },
  {
    num: '02',
    title: 'Add your details',
    desc: 'Enter your host name, tasting courses, dates, and atmosphere photography inside a guided format brief crafted around your occasion.',
    previewTitle: 'Autumn Menu Structured',
    previewMeta: '4 courses, seating dates & notes filled',
    previewImg: IMG.ceramic,
  },
  {
    num: '03',
    title: 'Make it yours',
    desc: 'Choose a curated colour palette, toggle optional seating countdowns or table reservation forms, and optionally adjust order in the Pro Builder.',
    previewTitle: 'Theme & Table Reservations Ready',
    previewMeta: 'Dietary questions & QR table card active',
    previewImg: IMG.property,
  },
  {
    num: '04',
    title: 'Publish and share',
    desc: 'Generate a unique shareable link and printable QR badge immediately. Diners and guests open your foyer in any browser without signing up.',
    previewTitle: 'Live at /templates/hearth-tasting/preview',
    previewMeta: 'Ready for WhatsApp, email & tabletop QR',
    previewImg: IMG.birthday,
  },
];

const MARQUEE_DISCIPLINES = [
  'Weddings & Conservatory Vows',
  'Fragrance Drops',
  'Vinyl Listening Rooms',
  'Architectural Dossiers',
  'Tasting Menus',
  'Design Symposiums',
  'Fashion Lookbooks',
  'Keepsake Time Capsules',
];

export const HomePage: React.FC = () => {
  const { state, currentUser, toggleSaveTemplate, pushToast } = usePlatform();
  const navigate = useNavigate();

  const [splashDone, setSplashDone] = useState(false);
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [selectedPurposeId, setSelectedPurposeId] = useState('occasion');
  const [templateCatFilter, setTemplateCatFilter] = useState<string>('All');
  const [activeHowStep, setActiveHowStep] = useState(0);
  const [shareContext, setShareContext] = useState<'whatsapp' | 'social' | 'email' | 'qr' | 'browser'>('whatsapp');
  const [copiedDemoLink, setCopiedDemoLink] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(state.faqs[0]?.id || null);

  const selectedPurpose = PURPOSE_OPTIONS.find((p) => p.id === selectedPurposeId) || PURPOSE_OPTIONS[0];
  const activeHero = HERO_MICROSITES[activeHeroIdx];

  const featuredGalleryTemplates = state.templates
    .filter((t) => t.status === 'published')
    .filter((t) => templateCatFilter === 'All' || t.category === templateCatFilter)
    .slice(0, 6);

  const homeFaqs = state.faqs.filter((f) => f.featuredOnHome).slice(0, 8);

  const copyShareUrl = () => {
    const url = `${window.location.origin}/m/lagos-design-forum`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedDemoLink(true);
    pushToast('success', 'Demonstration link copied', url);
    window.setTimeout(() => setCopiedDemoLink(false), 2500);
  };

  const purposeCardTone =
    selectedPurpose.tone === 'dark'
      ? 'bg-[#181522] text-[#FCFBF7] border-[#181522]'
      : selectedPurpose.tone === 'citron'
      ? 'bg-[#F4F7DE] text-[#181522] border-[#181522]/15'
      : 'bg-white text-[#181522] border-[#181522]/15';

  return (
    <div>
      <SplashIntro onComplete={() => setSplashDone(true)} />

      {/* SECTION 01 — HERO: ARCHITECTURAL THRESHOLD STAGE */}
      <section className="relative overflow-hidden bg-[#FCFBF7] foyer-grid-bg foyer-ambient-violet pt-8 pb-14 sm:pt-14 sm:pb-24 border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
                <span className="font-mono-tabular px-2 py-0.5 border border-[#6842D9]/30 text-[#6842D9] bg-[#F0EBFF]/70 text-[11px]">
                  01
                </span>
                <span className="text-[#6842D9]">Pocket Foyer Studio</span>
              </div>

              <h1
                className="font-display font-semibold tracking-tight text-[#181522] leading-[1.03]"
                style={{ fontSize: 'clamp(2.2rem, 5.1vw, 4.15rem)' }}
              >
                One link.{' '}
                <span className="text-[#6842D9]">A world</span> of experiences.
              </h1>

              <p className="text-base sm:text-lg text-[#433F50] max-w-xl leading-relaxed">
                Move from a simple brief to a living digital entrance for weddings, launches, listening rooms, and studios—complete with tactile reveals, guest RSVPs, and QR passes.
              </p>

              <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  to="/create"
                  className="px-6 py-3.5 min-h-[44px] rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Create an Experience</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/templates"
                  className="px-6 py-3.5 min-h-[44px] rounded-lg bg-white text-[#181522] border border-[#181522]/20 text-sm font-semibold hover:border-[#181522] transition-colors inline-flex items-center justify-center"
                >
                  Explore Templates
                </Link>
              </div>

              {/* Interactive switcher strip for Hero microsite planes */}
              <div className="pt-2 sm:pt-4 border-t border-[#181522]/10">
                <div className="flex items-center justify-between text-xs text-[#5C5768] mb-2.5">
                  <span>Inspect live entrance ({splashDone ? 'Interactive' : 'Ready'})</span>
                  <span className="font-mono-tabular text-[11px]">0{activeHeroIdx + 1} / 0{HERO_MICROSITES.length}</span>
                </div>
                <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                  {HERO_MICROSITES.map((item, idx) => {
                    const active = idx === activeHeroIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveHeroIdx(idx)}
                        className={`px-3 py-2 min-h-[38px] rounded-md text-xs font-medium border transition-all whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#181522] text-[#DDF44A] border-[#181522]'
                            : 'bg-white text-[#181522] border-[#181522]/15 hover:border-[#6842D9]'
                        }`}
                      >
                        {item.kind}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Layered Architectural Miniature Microsite Windows */}
            <div className="lg:col-span-6 min-w-0">
              <div className="relative p-4 sm:p-6 rounded-xl bg-[#181522] foyer-ambient-dark text-[#FCFBF7] border border-[#181522] shadow-2xl">
                <ArchitecturalCornerMarks tone="light" />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#FCFBF7]/75 pb-3 sm:pb-4 border-b border-white/12 relative z-10">
                  <span className="font-mono-tabular truncate min-w-0">
                    pocketfoyer.demo/{activeHero.slug}
                  </span>
                  <span className="text-[#DDF44A] font-medium shrink-0 font-mono-tabular text-[11px]">
                    {activeHero.kind}
                  </span>
                </div>

                {/* Layered Overlapping Planes with AnimatePresence transition */}
                <div className="mt-4 sm:mt-5 grid grid-cols-12 gap-3.5 sm:gap-4 items-stretch relative z-10">
                  <div className="col-span-12 sm:col-span-7 relative rounded-lg overflow-hidden aspect-[16/11] sm:aspect-[4/5] bg-[#251E38] border border-white/20 group">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeHero.id}
                        initial={{ opacity: 0.4, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.4 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full h-full relative"
                      >
                        <SafeImage
                          src={activeHero.image}
                          alt={activeHero.title}
                          loading="eager"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#181522]/95 via-[#181522]/35 to-transparent flex flex-col justify-end p-4 sm:p-5">
                          <span className="text-[11px] uppercase tracking-widest text-[#DDF44A] font-medium">
                            {activeHero.kind}
                          </span>
                          <h2 className="font-display text-xl sm:text-2xl font-semibold text-white mt-0.5">
                            {activeHero.title}
                          </h2>
                          <p className="text-xs text-white/85 mt-1">{activeHero.meta}</p>
                          <Link
                            to={`/templates/${activeHero.slug}/preview`}
                            className="mt-3 sm:mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#181522] bg-[#DDF44A] px-3.5 py-2 min-h-[38px] rounded-md w-fit hover:bg-[#CEE635] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Open Live Preview</span>
                          </Link>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Stacked Miniature Sibling Windows (horizontal swipe strip on small screens, stacked rail on sm+) */}
                  <div className="col-span-12 sm:col-span-5 grid grid-flow-col auto-cols-[75%] overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex sm:flex-col gap-2.5 sm:gap-3">
                    {HERO_MICROSITES.filter((_, idx) => idx !== activeHeroIdx)
                      .slice(0, 3)
                      .map((mini) => {
                        const realIdx = HERO_MICROSITES.findIndex((h) => h.id === mini.id);
                        return (
                          <button
                            key={mini.id}
                            type="button"
                            onClick={() => setActiveHeroIdx(realIdx)}
                            className="sm:flex-1 text-left p-2.5 min-h-[56px] rounded-lg bg-[#231D34] border border-white/12 hover:border-[#DDF44A] transition-all flex items-center gap-3 group min-w-0"
                          >
                            <div className="w-12 h-14 rounded overflow-hidden shrink-0 border border-white/15">
                              <SafeImage src={mini.image} alt={mini.title} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[10px] text-[#DDF44A] uppercase tracking-wider truncate">
                                {mini.kind}
                              </div>
                              <div className="font-display text-sm font-medium text-white truncate group-hover:text-[#DDF44A] transition-colors">
                                {mini.title}
                              </div>
                              <div className="text-[11px] text-white/75 truncate">{mini.meta}</div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL KINETIC THRESHOLD BAND */}
      <div className="bg-[#181522] text-[#FCFBF7] border-b border-white/10 py-3.5 overflow-hidden select-none">
        <div className="flex whitespace-nowrap animate-foyer-marquee w-max">
          {[...MARQUEE_DISCIPLINES, ...MARQUEE_DISCIPLINES].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-6 px-6 text-xs font-medium tracking-[0.14em] uppercase text-[#FCFBF7]/85">
              <span>{item}</span>
              <span className="w-1.5 h-1.5 bg-[#DDF44A] rotate-45 inline-block" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* SECTION 02 — THE PHILOSOPHY (ARCHITECTURAL BROADSHEET) */}
      <section className="py-20 sm:py-28 bg-[#FCFBF7] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
                <span className="font-mono-tabular px-2 py-0.5 border border-[#181522]/15 text-[#5C5768] text-[11px]">
                  02
                </span>
                <span className="text-[#6842D9]">The Philosophy</span>
              </div>
              <p className="text-sm text-[#433F50] leading-relaxed">
                Traditional websites demand weeks of setup. Social links strip away atmosphere. A foyer sits deliberately between them.
              </p>
            </div>
            <div className="lg:col-span-8 space-y-10">
              <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#181522] leading-[1.06]">
                Not everything needs a website.{' '}
                <span className="text-[#6842D9]">Some things simply deserve a space of their own.</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-b border-[#181522]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#181522]/12 text-sm text-[#433F50]">
                {[
                  {
                    num: '01',
                    title: 'An entrance, not a dump',
                    body: 'Every link opens a self-contained digital room shaped around a single moment, launch, or story.',
                  },
                  {
                    num: '02',
                    title: 'Architecture before decoration',
                    body: 'You bring the story, schedule, imagery, and guest list. Pocket Foyer composes typographic pacing, interactive motion, and mobile polish.',
                  },
                  {
                    num: '03',
                    title: 'Built for real action',
                    body: 'Collect RSVPs, launch waitlists, play audio previews, and validate QR passes right from the same link.',
                  },
                ].map((col) => (
                  <div key={col.num} className="py-5 sm:py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#6842D9]">{col.num}</span>
                    <div className="font-display font-semibold text-[#181522] text-base mt-1.5 mb-1.5">
                      {col.title}
                    </div>
                    <p className="text-xs leading-relaxed text-[#433F50]">{col.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — WHAT ARE YOU SHARING? (ATMOSPHERE-SHIFTING STAGE) */}
      <section className="py-16 sm:py-24 bg-[#F3F1EE] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionIndexHeader
            index="03"
            eyebrow="What Are You Sharing?"
            title="Pick a moment to see how Pocket Foyer frames it."
          />

          <div className="flex flex-nowrap sm:flex-wrap gap-2 mt-8 mb-6 sm:mb-8 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {PURPOSE_OPTIONS.map((opt) => {
              const active = opt.id === selectedPurposeId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedPurposeId(opt.id)}
                  className={`px-4 py-2.5 min-h-[42px] rounded-lg text-sm font-medium border transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#6842D9] text-white border-[#6842D9]'
                      : 'bg-white text-[#181522] border-[#181522]/15 hover:border-[#6842D9]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div
            className={`border rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch transition-colors duration-300 relative ${purposeCardTone}`}
          >
            <ArchitecturalCornerMarks tone={selectedPurpose.tone === 'dark' ? 'light' : 'dark'} />
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between relative z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedPurpose.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div
                    className={`font-mono-tabular text-xs font-semibold uppercase tracking-wider ${
                      selectedPurpose.tone === 'dark' ? 'text-[#DDF44A]' : 'text-[#6842D9]'
                    }`}
                  >
                    Recommended Direction · {selectedPurpose.label}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-2.5 leading-snug">
                    {selectedPurpose.headline}
                  </h3>
                  <p
                    className={`text-sm sm:text-base mt-3 leading-relaxed max-w-xl ${
                      selectedPurpose.tone === 'dark' ? 'text-[#FCFBF7]/80' : 'text-[#433F50]'
                    }`}
                  >
                    {selectedPurpose.detail}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <Link
                  to={`/templates?category=${encodeURIComponent(selectedPurpose.categoryQuery)}`}
                  className={`px-5 py-2.5 min-h-[42px] inline-flex items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                    selectedPurpose.tone === 'dark'
                      ? 'bg-[#DDF44A] text-[#181522] hover:bg-[#CEE635]'
                      : 'bg-[#181522] text-[#FCFBF7] hover:bg-[#39216F]'
                  }`}
                >
                  Browse Matching Templates
                </Link>
                <Link
                  to={`/use-cases/${selectedPurpose.useCaseSlug}`}
                  className={`px-5 py-2.5 min-h-[42px] inline-flex items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    selectedPurpose.tone === 'dark'
                      ? 'border-white/25 text-white hover:bg-white/10'
                      : 'border-[#181522]/20 text-[#181522] hover:bg-[#181522]/5'
                  }`}
                >
                  Explore Use Case →
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 min-h-[220px] sm:min-h-[280px] lg:min-h-[340px]">
              <SafeImage
                src={selectedPurpose.image}
                alt={selectedPurpose.headline}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04 — THE TEMPLATE GALLERY (ARCHITECTURAL SPECIMEN WALL) */}
      <section className="py-20 sm:py-24 bg-[#FCFBF7] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionIndexHeader
            index="04"
            eyebrow="Curated Template Library"
            title="24 distinct experiences, ready for your content."
            rightSlot={
              <Link
                to="/templates"
                className="text-sm font-semibold text-[#6842D9] hover:underline inline-flex items-center gap-1.5"
              >
                <span>Explore full library ({state.templates.length})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />

          <div className="flex flex-nowrap sm:flex-wrap gap-2 mt-8 mb-8 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {[
              'All',
              'Weddings & Celebrations',
              'Products & Promotions',
              'Entertainment & Releases',
              'Events & Conferences',
              'Business & Brands',
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTemplateCatFilter(cat)}
                className={`px-3.5 py-2 min-h-[38px] rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  templateCatFilter === cat
                    ? 'bg-[#181522] text-[#DDF44A] border-[#181522]'
                    : 'bg-white text-[#181522] border-[#181522]/15 hover:border-[#6842D9]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6">
            {featuredGalleryTemplates.map((tpl, idx) => {
              const saved = currentUser?.savedTemplateIds.includes(tpl.id) ?? false;
              const colSpan = idx === 0 || idx === 3 ? 'lg:col-span-6' : 'lg:col-span-3';
              const aspect = idx === 0 || idx === 3 ? 'aspect-[16/10]' : 'aspect-[4/3] lg:aspect-[4/5]';
              return (
                <article
                  key={tpl.id}
                  className={`${colSpan} bg-white border border-[#181522]/14 rounded-xl overflow-hidden flex flex-col justify-between group foyer-card-interactive hover:border-[#6842D9]`}
                >
                  <div>
                    <div className={`${aspect} overflow-hidden relative bg-[#F3F1EE]`}>
                      <SafeImage
                        src={tpl.coverImage}
                        alt={tpl.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#181522]/85 via-[#181522]/25 to-transparent opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-between text-xs text-white">
                        <span className="font-mono-tabular text-[11px]">{tpl.style}</span>
                        <Link to={`/templates/${tpl.slug}`} className="font-semibold text-[#DDF44A] min-h-[32px] inline-flex items-center">
                          Inspect Structure →
                        </Link>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5C5768]">
                        <span className="truncate">{tpl.category}</span>
                        <span className="font-mono-tabular font-semibold text-[#6842D9] uppercase shrink-0">
                          {tpl.plan}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#181522] mt-1">
                        <Link to={`/templates/${tpl.slug}`} className="hover:text-[#6842D9] transition-colors">
                          {tpl.name}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#433F50] mt-1.5 line-clamp-2 leading-relaxed">
                        {tpl.tagline}
                      </p>
                      <div className="mt-3 text-[11px] text-[#5C5768]">
                        {tpl.features.slice(0, 3).join(' · ')}
                      </div>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex items-center justify-between gap-2">
                    <Link
                      to={`/templates/${tpl.slug}/preview`}
                      className="flex-1 py-2.5 min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#F3F1EE] text-[#181522] text-xs font-semibold text-center hover:bg-[#181522] hover:text-white transition-colors"
                    >
                      Live Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleSaveTemplate(tpl.id)}
                      aria-label={saved ? `Unsave ${tpl.name}` : `Save ${tpl.name}`}
                      className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                        saved
                          ? 'bg-[#6842D9] text-white border-[#6842D9]'
                          : 'border-[#181522]/15 text-[#181522] hover:border-[#6842D9]'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 05 — THE EXPERIENCE LAB */}
      <ExperienceLab />

      {/* SECTION 06 — HOW IT WORKS (ARCHITECTURAL BLUEPRINT TIMELINE) */}
      <section className="py-16 sm:py-24 bg-[#F3F1EE] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionIndexHeader
            index="06"
            eyebrow="How Pocket Foyer Works"
            title="Four guided steps from idea to published link."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start mt-10">
            <div className="lg:col-span-6 space-y-3">
              {WORKFLOW_STEPS.map((step, i) => {
                const active = i === activeHowStep;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveHowStep(i)}
                    className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-all ${
                      active
                        ? 'bg-white border-[#6842D9] shadow-sm'
                        : 'bg-white/60 border-[#181522]/12 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 sm:gap-4">
                      <span
                        className={`font-mono-tabular text-xs font-semibold px-2.5 py-1 rounded shrink-0 ${
                          active ? 'bg-[#DDF44A] text-[#181522]' : 'bg-[#F3F1EE] text-[#5C5768]'
                        }`}
                      >
                        {step.num}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-base sm:text-lg font-semibold text-[#181522]">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#433F50] mt-1 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Evolving Transformation Visual Panel */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 bg-[#181522] foyer-ambient-dark text-[#FCFBF7] rounded-xl p-5 sm:p-8 border border-[#181522] relative">
              <ArchitecturalCornerMarks tone="light" />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#DDF44A] mb-4 relative z-10">
                <span className="font-mono-tabular">Step {WORKFLOW_STEPS[activeHowStep].num} Preview</span>
                <span className="font-mono-tabular text-[#FCFBF7]/75">Format-aware schema</span>
              </div>
              <div className="aspect-[16/10] rounded-lg overflow-hidden border border-white/15 mb-5 relative z-10">
                <SafeImage
                  src={WORKFLOW_STEPS[activeHowStep].previewImg}
                  alt={WORKFLOW_STEPS[activeHowStep].title}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                <div className="min-w-0">
                  <div className="font-display text-lg sm:text-xl font-semibold">
                    {WORKFLOW_STEPS[activeHowStep].previewTitle}
                  </div>
                  <div className="text-xs text-[#FCFBF7]/75 mt-0.5">
                    {WORKFLOW_STEPS[activeHowStep].previewMeta}
                  </div>
                </div>
                <Link
                  to="/how-it-works"
                  className="px-4 py-2.5 min-h-[40px] inline-flex items-center justify-center rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold shrink-0 hover:bg-[#CEE635] transition-colors"
                >
                  Full Walkthrough
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07 — FROM DETAILS TO EXPERIENCE */}
      <LiveDemoStudio />

      {/* SECTION 08 — BUILT FOR WHAT MATTERS (EDITORIAL MOSAIC) */}
      <section className="py-20 sm:py-24 bg-[#F3F1EE] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionIndexHeader
            index="08"
            eyebrow="Built For What Matters"
            title="One platform across celebrations, commerce, and culture."
            rightSlot={
              <Link to="/use-cases" className="text-sm font-semibold text-[#6842D9] hover:underline">
                All Use Cases →
              </Link>
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {[
              { num: '01', slug: 'weddings-celebrations', title: 'Weddings & Milestones', img: IMG.wedding, span: 'sm:col-span-2 lg:col-span-1 lg:row-span-2', sub: 'Invitations, anniversaries & RSVP seating' },
              { num: '02', slug: 'products-launches', title: 'Product Drops & Lookbooks', img: IMG.fragrance, span: '', sub: 'Fragrance, fashion & capsule waitlists' },
              { num: '03', slug: 'events-conferences', title: 'Conferences & Workshops', img: IMG.summit, span: '', sub: 'Programmes, speakers & QR passes' },
              { num: '04', slug: 'entertainment-releases', title: 'Music, Film & Books', img: IMG.music, span: '', sub: 'Audio rooms, premieres & release notes' },
              { num: '05', slug: 'business-brands', title: 'Studios, Menus & Properties', img: IMG.property, span: '', sub: 'Tasting cards, residences & portfolios' },
            ].map((uc) => (
              <Link
                key={uc.slug}
                to={`/use-cases/${uc.slug}`}
                className={`${uc.span} group relative rounded-xl overflow-hidden min-h-[220px] sm:min-h-[240px] border border-[#181522]/15 bg-[#181522]`}
              >
                <SafeImage
                  src={uc.img}
                  alt={uc.title}
                  className="w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#181522]/92 via-[#181522]/30 to-transparent p-5 sm:p-6 flex flex-col justify-between">
                  <span className="font-mono-tabular text-[11px] text-[#DDF44A]">{uc.num}</span>
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-white group-hover:text-[#DDF44A] transition-colors">
                      {uc.title}
                    </h3>
                    <p className="text-xs text-white/85 mt-1">{uc.sub}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 09 — THE SHARING EXPERIENCE */}
      <section className="py-16 sm:py-24 bg-[#FCFBF7] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-5 min-w-0">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
                <span className="font-mono-tabular px-2 py-0.5 border border-[#181522]/15 text-[#5C5768] text-[11px]">
                  09
                </span>
                <span className="text-[#6842D9]">The Sharing Experience</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight">
                One link that adapts everywhere you send it.
              </h2>
              <p className="text-sm text-[#433F50] leading-relaxed">
                Share via WhatsApp, Instagram bio, email newsletter, or printed QR card. Recipients never need an account or app download.
              </p>

              <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                {(
                  [
                    { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
                    { id: 'social', label: 'Social Post', icon: Share2 },
                    { id: 'email', label: 'Email', icon: Mail },
                    { id: 'qr', label: 'QR Code', icon: QrCode },
                    { id: 'browser', label: 'Browser', icon: Eye },
                  ] as const
                ).map((ctx) => {
                  const Icon = ctx.icon;
                  return (
                    <button
                      key={ctx.id}
                      type="button"
                      onClick={() => setShareContext(ctx.id)}
                      className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        shareContext === ctx.id
                          ? 'bg-[#6842D9] text-white border-[#6842D9]'
                          : 'bg-white text-[#181522] border-[#181522]/15 hover:border-[#6842D9]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{ctx.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 rounded-lg bg-[#F3F1EE] border border-[#181522]/12 flex items-center justify-between gap-2 min-w-0">
                <span className="font-mono-tabular text-xs text-[#181522] truncate min-w-0 flex-1">
                  {window.location.origin}/m/lagos-design-forum
                </span>
                <button
                  type="button"
                  onClick={copyShareUrl}
                  className="px-3.5 py-2 min-h-[40px] rounded-md bg-[#181522] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 hover:bg-[#39216F] transition-colors"
                >
                  {copiedDemoLink ? <Check className="w-3.5 h-3.5 text-[#DDF44A]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedDemoLink ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0">
              <div className="rounded-xl bg-[#181522] foyer-grid-dark text-[#FCFBF7] p-5 sm:p-10 border border-[#181522] min-h-[340px] flex items-center justify-center relative">
                <ArchitecturalCornerMarks tone="light" />
                {shareContext === 'qr' ? (
                  <div className="bg-white text-[#181522] p-5 sm:p-6 rounded-xl flex flex-col sm:flex-row items-center gap-6 relative z-10 max-w-lg w-full">
                    <div className="p-3 rounded-lg bg-[#FCFBF7] border border-[#181522]/12 shrink-0">
                      <QRCodeSVG value={`${window.location.origin}/m/lagos-design-forum`} size={132} />
                    </div>
                    <div className="text-center sm:text-left">
                      <div className="text-xs font-semibold text-[#6842D9] uppercase">Lanyard & Tabletop QR</div>
                      <h3 className="font-display text-xl font-semibold mt-1">Designing Futures Forum</h3>
                      <p className="text-xs text-[#5C5768] mt-1">
                        Scan with any phone camera at registration or venue doors to open the forum schedule and express badge.
                      </p>
                      <Link
                        to="/m/lagos-design-forum"
                        className="mt-3 inline-flex items-center min-h-[36px] text-xs font-semibold text-[#6842D9] hover:underline"
                      >
                        Open live demonstration route →
                      </Link>
                    </div>
                  </div>
                ) : shareContext === 'whatsapp' ? (
                  <div className="w-full max-w-md rounded-xl bg-[#EFEAE2] text-[#181522] p-4 sm:p-5 border border-white/15 shadow-xl relative z-10 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-[#5C5768] pb-1.5 border-b border-black/10">
                      <span className="font-semibold text-[#181522]">Design Circle Group Chat</span>
                      <span>10:42 AM</span>
                    </div>
                    <div className="ml-auto max-w-[92%] rounded-xl rounded-tr-none bg-[#D9FDD3] p-2.5 shadow-sm space-y-2">
                      <div className="rounded-lg bg-white/85 overflow-hidden border border-black/8">
                        <div className="aspect-[16/8]">
                          <SafeImage src={IMG.summit} alt="Designing Futures Forum" />
                        </div>
                        <div className="p-2.5">
                          <div className="font-display text-sm font-semibold">Designing Futures Forum 2027</div>
                          <div className="text-[11px] text-[#5C5768] line-clamp-1">Victoria Island · Tracks, speaker lineup & QR pass</div>
                          <div className="text-[10px] font-mono-tabular text-[#6842D9] mt-0.5">pocketfoyer.demo/m/lagos-design-forum</div>
                        </div>
                      </div>
                      <p className="text-xs text-[#181522] px-1">
                        Here is the schedule and pass link for Saturday—no login needed, just claim your seat!
                      </p>
                    </div>
                  </div>
                ) : shareContext === 'social' ? (
                  <div className="w-full max-w-md rounded-xl bg-white text-[#181522] overflow-hidden border border-white/15 shadow-xl relative z-10">
                    <div className="px-4 py-3 flex items-center justify-between border-b border-[#181522]/10">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full overflow-hidden border border-[#181522]/15">
                          <SafeImage src={IMG.avatar} alt="Forum Curator" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold leading-none">Lagos Design Collective</div>
                          <div className="text-[10px] text-[#5C5768]">Link in Bio Dispatch</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono-tabular px-2 py-0.5 rounded bg-[#F0EBFF] text-[#6842D9]">OG Card</span>
                    </div>
                    <div className="aspect-[16/9]">
                      <SafeImage src={IMG.summit} alt="Social OpenGraph Preview" />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold truncate">Designing Futures Forum 2027</h3>
                        <p className="text-[11px] text-[#5C5768] truncate">2-day architecture & systems gathering</p>
                      </div>
                      <Link
                        to="/m/lagos-design-forum"
                        className="px-3 py-1.5 rounded bg-[#181522] text-[#DDF44A] text-[11px] font-semibold shrink-0"
                      >
                        Open
                      </Link>
                    </div>
                  </div>
                ) : shareContext === 'email' ? (
                  <div className="w-full max-w-md rounded-xl bg-[#FCFBF7] text-[#181522] overflow-hidden border border-white/15 shadow-xl relative z-10">
                    <div className="px-4 py-2.5 bg-[#F3F1EE] border-b border-[#181522]/10 text-[11px] space-y-0.5">
                      <div><span className="text-[#5C5768]">Subject:</span> <span className="font-semibold">Your invitation — Designing Futures Forum 2027</span></div>
                      <div className="text-[#5C5768]">From: curators@lagosdesignforum.demo</div>
                    </div>
                    <div className="p-5 space-y-3 text-center">
                      <div className="aspect-[16/7] rounded-lg overflow-hidden border border-[#181522]/10">
                        <SafeImage src={IMG.summit} alt="Email Dispatch Banner" />
                      </div>
                      <h3 className="font-display text-lg font-semibold">Programme & Express Entry Ready</h3>
                      <p className="text-xs text-[#433F50]">Open the interactive microsite to browse session tracks and save your QR badge.</p>
                      <Link
                        to="/m/lagos-design-forum"
                        className="inline-flex items-center justify-center px-4 py-2 min-h-[38px] rounded-lg bg-[#6842D9] text-white text-xs font-semibold"
                      >
                        Open Forum Microsite →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="w-full max-w-md rounded-xl bg-white text-[#181522] overflow-hidden border border-white/15 shadow-xl relative z-10">
                    <div className="px-3 py-2 bg-[#F3F1EE] border-b border-[#181522]/10 flex items-center gap-2">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 rounded-full bg-[#181522]/25" />
                        <span className="w-2 h-2 rounded-full bg-[#181522]/25" />
                      </div>
                      <div className="flex-1 bg-white rounded px-2.5 py-1 text-[10px] font-mono-tabular text-[#5C5768] truncate border border-[#181522]/10">
                        https://pocketfoyer.demo/m/lagos-design-forum
                      </div>
                    </div>
                    <div className="aspect-[16/8]">
                      <SafeImage src={IMG.summit} alt="Browser Full View" />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider font-semibold text-[#6842D9]">Zero Guest Login</div>
                        <h3 className="font-display text-base font-semibold">Instant Mobile & Desktop Load</h3>
                      </div>
                      <Link
                        to="/m/lagos-design-forum"
                        className="px-3.5 py-2 rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold shrink-0"
                      >
                        Launch
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 — MORE THAN SOMETHING BEAUTIFUL */}
      <section className="py-20 sm:py-24 bg-[#F0EBFF]/55 border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
                <span className="font-mono-tabular px-2 py-0.5 border border-[#6842D9]/30 text-[#6842D9] bg-white text-[11px]">
                  10
                </span>
                <span className="text-[#6842D9]">More Than Something Beautiful</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                Real operations inside every microsite.
              </h2>
              <p className="text-sm text-[#433F50] leading-relaxed">
                Each experience connects seamlessly to guest rosters, QR check-in passes, attendance tracking, enquiries, and privacy-respecting analytics inside your workspace.
              </p>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#6842D9] hover:underline pt-1"
              >
                <span>Explore all platform capabilities</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#181522]/15 rounded-xl p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#181522]/12">
                <div>
                  <div className="text-xs text-[#5C5768]">Live Workspace Snapshot (Demo)</div>
                  <div className="font-display text-base sm:text-lg font-semibold">Designing Futures Forum 2027</div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#DDF44A] text-[#181522] shrink-0">
                  QR Check-In Active
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-b border-[#181522]/12 tabular-nums">
                <div>
                  <div className="text-xs text-[#5C5768]">Views</div>
                  <div className="font-display text-2xl font-semibold">2,184</div>
                </div>
                <div>
                  <div className="text-xs text-[#5C5768]">Registered</div>
                  <div className="font-display text-2xl font-semibold">186</div>
                </div>
                <div>
                  <div className="text-xs text-[#5C5768]">Checked In</div>
                  <div className="font-display text-2xl font-semibold text-[#6842D9]">142</div>
                </div>
                <div>
                  <div className="text-xs text-[#5C5768]">Conversion</div>
                  <div className="font-display text-2xl font-semibold">8.5%</div>
                </div>
              </div>
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-[#433F50]">
                {['RSVP & Custom Questions', 'QR Pass Generation', 'CSV Roster Export', 'Countdown & Calendar', 'Enquiry Capture', 'Engagement Analytics'].map((cap) => (
                  <div key={cap} className="flex items-center gap-2 py-1">
                    <Check className="w-3.5 h-3.5 text-[#6842D9] shrink-0" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 — THE CREATIVE SHOWCASE (EXHIBITION LEAD + ARCHITECTURAL INDEX) */}
      <section className="py-20 sm:py-24 bg-[#FCFBF7] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionIndexHeader
            index="11"
            eyebrow="Creative Showcase Exhibition"
            title="Demonstration worlds built with Pocket Foyer."
            rightSlot={
              <Link to="/showcase" className="text-sm font-semibold text-[#6842D9] hover:underline">
                View full exhibition →
              </Link>
            }
          />

          {state.showcaseEntries[0] && (() => {
            const lead = state.showcaseEntries[0];
            const leadTpl = state.templates.find((t) => t.id === lead.templateId);
            const leadTarget = lead.demoSlug
              ? `/m/${lead.demoSlug}`
              : leadTpl
              ? `/templates/${leadTpl.slug}/preview`
              : '/showcase';
            return (
              <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden bg-[#181522] text-[#FCFBF7] border border-[#181522] relative">
                <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[340px] overflow-hidden">
                  <SafeImage src={lead.coverImage} alt={lead.title} className="w-full h-full object-cover" />
                </div>
                <div className="lg:col-span-5 p-6 sm:p-9 flex flex-col justify-between relative">
                  <ArchitecturalCornerMarks tone="light" />
                  <div className="space-y-3 relative z-10">
                    <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#DDF44A]">
                      01 · Featured Commission · {lead.category}
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
                      {lead.title}
                    </h3>
                    <p className="text-sm text-[#FCFBF7]/80 leading-relaxed">{lead.description}</p>
                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {lead.highlights.map((h) => (
                        <span
                          key={h}
                          className="px-2.5 py-1 rounded bg-white/10 text-[11px] text-[#FCFBF7]/90"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-6 mt-6 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 relative z-10">
                    <Link
                      to={leadTarget}
                      className="px-4 py-2.5 min-h-[44px] inline-flex items-center rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#CEE635] transition-colors"
                    >
                      {lead.demoSlug ? 'Step Inside Live Demo →' : 'Open Interactive Preview →'}
                    </Link>
                    {leadTpl && (
                      <Link
                        to={`/create?template=${leadTpl.slug}`}
                        className="text-xs font-semibold text-[#FCFBF7]/85 hover:text-[#DDF44A] min-h-[36px] inline-flex items-center"
                      >
                        Use This Structure
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="mt-6 bg-white border border-[#181522]/14 rounded-xl divide-y divide-[#181522]/10 overflow-hidden">
            {state.showcaseEntries.slice(1, 6).map((entry, idx) => {
              const linkedTpl = state.templates.find((t) => t.id === entry.templateId);
              const targetUrl = entry.demoSlug
                ? `/m/${entry.demoSlug}`
                : linkedTpl
                ? `/templates/${linkedTpl.slug}/preview`
                : '/showcase';
              return (
                <div
                  key={entry.id}
                  className="p-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FCFBF7] transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                    <span className="font-mono-tabular text-xs font-semibold text-[#6842D9] shrink-0 pt-1 sm:pt-0">
                      0{idx + 2}
                    </span>
                    <div className="w-16 h-12 rounded-md overflow-hidden border border-[#181522]/12 shrink-0 bg-[#F3F1EE]">
                      <SafeImage src={entry.coverImage} alt={entry.title} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5C5768]">
                        <span>{entry.creatorLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{entry.style}</span>
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-semibold text-[#181522] truncate">
                        {entry.title}
                      </h3>
                      <p className="text-xs text-[#433F50] line-clamp-1 mt-0.5">{entry.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:shrink-0 pl-8 sm:pl-0">
                    <Link
                      to={targetUrl}
                      className="px-3.5 py-2 min-h-[40px] inline-flex items-center rounded-lg bg-[#F3F1EE] text-[#181522] text-xs font-semibold hover:bg-[#181522] hover:text-white transition-colors"
                    >
                      {entry.demoSlug ? 'Open Demo →' : 'Interactive Preview →'}
                    </Link>
                    {linkedTpl && (
                      <Link
                        to={`/templates/${linkedTpl.slug}`}
                        className="px-3 py-2 min-h-[40px] inline-flex items-center rounded-lg border border-[#181522]/15 text-xs font-semibold text-[#5C5768] hover:border-[#6842D9] hover:text-[#6842D9] transition-colors"
                      >
                        Template
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 12 — OPTIONAL PRO VISUAL BUILDER */}
      <section className="py-20 sm:py-24 bg-[#181522] foyer-ambient-dark text-[#FCFBF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
              <span className="font-mono-tabular px-2 py-0.5 border border-white/20 text-[#FCFBF7]/75 text-[11px]">
                12
              </span>
              <span className="text-[#DDF44A]">Optional Pro Creative Builder</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              Need deeper creative control? Step into the Pro Builder.
            </h2>
            <p className="text-sm text-[#FCFBF7]/80 leading-relaxed">
              Most hosts never touch a layout tool—our guided creation flow handles everything. For Pro studios who want to reorder sections, drop in interactive stickers, or start from scratch, an optional visual workspace is ready whenever you need it.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/builder"
                className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#CEE635] transition-colors inline-flex items-center gap-2"
              >
                <Sliders className="w-4 h-4" />
                <span>Explore Pro Builder</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-white/15 bg-[#231D34] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-4 relative">
            <div className="sm:col-span-4 rounded-lg bg-[#181522] p-3.5 border border-white/12 space-y-2 text-xs">
              <div className="font-semibold text-[#DDF44A] mb-2 font-mono-tabular text-[11px] uppercase">Layers</div>
              {['01 · Hero Portal', '02 · Countdown', '03 · Vinyl Audio', '04 · RSVP Form'].map((s, idx) => (
                <div
                  key={s}
                  className={`px-2.5 py-2 rounded ${idx === 2 ? 'bg-[#6842D9] text-white' : 'bg-white/5 text-white/80'}`}
                >
                  {s}
                </div>
              ))}
            </div>
            <div className="sm:col-span-8 rounded-lg bg-[#FCFBF7] text-[#181522] p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C5768] border-b border-[#181522]/10 pb-2">
                <span>Live Canvas · Desktop</span>
                <span className="font-mono-tabular">Optional Pro Mode</span>
              </div>
              <div className="py-5 sm:py-6">
                <div className="text-xs font-semibold text-[#6842D9]">Section 03 · Audio Player</div>
                <div className="font-display text-xl sm:text-2xl font-semibold mt-1">Echoes & Voids</div>
                <p className="text-xs text-[#433F50] mt-1">
                  Reorder sections, toggle visibility, and preview across screen sizes with undo/redo history.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-medium text-[#5C5768]">
                <span>Fade Up Motion</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#6842D9] font-semibold">Interactive Flip Card</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 13 — MADE FOR YOUR WORLD (REGIONAL CORRIDORS MATRIX) */}
      <section className="py-20 sm:py-24 bg-[#FCFBF7] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionIndexHeader
            index="13"
            eyebrow="Made For Your World"
            title="Designed for creative communities across Lagos, London, Accra, Nairobi, and beyond."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-10 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border border-[#181522]/15 rounded-xl bg-white overflow-hidden divide-y sm:divide-y-0">
              {[
                {
                  city: 'Lagos · Ikoyi & VI',
                  scene: 'Conservatory vows, gallery salons & architecture forums',
                  note: 'WhatsApp-first guest cards with express QR gate lists built for lively door hosts.',
                },
                {
                  city: 'London · Hackney & Soho',
                  scene: 'Fragrance editions, vinyl listening nights & supper clubs',
                  note: 'High-contrast lookbooks and seat waitlists that load instantaneously on underground commutes.',
                },
                {
                  city: 'Accra · Osu & Cantonments',
                  scene: 'December homecoming dinners, resort capsules & studio tours',
                  note: 'Multi-day itineraries and dress-code briefs shared effortlessly across diaspora circles.',
                },
                {
                  city: 'Nairobi · Westlands',
                  scene: 'Design workshops, artisan showcases & film screenings',
                  note: 'Multi-track schedules paired with low-bandwidth imagery and instant calendar saves.',
                },
              ].map((corridor, idx) => (
                <div
                  key={corridor.city}
                  className={`p-6 flex flex-col justify-between ${
                    idx % 2 === 1 ? 'sm:border-l border-[#181522]/12' : ''
                  } ${idx >= 2 ? 'sm:border-t border-[#181522]/12' : ''}`}
                >
                  <div>
                    <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#6842D9]">
                      0{idx + 1} · {corridor.city}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#181522] mt-2">
                      {corridor.scene}
                    </h3>
                  </div>
                  <p className="text-xs text-[#433F50] leading-relaxed mt-3">{corridor.note}</p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden border border-[#181522]/15 relative min-h-[240px] group">
                <SafeImage
                  src={IMG.ceramic}
                  alt="Artisan ceramic showcase"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#181522]/90 via-[#181522]/30 to-transparent text-white">
                  <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#DDF44A]">Maker Studios</span>
                  <div className="font-display text-sm font-semibold mt-0.5">Ceramic & Object Editions</div>
                </div>
              </div>
              <div className="rounded-xl overflow-hidden border border-[#181522]/15 relative min-h-[240px] group">
                <SafeImage
                  src={IMG.birthday}
                  alt="Evening rooftop gathering"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#181522]/90 via-[#181522]/30 to-transparent text-white">
                  <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#DDF44A]">Private Tables</span>
                  <div className="font-display text-sm font-semibold mt-0.5">Supper Clubs & Soirées</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 14 — CUSTOM EXPERIENCES */}
      <section className="py-20 sm:py-24 bg-[#F3F1EE] border-b border-[#181522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 aspect-[16/10] rounded-xl overflow-hidden border border-[#181522]/15">
            <SafeImage src={IMG.property} alt="Bespoke architectural showcase" />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
              <span className="font-mono-tabular px-2 py-0.5 border border-[#181522]/15 text-[#5C5768] text-[11px]">
                14
              </span>
              <span className="text-[#6842D9]">Bespoke Concierge</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              Want a custom-built digital foyer for a flagship moment?
            </h2>
            <p className="text-sm sm:text-base text-[#433F50] leading-relaxed">
              Our Custom Design studio crafts one-of-one microsites for destination weddings, biennales, fragrance launches, and architectural showcases. Submit your brief and track every milestone in your dashboard.
            </p>
            <Link
              to="/custom-design"
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#181522] text-[#FCFBF7] text-sm font-semibold hover:bg-[#39216F] transition-colors"
            >
              <span>Request a Custom Experience</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 15 — PLANS AND PRICING */}
      <section className="py-20 sm:py-24 bg-[#FCFBF7] border-b border-[#181522]/12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <SectionIndexHeader
              index="15"
              eyebrow="Plans & Pricing (Demonstration)"
              title="Start free. Upgrade when you need Pro craft."
              align="center"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#181522]/15 rounded-xl p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#5C5768] uppercase tracking-wider">For Everyday Hosts</div>
                <h3 className="font-display text-2xl font-semibold mt-1">Free</h3>
                <div className="font-display text-4xl font-semibold mt-4 tabular-nums">$0</div>
                <p className="text-xs text-[#5C5768] mt-1">Demonstration starter tier</p>
                <ul className="mt-6 space-y-2.5 text-sm text-[#433F50]">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#6842D9]" /> Up to {state.settings.freeProjectLimit} active experiences</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#6842D9]" /> Core interactive templates</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#6842D9]" /> RSVP, registration & QR check-in</li>
                </ul>
              </div>
              <Link
                to="/auth/sign-up"
                className="mt-8 block w-full py-3 rounded-lg border border-[#181522]/20 text-center text-sm font-semibold hover:bg-[#F3F1EE] transition-colors"
              >
                Start Free
              </Link>
            </div>

            <div className="bg-[#181522] foyer-ambient-dark text-[#FCFBF7] border border-[#181522] rounded-xl p-8 flex flex-col justify-between relative">
              <ArchitecturalCornerMarks tone="light" />
              <div className="relative z-10">
                <div className="text-xs font-semibold text-[#DDF44A] uppercase tracking-wider">For Studios & Launches</div>
                <h3 className="font-display text-2xl font-semibold mt-1">Pro</h3>
                <div className="font-display text-4xl font-semibold mt-4 tabular-nums">
                  ${state.settings.proMonthlyPrice}
                  <span className="text-sm font-normal text-white/70"> / month (Demo)</span>
                </div>
                <p className="text-xs text-white/70 mt-1">Or ${state.settings.proAnnualPrice}/year billed annually</p>
                <ul className="mt-6 space-y-2.5 text-sm text-white/85">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#DDF44A]" /> Unlimited projects & full Pro template library</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#DDF44A]" /> Optional Pro Visual Builder access</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#DDF44A]" /> Extended analytics & custom branding options</li>
                </ul>
              </div>
              <Link
                to="/pricing"
                className="mt-8 block w-full py-3 rounded-lg bg-[#DDF44A] text-[#181522] text-center text-sm font-semibold hover:bg-[#CEE635] transition-colors relative z-10"
              >
                Compare Plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 16 — QUESTIONS, BEAUTIFULLY ANSWERED */}
      <section className="py-20 sm:py-24 bg-[#F3F1EE] border-b border-[#181522]/12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionIndexHeader
            index="16"
            eyebrow="Questions, Beautifully Answered"
            title="Everything you might wonder before opening your first link."
            rightSlot={
              <Link to="/faq" className="text-xs font-semibold text-[#6842D9] hover:underline">
                All FAQs →
              </Link>
            }
          />

          <div className="space-y-3 mt-10">
            {homeFaqs.map((faq) => {
              const open = openFaqId === faq.id;
              return (
                <div key={faq.id} className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaqId(open ? null : faq.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F3F1EE]/40 transition-colors"
                  >
                    <span className="font-display font-semibold text-base text-[#181522]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#6842D9] shrink-0 transition-transform duration-200 ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-6 pb-5 text-sm text-[#433F50] leading-relaxed border-t border-[#181522]/10 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 17 — STEP ACROSS THE THRESHOLD FINALE */}
      <section className="py-16 sm:py-28 bg-[#39216F] foyer-grid-dark text-[#FCFBF7] relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="relative inline-block w-full sm:w-auto p-6 sm:p-12 rounded-xl border border-[#DDF44A]/45 bg-[#181522]/65 backdrop-blur-xs">
            <ArchitecturalCornerMarks tone="light" />
            <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.22em] text-[#DDF44A]">
              Step Across The Threshold
            </span>
            <h2 className="font-display text-2xl sm:text-5xl lg:text-6xl font-semibold tracking-tight mt-3 max-w-3xl mx-auto leading-[1.06]">
              Your next idea deserves its own digital entrance.
            </h2>
            <p className="text-sm sm:text-base text-[#FCFBF7]/85 max-w-xl mx-auto mt-4 leading-relaxed">
              Choose an experience, add your details in minutes, and share a single link your guests or audience will actually remember.
            </p>
            <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/create')}
                className="w-full sm:w-auto px-7 py-3.5 min-h-[44px] rounded-lg bg-[#DDF44A] text-[#181522] text-sm font-semibold hover:bg-[#CEE635] transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Create an Experience</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/templates"
                className="w-full sm:w-auto px-7 py-3.5 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors inline-flex items-center justify-center"
              >
                Explore Templates
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
