import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Wrench, ArrowRight } from 'lucide-react';
import { ArchitecturalCornerMarks, FoyerMark } from '../../components/ui/FoyerIcon';

interface LegalPageProps {
  doc: 'privacy' | 'terms' | 'cookies' | 'guidelines';
}

const LEGAL_COPY: Record<LegalPageProps['doc'], { code: string; title: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    code: 'DOC 01 · PRIVACY',
    title: 'Privacy Policy (Illustrative Prototype)',
    sections: [
      {
        heading: '1. Prototype Storage Notice',
        body: 'All data entered in this Pocket Foyer interactive prototype—including demonstration accounts, draft projects, uploaded images, and guest registrations—is stored locally inside your browser (IndexedDB and localStorage) and is never transmitted to an external production server.',
      },
      {
        heading: '2. Demonstration Guest Lists',
        body: 'Public RSVP submissions on /m/* routes update only the local demonstration dataset so evaluators can inspect end-to-end host workflows.',
      },
    ],
  },
  terms: {
    code: 'DOC 02 · TERMS',
    title: 'Terms of Service (Illustrative Prototype)',
    sections: [
      {
        heading: '1. Non-Commercial Evaluation Terms',
        body: 'This document is illustrative placeholder copy prepared for product demonstration. It has not been legally reviewed and does not constitute an enforceable contract.',
      },
      {
        heading: '2. Simulated Billing & Plans',
        body: 'Plan pricing, bank transfer instructions, and payment approvals operate strictly in prototype mode. Do not enter real financial details or real passwords.',
      },
    ],
  },
  cookies: {
    code: 'DOC 03 · STORAGE',
    title: 'Cookie & Local Storage Policy (Illustrative)',
    sections: [
      {
        heading: '1. Session & Persistence',
        body: 'Pocket Foyer uses sessionStorage to remember whether the opening splash choreography has played during your current visit, and IndexedDB to preserve your projects and template edits across reloads.',
      },
    ],
  },
  guidelines: {
    code: 'DOC 04 · COMMUNITY',
    title: 'Community Guidelines (Illustrative)',
    sections: [
      {
        heading: '1. Welcoming Digital Spaces',
        body: 'Microsites published through Pocket Foyer are designed for authentic celebrations, lawful business showcases, artistic releases, and respectful community gatherings.',
      },
    ],
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({ doc }) => {
  const data = LEGAL_COPY[doc];
  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#181522]/12 pb-3">
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#5C5768]">
            {data.code}
          </span>
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#6842D9]">
            ILLUSTRATIVE FOLIO
          </span>
        </div>
        <div className="p-4 rounded-xl bg-[#F0EBFF] border border-[#6842D9]/20 text-[#39216F] text-xs font-medium">
          Illustrative Legal Copy: This page is demonstration content only and has not been legally reviewed.
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181522]">{data.title}</h1>
        <div className="bg-white border border-[#181522]/12 rounded-2xl divide-y divide-[#181522]/10 overflow-hidden shadow-xs">
          {data.sections.map((s) => (
            <section key={s.heading} className="p-6 sm:p-7">
              <h2 className="font-display text-lg font-semibold text-[#181522]">{s.heading}</h2>
              <p className="text-sm text-[#4A4656] mt-2 leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const [doorOpen, setDoorOpen] = useState(false);

  return (
    <div className="min-h-[75vh] foyer-ambient-dark foyer-grid-dark text-[#FCFBF7] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="max-w-xl w-full text-center space-y-6 relative border border-white/12 rounded-3xl bg-[#181522]/80 backdrop-blur-sm p-8 sm:p-12">
        <ArchitecturalCornerMarks tone="light" />
        <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#DDF44A]">
          THRESHOLD · 404
        </p>
        <button
          type="button"
          onClick={() => setDoorOpen((d) => !d)}
          className="mx-auto w-36 h-48 rounded-t-full border-2 border-[#DDF44A] bg-[#251E38] relative overflow-hidden flex flex-col items-center justify-center gap-2 transition-transform duration-200 hover:scale-[1.03] cursor-pointer"
        >
          <div
            className={`absolute inset-y-0 left-0 w-1/2 bg-[#39216F] border-r border-[#DDF44A]/40 transition-transform duration-300 ${
              doorOpen ? '-translate-x-full' : 'translate-x-0'
            }`}
          />
          <div
            className={`absolute inset-y-0 right-0 w-1/2 bg-[#39216F] border-l border-[#DDF44A]/40 transition-transform duration-300 ${
              doorOpen ? 'translate-x-full' : 'translate-x-0'
            }`}
          />
          <FoyerMark className="w-9 h-9 relative z-10" tone="light" />
          <span className="font-mono-tabular text-xs text-[#DDF44A] relative z-10">
            {doorOpen ? '404 · Try Home' : 'Tap Threshold'}
          </span>
        </button>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight">
          404 — This foyer door leads nowhere.
        </h1>
        <p className="text-sm text-[#FCFBF7]/75 max-w-md mx-auto leading-relaxed">
          The link you followed may have moved or been archived. Step back to the homepage or explore our curated templates.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#DDF44A] hover:bg-[#EBFF68] text-[#181522] text-sm font-semibold transition-colors"
          >
            Return Home
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/templates"
            className="px-5 py-2.5 rounded-xl border border-white/20 hover:border-white/40 text-sm font-semibold transition-colors"
          >
            Explore Templates
          </Link>
        </div>
      </div>
    </div>
  );
};

export const SystemStatusPage: React.FC<{ mode: 'error' | 'maintenance' }> = ({ mode }) => {
  const isError = mode === 'error';
  return (
    <div className="min-h-[70vh] bg-[#FCFBF7] foyer-grid-fine flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white border border-[#181522]/12 rounded-2xl p-8 sm:p-10 space-y-4 relative shadow-xs">
        <ArchitecturalCornerMarks tone="dark" />
        <div className="w-12 h-12 rounded-xl bg-[#F0EBFF] border border-[#6842D9]/20 text-[#6842D9] flex items-center justify-center mx-auto">
          {isError ? <AlertTriangle className="w-6 h-6" /> : <Wrench className="w-6 h-6" />}
        </div>
        <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#5C5768]">
          {isError ? 'SYSTEM · NOTICE' : 'STUDIO · MAINTENANCE'}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181522]">
          {isError ? 'Something interrupted this view' : 'Scheduled Studio Maintenance'}
        </h1>
        <p className="text-sm text-[#4A4656] leading-relaxed">
          {isError
            ? 'A demonstration error state was triggered. Reload or return to your workspace safely.'
            : 'Pocket Foyer is undergoing a brief scheduled upgrade. Please check back shortly.'}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6842D9] hover:bg-[#5734C2] text-white text-sm font-semibold transition-colors"
        >
          Return to Homepage
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
