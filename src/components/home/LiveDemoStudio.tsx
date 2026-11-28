import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Check, Monitor, Smartphone } from 'lucide-react';
import { IMG } from '../../data/seedData';
import { ArchitecturalCornerMarks } from '../ui/FoyerIcon';

type DemoStyle = 'wedding' | 'product' | 'music';

const PRESETS: Record<
  DemoStyle,
  {
    label: string;
    title: string;
    date: string;
    description: string;
    image: string;
    tag: string;
    cta: string;
  }
> = {
  wedding: {
    label: 'Wedding Invitation',
    title: 'Amara & Dapo',
    date: '2027-04-24',
    description: 'Join us beneath the glass conservatory in Ikoyi for an evening of music and warmth.',
    image: IMG.wedding,
    tag: 'Conservatory Vows',
    cta: 'Confirm Seat',
  },
  product: {
    label: 'Product Launch',
    title: 'Solstice Extrait 50ml',
    date: '2027-02-14',
    description: 'Bergamot, smoked cedar, and amber resin in a numbered first edition of 500 bottles.',
    image: IMG.fragrance,
    tag: 'Maison Kora Drop',
    cta: 'Join Waitlist',
  },
  music: {
    label: 'Music Release',
    title: 'Echoes & Voids LP',
    date: '2027-01-30',
    description: 'Five analog movements recorded across Accra and London. Pressed on 180g vinyl.',
    image: IMG.music,
    tag: 'Seyi & The Velvet Brass',
    cta: 'Listen & RSVP',
  },
};

const PALETTES = [
  { id: 'ivory', name: 'Warm Ivory', bg: '#FCFBF7', ink: '#181522', accent: '#6842D9' },
  { id: 'nocturne', name: 'Deep Violet', bg: '#181522', ink: '#FCFBF7', accent: '#DDF44A' },
  { id: 'citron', name: 'Citron Studio', bg: '#F4F7DE', ink: '#181522', accent: '#39216F' },
];

const IMAGES = [
  { label: 'Conservatory', url: IMG.wedding },
  { label: 'Fragrance', url: IMG.fragrance },
  { label: 'Vinyl', url: IMG.music },
  { label: 'Gallery', url: IMG.summit },
];

