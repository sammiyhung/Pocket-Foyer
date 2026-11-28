import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Eye, RotateCcw, Search, Sparkles } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { SafeImage } from '../../components/ui/SafeImage';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';
import { InteractiveCapability, TemplateCategory, TemplateStyleTag } from '../../types';

const ALL_CATEGORIES: TemplateCategory[] = [
  'Weddings & Celebrations',
  'Events & Conferences',
  'Business & Brands',
  'Products & Promotions',
  'Entertainment & Releases',
  'Professional & Portfolio',
  'Personal Stories',
  'Seasonal Experiences',
  'Culture & Community',
  'Unconventional Experiences',
];

const ALL_STYLES: TemplateStyleTag[] = [
  'Editorial',
  'Architectural',
  'Playful',
  'Minimal',
  'Cinematic',
  'Tactile',
];

const ALL_FEATURES: InteractiveCapability[] = [
  'RSVP',
  'Guest Registration',
  'QR Check-in',
  'Countdown',
  'Envelope Reveal',
  'Audio Preview',
  'Product Rotator',
  'Scratch Reveal',
  'Digital Zine',
  'Contact Enquiry',
];

export const TemplatesPage: React.FC = () => {
  const { state, currentUser, toggleSaveTemplate } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState<string>(searchParams.get('category') || 'all');
  const [plan, setPlan] = useState<string>(searchParams.get('plan') || 'all');
  const [style, setStyle] = useState<string>('all');
  const [feature, setFeature] = useState<string>('all');
  const [sort, setSort] = useState<string>('featured');
  const [viewCollection, setViewCollection] = useState<'all' | 'featured' | 'new' | 'saved'>('all');

  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam) setCategory(catParam);
  }, [searchParams]);

  const publishedTemplates = useMemo(
    () => state.templates.filter((t) => t.status === 'published'),
    [state.templates]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = publishedTemplates.filter((t) => {
      if (viewCollection === 'featured' && !t.featured) return false;
      if (viewCollection === 'new' && !t.isNew) return false;
      if (viewCollection === 'saved' && !(currentUser?.savedTemplateIds.includes(t.id))) return false;
      if (category !== 'all' && t.category !== category) return false;
      if (plan !== 'all' && t.plan !== plan) return false;
      if (style !== 'all' && t.style !== style) return false;
      if (feature !== 'all' && !t.features.includes(feature as InteractiveCapability)) return false;
      if (q) {
        const hay = `${t.name} ${t.tagline} ${t.category} ${t.style} ${t.features.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'newest') return b.updatedAt.localeCompare(a.updatedAt);
      if (sort === 'free_first') return a.plan === b.plan ? 0 : a.plan === 'free' ? -1 : 1;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [publishedTemplates, query, category, plan, style, feature, sort, viewCollection, currentUser]);

  const recentlyViewed = useMemo(() => {
    const ids = currentUser?.recentlyViewedTemplateIds || [];
    return ids
      .map((id) => publishedTemplates.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [currentUser, publishedTemplates]);

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
    setPlan('all');
    setStyle('all');
    setFeature('all');
    setViewCollection('all');
    setSearchParams({});
  };

  return (
    <div className="bg-[#FCFBF7] min-h-screen">
      {/* Dark Architectural Specimen Catalog Masthead */}
      <section className="bg-[#181522] foyer-ambient-dark text-[#FCFBF7] border-b border-white/12 py-12 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 foyer-grid-dark opacity-45 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
                <span className="font-mono-tabular px-2 py-0.5 border border-white/20 text-[#DDF44A] text-[11px]">
                  INDEX
                </span>
                <span className="text-[#DDF44A]">Template Specimen Library</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight mt-3 leading-[1.06]">
                Curated interactive microsites.
              </h1>
              <p className="text-sm sm:text-base text-[#FCFBF7]/80 mt-2.5 max-w-2xl leading-relaxed">
                Explore {publishedTemplates.length} professionally composed experiences across celebrations, launches, releases, and studios. Preview any specimen before signing up.
              </p>
            </div>

            <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              {(
                [
                  { id: 'all', label: `All (${publishedTemplates.length})` },
                  { id: 'featured', label: 'Featured' },
                  { id: 'new', label: 'New' },
                  { id: 'saved', label: `Saved (${currentUser?.savedTemplateIds.length || 0})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewCollection(tab.id)}
                  className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    viewCollection === tab.id
                      ? 'bg-[#DDF44A] text-[#181522] border-[#DDF44A]'
                      : 'bg-white/5 text-[#FCFBF7] border-white/20 hover:border-[#DDF44A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Filter Rail */}
        <div className="py-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-12 gap-3.5 items-end">
          <div className="sm:col-span-2 md:col-span-3 lg:col-span-3">
            <label htmlFor="tpl-search" className="block text-xs font-medium text-[#181522] mb-1.5">
              Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#5C5768] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="tpl-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Wedding, vinyl, fragrance..."
                className="w-full min-h-[44px] sm:min-h-[42px] pl-10 pr-3.5 rounded-lg bg-white border border-[#181522]/15 text-base sm:text-sm focus:border-[#6842D9]"
              />
            </div>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <CustomSelect
              label="Category"
              value={category}
              onChange={setCategory}
              options={[
                { value: 'all', label: 'All Categories' },
                ...ALL_CATEGORIES.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <CustomSelect
              label="Plan"
              value={plan}
              onChange={setPlan}
              options={[
                { value: 'all', label: 'All Plans' },
                { value: 'free', label: 'Free Plan' },
                { value: 'pro', label: 'Pro Plan' },
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <CustomSelect
              label="Style"
              value={style}
              onChange={setStyle}
              options={[
                { value: 'all', label: 'All Styles' },
                ...ALL_STYLES.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>

          <div className="sm:col-span-2 md:col-span-1 lg:col-span-2">
            <CustomSelect
              label="Feature"
              value={feature}
              onChange={setFeature}
              options={[
                { value: 'all', label: 'Any Capability' },
                ...ALL_FEATURES.map((f) => ({ value: f, label: f })),
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#181522]/12">
          <div className="text-xs text-[#5C5768] tabular-nums">
            Showing <span className="font-semibold text-[#181522]">{filtered.length}</span> architectural specimens
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            {(query || category !== 'all' || plan !== 'all' || style !== 'all' || feature !== 'all' || viewCollection !== 'all') && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#6842D9] hover:underline inline-flex items-center gap-1 min-h-[36px]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear filters
              </button>
            )}
            <div className="w-full sm:w-44">
              <CustomSelect
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'featured', label: 'Sort: Featured' },
                  { value: 'newest', label: 'Sort: Recently Updated' },
                  { value: 'free_first', label: 'Sort: Free First' },
                  { value: 'name', label: 'Sort: A – Z' },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Recently Viewed Strip */}
        {recentlyViewed.length > 0 && viewCollection === 'all' && (
          <div className="py-5 border-b border-[#181522]/10">
            <div className="text-xs font-semibold text-[#5C5768] mb-3">Recently Viewed</div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {recentlyViewed.map((tpl) => (
                <Link
                  key={tpl.id}
                  to={`/templates/${tpl.slug}`}
                  className="shrink-0 flex items-center gap-3 p-2 pr-4 rounded-lg bg-white border border-[#181522]/14 hover:border-[#6842D9] transition-colors"
                >
                  <div className="w-10 h-10 rounded overflow-hidden shrink-0">
                    <SafeImage src={tpl.coverImage} alt={tpl.name} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#181522]">{tpl.name}</div>
                    <div className="text-[11px] text-[#5C5768]">{tpl.category}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Specimen Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-xl border border-[#181522]/14 mt-8 px-6 relative">
            <ArchitecturalCornerMarks />
            <Sparkles className="w-8 h-8 text-[#6842D9] mx-auto mb-3" />
            <h2 className="font-display text-xl font-semibold">No templates match your current filters</h2>
            <p className="text-sm text-[#5C5768] mt-1 max-w-md mx-auto">
              Try widening your category, style, or capability filters—or request a bespoke custom experience.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 min-h-[40px] rounded-lg bg-[#6842D9] text-white text-xs font-semibold"
              >
                Reset All Filters
              </button>
              <Link
                to="/custom-design"
                className="px-4 py-2 min-h-[40px] inline-flex items-center rounded-lg border border-[#181522]/15 text-xs font-semibold"
              >
                Request Custom Design
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
            {filtered.map((tpl, idx) => {
              const saved = currentUser?.savedTemplateIds.includes(tpl.id) ?? false;
              return (
                <article
                  key={tpl.id}
                  className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden flex flex-col justify-between group foyer-card-interactive hover:border-[#6842D9]"
                >
                  <div>
                    <Link to={`/templates/${tpl.slug}`} className="block aspect-[4/3] overflow-hidden bg-[#F3F1EE] relative">
                      <SafeImage
                        src={tpl.coverImage}
                        alt={tpl.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 font-mono-tabular text-[10px] px-2 py-0.5 bg-[#181522]/85 text-[#FCFBF7] rounded">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </Link>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5C5768]">
                        <span className="truncate">{tpl.category} · {tpl.style}</span>
                        <span className="font-mono-tabular font-semibold uppercase text-[#6842D9] shrink-0">{tpl.plan}</span>
                      </div>
                      <h2 className="font-display text-xl font-semibold text-[#181522] mt-1.5">
                        <Link to={`/templates/${tpl.slug}`} className="hover:text-[#6842D9] transition-colors">
                          {tpl.name}
                        </Link>
                      </h2>
                      <p className="text-xs text-[#433F50] mt-1.5 line-clamp-2 leading-relaxed">
                        {tpl.tagline}
                      </p>
                      <div className="mt-3 text-[11px] text-[#5C5768]">
                        {tpl.features.slice(0, 3).join(' · ')}
                        {!tpl.fullInteractiveDemo && ' · Detail Preview'}
                      </div>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex items-center gap-2">
                    <Link
                      to={`/templates/${tpl.slug}/preview`}
                      className="flex-1 py-2.5 min-h-[44px] rounded-lg bg-[#F3F1EE] text-[#181522] text-xs font-semibold text-center hover:bg-[#181522] hover:text-white transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </Link>
                    <Link
                      to={`/templates/${tpl.slug}`}
                      className="flex-1 py-2.5 min-h-[44px] rounded-lg bg-[#6842D9] text-white text-xs font-semibold text-center hover:bg-[#39216F] transition-colors inline-flex items-center justify-center"
                    >
                      Inspect
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleSaveTemplate(tpl.id)}
                      aria-label={saved ? `Unsave ${tpl.name}` : `Save ${tpl.name}`}
                      className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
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
        )}
      </div>
    </div>
  );
};
