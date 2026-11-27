import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CreditCard,
  FolderKanban,
  Layers,
  Paintbrush,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePlatform } from '../../context/PlatformContext';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';
import { UserAccount } from '../../types';

export const AdminOverviewPage: React.FC = () => {
  const { state } = usePlatform();

  const pendingPayments = state.payments.filter((p) => p.status === 'pending').length;
  const openOrders = state.customRequests.filter((r) => r.status !== 'Completed' && r.status !== 'Closed').length;
  const publishedProjects = state.projects.filter((p) => p.status === 'published').length;

  const categoryChartData = useMemo(() => {
    const counts: Record<string, { category: string; templates: number; projects: number }> = {};
    state.templates.forEach((t) => {
      const short = t.category.split(' ')[0];
      if (!counts[short]) counts[short] = { category: short, templates: 0, projects: 0 };
      counts[short].templates += 1;
    });
    state.projects.forEach((p) => {
      const tpl = state.templates.find((t) => t.id === p.templateId);
      const short = (tpl?.category || 'Other').split(' ')[0];
      if (!counts[short]) counts[short] = { category: short, templates: 0, projects: 0 };
      counts[short].projects += 1;
    });
    return Object.values(counts);
  }, [state.templates, state.projects]);

  return (
    <div className="space-y-8">
      <div className="bg-[#181522] foyer-ambient-dark foyer-grid-dark text-[#FCFBF7] rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden border border-white/10">
        <ArchitecturalCornerMarks tone="light" />
        <div className="relative z-10">
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#DDF44A]">
            Operations Console
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1">Platform Overview</h1>
          <p className="text-sm text-[#FCFBF7]/80 mt-1">
            Operational snapshot across customer accounts, template catalog, queues, and content.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 relative z-10 shrink-0">
          <Link
            to="/admin/importer"
            className="px-4 py-2.5 rounded-lg bg-[#6842D9] text-white text-xs font-semibold hover:bg-[#5633c4] transition-colors whitespace-nowrap shrink-0"
          >
            Import Template ZIP
          </Link>
          <Link
            to="/admin/payments"
            className="px-4 py-2.5 rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#CEE635] transition-colors whitespace-nowrap shrink-0"
          >
            Review Payments ({pendingPayments})
          </Link>
        </div>
      </div>

      <section className="bg-white rounded-xl border border-[#181522]/12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#181522]/10 overflow-hidden">
        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768] mb-2">
            <span>01 / Accounts</span>
            <Users className="w-4 h-4 text-[#6842D9]" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums">{state.users.length}</p>
          <p className="text-xs text-[#5C5768] mt-1">
            {state.users.filter((u) => u.plan === 'pro').length} Pro ·{' '}
            {state.users.filter((u) => u.status === 'suspended').length} suspended
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768] mb-2">
            <span>02 / Published</span>
            <FolderKanban className="w-4 h-4 text-[#6842D9]" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums">{publishedProjects}</p>
          <p className="text-xs text-[#5C5768] mt-1">{state.projects.length} total projects</p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768] mb-2">
            <span>03 / Payments</span>
            <CreditCard className="w-4 h-4 text-[#6842D9]" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums">{pendingPayments}</p>
          <p className="text-xs text-[#5C5768] mt-1">
            <Link to="/admin/payments" className="text-[#6842D9] font-medium hover:underline">
              Open verification queue →
            </Link>
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768] mb-2">
            <span>04 / Custom Briefs</span>
            <Paintbrush className="w-4 h-4 text-[#6842D9]" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums">{openOrders}</p>
          <p className="text-xs text-[#5C5768] mt-1">
            {state.templates.filter((t) => t.status === 'published').length} live templates
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-xl border border-[#181522]/12 p-4 sm:p-6 space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#181522]">
                Catalog & Adoption by Category
              </h2>
              <p className="text-xs text-[#5C5768]">Live local counts across all 10 template categories.</p>
            </div>
            <Layers className="w-4 h-4 text-[#6842D9] shrink-0" />
          </div>
          <div className="h-60 sm:h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#5C5768' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5C5768' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#181522',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '8px',
                    color: '#FCFBF7',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="templates" fill="#6842D9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="projects" fill="#181522" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#181522]">Recent Audit Logs</h2>
            <Link to="/admin/logs" className="text-xs font-semibold text-[#6842D9] hover:underline inline-flex items-center gap-1">
              <span>All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {state.activityLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="text-xs pb-2.5 border-b border-[#181522]/10 last:border-b-0">
                <div className="flex items-center justify-between text-[#5C5768]">
                  <span className="font-semibold text-[#181522]">{log.actorName}</span>
                  <span className="font-mono">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-[#4A4656] mt-0.5">
                  {log.action} — <span className="text-[#181522]">{log.target}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export const AdminUsersPage: React.FC = () => {
  const { state, adminUpdateUser, pushToast } = usePlatform();
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [inspectUser, setInspectUser] = useState<UserAccount | null>(null);
  const [internalNote, setInternalNote] = useState('');
  const [suspendTarget, setSuspendTarget] = useState<UserAccount | null>(null);

  const users = state.users.filter((u) => {
    if (planFilter !== 'all' && u.plan !== planFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">User Management</h1>
        <p className="text-sm text-[#5C5768]">
          Inspect customer workspaces, adjust demonstration plan tiers, or suspend accounts.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#5C5768] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user name or email..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
          />
        </div>
        <CustomSelect
          value={planFilter}
          onChange={setPlanFilter}
          className="w-full sm:w-48"
          options={[
            { value: 'all', label: 'All Plans' },
            { value: 'free', label: 'Free Tier' },
            { value: 'pro', label: 'Pro Studio' },
          ]}
        />
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 overflow-hidden">
        <div className="sm:hidden divide-y divide-[#181522]/10">
          {users.map((u) => {
            const count = state.projects.filter((p) => p.ownerId === u.id).length;
            return (
              <div key={u.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#181522] truncate">{u.name}</p>
                    <p className="text-[#5C5768] truncate">{u.email}</p>
                  </div>
                  {u.status === 'suspended' ? (
                    <span className="text-[#DC2626] font-semibold inline-flex items-center gap-1 shrink-0">
                      <ShieldAlert className="w-3.5 h-3.5" /> Suspended
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-semibold inline-flex items-center gap-1 shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5" /> Active
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5C5768]">
                    <span className="uppercase font-mono">{u.role}</span> ·{' '}
                    <span className="uppercase font-semibold text-[#6842D9]">{u.plan}</span> · {count} projects
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setInspectUser(u);
                        setInternalNote(u.internalNote || '');
                      }}
                      className="px-3 min-h-[34px] rounded-lg border border-[#181522]/15 text-[#181522] font-medium hover:bg-[#F3F1EE]"
                    >
                      Inspect
                    </button>
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => setSuspendTarget(u)}
                        className={`px-3 min-h-[34px] rounded-lg font-medium ${
                          u.status === 'suspended'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-red-50 text-[#DC2626] border border-red-200'
                        }`}
                      >
                        {u.status === 'suspended' ? 'Restore' : 'Suspend'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#181522]/10 text-[#5C5768]">
                <th className="py-3 px-4 font-medium">User</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Plan</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Projects</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#181522]/10">
              {users.map((u) => {
                const count = state.projects.filter((p) => p.ownerId === u.id).length;
                return (
                  <tr key={u.id} className="hover:bg-[#FCFBF7]">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#181522]">{u.name}</p>
                      <p className="text-[#5C5768]">{u.email}</p>
                    </td>
                    <td className="py-3.5 px-4 uppercase font-mono">{u.role}</td>
                    <td className="py-3.5 px-4 uppercase font-semibold text-[#6842D9]">{u.plan}</td>
                    <td className="py-3.5 px-4">
                      {u.status === 'suspended' ? (
                        <span className="text-[#DC2626] font-semibold inline-flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" /> Suspended
                        </span>
                      ) : (
                        <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" /> Active
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">{count}</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setInspectUser(u);
                          setInternalNote(u.internalNote || '');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#181522]/15 text-[#181522] font-medium hover:bg-[#F3F1EE]"
                      >
                        Inspect
                      </button>
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => setSuspendTarget(u)}
                          className={`px-3 py-1.5 rounded-lg font-medium ${
                            u.status === 'suspended'
                              ? 'bg-emerald-700 text-white'
                              : 'bg-red-50 text-[#DC2626] border border-red-200'
                          }`}
                        >
                          {u.status === 'suspended' ? 'Restore' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(inspectUser)}
        onClose={() => setInspectUser(null)}
        title={inspectUser?.name || 'User Details'}
        subtitle={inspectUser?.email}
      >
        {inspectUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F3F1EE] p-4 rounded-xl">
              <div>
                <p className="text-[#5C5768]">Current Plan</p>
                <p className="font-semibold uppercase mt-0.5">{inspectUser.plan}</p>
              </div>
              <div>
                <p className="text-[#5C5768]">Email Status</p>
                <p className="font-semibold mt-0.5">
                  {inspectUser.emailVerified ? 'Verified' : 'Unverified'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#181522]">Switch Plan Tier</span>
              <div className="flex gap-2">
                {(['free', 'pro'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      adminUpdateUser(inspectUser.id, { plan: tier });
                      setInspectUser({ ...inspectUser, plan: tier });
                      pushToast('success', `Plan updated to ${tier.toUpperCase()}`);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                      inspectUser.plan === tier
                        ? 'bg-[#6842D9] text-white'
                        : 'border border-[#181522]/15 text-[#181522]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Admin Internal Note</label>
              <textarea
                rows={3}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#181522]/15 bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  adminUpdateUser(inspectUser.id, { internalNote });
                  pushToast('success', 'Internal note saved');
                }}
                className="mt-2 px-4 py-1.5 rounded-lg bg-[#181522] text-white text-xs font-semibold"
              >
                Save Note
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        onConfirm={() => {
          if (!suspendTarget) return;
          const next = suspendTarget.status === 'suspended' ? 'active' : 'suspended';
          adminUpdateUser(suspendTarget.id, { status: next });
          pushToast('info', next === 'suspended' ? 'User suspended' : 'User restored', suspendTarget.email);
        }}
        title={suspendTarget?.status === 'suspended' ? 'Restore Account?' : 'Suspend Account?'}
        message={
          suspendTarget?.status === 'suspended'
            ? `Allow ${suspendTarget?.email} to sign back in?`
            : `Suspend ${suspendTarget?.email} from signing into the demonstration workspace?`
        }
        confirmLabel={suspendTarget?.status === 'suspended' ? 'Restore' : 'Suspend'}
        destructive={suspendTarget?.status !== 'suspended'}
      />
    </div>
  );
};
