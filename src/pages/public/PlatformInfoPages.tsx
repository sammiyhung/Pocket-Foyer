import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Eye, Layers, QrCode, Sliders, Sparkles, Upload } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePlatform } from '../../context/PlatformContext';
import { SafeImage } from '../../components/ui/SafeImage';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';
import { isValidEmail } from '../../services/platformService';
import { IMG } from '../../data/seedData';

export const HowItWorksPage: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Discover a fitting experience',
      body: 'Start by browsing by occasion, industry, or interactive capability. Every template already has its spatial rhythm, typography, and mobile behaviour crafted.',
      img: IMG.wedding,
    },
    {
      num: '02',
      title: 'Configure structured details—never blank grids',
      body: 'Each template generates a simple content form tailored to its format. A wedding asks for ceremony timings and venue notes; a music release asks for liner notes and tracklists.',
      img: IMG.music,
    },
    {
      num: '03',
      title: 'Personalise theme, registration & sharing',
      body: 'Choose a colour theme, enable RSVP or waitlist questions, set social preview metadata, and verify everything across desktop, tablet, and mobile.',
      img: IMG.fragrance,
    },
    {
      num: '04',
      title: 'Publish once, manage effortlessly',
      body: 'Receive an instant demonstration link and downloadable QR code. Guest RSVPs, check-ins, and view analytics update directly in your workspace.',
      img: IMG.summit,
    },
  ];

  return (
    <div className="bg-[#FCFBF7]">
      {/* Dark Architectural Masthead */}
      <section className="bg-[#181522] foyer-ambient-dark text-[#FCFBF7] py-14 sm:py-20 border-b border-white/12 relative overflow-hidden">
        <div className="absolute inset-0 foyer-grid-dark opacity-45 pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#DDF44A]">
              How It Works · Anatomy of the 9-Step Pipeline
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-3 leading-[1.06]">
              From structured content brief to live link in four calm phases.
            </h1>
            <p className="text-base text-[#FCFBF7]/80 mt-4 leading-relaxed">
              Inside Pocket Foyer, your draft auto-recovers locally, adapts its schema to your occasion format, previews across phones and desktops, and outputs an instant QR gate pass.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="space-y-8">
          {steps.map((st, idx) => (
            <div
              key={st.num}
              className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch relative"
            >
              <div className={`lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <span className="font-mono-tabular text-xs font-semibold px-2.5 py-1 rounded bg-[#DDF44A] text-[#181522] w-fit">
                  Step {st.num}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-4">{st.title}</h2>
                <p className="text-sm sm:text-base text-[#433F50] mt-3 leading-relaxed">{st.body}</p>
              </div>
              <div className={`lg:col-span-5 min-h-[240px] ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <SafeImage src={st.img} alt={st.title} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 p-8 sm:p-10 rounded-xl bg-[#181522] foyer-ambient-dark text-[#FCFBF7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative">
          <ArchitecturalCornerMarks tone="light" />
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-semibold">Ready to walk through it yourself?</h2>
            <p className="text-sm text-[#FCFBF7]/80 mt-1">Launch the guided 9-step creation flow right now.</p>
          </div>
          <Link
            to="/create"
            className="relative z-10 px-6 py-3 min-h-[44px] inline-flex items-center rounded-lg bg-[#DDF44A] text-[#181522] text-sm font-semibold hover:bg-[#CEE635] shrink-0"
          >
            Create an Experience
          </Link>
        </div>
      </div>
    </div>
  );
};

export const FeaturesPage: React.FC = () => {
  const [activePillar, setActivePillar] = useState(0);
  const [demoTheme, setDemoTheme] = useState<'ivory' | 'violet' | 'citron'>('ivory');
  const [demoBlockOrder, setDemoBlockOrder] = useState(['Hero Portal', 'Tracklist Audio', 'RSVP Gate']);

  const pillars = [
    {
      id: 'create',
      title: 'Creating Experiences',
      tier: 'Available on Free & Pro',
      summary: 'Schema-driven content forms adapt to each template automatically—with auto-saved drafts and live mobile/desktop previews.',
      icon: Sparkles,
      bullets: ['9-step guided creation workflow', 'Auto-saved browser drafts', 'Drag-and-drop media upload'],
    },
    {
      id: 'personalise',
      title: 'Personalising Content',
      tier: 'Free Themes · Extended Controls on Pro',
      summary: 'Switch curated palettes, toggle optional countdowns or galleries, and customise opening sequences without breaking typography.',
      icon: Layers,
      bullets: ['Curated high-contrast theme pairs', 'Optional opening envelope or portal intro', 'Custom button & closing copy'],
    },
    {
      id: 'guests',
      title: 'Managing Guests & QR',
      tier: 'Available on Free & Pro',
      summary: 'Turn RSVPs and registrations into clean rosters with CSV export, bulk import, and instant QR check-in passes.',
      icon: QrCode,
      bullets: ['Custom RSVP & registration questions', 'Unique demonstration QR tickets', 'Door check-in validator with manual fallback'],
    },
    {
      id: 'analytics',
      title: 'Measuring Performance',
      tier: 'Core Metrics Free · Deep Analytics Pro',
      summary: 'Track views, unique visitors, link shares, and conversion rates cleanly inside your dashboard.',
      icon: Eye,
      bullets: ['Live view counter increments from public routes', 'RSVP breakdown & check-in rates', 'Project-level comparison'],
    },
    {
      id: 'builder',
      title: 'Optional Pro Creative Control',
      tier: 'Pro Plan Optional Workspace',
      summary: 'When you want deeper layout freedom, step into the separate Pro Visual Builder to add, reorder, and style blocks.',
      icon: Sliders,
      bullets: ['13 reusable section types', 'Interactive elements library', 'Undo/redo & responsive canvas'],
    },
  ];

  const active = pillars[activePillar];

  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
            Platform Capabilities
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-2">
            Organised by purpose, not feature bloat.
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            {pillars.map((p, i) => {
              const Icon = p.icon;
              const isSelected = i === activePillar;
              return (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => setActivePillar(i)}
                  className={`w-full text-left p-4 rounded-xl border flex items-center gap-3.5 transition-all ${
                    isSelected
                      ? 'bg-[#181522] text-[#FCFBF7] border-[#181522]'
                      : 'bg-white text-[#181522] border-[#181522]/14 hover:border-[#6842D9]'
                  }`}
                >
                  <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-[#DDF44A] text-[#181522]' : 'bg-[#F0EBFF] text-[#6842D9]'}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-base truncate">{p.title}</div>
                    <div className={`text-[11px] truncate ${isSelected ? 'text-[#DDF44A]' : 'text-[#5C5768]'}`}>{p.tier}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-white border border-[#181522]/14 rounded-xl p-6 sm:p-10 space-y-6 relative">
            <ArchitecturalCornerMarks />
            <div className="relative z-10 space-y-5">
              <div className="font-mono-tabular text-xs font-semibold text-[#6842D9] uppercase tracking-wider">{active.tier}</div>
              <h2 className="font-display text-3xl font-semibold text-[#181522]">{active.title}</h2>
              <p className="text-base text-[#433F50] leading-relaxed">{active.summary}</p>

              {/* Live Interactive Specimen Console per Pillar */}
              <div className="p-5 rounded-xl bg-[#F3F1EE] border border-[#181522]/12">
                {active.id === 'create' && (
                  <div className="space-y-2.5 text-xs">
                    <div className="font-mono-tabular text-[11px] text-[#5C5768] uppercase">Guided Schema Preview</div>
                    <div className="grid grid-cols-3 gap-2">
                      {['01 Purpose', '02 Template', '03 Content'].map((s, idx) => (
                        <div key={s} className={`p-2.5 rounded-lg border ${idx === 2 ? 'bg-[#6842D9] text-white border-[#6842D9]' : 'bg-white border-[#181522]/12'}`}>
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {active.id === 'personalise' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-tabular text-[11px] text-[#5C5768] uppercase">Interactive Theme Swatch</span>
                      <div className="flex gap-2">
                        {(['ivory', 'violet', 'citron'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setDemoTheme(t)}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold capitalize border ${
                              demoTheme === t ? 'bg-[#181522] text-[#DDF44A] border-[#181522]' : 'bg-white border-[#181522]/15'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div
                      className="p-4 rounded-lg border border-[#181522]/12 transition-colors"
                      style={{
                        backgroundColor: demoTheme === 'violet' ? '#181522' : demoTheme === 'citron' ? '#F4F7DE' : '#FCFBF7',
                        color: demoTheme === 'violet' ? '#FCFBF7' : '#181522',
                      }}
                    >
                      <div className="font-display text-lg font-semibold">Solstice Extrait · Live Room</div>
                      <p className="text-xs opacity-75 mt-1">Contrast and typographic hierarchy stay balanced automatically.</p>
                    </div>
                  </div>
                )}

                {active.id === 'guests' && (
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-lg border border-[#181522]/12">
                    <QRCodeSVG value="PF-DEMO-PASS-2027" size={76} />
                    <div className="text-xs space-y-1">
                      <div className="font-mono-tabular text-[11px] text-[#6842D9] font-semibold">PASS · PF-27A8</div>
                      <div className="font-display text-base font-semibold">Adaeze Nwosu · VIP Guest</div>
                      <div className="text-[#5C5768]">Instant door verification with manual code fallback.</div>
                    </div>
                  </div>
                )}

                {active.id === 'analytics' && (
                  <div className="space-y-3 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-[#5C5768]">Foyer Views (2,184)</span>
                      <span className="font-semibold text-[#181522]">100%</span>
                    </div>
                    <div className="h-2 bg-white rounded-full overflow-hidden">
                      <div className="h-full bg-[#6842D9] w-full" />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C5768]">Confirmed RSVPs (348)</span>
                      <span className="font-semibold text-[#6842D9]">15.9%</span>
                    </div>
                    <div className="h-2 bg-white rounded-full overflow-hidden">
                      <div className="h-full bg-[#DDF44A] w-[42%]" />
                    </div>
                  </div>
                )}

                {active.id === 'builder' && (
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono-tabular text-[11px] text-[#5C5768] uppercase">Click to Cycle Section Order</span>
                      <button
                        type="button"
                        onClick={() => setDemoBlockOrder(([a, b, c]) => [b, c, a])}
                        className="text-xs font-semibold text-[#6842D9] hover:underline"
                      >
                        Rotate Layers ↻
                      </button>
                    </div>
                    {demoBlockOrder.map((b, i) => (
                      <div key={b} className="px-3 py-2 rounded bg-white border border-[#181522]/12 flex justify-between">
                        <span className="font-medium">{b}</span>
                        <span className="font-mono-tabular text-[#5C5768]">0{i + 1}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <ul className="space-y-3 pt-2 border-t border-[#181522]/10">
                {active.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 text-sm font-medium text-[#181522]">
                    <Check className="w-4 h-4 text-[#6842D9] shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  to="/create"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#6842D9] text-white text-xs font-semibold hover:bg-[#39216F] transition-colors"
                >
                  <span>Try in Guided Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ShowcasePage: React.FC = () => {
  const { state } = usePlatform();
  const [catFilter, setCatFilter] = useState('All');

  const items = state.showcaseEntries.filter(
    (e) => catFilter === 'All' || e.category === catFilter
  );

  return (
    <div className="bg-[#FCFBF7]">
      <section className="bg-[#181522] foyer-ambient-dark text-[#FCFBF7] py-14 sm:py-20 border-b border-white/12 relative overflow-hidden">
        <div className="absolute inset-0 foyer-grid-dark opacity-45 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#DDF44A]">
            Digital Creative Exhibition
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-3">
            Showcase & Inspiration
          </h1>
          <p className="text-sm sm:text-base text-[#FCFBF7]/80 mt-3 max-w-2xl leading-relaxed">
            Explore fictional demonstration projects created across Pocket Foyer templates. Open any live demo link or inspect the template behind it.
          </p>

          <div className="flex flex-nowrap sm:flex-wrap gap-2 mt-8 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {['All', 'Weddings & Celebrations', 'Products & Promotions', 'Events & Conferences', 'Entertainment & Releases', 'Business & Brands'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  catFilter === c
                    ? 'bg-[#DDF44A] text-[#181522] border-[#DDF44A]'
                    : 'bg-white/5 text-[#FCFBF7] border-white/20 hover:border-[#DDF44A]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((entry, idx) => {
            const tpl = state.templates.find((t) => t.id === entry.templateId);
            return (
              <article key={entry.id} className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden flex flex-col justify-between foyer-card-interactive">
                <div>
                  <div className="aspect-[16/10] overflow-hidden relative bg-[#F3F1EE]">
                    <SafeImage src={entry.coverImage} alt={entry.title} />
                    <span className="absolute top-3 left-3 font-mono-tabular text-[10px] px-2 py-0.5 bg-[#181522]/85 text-[#DDF44A] rounded">
                      EX.{String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="text-xs text-[#5C5768]">{entry.creatorLabel} · {entry.style}</div>
                    <h2 className="font-display text-xl font-semibold mt-1">{entry.title}</h2>
                    <p className="text-xs text-[#433F50] mt-2 leading-relaxed">{entry.description}</p>
                    <div className="mt-3 text-[11px] font-medium text-[#6842D9]">
                      {entry.highlights.join(' · ')}
                    </div>
                  </div>
                </div>
                <div className="px-6 pb-6 flex items-center justify-between gap-2">
                  <Link
                    to={entry.demoSlug ? `/m/${entry.demoSlug}` : `/templates/${tpl?.slug || ''}/preview`}
                    className="flex-1 py-2.5 min-h-[40px] inline-flex items-center justify-center rounded-lg bg-[#181522] text-[#FCFBF7] text-xs font-semibold text-center hover:bg-[#39216F]"
                  >
                    Open Live Demo
                  </Link>
                  {tpl && (
                    <Link
                      to={`/templates/${tpl.slug}`}
                      className="flex-1 py-2.5 min-h-[40px] inline-flex items-center justify-center rounded-lg border border-[#181522]/18 text-xs font-semibold text-center hover:bg-[#F3F1EE]"
                    >
                      Use {tpl.name}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const PricingPage: React.FC = () => {
  const { state, currentUser } = usePlatform();
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const navigate = useNavigate();

  const proPrice =
    billing === 'annual' ? Math.round(state.settings.proAnnualPrice / 12) : state.settings.proMonthlyPrice;

  const handleSelectPlan = (tier: 'free' | 'pro') => {
    if (!currentUser) {
      navigate(`/auth/sign-up?plan=${tier}`);
      return;
    }
    navigate('/dashboard/billing');
  };

  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
            Plans & Pricing (Demonstration)
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-2">
            Simple plans built around how you create.
          </h1>
          <p className="text-sm text-[#433F50] mt-3">
            Prototype pricing is configurable in Admin Settings. No real payments are processed.
          </p>

          <div className="mt-6 inline-flex items-center p-1 rounded-lg bg-[#F3F1EE] border border-[#181522]/12">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-4 py-2 min-h-[40px] rounded-md text-xs font-semibold transition-colors ${
                billing === 'monthly' ? 'bg-white text-[#181522] shadow-sm' : 'text-[#5C5768]'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`px-4 py-2 min-h-[40px] rounded-md text-xs font-semibold transition-colors ${
                billing === 'annual' ? 'bg-white text-[#181522] shadow-sm' : 'text-[#5C5768]'
              }`}
            >
              Annual Billing (Save 20%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          <div className="bg-white border border-[#181522]/15 rounded-xl p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-[#5C5768] uppercase tracking-wider">For Everyday Occasions</div>
              <h2 className="font-display text-2xl font-semibold mt-1">Free Plan</h2>
              <div className="font-display text-4xl font-semibold mt-4 tabular-nums">$0</div>
              <p className="text-xs text-[#5C5768] mt-1">Always free in demonstration mode</p>
              <ul className="mt-6 space-y-3 text-sm text-[#433F50]">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#6842D9]" /> Up to {state.settings.freeProjectLimit} active experiences</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#6842D9]" /> Free curated templates & themes</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#6842D9]" /> Public RSVP, registration & QR check-in</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handleSelectPlan('free')}
              className="mt-8 w-full py-3 min-h-[44px] rounded-lg border border-[#181522]/20 text-sm font-semibold hover:bg-[#F3F1EE] transition-colors"
            >
              {currentUser?.plan === 'free' ? 'Current Plan (Free)' : 'Continue with Free'}
            </button>
          </div>

          <div className="bg-[#181522] foyer-ambient-dark text-[#FCFBF7] rounded-xl p-8 flex flex-col justify-between relative">
            <ArchitecturalCornerMarks tone="light" />
            <div className="relative z-10">
              <div className="text-xs font-semibold text-[#DDF44A] uppercase tracking-wider">For Launches, Events & Studios</div>
              <h2 className="font-display text-2xl font-semibold mt-1">Pro Plan</h2>
              <div className="font-display text-4xl font-semibold mt-4 tabular-nums">
                ${proPrice}
                <span className="text-sm font-normal text-white/70"> / mo (Demo)</span>
              </div>
              <p className="text-xs text-white/70 mt-1">
                {billing === 'annual' ? `$${state.settings.proAnnualPrice} billed annually (Demo)` : 'Billed monthly (Demo)'}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-white/85">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#DDF44A]" /> Unlimited published & draft experiences</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#DDF44A]" /> Full Pro template library access</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#DDF44A]" /> Optional Pro Visual Builder & elements library</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#DDF44A]" /> Deep analytics & priority custom design review</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handleSelectPlan('pro')}
              className="mt-8 w-full py-3 min-h-[44px] rounded-lg bg-[#DDF44A] text-[#181522] text-sm font-semibold hover:bg-[#CEE635] transition-colors relative z-10"
            >
              {currentUser?.plan === 'pro' ? 'Current Plan (Pro)' : 'Upgrade via Demo Transfer'}
            </button>
          </div>
        </div>

        {/* Comparison Ledger */}
        <div className="bg-white border border-[#181522]/15 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-[#181522]/12 flex items-center justify-between bg-[#F3F1EE]/50">
            <span className="font-display font-semibold text-base">Essential Feature Comparison</span>
            <div className="hidden sm:grid grid-cols-2 gap-6 w-1/2 text-xs font-semibold uppercase tracking-wider text-[#5C5768]">
              <span>Free</span>
              <span className="text-[#6842D9]">Pro</span>
            </div>
          </div>
          <div className="divide-y divide-[#181522]/10 text-sm">
            {[
              ['Active Experiences', `Up to ${state.settings.freeProjectLimit}`, 'Unlimited'],
              ['Template Access', 'Core Free Collection', 'All Free + Pro Templates'],
              ['Guest Registration & QR Check-In', 'Included', 'Included + Bulk CSV Import'],
              ['Optional Pro Visual Builder', 'Preview Only', 'Full Editing & Publishing'],
              ['Analytics', 'Views & RSVPs', 'Views, Conversion & Trends'],
              ['Custom Design Concierge', 'Available separately', 'Priority Scheduling'],
            ].map(([label, freeVal, proVal]) => (
              <div key={label} className="flex flex-col sm:grid sm:grid-cols-12 gap-2 px-4 sm:px-6 py-4 sm:items-center">
                <div className="sm:col-span-6 font-medium text-[#181522]">{label}</div>
                <div className="grid grid-cols-2 gap-3 sm:contents">
                  <div className="sm:col-span-3 text-xs text-[#5C5768]">
                    <span className="sm:hidden block text-[10px] uppercase tracking-wider text-[#5C5768] mb-0.5">Free</span>
                    {freeVal}
                  </div>
                  <div className="sm:col-span-3 text-xs font-semibold text-[#6842D9]">
                    <span className="sm:hidden block text-[10px] uppercase tracking-wider text-[#6842D9] mb-0.5">Pro</span>
                    {proVal}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CustomDesignPage: React.FC = () => {
  const { currentUser, submitCustomDesignRequest, pushToast } = usePlatform();
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState('Product Launch');
  const [projectTitle, setProjectTitle] = useState('');
  const [description, setDescription] = useState('');
  const [preferredStyle, setPreferredStyle] = useState('Editorial');
  const [budgetRange, setBudgetRange] = useState('$1,000 – $2,500 (Illustrative)');
  const [expectedDate, setExpectedDate] = useState('');
  const [functionalities, setFunctionalities] = useState<string[]>(['RSVP / Registration']);
  const [refFiles, setRefFiles] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const toggleFunc = (f: string) => {
    setFunctionalities((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !isValidEmail(email) || !phone.trim() || !projectTitle.trim() || !description.trim() || !expectedDate) {
      setError('Please complete all required fields with a valid email and delivery date.');
      return;
    }
    setError('');
    const created = submitCustomDesignRequest({
      userId: currentUser?.id,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      projectType,
      projectTitle: projectTitle.trim(),
      description: description.trim(),
      preferredStyle,
      budgetRange,
      expectedDeliveryDate: expectedDate,
      requiredFunctionality: functionalities,
      referenceFileNames: refFiles,
    });
    setSubmittedId(created.id);
    pushToast('success', 'Custom brief submitted', 'Visible in your dashboard and Admin Custom Orders.');
  };

  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
              Bespoke Experience Studio
            </span>
            <h1 className="font-display text-4xl font-semibold tracking-tight">
              Custom Design Services
            </h1>
            <p className="text-sm sm:text-base text-[#433F50] leading-relaxed">
              Need a completely custom interactive entrance for a destination wedding, museum pavilion, or flagship product drop? Submit your project brief below.
            </p>

            <div className="bg-[#181522] text-[#FCFBF7] border border-[#181522] rounded-xl p-6 space-y-4 relative">
              <ArchitecturalCornerMarks tone="light" />
              <h2 className="font-display text-base font-semibold text-[#DDF44A] relative z-10">Studio Commission Workflow</h2>
              <ol className="space-y-3 text-xs text-[#FCFBF7]/85 relative z-10">
                <li>01 · Submit your project brief and references.</li>
                <li>02 · Our creative desk reviews scope and assigns a lead designer.</li>
                <li>03 · Track status updates and exchange feedback directly in your Dashboard.</li>
              </ol>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#181522]/15 rounded-xl p-6 sm:p-8">
            {submittedId ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
                <h2 className="font-display text-2xl font-semibold">Custom Brief Received</h2>
                <p className="text-sm text-[#433F50] max-w-md mx-auto">
                  Reference <span className="font-mono-tabular font-semibold">{submittedId}</span> has been recorded in the prototype system and is visible in both Customer Requests and Admin Orders.
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <Link
                    to={currentUser ? '/dashboard/requests' : '/auth/sign-in'}
                    className="px-5 py-2.5 min-h-[42px] inline-flex items-center rounded-lg bg-[#6842D9] text-white text-xs font-semibold"
                  >
                    {currentUser ? 'Track in Dashboard' : 'Sign In to Track'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedId(null);
                      setProjectTitle('');
                      setDescription('');
                    }}
                    className="px-5 py-2.5 min-h-[42px] rounded-lg border border-[#181522]/15 text-xs font-semibold"
                  >
                    Submit Another Brief
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-display text-xl font-semibold mb-2">Project Brief Form</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                    />
                  </div>
                  <CustomSelect
                    label="Project Type *"
                    value={projectType}
                    onChange={setProjectType}
                    options={[
                      { value: 'Wedding & Celebration', label: 'Wedding & Celebration' },
                      { value: 'Product Launch', label: 'Product Launch' },
                      { value: 'Exhibition & Cultural Showcase', label: 'Exhibition & Cultural Showcase' },
                      { value: 'Music / Film Release', label: 'Music / Film Release' },
                      { value: 'Corporate Summit', label: 'Corporate Summit' },
                    ]}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Project Title *</label>
                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. Atelier Nuru Autumn Collection Launch"
                    className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Experience Description & Goals *</label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the story, audience, and atmosphere you want visitors to feel..."
                    className="w-full min-w-0 px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <CustomSelect
                    label="Preferred Style"
                    value={preferredStyle}
                    onChange={setPreferredStyle}
                    options={[
                      { value: 'Editorial', label: 'Editorial' },
                      { value: 'Architectural', label: 'Architectural' },
                      { value: 'Cinematic', label: 'Cinematic' },
                      { value: 'Playful', label: 'Playful' },
                    ]}
                  />
                  <CustomSelect
                    label="Budget Range (Demo)"
                    value={budgetRange}
                    onChange={setBudgetRange}
                    options={[
                      { value: '$500 – $1,000 (Illustrative)', label: '$500 – $1,000' },
                      { value: '$1,000 – $2,500 (Illustrative)', label: '$1,000 – $2,500' },
                      { value: '$2,500+ (Illustrative)', label: '$2,500+' },
                    ]}
                  />
                  <div className="min-w-0">
                    <label className="block text-xs font-medium mb-1">Target Delivery *</label>
                    <input
                      type="date"
                      value={expectedDate}
                      onChange={(e) => setExpectedDate(e.target.value)}
                      className="w-full min-w-0 max-w-full box-border min-h-[44px] px-3 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium mb-2">Required Functionality</span>
                  <div className="flex flex-wrap gap-2">
                    {['RSVP / Registration', 'QR Check-in', 'Audio Preview', '360° Product View', 'Digital Zine'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => toggleFunc(f)}
                        className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors ${
                          functionalities.includes(f)
                            ? 'bg-[#6842D9] text-white border-[#6842D9]'
                            : 'bg-[#F3F1EE] border-transparent text-[#181522]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Optional Reference Files</label>
                  <label className="flex items-center gap-2 px-4 py-3 rounded-lg border border-dashed border-[#181522]/25 bg-[#F3F1EE]/50 cursor-pointer text-xs text-[#433F50]">
                    <Upload className="w-4 h-4 text-[#6842D9]" />
                    <span>{refFiles.length > 0 ? refFiles.join(', ') : 'Attach moodboards or brief PDFs (optional)'}</span>
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []).map((f) => f.name);
                        setRefFiles(files);
                      }}
                    />
                  </label>
                </div>

                {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

                <button
                  type="submit"
                  className="w-full py-3.5 min-h-[44px] rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors"
                >
                  Submit Custom Design Brief
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
