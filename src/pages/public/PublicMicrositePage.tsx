import React, { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import { TemplateMicrositeRenderer } from '../../components/templates/TemplateMicrositeRenderer';
import { FoyerMark } from '../../components/ui/FoyerIcon';

export const PublicMicrositePage: React.FC = () => {
  const { slug } = useParams();
  const { state, currentUser, incrementProjectView, submitPublicRegistration, pushToast } = usePlatform();
  const countedRef = useRef<string | null>(null);

  const rawProject = state.projects.find((p) => p.slug === slug && p.status !== 'archived');
  const isOwnerOrAdmin =
    Boolean(rawProject && currentUser) &&
    (rawProject?.ownerId === currentUser?.id || currentUser?.role === 'admin');
  const isPubliclyAccessible = Boolean(rawProject && (rawProject.status === 'published' || isOwnerOrAdmin));
  const project = isPubliclyAccessible ? rawProject : undefined;
  const template = project ? state.templates.find((t) => t.id === project.templateId) : undefined;
  const currentRegistrationCount = project
    ? state.registrations.filter((r) => r.projectId === project.id).length
    : 0;

  useEffect(() => {
    if (project && project.status === 'published' && countedRef.current !== project.id) {
      countedRef.current = project.id;
      incrementProjectView(project.id);
    }
  }, [project?.id, project?.status, incrementProjectView]);

  if (!project || !template) {
    return (
      <div className="min-h-[100dvh] bg-[#FCFBF7] foyer-grid-fine flex flex-col items-center justify-center p-6 text-center">
        <FoyerMark className="w-10 h-10 mb-4" />
        <h1 className="font-display text-3xl font-semibold text-[#181522]">
          This Pocket Foyer link is not active
        </h1>
        <p className="text-sm text-[#5C5768] mt-2 max-w-md">
          The experience may be unpublished, archived, or using a different slug in this local demonstration.
        </p>
        <Link
          to="/"
          className="mt-6 px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors"
        >
          Visit Pocket Foyer
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FCFBF7]">
      {/* Subtle Prototype Banner */}
      <div className="bg-[#181522] text-[#FCFBF7] px-3 sm:px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FoyerMark className="w-4 h-4 shrink-0" tone="light" />
          <span className="truncate">
            {project.status === 'draft' ? (
              <span className="text-[#DDF44A] font-semibold">Draft Preview (Owner Only): /m/{project.slug}</span>
            ) : (
              <>
                Public Demonstration Route:{' '}
                <span className="font-mono-tabular text-[#DDF44A]">/m/{project.slug}</span>
              </>
            )}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {project.status === 'draft' && (
            <Link to={`/dashboard/projects/${project.id}`} className="text-[#DDF44A] hover:underline">
              Back to Workspace
            </Link>
          )}
          <Link to="/" className="text-[#FCFBF7]/75 hover:text-[#DDF44A] underline">
            Built on Pocket Foyer
          </Link>
        </div>
      </div>

      <div className="flex-1">
        <TemplateMicrositeRenderer
          template={template}
          content={project.content}
          mediaUrls={project.media.map((m) => m.url)}
          themeId={project.personalisation.themeId}
          buttonLabel={project.personalisation.buttonLabel}
          closingMessage={project.personalisation.closingMessage}
          introEnabled={project.personalisation.introEnabled}
          enabledSections={project.personalisation.enabledSections}
          registrationSettings={project.registrationSettings}
          currentRegistrationCount={currentRegistrationCount}
          builderSections={project.builderMode ? project.builderSections : undefined}
          onSubmitRegistration={(payload) => {
            const created = submitPublicRegistration(project.id, payload);
            pushToast('success', 'Response recorded', `Ticket token ${created.qrCodeToken} generated.`);
            return created;
          }}
        />
      </div>
    </div>
  );
};
