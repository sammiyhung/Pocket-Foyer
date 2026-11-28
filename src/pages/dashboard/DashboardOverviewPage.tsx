import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Eye,
  FolderKanban,
  Layers,
  Paintbrush,
  Plus,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { SafeImage } from '../../components/ui/SafeImage';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';

export const DashboardOverviewPage: React.FC = () => {
  const { currentUser, state } = usePlatform();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const userProjects = state.projects.filter((p) => p.ownerId === currentUser.id);
  const publishedProjects = userProjects.filter((p) => p.status === 'published');
  const draftProjects = userProjects.filter((p) => p.status === 'draft');
  const userProjectIds = new Set(userProjects.map((p) => p.id));
  const userRegistrations = state.registrations.filter((r) => userProjectIds.has(r.projectId));
  const totalViews = userProjects.reduce((acc, p) => acc + p.analytics.views, 0);

  const savedTemplates = state.templates.filter((t) =>
    currentUser.savedTemplateIds.includes(t.id)
  );
  const recommendedTemplates = state.templates
    .filter((t) => t.status === 'published' && t.featured)
    .slice(0, 3);

  const recentActivities = state.activityLogs.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-[#181522] foyer-ambient-dark foyer-grid-dark text-[#FCFBF7] rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative overflow-hidden border border-white/10">
        <ArchitecturalCornerMarks tone="light" />
        <div className="space-y-2 max-w-2xl relative z-10">
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] text-[#DDF44A]">
            Creator Workspace · {currentUser.plan === 'pro' ? 'Pro Studio Plan' : 'Free Starter Plan'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
            Welcome back, {currentUser.name.split(' ')[0]}.
          </h1>
          <p className="text-sm text-[#FCFBF7]/80 leading-relaxed">
            Manage your live microsites, review guest registrations and QR passes, or open the visual builder for custom experiences.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
          <Link
            to="/create"
            className="px-5 py-2.5 rounded-lg bg-[#DDF44A] text-[#181522] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#CEE635] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Experience</span>
          </Link>
          <Link
            to="/dashboard/templates"
            className="px-4 py-2.5 rounded-lg border border-white/25 text-sm font-medium text-[#FCFBF7] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            Browse Templates
          </Link>
        </div>
      </section>

      {/* Architectural Divided Metrics Strip */}
      <section className="bg-white rounded-xl border border-[#181522]/12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#181522]/10 overflow-hidden">
        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768] mb-3">
            <span>01 / Experiences</span>
            <FolderKanban className="w-4 h-4 text-[#6842D9]" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[#181522]">
            {userProjects.length}
          </p>
          <p className="text-xs text-[#5C5768] mt-1">
            {publishedProjects.length} published · {draftProjects.length} drafts
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768] mb-3">
            <span>02 / Views</span>
            <Eye className="w-4 h-4 text-[#6842D9]" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[#181522]">
            {totalViews.toLocaleString()}
          </p>
          <p className="text-xs text-[#5C5768] mt-1">Across your active links</p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768] mb-3">
            <span>03 / Guests</span>
            <Users className="w-4 h-4 text-[#6842D9]" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[#181522]">
            {userRegistrations.length}
          </p>
          <p className="text-xs text-[#5C5768] mt-1">
            {userRegistrations.filter((r) => r.attendanceStatus === 'checked_in').length} checked in
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768] mb-3">
            <span>04 / Saved</span>
            <Bookmark className="w-4 h-4 text-[#6842D9]" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[#181522]">
            {savedTemplates.length}
          </p>
          <p className="text-xs text-[#5C5768] mt-1">
            <Link to="/dashboard/saved" className="text-[#6842D9] font-medium hover:underline">
              View saved collection →
            </Link>
          </p>
        </div>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Recent Experiences + Recent Registrations */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <section className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#181522]">Active Momentum &amp; Door Operations</h2>
                <p className="text-xs text-[#5C5768]">Track response velocity and launch live gate check-in for active rooms.</p>
              </div>
              <Link
                to="/dashboard/experiences"
                className="text-xs font-semibold text-[#6842D9] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>All projects</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {userProjects.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-[#181522]/15 rounded-xl bg-[#FCFBF7]">
                <Layers className="w-8 h-8 text-[#6842D9] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#181522]">No experiences created yet</p>
                <p className="text-xs text-[#5C5768] mt-1 mb-4">
                  Choose any template and publish your first microsite in minutes.
                </p>
                <Link
                  to="/create"
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#6842D9] text-white text-xs font-semibold hover:bg-[#39216F]"
                >
                  <Plus className="w-3.5 h-3.5" /> Start First Experience
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#181522]/10 border border-[#181522]/12 rounded-xl bg-[#FCFBF7] overflow-hidden">
                {userProjects.slice(0, 4).map((project) => {
                  const tpl = state.templates.find((t) => t.id === project.templateId);
                  const projectRegs = state.registrations.filter((r) => r.projectId === project.id);
                  const checkedCount = projectRegs.filter((r) => r.attendanceStatus === 'checked_in').length;
                  const targetCap = project.registrationSettings.capacityLimit || Math.max(projectRegs.length, 20);
                  const fillPct = Math.min(100, Math.round((projectRegs.length / targetCap) * 100));
                  return (
                    <div
                      key={project.id}
                      className="p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-white transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#181522]/10">
                          <SafeImage
                            src={project.media[0]?.url || tpl?.coverImage}
                            alt={project.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5C5768]">
                            <span
                              className={`font-semibold uppercase tracking-wider ${
                                project.status === 'published'
                                  ? 'text-emerald-700'
                                  : project.status === 'draft'
                                  ? 'text-[#6842D9]'
                                  : 'text-[#5C5768]'
                              }`}
                            >
                              {project.status}
                            </span>
                            <span>·</span>
                            <span className="font-mono-tabular truncate">/m/{project.slug}</span>
                          </div>
                          <h3 className="font-display text-sm font-semibold text-[#181522] truncate mt-0.5">
                            {project.title}
                          </h3>
                          <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[#5C5768] tabular-nums">
                            <div className="w-20 h-1.5 rounded-full bg-[#181522]/10 overflow-hidden shrink-0">
                              <div className="h-full bg-[#6842D9]" style={{ width: `${fillPct}%` }} />
                            </div>
                            <span className="truncate">
                              {projectRegs.length} RSVPs · {checkedCount} checked in · {project.analytics.views} views
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {project.status === 'published' && (
                          <Link
                            to={`/dashboard/projects/${project.id}?tab=checkin`}
                            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#181522]/15 bg-white text-xs font-semibold text-[#181522] hover:border-[#6842D9] inline-flex items-center gap-1"
                          >
                            Door Gate
                          </Link>
                        )}
                        {project.status === 'published' && (
                          <Link
                            to={`/m/${project.slug}`}
                            aria-label={`Open live microsite ${project.title}`}
                            className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[#181522]/15 bg-white text-xs font-medium text-[#181522] hover:border-[#6842D9] inline-flex items-center gap-1"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/dashboard/projects/${project.id}`)}
                          className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#181522] text-white text-xs font-medium hover:bg-[#39216F] transition-colors"
                        >
                          Manage
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#181522]">Recent Guest Responses</h2>
                <p className="text-xs text-[#5C5768]">Latest RSVPs, event passes, and enquiries.</p>
              </div>
              <Link
                to="/dashboard/guests"
                className="text-xs font-semibold text-[#6842D9] hover:underline shrink-0"
              >
                Guest Hub →
              </Link>
            </div>
            {userRegistrations.length === 0 ? (
              <p className="text-sm text-[#5C5768] py-6 text-center">
                No guest submissions yet. Publish an experience with registration enabled to collect responses.
              </p>
            ) : (
              <>
                <div className="sm:hidden divide-y divide-[#181522]/10">
                  {userRegistrations.slice(0, 5).map((reg) => {
                    const proj = userProjects.find((p) => p.id === reg.projectId);
                    return (
                      <div key={reg.id} className="py-3.5 space-y-1.5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#181522] truncate">{reg.name}</p>
                            <p className="text-[#5C5768] truncate">{reg.email}</p>
                          </div>
                          <span
                            className={`font-semibold capitalize shrink-0 ${
                              reg.attendanceStatus === 'checked_in'
                                ? 'text-emerald-700'
                                : 'text-[#6842D9]'
                            }`}
                          >
                            {reg.attendanceStatus === 'checked_in' ? 'Checked In' : reg.rsvpStatus}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#5C5768]">
                          {proj ? (
                            <Link to={`/dashboard/projects/${proj.id}`} className="text-[#181522] hover:underline truncate">
                              {proj.title}
                            </Link>
                          ) : (
                            <span>Experience</span>
                          )}
                          <span className="font-mono shrink-0">{reg.qrCodeToken}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#181522]/10 text-[#5C5768]">
                        <th className="py-2.5 font-medium">Guest</th>
                        <th className="py-2.5 font-medium">Experience</th>
                        <th className="py-2.5 font-medium">Status</th>
                        <th className="py-2.5 font-medium">QR Pass</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#181522]/10">
                      {userRegistrations.slice(0, 5).map((reg) => {
                        const proj = userProjects.find((p) => p.id === reg.projectId);
                        return (
                          <tr key={reg.id} className="hover:bg-[#FCFBF7]">
                            <td className="py-3 pr-3">
                              <p className="font-medium text-[#181522]">{reg.name}</p>
                              <p className="text-[#5C5768]">{reg.email}</p>
                            </td>
                            <td className="py-3 pr-3 text-[#181522]">
                              {proj ? (
                                <Link to={`/dashboard/projects/${proj.id}`} className="hover:underline">
                                  {proj.title}
                                </Link>
                              ) : (
                                'Experience'
                              )}
                            </td>
                            <td className="py-3 pr-3 capitalize">
                              <span
                                className={`font-medium ${
                                  reg.attendanceStatus === 'checked_in'
                                    ? 'text-emerald-700'
                                    : 'text-[#6842D9]'
                                }`}
                              >
                                {reg.attendanceStatus === 'checked_in' ? 'Checked In' : reg.rsvpStatus}
                              </span>
                            </td>
                            <td className="py-3 font-mono text-[#5C5768]">{reg.qrCodeToken}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Right Column: Quick Actions, Recommended Templates, Activity */}
        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-[#181522]/10 p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-[#181522]">Quick Tools</h2>
            <div className="grid grid-cols-1 gap-2">
              <Link
                to="/builder"
                className="flex items-center justify-between p-3 rounded-lg border border-[#181522]/10 hover:border-[#6842D9]/40 hover:bg-[#F0EBFF]/30 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-[#181522]">
                  <Sparkles className="w-4 h-4 text-[#6842D9]" />
                  <span>Open Pro Visual Builder</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#5C5768]" />
              </Link>
              <Link
                to="/dashboard/registrations"
                className="flex items-center justify-between p-3 rounded-lg border border-[#181522]/10 hover:border-[#6842D9]/40 hover:bg-[#F0EBFF]/30 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-[#181522]">
                  <Ticket className="w-4 h-4 text-[#6842D9]" />
                  <span>QR Check-in Scanner</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#5C5768]" />
              </Link>
              <Link
                to="/dashboard/custom-design"
                className="flex items-center justify-between p-3 rounded-lg border border-[#181522]/10 hover:border-[#6842D9]/40 hover:bg-[#F0EBFF]/30 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-[#181522]">
                  <Paintbrush className="w-4 h-4 text-[#6842D9]" />
                  <span>Request Custom Design</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#5C5768]" />
              </Link>
              <Link
                to="/dashboard/analytics"
                className="flex items-center justify-between p-3 rounded-lg border border-[#181522]/10 hover:border-[#6842D9]/40 hover:bg-[#F0EBFF]/30 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-[#181522]">
                  <BarChart3 className="w-4 h-4 text-[#6842D9]" />
                  <span>View Traffic Analytics</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#5C5768]" />
              </Link>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-[#181522]/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#181522]">Recommended Templates</h2>
              <Link to="/dashboard/templates" className="text-xs text-[#6842D9] hover:underline">
                Library
              </Link>
            </div>
            <div className="space-y-3">
              {recommendedTemplates.map((tpl) => (
                <Link
                  key={tpl.id}
                  to={`/templates/${tpl.slug}`}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F3F1EE] transition-colors"
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#181522]/10">
                    <SafeImage src={tpl.coverImage} alt={tpl.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#181522] truncate">{tpl.name}</p>
                    <p className="text-[11px] text-[#5C5768] truncate">
                      {tpl.category} · {tpl.plan.toUpperCase()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-xl border border-[#181522]/10 p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-[#181522]">Workspace Activity</h2>
            <ul className="space-y-2.5 text-xs">
              {recentActivities.map((act) => (
                <li key={act.id} className="flex items-start gap-2 text-[#4A4656]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#6842D9] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-medium text-[#181522]">{act.action}:</span> {act.target}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
