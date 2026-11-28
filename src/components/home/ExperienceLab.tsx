import React, { useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Gift, MailOpen, Move, RotateCw, Sparkles } from 'lucide-react';
import { IMG } from '../../data/seedData';
import { ArchitecturalCornerMarks } from '../ui/FoyerIcon';

export const ExperienceLab: React.FC = () => {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [productAngle, setProductAngle] = useState(14);
  const [scratchedTiles, setScratchedTiles] = useState<boolean[]>(() => Array(9).fill(false));
  const [photoFlipped, setPhotoFlipped] = useState(false);
  const [zinePage, setZinePage] = useState(0);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [kineticActive, setKineticActive] = useState(false);

  // Draggable object state inside bounded stage
  const dragStageRef = useRef<HTMLDivElement>(null);
  const movedRef = useRef(false);
  const [dragPos, setDragPos] = useState({ x: 36, y: 24 });
  const [dragging, setDragging] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStageRef.current) return;
    movedRef.current = true;
    const rect = dragStageRef.current.getBoundingClientRect();
    const x = Math.max(8, Math.min(Math.max(8, rect.width - 96), e.clientX - rect.left - 44));
    const y = Math.max(8, Math.min(Math.max(8, rect.height - 48), e.clientY - rect.top - 22));
    setDragPos({ x, y });
  };

  const nudgeSticker = () => {
    if (movedRef.current || !dragStageRef.current) return;
    const rect = dragStageRef.current.getBoundingClientRect();
    const maxX = Math.max(16, rect.width - 96);
    const maxY = Math.max(12, rect.height - 48);
    setDragPos((prev) => ({
      x: prev.x > maxX * 0.5 ? 16 : Math.round(maxX * 0.72),
      y: prev.y > maxY * 0.5 ? 12 : Math.round(maxY * 0.65),
    }));
  };

  const scratchedCount = scratchedTiles.filter(Boolean).length;
  const scratchFullyRevealed = scratchedCount >= 6;

  const scratchTile = (idx: number) => {
    setScratchedTiles((prev) => {
      if (prev[idx]) return prev;
      const next = [...prev];
      next[idx] = true;
      return next;
    });
  };

  const zinePages = [
    { spread: '01 / 03', title: 'Harmattan Linen', caption: 'Hand-loomed ecru tailoring in warm limestone light.' },
    { spread: '02 / 03', title: 'Sculpted Silhouettes', caption: 'Cutaway architectural seams & natural raffia.' },
    { spread: '03 / 03', title: 'Private Showroom', caption: 'Book a fitting directly inside the microsite.' },
  ];

  return (
    <section className="bg-[#181522] foyer-ambient-dark text-[#FCFBF7] py-20 sm:py-24 border-y border-white/12 relative overflow-hidden">
      <div className="absolute inset-0 foyer-grid-dark opacity-45 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-white/12">
          <div>
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]">
              <span className="font-mono-tabular px-2 py-0.5 border border-white/20 text-[#FCFBF7]/70 text-[11px]">
                05
              </span>
              <span className="text-[#DDF44A]">The Experience Lab</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight mt-3 max-w-2xl leading-[1.06]">
              Tactile web mechanics built into every template.
            </h2>
          </div>
          <p className="text-sm text-[#FCFBF7]/80 max-w-md leading-relaxed">
            Every Pocket Foyer room carries physical-feeling interactions—engineered for mobile touch and desktop pointers. Unseal, rotate, scratch, flip, and drag below.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. 3D Envelope Flap + Wax Seal */}
          <div className="bg-[#231D34]/90 border border-white/15 rounded-xl p-5 flex flex-col justify-between min-h-[264px] relative">
            <div className="flex items-center justify-between text-xs text-[#FCFBF7]/80">
              <span className="font-mono-tabular text-[11px]">01 · Invitation Envelope</span>
              <MailOpen className="w-4 h-4 text-[#DDF44A]" />
            </div>
            <div className="my-4 relative h-32 rounded-lg bg-[#FCFBF7] text-[#181522] p-4 flex flex-col justify-center items-center text-center overflow-hidden border border-white/20">
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#6842D9] font-semibold">
                Save The Date
              </div>
              <div className="font-display text-lg font-semibold mt-0.5">Chidi & Sade</div>
              <div className="text-[11px] text-[#5C5768]">April 24, 2027 · Ikoyi</div>

              {/* Sliding Flap + Wax Seal */}
              <div
                className={`absolute inset-0 bg-[#6842D9] text-white flex flex-col items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  envelopeOpen ? '-translate-y-full' : 'translate-y-0'
                }`}
              >
                <div
                  className="w-full h-1/2 bg-[#5633C4] border-b border-white/20"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
                />
                <span className="w-7 h-7 -mt-3.5 rounded-full bg-[#DDF44A] text-[#181522] font-display text-[11px] font-bold flex items-center justify-center shadow-md border border-[#181522]/20">
                  PF
                </span>
                <span className="text-[11px] font-medium mt-1.5 text-white/90">Sealed Invitation</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEnvelopeOpen((v) => !v)}
              className="w-full py-2.5 min-h-[44px] rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#CEE635] transition-colors"
            >
              {envelopeOpen ? 'Seal Envelope' : 'Break Seal & Open'}
            </button>
          </div>

          {/* 2. Product Perspective + Dynamic Specular Light */}
          <div className="bg-[#231D34]/90 border border-white/15 rounded-xl p-5 flex flex-col justify-between min-h-[264px]">
            <div className="flex items-center justify-between text-xs text-[#FCFBF7]/80">
              <span className="font-mono-tabular text-[11px]">02 · Product Perspective</span>
              <RotateCw className="w-4 h-4 text-[#DDF44A]" />
            </div>
            <div className="my-3 h-36 rounded-lg overflow-hidden bg-[#181522] border border-white/15 relative">
              <img
                src={IMG.fragrance}
                alt="Rotatable fragrance bottle"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-150"
                style={{ transform: `perspective(650px) rotateY(${productAngle}deg) scale(1.1)` }}
              />
              {/* Specular light sweep tracking angle */}
              <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                style={{
                  background: `linear-gradient(${90 + productAngle * 2}deg, transparent 25%, rgba(221,244,74,0.18) 50%, transparent 75%)`,
                }}
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-[#FCFBF7]/80 font-mono-tabular">
                <span>Optical Tilt</span>
                <span className="text-[#DDF44A]">{productAngle > 0 ? `+${productAngle}°` : `${productAngle}°`}</span>
              </div>
              <input
                type="range"
                min={-30}
                max={30}
                value={productAngle}
                aria-label="Rotate fragrance preview"
                onChange={(e) => setProductAngle(Number(e.target.value))}
                className="w-full h-8 accent-[#DDF44A] cursor-pointer"
              />
            </div>
          </div>

          {/* 3. Multi-Cell Foil Scratch Reveal */}
          <div className="bg-[#231D34]/90 border border-white/15 rounded-xl p-5 flex flex-col justify-between min-h-[264px]">
            <div className="flex items-center justify-between text-xs text-[#FCFBF7]/80">
              <span className="font-mono-tabular text-[11px]">03 · Scratch Foil</span>
              <Sparkles className="w-4 h-4 text-[#DDF44A]" />
            </div>
            <div className="my-4 relative h-36 rounded-lg bg-[#FCFBF7] text-[#181522] p-4 flex flex-col items-center justify-center text-center overflow-hidden border border-white/20">
              <div className="text-[11px] font-semibold text-[#6842D9] uppercase tracking-wider">
                Surprise Unlocked
              </div>
              <div className="font-display text-base font-semibold mt-1 leading-snug">
                2 Nights in Zanzibar · May 14
              </div>
              {!scratchFullyRevealed && (
                <div
                  className="absolute inset-0 grid grid-cols-3 grid-rows-3 touch-none select-none"
                  aria-label="Scratch off foil cells"
                  onTouchMove={(e) => {
                    const t = e.touches[0];
                    if (!t) return;
                    const el = document.elementFromPoint(t.clientX, t.clientY)?.closest('[data-scratch-idx]');
                    const raw = el?.getAttribute('data-scratch-idx');
                    if (raw !== null && raw !== undefined) {
                      scratchTile(Number(raw));
                    }
                  }}
                >
                  {scratchedTiles.map((cleared, idx) => (
                    <button
                      key={idx}
                      type="button"
                      data-scratch-idx={idx}
                      onClick={() => scratchTile(idx)}
                      onMouseEnter={(e) => {
                        if (e.buttons === 1) scratchTile(idx);
                      }}
                      aria-label={`Scratch foil tile ${idx + 1}`}
                      className={`border border-[#181522]/10 transition-all duration-200 ${
                        cleared
                          ? 'opacity-0 scale-75 pointer-events-none'
                          : 'bg-[#DDF44A] hover:bg-[#CEE635]'
                      }`}
                    />
                  ))}
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-[#181522] bg-[#DDF44A]/90 px-2.5 py-0.5 w-fit h-fit m-auto rounded">
                    Tap or swipe ({6 - scratchedCount} left)
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                setScratchedTiles(
                  scratchFullyRevealed ? Array(9).fill(false) : Array(9).fill(true)
                )
              }
              className="w-full py-2.5 min-h-[44px] rounded-lg border border-white/25 text-xs font-medium hover:bg-white/10 transition-colors"
            >
              {scratchFullyRevealed ? 'Reset Foil Layer' : 'Reveal Immediately'}
            </button>
          </div>

          {/* 4. True CSS 3D Flippable Photograph */}
          <div className="bg-[#231D34]/90 border border-white/15 rounded-xl p-5 flex flex-col justify-between min-h-[264px]">
            <div className="flex items-center justify-between text-xs text-[#FCFBF7]/80">
              <span className="font-mono-tabular text-[11px]">04 · 3D Memory Card</span>
              <span className="text-[#DDF44A] font-mono-tabular text-[11px]">
                {photoFlipped ? 'Verso' : 'Recto'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPhotoFlipped((f) => !f)}
              className="my-3 h-32 w-full perspective-1000 text-left group"
              aria-label="Flip memory card"
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] preserve-3d ${
                  photoFlipped ? 'rotate-y-180' : ''
                }`}
              >
                <div className="absolute inset-0 backface-hidden rounded-lg overflow-hidden border border-white/20">
                  <img
                    src={IMG.birthday}
                    alt="Celebration dinner"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-lg bg-[#FCFBF7] text-[#181522] p-4 flex flex-col justify-between border border-white/20">
                  <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[#6842D9]">
                    <span>WESTLANDS ROOFTOP</span>
                    <span>19.03.27</span>
                  </div>
                  <p className="text-xs leading-snug text-[#181522]">
                    “Every milestone deserves a table full of laughter and warm light.”
                  </p>
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPhotoFlipped((f) => !f)}
              className="w-full py-2.5 min-h-[44px] rounded-lg border border-white/25 text-xs font-medium hover:bg-white/10 transition-colors"
            >
              Flip Photograph
            </button>
          </div>

          {/* 5. Digital Magazine Spread with Spine Crease */}
          <div className="bg-[#231D34]/90 border border-white/15 rounded-xl p-5 flex flex-col justify-between min-h-[264px]">
            <div className="flex items-center justify-between text-xs text-[#FCFBF7]/80">
              <span className="font-mono-tabular text-[11px]">05 · Digital Zine</span>
              <BookOpen className="w-4 h-4 text-[#DDF44A]" />
            </div>
            <div className="my-3 h-36 rounded-lg bg-[#FCFBF7] text-[#181522] p-4 flex flex-col justify-between relative overflow-hidden border border-white/20">
              {/* Architectural spine shadow */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#181522]/12 to-transparent" />
              <div className="text-[10px] font-mono-tabular text-[#6842D9] flex items-center justify-between pl-1">
                <span>SPREAD {zinePages[zinePage].spread}</span>
                <span className="text-[#5C5768]">FOLIO</span>
              </div>
              <div className="pl-1">
                <div className="font-display font-semibold text-base">{zinePages[zinePage].title}</div>
                <p className="text-[11px] text-[#433F50] mt-0.5 line-clamp-2">
                  {zinePages[zinePage].caption}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setZinePage((p) => (p - 1 + zinePages.length) % zinePages.length)}
                className="flex-1 py-2.5 min-h-[44px] rounded-lg border border-white/25 text-xs flex items-center justify-center gap-1 hover:bg-white/10 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                type="button"
                onClick={() => setZinePage((p) => (p + 1) % zinePages.length)}
                className="flex-1 py-2.5 min-h-[44px] rounded-lg border border-white/25 text-xs flex items-center justify-center gap-1 hover:bg-white/10 transition-colors"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 6. Draggable Pass with Live Blueprint Coordinates */}
          <div className="bg-[#231D34]/90 border border-white/15 rounded-xl p-5 flex flex-col justify-between min-h-[264px]">
            <div className="flex items-center justify-between text-xs text-[#FCFBF7]/80">
              <span className="font-mono-tabular text-[11px]">06 · Draggable Pass</span>
              <Move className="w-4 h-4 text-[#DDF44A]" />
            </div>
            <div
              ref={dragStageRef}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
              onPointerLeave={() => setDragging(false)}
              className="my-3 h-36 rounded-lg bg-[#181522] foyer-grid-dark border border-white/15 relative overflow-hidden touch-none select-none"
            >
              <ArchitecturalCornerMarks tone="light" />
              <span className="absolute bottom-2 left-3 text-[10px] font-mono-tabular text-white/75">
                X:{Math.round(dragPos.x)} Y:{Math.round(dragPos.y)}
              </span>
              <button
                type="button"
                onPointerDown={(e) => {
                  movedRef.current = false;
                  setDragging(true);
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // ignore if unsupported
                  }
                }}
                onPointerUp={(e) => {
                  setDragging(false);
                  try {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                }}
                onClick={nudgeSticker}
                style={{ transform: `translate(${dragPos.x}px, ${dragPos.y}px)` }}
                className="px-3.5 py-2 min-h-[40px] rounded-md bg-[#DDF44A] text-[#181522] text-xs font-semibold shadow-lg cursor-grab active:cursor-grabbing"
              >
                VIP Pass
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDragPos({ x: 24, y: 20 })}
              className="w-full py-2.5 min-h-[44px] rounded-lg border border-white/25 text-xs font-medium hover:bg-white/10 transition-colors"
            >
              Reset Coordinates
            </button>
          </div>

          {/* 7. Split Architectural Shutter Surprise Aperture */}
          <div className="bg-[#231D34]/90 border border-white/15 rounded-xl p-5 flex flex-col justify-between min-h-[264px]">
            <div className="flex items-center justify-between text-xs text-[#FCFBF7]/80">
              <span className="font-mono-tabular text-[11px]">07 · Split Aperture</span>
              <Gift className="w-4 h-4 text-[#DDF44A]" />
            </div>
            <div className="my-3 h-36 rounded-lg bg-[#181522] border border-white/20 flex items-center justify-center p-4 text-center relative overflow-hidden">
              <div className="relative z-0">
                <div className="text-[10px] font-mono-tabular uppercase tracking-[0.18em] text-[#DDF44A]">
                  Private Release Code
                </div>
                <div className="font-display text-lg font-semibold mt-1 text-white">
                  FOYER27
                </div>
              </div>
              {/* Left & Right Sliding Architectural Doors */}
              <div
                className={`absolute inset-y-0 left-0 w-1/2 bg-[#6842D9] border-r border-white/20 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-end pr-2 ${
                  surpriseOpen ? '-translate-x-full' : 'translate-x-0'
                }`}
              >
                <span className="text-[10px] font-mono-tabular text-white/85">LOCK</span>
              </div>
              <div
                className={`absolute inset-y-0 right-0 w-1/2 bg-[#39216F] border-l border-white/20 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-start pl-2 ${
                  surpriseOpen ? 'translate-x-full' : 'translate-x-0'
                }`}
              >
                <span className="text-[10px] font-mono-tabular text-[#DDF44A]">ED.01</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSurpriseOpen((s) => !s)}
              className="w-full py-2.5 min-h-[44px] rounded-lg bg-[#6842D9] text-white text-xs font-semibold hover:bg-[#5633C4] transition-colors"
            >
              {surpriseOpen ? 'Close Aperture' : 'Part Doors'}
            </button>
          </div>

          {/* 8. Layered Kinetic Typography */}
          <div className="bg-[#231D34]/90 border border-white/15 rounded-xl p-5 flex flex-col justify-between min-h-[264px]">
            <div className="flex items-center justify-between text-xs text-[#FCFBF7]/80">
              <span className="font-mono-tabular text-[11px]">08 · Kinetic Type</span>
              <span className="text-[11px] font-mono-tabular text-[#DDF44A]">Hover / Tap</span>
            </div>
            <button
              type="button"
              onClick={() => setKineticActive((k) => !k)}
              onMouseEnter={() => setKineticActive(true)}
              onMouseLeave={() => setKineticActive(false)}
              className="my-3 h-36 rounded-lg bg-[#FCFBF7] text-[#181522] p-4 flex items-center justify-center overflow-hidden relative border border-white/20"
            >
              <span
                className="font-display text-2xl font-semibold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] relative z-10"
                style={{
                  letterSpacing: kineticActive ? '0.16em' : '-0.03em',
                  transform: kineticActive ? 'skewX(-10deg) scale(1.06)' : 'none',
                  color: kineticActive ? '#6842D9' : '#181522',
                }}
              >
                ONE LINK
              </span>
              <span
                aria-hidden="true"
                className="font-display text-2xl font-semibold absolute transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
                style={{
                  letterSpacing: kineticActive ? '0.16em' : '-0.03em',
                  transform: kineticActive ? 'translate(4px, 4px) skewX(-10deg) scale(1.06)' : 'translate(0, 0)',
                  color: '#DDF44A',
                  opacity: kineticActive ? 0.9 : 0,
                }}
              >
                ONE LINK
              </span>
            </button>
            <button
              type="button"
              onClick={() => setKineticActive((k) => !k)}
              className="w-full py-2.5 min-h-[44px] rounded-lg border border-white/25 text-xs font-medium hover:bg-white/10 transition-colors"
            >
              {kineticActive ? 'Settle Type' : 'Animate Type'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
