import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Monitor, RotateCcw, Smartphone, Tablet } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { TemplateMicrositeRenderer } from '../../components/templates/TemplateMicrositeRenderer';

export const TemplatePreviewPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { state, currentUser, toggleSaveTemplate, setPendingTemplateId } = usePlatform();

  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [restartKey, setRestartKey] = useState(0);

  const template = state.templates.find((t) => t.slug === slug || t.id === slug);

  if (!template) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#FCFBF7]">
        <h1 className="font-display text-2xl font-semibold">Template preview unavailable</h1>
        <Link to="/templates" className="mt-4 text-sm font-semibold text-[#6842D9] hover:underline">
          Return to Templates
        </Link>
      </div>
    );
  }

  const saved = currentUser?.savedTemplateIds.includes(template.id) ?? false;

  const handleUse = () => {
    if (!currentUser) {
      setPendingTemplateId(template.id);
      navigate('/auth/sign-in?redirect=' + encodeURIComponent(`/create?template=${template.id}`));
      return;
    }
    navigate(`/create?template=${template.id}`);
  };

  const frameWidth =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[780px]' : 'max-w-full';

  return (
    <div className="min-h-[100dvh] bg-[#181522] flex flex-col">
      {/* Minimal Preview Toolbar */}
      <header className="sticky top-0 z-40 h-14 px-3 sm:px-6 bg-[#181522] text-[#FCFBF7] border-b border-white/10 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            to={`/templates/${template.slug}`}
            className="px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg border border-white/15 text-xs font-medium hover:bg-white/10 transition-colors inline-flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Exit</span>
          </Link>
          <span className="font-display text-xs sm:text-sm font-semibold truncate">{template.name}</span>
        </div>

        <div className="hidden sm:flex items-center gap-1 bg-white/10 p-1 rounded-lg shrink-0">
          {(
            [
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ] as const
          ).map((vp) => {
            const Icon = vp.icon;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => setViewport(vp.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  viewport === vp.id ? 'bg-[#DDF44A] text-[#181522]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{vp.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRestartKey((k) => k + 1)}
            aria-label="Restart interactive preview"
            className="px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg border border-white/15 text-xs font-medium hover:bg-white/10 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Restart</span>
          </button>
          <button
            type="button"
            onClick={() => toggleSaveTemplate(template.id)}
            aria-label="Save template"
            className={`w-9 h-9 rounded-lg border flex items-center justify-center ${
              saved ? 'bg-[#6842D9] border-[#6842D9] text-white' : 'border-white/15 text-white/80'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleUse}
            className="px-3 sm:px-4 py-1.5 min-h-[36px] rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#c8df32] transition-colors whitespace-nowrap"
          >
            <span className="sm:hidden">Use</span>
            <span className="hidden sm:inline">Use This Template</span>
          </button>
        </div>
      </header>

      {/* Isolated Preview Container */}
      <div className="flex-1 p-0 sm:p-6 flex justify-center overflow-auto">
        <div className={`w-full ${frameWidth} bg-white sm:rounded-2xl overflow-hidden shadow-2xl transition-all duration-200`}>
          <TemplateMicrositeRenderer
            template={template}
            content={template.defaultContent}
            introEnabled={template.personalisation.supportsIntroSequence}
            restartKey={restartKey}
            previewMode
          />
        </div>
      </div>
    </div>
  );
};
