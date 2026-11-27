import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { IMG } from '../../data/seedData';
import { usePlatform } from '../../context/PlatformContext';

const SPLASH_SESSION_KEY = 'pocket_foyer_splash_played_v1';

export const SplashIntro: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { reducedMotion } = usePlatform();
  const [stage, setStage] = useState<'frame' | 'planes' | 'reveal' | 'exit'>('frame');
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.sessionStorage.getItem(SPLASH_SESSION_KEY);
  });

  const finishSplash = () => {
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setVisible(false);
    onComplete();
  };

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }
    if (reducedMotion) {
      const t = window.setTimeout(finishSplash, 300);
      return () => window.clearTimeout(t);
    }

    const t1 = window.setTimeout(() => setStage('planes'), 400);
    const t2 = window.setTimeout(() => setStage('reveal'), 1050);
    const t3 = window.setTimeout(() => setStage('exit'), 2000);
    const t4 = window.setTimeout(finishSplash, 2500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [visible, reducedMotion]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: stage === 'exit' ? 0 : 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 h-[100dvh] z-[100] bg-[#181522] foyer-ambient-dark text-[#FCFBF7] flex flex-col items-center justify-center overflow-hidden p-4 sm:p-6"
        aria-label="Pocket Foyer Opening Sequence"
      >
        <div className="absolute inset-0 foyer-grid-dark opacity-70 pointer-events-none" />

        {/* Architectural top folio bar */}
        <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-8 sm:right-8 z-20 flex items-center justify-between">
          <span className="font-mono-tabular text-[11px] tracking-[0.18em] uppercase text-[#FCFBF7]/60">
            Digital Threshold Studio
          </span>
          <button
            type="button"
            onClick={finishSplash}
            className="px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-white/25 bg-[#181522]/70 text-[#FCFBF7] hover:bg-[#DDF44A] hover:text-[#181522] hover:border-[#DDF44A] transition-colors"
          >
            Skip Intro
          </button>
        </div>

        {/* Central Architectural Threshold Stage */}
        <div className="relative w-full max-w-2xl aspect-[4/3] sm:aspect-[16/9] flex items-center justify-center">
          {/* Fine Architectural Frame with Corner Registration Ticks */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-2 sm:inset-5 border border-white/20"
          >
            <span className="absolute -top-px -left-px w-3 h-3 border-t-2 border-l-2 border-[#DDF44A]" />
            <span className="absolute -top-px -right-px w-3 h-3 border-t-2 border-r-2 border-[#DDF44A]" />
            <span className="absolute -bottom-px -left-px w-3 h-3 border-b-2 border-l-2 border-[#DDF44A]" />
            <span className="absolute -bottom-px -right-px w-3 h-3 border-b-2 border-r-2 border-[#DDF44A]" />
          </motion.div>

          {/* Violet & Citron Architectural Sliding Doors */}
          <motion.div
            initial={{ x: '-25%', opacity: 0 }}
            animate={{
              x: stage === 'frame' ? '-25%' : stage === 'planes' ? '0%' : '-72%',
              opacity: stage === 'frame' ? 0 : 0.96,
            }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-5 sm:left-9 top-6 sm:top-9 bottom-6 sm:bottom-9 w-[36%] bg-[#6842D9] border border-white/15"
          />
          <motion.div
            initial={{ x: '25%', opacity: 0 }}
            animate={{
              x: stage === 'frame' ? '25%' : stage === 'planes' ? '0%' : '72%',
              opacity: stage === 'frame' ? 0 : 0.96,
            }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-5 sm:right-9 top-6 sm:top-9 bottom-6 sm:bottom-9 w-[32%] bg-[#DDF44A]"
          />

          {/* Layered Miniature Experience Windows Revealed Inside */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{
              opacity: stage === 'reveal' || stage === 'exit' ? 1 : 0,
              scale: stage === 'reveal' || stage === 'exit' ? 1 : 0.94,
            }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 grid grid-cols-4 gap-2 sm:gap-3.5 w-[86%] sm:w-[78%] items-center"
          >
            {[
              { src: IMG.wedding, label: '01 · Vows' },
              { src: IMG.fragrance, label: '02 · Launch' },
              { src: IMG.music, label: '03 · Vinyl' },
              { src: IMG.summit, label: '04 · Forum' },
            ].map((item, i) => (
              <div
                key={item.label}
                className="aspect-[3/4] overflow-hidden border border-white/25 bg-[#251E38] shadow-2xl relative"
                style={{ transform: `translateY(${i % 2 === 0 ? '-8px' : '8px'})` }}
              >
                <img src={item.src} alt="" className="w-full h-full object-cover opacity-90" />
                <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-[#181522]/90 to-transparent">
                  <span className="font-mono-tabular text-[9px] sm:text-[10px] text-[#DDF44A] block truncate">
                    {item.label}
                  </span>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Wordmark Typographic Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: stage === 'reveal' || stage === 'exit' ? 1 : 0.3,
            y: stage === 'reveal' || stage === 'exit' ? 0 : 12,
          }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 text-center relative z-10"
        >
          <div className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#FCFBF7]">
            Pocket Foyer
          </div>
          <p className="text-xs sm:text-sm text-[#DDF44A] mt-1.5 tracking-wide">
            One link. A world of experiences.
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