export const LiveDemoStudio: React.FC = () => {
  const [style, setStyle] = useState<DemoStyle>('wedding');
  const [title, setTitle] = useState(PRESETS.wedding.title);
  const [date, setDate] = useState(PRESETS.wedding.date);
  const [description, setDescription] = useState(PRESETS.wedding.description);
  const [paletteId, setPaletteId] = useState('ivory');
  const [imageUrl, setImageUrl] = useState(PRESETS.wedding.image);
  const [frameMode, setFrameMode] = useState<'wide' | 'phone'>('wide');

  const switchStyle = (next: DemoStyle) => {
    setStyle(next);
    setTitle(PRESETS[next].title);
    setDate(PRESETS[next].date);
    setDescription(PRESETS[next].description);
    setImageUrl(PRESETS[next].image);
  };

  const palette = PALETTES.find((p) => p.id === paletteId) || PALETTES[0];

  return (
    <section className="py-20 sm:py-24 bg-[#FCFBF7] border-b border-[#181522]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
              <span className="font-mono-tabular px-2 py-0.5 border border-[#181522]/15 text-[#5C5768] text-[11px]">
                07
              </span>
              <span className="text-[#6842D9]">From Details to Experience</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#181522] mt-3 leading-[1.06]">
              You bring the details. Pocket Foyer builds the room.
            </h2>
          </div>
          <p className="text-sm text-[#433F50] max-w-md leading-relaxed">
            Type your title, pick a date, switch aesthetics, and test wide versus mobile composition in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Structured Content Form */}
          <div className="lg:col-span-5 bg-white border border-[#181522]/14 rounded-xl p-5 sm:p-7 flex flex-col justify-between space-y-5 min-w-0">
            <div className="space-y-5">
              <div>
                <div className="text-xs font-semibold text-[#181522] mb-2">1. Switch Microsite Style</div>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(PRESETS) as DemoStyle[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => switchStyle(k)}
                      className={`py-2.5 px-2.5 min-h-[44px] rounded-lg text-xs font-semibold border transition-colors ${
                        style === k
                          ? 'bg-[#6842D9] text-white border-[#6842D9]'
                          : 'bg-[#F3F1EE] text-[#181522] border-transparent hover:border-[#181522]/25'
                      }`}
                    >
                      {PRESETS[k].label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="demo-title" className="block text-xs font-medium text-[#181522] mb-1">
                  2. Name or Title
                </label>
                <input
                  id="demo-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/18 text-base sm:text-sm bg-[#FCFBF7]"
                />
              </div>

              <div>
                <label htmlFor="demo-date" className="block text-xs font-medium text-[#181522] mb-1">
                  3. Date
                </label>
                <input
                  id="demo-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-w-0 max-w-full box-border min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#181522]/18 text-base sm:text-sm bg-[#FCFBF7]"
                />
              </div>

              <div>
                <label htmlFor="demo-desc" className="block text-xs font-medium text-[#181522] mb-1">
                  4. Short Description
                </label>
                <textarea
                  id="demo-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full min-w-0 px-3.5 py-2.5 rounded-lg border border-[#181522]/18 text-base sm:text-sm bg-[#FCFBF7]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-medium text-[#181522] mb-1.5">Theme Colour</span>
                  <div className="flex items-center gap-2">
                    {PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => setPaletteId(pal.id)}
                        title={pal.name}
                        aria-label={`Select ${pal.name} palette`}
                        className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-transform ${
                          paletteId === pal.id ? 'ring-2 ring-[#6842D9] scale-105' : 'border-[#181522]/20'
                        }`}
                        style={{ backgroundColor: pal.bg, color: pal.accent }}
                      >
                        {paletteId === pal.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#181522] mb-1.5">Select Visual</span>
                  <div className="flex items-center gap-2">
                    {IMAGES.map((img) => (
                      <button
                        key={img.label}
                        type="button"
                        onClick={() => setImageUrl(img.url)}
                        title={img.label}
                        aria-label={`Select ${img.label} visual`}
                        className={`w-11 h-11 rounded-lg overflow-hidden border transition-all ${
                          imageUrl === img.url ? 'ring-2 ring-[#6842D9]' : 'opacity-75 hover:opacity-100 border-[#181522]/15'
                        }`}
                      >
                        <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#181522]/10 flex items-center justify-between gap-2">
              <span className="text-xs text-[#5C5768]">Instant composition preview</span>
              <Link
                to="/create"
                className="text-xs font-semibold text-[#6842D9] hover:underline whitespace-nowrap"
              >
                Create full version →
              </Link>
            </div>
          </div>

          {/* Right: Live Microsite Architectural Frame */}
          <div className="lg:col-span-7 bg-[#F3F1EE] foyer-grid-fine border border-[#181522]/14 rounded-xl p-4 sm:p-6 flex flex-col min-w-0 relative">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C5768] mb-3.5 px-1">
              <span className="font-mono-tabular truncate min-w-0">
                pocketfoyer.demo/m/{title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 22) || 'preview'}
              </span>
              <div className="flex items-center gap-1 shrink-0 bg-white border border-[#181522]/12 p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setFrameMode('wide')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                    frameMode === 'wide' ? 'bg-[#181522] text-[#DDF44A]' : 'text-[#5C5768] hover:text-[#181522]'
                  }`}
                >
                  <Monitor className="w-3 h-3" /> Wide
                </button>
                <button
                  type="button"
                  onClick={() => setFrameMode('phone')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                    frameMode === 'phone' ? 'bg-[#181522] text-[#DDF44A]' : 'text-[#5C5768] hover:text-[#181522]'
                  }`}
                >
                  <Smartphone className="w-3 h-3" /> Phone
                </button>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center">
              <div
                className={`relative rounded-xl border border-[#181522]/15 overflow-hidden shadow-lg p-6 sm:p-8 transition-all duration-300 ${
                  frameMode === 'phone'
                    ? 'w-full max-w-[340px] flex flex-col gap-5'
                    : 'w-full grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 items-center'
                }`}
                style={{ backgroundColor: palette.bg, color: palette.ink }}
              >
                <ArchitecturalCornerMarks tone={palette.id === 'nocturne' ? 'light' : 'dark'} />
                <div className={frameMode === 'phone' ? 'space-y-3 relative z-10' : 'sm:col-span-7 space-y-4 relative z-10'}>
                  <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] opacity-75 font-medium">
                    {PRESETS[style].tag}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
                    {title || 'Untitled Experience'}
                  </h3>
                  <p className="text-xs sm:text-sm opacity-85 leading-relaxed">
                    {description || 'Add a short description to introduce your experience.'}
                  </p>
                  {date && (
                    <div className="text-xs font-mono-tabular opacity-80 inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{date}</span>
                    </div>
                  )}
                  <div className="pt-2">
                    <Link
                      to="/create"
                      className="inline-flex items-center px-5 py-2.5 min-h-[42px] rounded-lg text-xs font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: palette.accent,
                        color: palette.accent === '#DDF44A' ? '#181522' : '#FCFBF7',
                      }}
                    >
                      {PRESETS[style].cta}
                    </Link>
                  </div>
                </div>
                <div
                  className={`relative z-10 rounded-lg overflow-hidden border border-black/15 ${
                    frameMode === 'phone' ? 'aspect-[16/10] w-full' : 'sm:col-span-5 aspect-[16/10] sm:aspect-[3/4]'
                  }`}
                >
                  <img
                    src={imageUrl}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
