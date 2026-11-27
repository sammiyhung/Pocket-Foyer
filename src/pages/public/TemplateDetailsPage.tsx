import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Check, Eye, Monitor, Smartphone, Sparkles } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { TemplateMicrositeRenderer } from '../../components/templates/TemplateMicrositeRenderer';
import { SafeImage } from '../../components/ui/SafeImage';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';

export const TemplateDetailsPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { state, currentUser, toggleSaveTemplate, recordTemplateView, setPendingTemplateId } = usePlatform();
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const template = state.templates.find((t) => t.slug === slug || t.id === slug);

  useEffect(() => {
    if (template) {
      recordTemplateView(template.id);
    }
  }, [template?.id, recordTemplateView]);

  if (!template) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold">Template not found</h1>
        <p className="text-sm text-[#5C5768] mt-2">This template record may have been archived or moved.</p>
        <Link to="/templates" className="mt-6 inline-block px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold">
          Back to Template Library
        </Link>
      </div>
    );
  }

  const saved = currentUser?.savedTemplateIds.includes(template.id) ?? false;
  const related = state.templates
    .filter((t) => t.status === 'published' && t.id !== template.id && (t.category === template.category || t.style === template.style))
    .slice(0, 3);

  const handleUseTemplate = () => {
    if (!currentUser) {
      setPendingTemplateId(template.id);
      navigate('/auth/sign-in?redirect=' + encodeURIComponent(`/create?template=${template.id}`));
      return;
    }
    navigate(`/create?template=${template.id}`);
  };

  return (
    <div className="bg-[#FCFBF7] foyer-grid-fine min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#181522]/12">
          <Link
            to="/templates"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C5768] hover:text-[#181522] min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Specimen Library
          </Link>
          <div className="font-mono-tabular text-[11px] text-[#5C5768]">
            SPECIMEN · {template.slug.toUpperCase()}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Interactive Specimen Stage */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#181522] rounded-xl p-3 sm:p-5 border border-[#181522] relative">
              <ArchitecturalCornerMarks tone="light" />
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/12 relative z-10">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setViewport('desktop')}
                    className={`px-3 py-2 min-h-[38px] rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                      viewport === 'desktop' ? 'bg-[#DDF44A] text-[#181522]' : 'bg-white/10 text-white hover:bg-white/15'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport('mobile')}
                    className={`px-3 py-2 min-h-[38px] rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                      viewport === 'mobile' ? 'bg-[#DDF44A] text-[#181522]' : 'bg-white/10 text-white hover:bg-white/15'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Mobile
                  </button>
                </div>
                <Link
                  to={`/templates/${template.slug}/preview`}
                  className="text-xs font-semibold text-[#DDF44A] hover:underline inline-flex items-center gap-1 min-h-[36px]"
                >
                  <Eye className="w-3.5 h-3.5" /> Fullscreen Preview
                </Link>
              </div>

              <div className="bg-[#231D34] rounded-lg p-2 sm:p-4 flex justify-center overflow-hidden relative z-10">
                <div
                  className={`bg-white rounded-lg overflow-hidden border border-white/15 shadow-2xl transition-all max-h-[640px] overflow-y-auto pf-scroll ${
                    viewport === 'mobile' ? 'max-w-[360px] w-full' : 'w-full'
                  }`}
                >
                  <TemplateMicrositeRenderer
                    template={template}
                    content={template.defaultContent}
                    introEnabled={false}
                    previewMode
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Architectural Specification Dossier */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#181522]/15 rounded-xl p-6 sm:p-8 space-y-5 relative">
              <ArchitecturalCornerMarks />
              <div className="relative z-10">
                <div className="flex items-center justify-between text-xs text-[#5C5768]">
                  <span>{template.category} · {template.style}</span>
                  <span className="font-mono-tabular font-semibold uppercase text-[#6842D9]">{template.plan} Plan</span>
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#181522] mt-2 leading-tight">
                  {template.name}
                </h1>
                <p className="text-sm text-[#433F50] mt-2.5 leading-relaxed">{template.description}</p>
              </div>

              {!template.fullInteractiveDemo && (
                <div className="p-3.5 rounded-lg bg-[#F0EBFF] border border-[#6842D9]/20 text-[#39216F] text-xs leading-relaxed">
                  Catalog Preview Mode: Uses our interactive editorial template layout with tailored schema fields for {template.category}.
                </div>
              )}

              <div className="space-y-2.5 pt-2 relative z-10">
                <button
                  type="button"
                  onClick={handleUseTemplate}
                  className="w-full py-3.5 px-5 min-h-[44px] rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#DDF44A]" />
                  <span>Use This Template</span>
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to={`/templates/${template.slug}/preview`}
                    className="py-2.5 px-4 min-h-[42px] rounded-lg border border-[#181522]/18 text-xs font-semibold text-center hover:bg-[#F3F1EE] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" /> Live Preview
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleSaveTemplate(template.id)}
                    className={`py-2.5 px-4 min-h-[42px] rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      saved
                        ? 'bg-[#181522] text-[#DDF44A] border-[#181522]'
                        : 'border-[#181522]/18 text-[#181522] hover:bg-[#F3F1EE]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{saved ? 'Saved' : 'Save Template'}</span>
                  </button>
                </div>
              </div>

              <div className="pt-5 border-t border-[#181522]/12">
                <h2 className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#5C5768] mb-3">
                  Interactive Capabilities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#181522]">
                  {template.features.map((feat) => (
                    <div key={feat} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#6842D9] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-[#181522]/12">
                <h2 className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#5C5768] mb-2">
                  Editable Content Fields ({template.contentSchema.length})
                </h2>
                <p className="text-xs text-[#433F50] leading-relaxed">
                  {template.contentSchema.map((f) => f.label).join(' · ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Specimens */}
        {related.length > 0 && (
          <section className="mt-14 sm:mt-16 pt-10 sm:pt-12 border-t border-[#181522]/12">
            <h2 className="font-display text-2xl font-semibold mb-6">Related Specimens</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/templates/${rel.slug}`}
                  className="bg-white border border-[#181522]/14 rounded-xl overflow-hidden hover:border-[#6842D9] transition-colors foyer-card-interactive"
                >
                  <div className="aspect-[16/10] bg-[#F3F1EE]">
                    <SafeImage src={rel.coverImage} alt={rel.name} />
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] text-[#5C5768]">
                      {rel.category} · <span className="font-mono-tabular uppercase text-[#6842D9]">{rel.plan}</span>
                    </div>
                    <div className="font-display text-lg font-semibold mt-0.5">{rel.name}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
