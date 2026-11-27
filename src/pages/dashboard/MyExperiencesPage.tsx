import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  Bookmark,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Grid,
  List,
  Plus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { SafeImage } from '../../components/ui/SafeImage';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { ConfirmDialog } from '../../components/ui/Modal';
import { ProjectRecord } from '../../types';

export const MyExperiencesPage: React.FC = () => {
  const {
    currentUser,
    state,
    duplicateProject,
    saveProject,
    deleteProject,
    incrementProjectShare,
    pushToast,
  } = usePlatform();
  const navigate = useNavigate();

  const [statusTab, setStatusTab] = useState<'all' | 'draft' | 'published' | 'archived'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'views' | 'title'>('updated');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);

  if (!currentUser) return null;

  const userProjects = useMemo(() => {
    const owned = state.projects.filter((p) => p.ownerId === currentUser.id);
    const filtered = owned.filter((p) => {
      if (statusTab !== 'all' && p.status !== statusTab) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.purpose.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'views') return b.analytics.views - a.analytics.views;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [state.projects, currentUser.id, statusTab, search, sortBy]);

  const counts = {
    all: state.projects.filter((p) => p.ownerId === currentUser.id).length,
    draft: state.projects.filter((p) => p.ownerId === currentUser.id && p.status === 'draft').length,
    published: state.projects.filter((p) => p.ownerId === currentUser.id && p.status === 'published').length,
    archived: state.projects.filter((p) => p.ownerId === currentUser.id && p.status === 'archived').length,
  };

  const handleToggleArchive = (project: ProjectRecord) => {
    const nextStatus = project.status === 'archived' ? 'draft' : 'archived';
    saveProject({ ...project, status: nextStatus }, true);
    pushToast(
      'info',
      nextStatus === 'archived' ? 'Experience archived' : 'Experience restored to drafts',
      project.title
    );
  };

  const handleCopyShareLink = (project: ProjectRecord) => {
    const url = `${window.location.origin}/m/${project.slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    incrementProjectShare(project.id);
    pushToast('success', 'Link copied to clipboard', url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">My Experiences</h1>
          <p className="text-sm text-[#5C5768]">
            Manage drafts, published microsites, guest check-ins, and archived editions.
          </p>
        </div>
        <Link
          to="/create"
          className="px-4 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#39216F] transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          <span>New Experience</span>
        </Link>
      </div>

      {/* Filters & Toolbar */}
      <div className="bg-white rounded-xl border border-[#181522]/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar border-b lg:border-b-0 border-[#181522]/10 pb-3 lg:pb-0">
          {(['all', 'published', 'draft', 'archived'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`px-3.5 min-h-[38px] rounded-lg text-xs font-semibold capitalize transition-colors shrink-0 whitespace-nowrap ${
                statusTab === tab
                  ? 'bg-[#181522] text-[#FCFBF7]'
                  : 'text-[#5C5768] hover:bg-[#F3F1EE] hover:text-[#181522]'
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 min-w-0">
          <div className="relative flex-1 min-w-0 sm:w-56">
            <Search className="w-4 h-4 text-[#5C5768] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or slug..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7] focus:outline-none focus:border-[#6842D9]"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <CustomSelect
              value={sortBy}
              onChange={(val) => setSortBy(val as 'updated' | 'views' | 'title')}
              className="flex-1 sm:w-44"
              options={[
                { value: 'updated', label: 'Recently Updated' },
                { value: 'views', label: 'Most Viewed' },
                { value: 'title', label: 'Alphabetical' },
              ]}
            />

            <div className="flex items-center border border-[#181522]/15 rounded-lg overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`w-10 h-10 flex items-center justify-center ${viewMode === 'grid' ? 'bg-[#F0EBFF] text-[#39216F]' : 'bg-white text-[#5C5768]'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`w-10 h-10 flex items-center justify-center ${viewMode === 'list' ? 'bg-[#F0EBFF] text-[#39216F]' : 'bg-white text-[#5C5768]'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {userProjects.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-[#181522]/20 p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#181522]">No matching experiences</p>
          <p className="text-sm text-[#5C5768] mt-1 mb-5">
            Try clearing your search filter or launch a fresh microsite from our library.
          </p>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F]"
          >
            <Plus className="w-4 h-4" /> Create Experience
          </Link>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {userProjects.map((project) => {
            const tpl = state.templates.find((t) => t.id === project.templateId);
            const guestCount = state.registrations.filter((r) => r.projectId === project.id).length;
            return (
              <article
                key={project.id}
                className="foyer-card-interactive bg-white rounded-xl border border-[#181522]/12 overflow-hidden flex flex-col hover:border-[#6842D9]/50"
              >
                <div className="aspect-[16/10] relative overflow-hidden bg-[#F3F1EE]">
                  <SafeImage
                    src={project.media[0]?.url || tpl?.coverImage}
                    alt={project.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#181522]/85 text-[#FCFBF7] text-[11px] font-semibold uppercase tracking-wider">
                    {project.status}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#5C5768]">
                      {tpl?.name || project.purpose} · {project.visibility}
                    </p>
                    <h2 className="font-display text-lg font-semibold text-[#181522] mt-1">
                      {project.title}
                    </h2>
                    <p className="text-xs font-mono text-[#6842D9] mt-1 truncate">/m/{project.slug}</p>
                    <div className="mt-3 pt-3 border-t border-[#181522]/10 flex items-center justify-between text-xs text-[#5C5768]">
                      <span>{project.analytics.views} views</span>
                      <span>{guestCount} registrations</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/dashboard/projects/${project.id}`)}
                      className="flex-1 min-w-[140px] min-h-[40px] py-2 px-3 rounded-lg bg-[#181522] text-white text-xs font-semibold hover:bg-[#39216F] transition-colors"
                    >
                      Manage Workspace
                    </button>
                    <Link
                      to={
                        project.builderMode
                          ? `/builder?projectId=${project.id}`
                          : `/create?projectId=${project.id}`
                      }
                      title="Edit experience"
                      className="w-10 h-10 rounded-lg border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE] inline-flex items-center justify-center"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Link>
                    {project.status === 'published' && (
                      <>
                        <Link
                          to={`/m/${project.slug}`}
                          title="Open live microsite"
                          className="w-10 h-10 rounded-lg border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE] inline-flex items-center justify-center"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleCopyShareLink(project)}
                          title="Copy share URL"
                          className="w-10 h-10 rounded-lg border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE] inline-flex items-center justify-center"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const copy = duplicateProject(project.id);
                        if (copy) pushToast('success', 'Duplicated as draft', copy.title);
                      }}
                      title="Duplicate experience"
                      className="w-10 h-10 rounded-lg border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE] inline-flex items-center justify-center"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleArchive(project)}
                      title={project.status === 'archived' ? 'Restore draft' : 'Archive'}
                      className="w-10 h-10 rounded-lg border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE] inline-flex items-center justify-center"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      title="Delete experience"
                      className="w-10 h-10 rounded-lg border border-[#181522]/15 text-[#DC2626] hover:bg-red-50 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#181522]/10 overflow-hidden">
          <div className="sm:hidden divide-y divide-[#181522]/10">
            {userProjects.map((project) => {
              const guestCount = state.registrations.filter((r) => r.projectId === project.id).length;
              return (
                <div key={project.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#181522] truncate">{project.title}</p>
                      <p className="font-mono text-[#5C5768] truncate">/m/{project.slug}</p>
                    </div>
                    <span className="capitalize font-semibold text-[#6842D9] shrink-0">{project.status}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#5C5768]">
                    <span>{project.analytics.views} views · {guestCount} guests</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/dashboard/projects/${project.id}`)}
                        className="px-3 min-h-[36px] rounded-lg bg-[#181522] text-white font-medium"
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(project)}
                        className="px-2.5 min-h-[36px] rounded-lg border border-[#181522]/15 text-[#DC2626]"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#181522]/10 text-xs text-[#5C5768]">
                  <th className="py-3 px-4 font-medium">Experience</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Views</th>
                  <th className="py-3 px-4 font-medium">Guests</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181522]/10">
                {userProjects.map((project) => {
                  const guestCount = state.registrations.filter((r) => r.projectId === project.id).length;
                  return (
                    <tr key={project.id} className="hover:bg-[#FCFBF7]">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#181522]">{project.title}</p>
                        <p className="text-xs font-mono text-[#5C5768]">/m/{project.slug}</p>
                      </td>
                      <td className="py-3.5 px-4 capitalize text-xs font-semibold text-[#6842D9]">
                        {project.status}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs">{project.analytics.views}</td>
                      <td className="py-3.5 px-4 tabular-nums text-xs">{guestCount}</td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/dashboard/projects/${project.id}`)}
                          className="px-3 py-1.5 rounded-lg bg-[#181522] text-white text-xs font-medium"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(project)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#181522]/15 text-xs text-[#DC2626]"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteProject(deleteTarget.id);
            pushToast('info', 'Experience deleted', deleteTarget.title);
          }
        }}
        title="Delete Experience Permanently?"
        message={`This removes "${deleteTarget?.title}" and all associated demonstration guest registrations from this workspace.`}
        confirmLabel="Delete Experience"
        destructive
      />
    </div>
  );
};

export const DashboardTemplatesPage: React.FC<{ savedOnly?: boolean }> = ({ savedOnly = false }) => {
  const { state, currentUser, toggleSaveTemplate } = usePlatform();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  if (!currentUser) return null;

  const categories = ['All', ...Array.from(new Set(state.templates.map((t) => t.category)))];

  const items = state.templates.filter((t) => {
    if (t.status !== 'published') return false;
    if (savedOnly && !currentUser.savedTemplateIds.includes(t.id)) return false;
    if (category !== 'All' && t.category !== category) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">
            {savedOnly ? 'Saved Templates' : 'Workspace Template Library'}
          </h1>
          <p className="text-sm text-[#5C5768]">
            {savedOnly
              ? 'Your bookmarked starting points ready for immediate personalisation.'
              : 'Explore all published templates and launch directly into the creation wizard.'}
          </p>
        </div>
        <Link
          to="/templates"
          className="text-xs font-semibold text-[#6842D9] hover:underline"
        >
          Open Public Library →
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5C5768] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter templates by name or purpose..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
        <CustomSelect
          value={category}
          onChange={setCategory}
          className="sm:w-64"
          options={categories.map((c) => ({ value: c, label: c }))}
        />
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-[#181522]/20 p-12 text-center">
          <Bookmark className="w-8 h-8 text-[#6842D9] mx-auto mb-2" />
          <p className="font-display text-lg font-semibold text-[#181522]">
            {savedOnly ? 'No saved templates yet' : 'No templates match your filters'}
          </p>
          <p className="text-sm text-[#5C5768] mt-1 mb-4">
            Bookmark any template in the library to keep it handy here.
          </p>
          <Link
            to="/dashboard/templates"
            className="inline-flex px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold"
          >
            Browse All Templates
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((tpl) => {
            const isSaved = currentUser.savedTemplateIds.includes(tpl.id);
            return (
              <div
                key={tpl.id}
                className="foyer-card-interactive bg-white rounded-xl border border-[#181522]/12 overflow-hidden flex flex-col hover:border-[#6842D9]/50"
              >
                <div className="aspect-[16/10] relative overflow-hidden bg-[#F3F1EE]">
                  <SafeImage src={tpl.coverImage} alt={tpl.name} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => toggleSaveTemplate(tpl.id)}
                    aria-label={isSaved ? 'Remove bookmark' : 'Save template'}
                    className={`absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      isSaved ? 'bg-[#6842D9] text-white' : 'bg-white/90 text-[#181522]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#5C5768]">
                      {tpl.category} · {tpl.style} · {tpl.plan.toUpperCase()}
                    </p>
                    <h2 className="font-display text-lg font-semibold text-[#181522] mt-1">{tpl.name}</h2>
                    <p className="text-xs text-[#4A4656] mt-1 line-clamp-2">{tpl.tagline}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/create?template=${tpl.id}`}
                      className="flex-1 py-2 px-3 rounded-lg bg-[#6842D9] text-white text-xs font-semibold text-center hover:bg-[#39216F] transition-colors"
                    >
                      Use Template
                    </Link>
                    <Link
                      to={`/templates/${tpl.slug}/preview`}
                      className="p-2 rounded-lg border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE]"
                      title="Full live preview"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
