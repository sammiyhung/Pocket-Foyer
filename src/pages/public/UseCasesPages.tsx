import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { IMG } from '../../data/seedData';
import { SafeImage } from '../../components/ui/SafeImage';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';
import { TemplateCategory } from '../../types';

interface UseCaseConfig {
  slug: string;
  title: string;
  eyebrow: string;
  headline: string;
  summary: string;
  heroImage: string;
  tone: 'editorial' | 'product' | 'architectural' | 'vinyl' | 'business' | 'story';
  categoryMatch: TemplateCategory;
  highlights: string[];
  examples: { title: string; note: string }[];
}

const USE_CASES: UseCaseConfig[] = [
  {
    slug: 'weddings-celebrations',
    title: 'Weddings & Celebrations',
    eyebrow: 'Occasions & Gatherings',
    headline: 'Invitations with warmth, envelope reveals, and effortless RSVP.',
    summary:
      'Whether hosting an intimate 40-guest conservatory supper or a 300-guest multi-day wedding celebration, Pocket Foyer gives your guests one serene link for schedules, dress codes, and instant QR passes.',
    heroImage: IMG.wedding,
    tone: 'editorial',
    categoryMatch: 'Weddings & Celebrations',
    highlights: [
      'Wax-seal envelope opening sequence without slowing mobile load times',
      'Dietary preferences & custom guest questions flowing directly to CSV',
      'Update timings or venue directions anytime without breaking the shared link',
    ],
    examples: [
      { title: 'Chidi & Sade Conservatory Vows', note: '120-guest wedding with dietary RSVP & QR arrival check-in' },
      { title: "Zuri's 30th Terrace Dinner", note: 'Milestone dinner with scratch-off surprise note' },
    ],
  },
  {
    slug: 'products-launches',
    title: 'Products & Launches',
    eyebrow: 'Drops & Capsules',
    headline: 'Give every new release the stage of a flagship campaign.',
    summary:
      'Skip generic e-commerce templates when launching a signature fragrance, capsule fashion collection, or limited hardware run. Pair sculptural imagery with interactive angle inspection and priority waitlists.',
    heroImage: IMG.fragrance,
    tone: 'product',
    categoryMatch: 'Products & Promotions',
    highlights: [
      'Interactive 360° perspective inspection & digital lookbook spreads',
      'Countdown timers paired with sample-card or early-access waitlists',
      'Direct order links and showroom booking enquiries',
    ],
    examples: [
      { title: 'Maison Kora — Solstice Extrait', note: '500-bottle botanical parfum launch' },
      { title: 'Harmattan Linen Capsule 27', note: 'Interactive 3-spread fashion lookbook' },
    ],
  },
  {
    slug: 'events-conferences',
    title: 'Events & Conferences',
    eyebrow: 'Summits & Workshops',
    headline: 'Crisp programmes, speaker dossiers, and express QR badge check-in.',
    summary:
      'From design forums in Lagos to weekend ceramic masterclasses in Lisbon, publish structured agendas and validate attendee passes smoothly at the door.',
    heroImage: IMG.summit,
    tone: 'architectural',
    categoryMatch: 'Events & Conferences',
    highlights: [
      'Track selection & session schedules readable at a glance on mobile',
      'Automatic QR pass generation upon attendee registration',
      'Live attendance metrics inside your customer dashboard',
    ],
    examples: [
      { title: 'Designing Futures Forum 2027', note: 'Multi-track architectural symposium with 250 capacity' },
      { title: 'Kiln Collective Intensive', note: '12-seat craft workshop registration' },
    ],
  },
  {
    slug: 'entertainment-releases',
    title: 'Entertainment & Releases',
    eyebrow: 'Music, Film & Publishing',
    headline: 'Replace sterile link lists with an atmospheric listening room.',
    summary:
      'Give albums, short films, and debut books a dedicated foyer with playable track previews, liner notes, screening schedules, and listening-night RSVPs.',
    heroImage: IMG.music,
    tone: 'vinyl',
    categoryMatch: 'Entertainment & Releases',
    highlights: [
      'Interactive vinyl audio preview and tracklist notes',
      'Release countdowns and listening-session guest lists',
      'Editorial reading excerpts for books and exhibition catalogues',
    ],
    examples: [
      { title: 'Echoes & Voids (180g LP)', note: 'Album microsite with audio synthesizer preview' },
      { title: 'The Salt Collectors Premiere', note: 'Cinema screening & director Q&A RSVP' },
    ],
  },
  {
    slug: 'business-brands',
    title: 'Business & Showcases',
    eyebrow: 'Studios, Menus & Architecture',
    headline: 'Focused digital homes for studios, dining rooms, and properties.',
    summary:
      'Not every business needs a 20-page corporate site. Present a seasonal tasting menu, an architectural residence dossier, or a founder monograph card in one crisp link.',
    heroImage: IMG.property,
    tone: 'business',
    categoryMatch: 'Business & Brands',
    highlights: [
      'Replace static PDF restaurant menus with mobile-first tasting cards',
      'Showcase architectural residences with private viewing enquiries',
      'Clean inquiry routing into your Pocket Foyer workspace',
    ],
    examples: [
      { title: 'Oba & Olive Tasting Menu', note: 'Seasonal 4-course menu & table booking enquiries' },
      { title: 'Cliffside Timber Residence', note: 'Architectural showcase & private tour requests' },
    ],
  },
  {
    slug: 'personal-stories',
    title: 'Personal Stories & Surprises',
    eyebrow: 'Tributes & Keepsakes',
    headline: 'Turn retirement tributes, anniversaries, and surprises into lasting gifts.',
    summary:
      'Preserve letters, milestone timelines, and playful scratch-to-reveal travel announcements inside a thoughtful digital keepsake.',
    heroImage: IMG.ceramic,
    tone: 'story',
    categoryMatch: 'Personal Stories',
    highlights: [
      'Scratch-off foil surprises for trips, proposals, and gifts',
      'Chronological milestone timelines with warm typography',
      'Zero accounts required for family and friends to open',
    ],
    examples: [
      { title: 'Dr. Folake Balogun — 25 Years', note: 'Alumni tribute folio & dinner RSVP' },
      { title: 'Pack Your Linen Suitcase', note: 'Interactive scratch-reveal surprise getaway' },
    ],
  },
];

export const UseCasesPage: React.FC = () => {
  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
            One Unified Platform
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#181522] mt-2">
            Every important moment deserves its own digital entrance.
          </h1>
          <p className="text-base text-[#433F50] mt-4 leading-relaxed">
            Celebrations, commerce drops, cultural forums, music releases, and personal keepsakes all live together inside Pocket Foyer—sharing one calm workflow.
          </p>
        </div>

        <div className="space-y-6">
          {USE_CASES.map((uc, idx) => (
            <Link
              key={uc.slug}
              to={`/use-cases/${uc.slug}`}
              className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch group foyer-card-interactive hover:border-[#6842D9]"
            >
              <div className={`lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:min-h-[250px] overflow-hidden relative bg-[#F3F1EE] ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <SafeImage
                  src={uc.heroImage}
                  alt={uc.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3.5 left-3.5 font-mono-tabular text-[11px] px-2.5 py-1 bg-[#181522]/90 text-[#DDF44A] rounded">
                  0{idx + 1} · {uc.eyebrow}
                </span>
              </div>
              <div className={`lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181522] group-hover:text-[#6842D9] transition-colors">
                    {uc.title}
                  </h2>
                  <p className="text-sm sm:text-base font-medium text-[#181522]/90 mt-1.5">{uc.headline}</p>
                  <p className="text-xs sm:text-sm text-[#433F50] mt-2 leading-relaxed">{uc.summary}</p>
                  <div className="mt-4 pt-4 border-t border-[#181522]/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#433F50]">
                    <div>
                      <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#6842D9] font-semibold mb-1">
                        Interactive Signature
                      </div>
                      <ul className="space-y-1">
                        {uc.highlights.slice(0, 2).map((h) => (
                          <li key={h}>· {h}</li>
                        ))}
                      </ul>
                    </div>
                    {uc.examples[0] && (
                      <div>
                        <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#5C5768] font-semibold mb-1">
                          Featured Format
                        </div>
                        <div className="font-semibold text-[#181522]">{uc.examples[0].title}</div>
                        <div className="text-[#5C5768]">{uc.examples[0].note}</div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-5 pt-2 text-xs font-semibold text-[#6842D9] inline-flex items-center gap-1.5 min-h-[36px]">
                  <span>Explore {uc.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export const UseCaseDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { state } = usePlatform();
  const uc = USE_CASES.find((u) => u.slug === slug) || USE_CASES[0];
  const recommended = state.templates.filter(
    (t) => t.status === 'published' && t.category === uc.categoryMatch
  );

  // Distinct atmosphere & surface treatment per use-case tone
  const isDarkTone = uc.tone === 'vinyl' || uc.tone === 'product';
  const atmosphereClass =
    uc.tone === 'vinyl'
      ? 'bg-[#181522] foyer-vinyl-grooves text-[#FCFBF7]'
      : uc.tone === 'product'
      ? 'bg-[#181522] foyer-ambient-dark text-[#FCFBF7]'
      : uc.tone === 'architectural'
      ? 'bg-[#FCFBF7] foyer-grid-bg text-[#181522]'
      : uc.tone === 'story'
      ? 'bg-[#F4F7DE] text-[#181522]'
      : 'bg-[#FCFBF7] foyer-ambient-violet text-[#181522]';

  return (
    <div className={atmosphereClass}>
      <section className="py-14 sm:py-20 border-b border-current/12 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className={`font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] ${isDarkTone ? 'text-[#DDF44A]' : 'text-[#6842D9]'}`}>
              {uc.eyebrow}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.06]">
              {uc.headline}
            </h1>
            <p className={`text-base leading-relaxed ${isDarkTone ? 'text-[#FCFBF7]/80' : 'text-[#433F50]'}`}>
              {uc.summary}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to={`/create?purpose=${encodeURIComponent(uc.categoryMatch)}`}
                className={`px-6 py-3 min-h-[44px] inline-flex items-center rounded-lg text-sm font-semibold transition-colors ${
                  isDarkTone
                    ? 'bg-[#DDF44A] text-[#181522] hover:bg-[#CEE635]'
                    : 'bg-[#6842D9] text-white hover:bg-[#39216F]'
                }`}
              >
                Create for {uc.title}
              </Link>
              <Link
                to={`/templates?category=${encodeURIComponent(uc.categoryMatch)}`}
                className="px-6 py-3 min-h-[44px] inline-flex items-center rounded-lg border border-current/25 text-sm font-semibold hover:bg-current/5"
              >
                Filter Templates
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-current/20 shadow-2xl relative">
              <SafeImage src={uc.heroImage} alt={uc.title} />
              <ArchitecturalCornerMarks tone={isDarkTone ? 'light' : 'dark'} />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 border-b border-current/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">Why hosts choose Pocket Foyer</h2>
            <ul className="space-y-3 pt-2">
              {uc.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3 text-sm opacity-90">
                  <Check className={`w-4 h-4 mt-0.5 shrink-0 ${isDarkTone ? 'text-[#DDF44A]' : 'text-[#6842D9]'}`} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {uc.examples.map((ex, i) => (
              <div
                key={ex.title}
                className={`p-5 rounded-xl border ${
                  isDarkTone ? 'bg-[#231D34] border-white/15' : 'bg-white border-[#181522]/14'
                }`}
              >
                <div className={`font-mono-tabular text-[11px] uppercase tracking-wider ${isDarkTone ? 'text-[#DDF44A]' : 'text-[#6842D9]'}`}>
                  Concept 0{i + 1}
                </div>
                <div className="font-display text-lg font-semibold mt-1">{ex.title}</div>
                <p className="text-xs opacity-85 mt-1.5 leading-relaxed">{ex.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#FCFBF7] text-[#181522]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-8">
            Curated Templates for {uc.title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommended.map((tpl) => (
              <div
                key={tpl.id}
                className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden flex flex-col justify-between foyer-card-interactive"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-[#F3F1EE]">
                    <SafeImage src={tpl.coverImage} alt={tpl.name} />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[#5C5768]">
                      {tpl.style} · <span className="font-mono-tabular uppercase text-[#6842D9]">{tpl.plan}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold mt-1">{tpl.name}</h3>
                    <p className="text-xs text-[#433F50] mt-1.5">{tpl.tagline}</p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex gap-2">
                  <Link
                    to={`/templates/${tpl.slug}/preview`}
                    className="flex-1 py-2.5 min-h-[40px] inline-flex items-center justify-center rounded-lg bg-[#F3F1EE] text-center text-xs font-semibold hover:bg-[#181522] hover:text-white transition-colors"
                  >
                    Live Preview
                  </Link>
                  <Link
                    to={`/templates/${tpl.slug}`}
                    className="flex-1 py-2.5 min-h-[40px] inline-flex items-center justify-center rounded-lg bg-[#6842D9] text-white text-center text-xs font-semibold hover:bg-[#39216F] transition-colors"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
