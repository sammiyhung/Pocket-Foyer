import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Paintbrush,
  QrCode,
  Send,
  Ticket,
  Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePlatform } from '../../context/PlatformContext';
import { CustomSelect } from '../../components/ui/CustomSelect';

export const DashboardGuestsHubPage: React.FC = () => {
  const { currentUser, state, validateQrCheckIn, pushToast } = usePlatform();
  const [selectedProjectId, setSelectedProjectId] = useState('all');
  const [search, setSearch] = useState('');

  if (!currentUser) return null;

  const userProjects = state.projects.filter((p) => p.ownerId === currentUser.id);
  const projectMap = new Map(userProjects.map((p) => [p.id, p]));

  const guests = state.registrations.filter((r) => {
    if (!projectMap.has(r.projectId)) return false;
    if (selectedProjectId !== 'all' && r.projectId !== selectedProjectId) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.qrCodeToken.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Invitations & Guests</h1>
        <p className="text-sm text-[#5C5768]">
          Unified directory of RSVPs and registrations across all your experiences.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search guest name, email, or QR token..."
          className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
        />
        <CustomSelect
          value={selectedProjectId}
          onChange={setSelectedProjectId}
          className="w-full sm:w-72"
          options={[
            { value: 'all', label: 'All My Experiences' },
            ...userProjects.map((p) => ({ value: p.id, label: p.title })),
          ]}
        />
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 overflow-hidden">
        {guests.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-8 h-8 text-[#6842D9] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#181522]">No guests match this filter</p>
          </div>
        ) : (
          <>
            <div className="sm:hidden divide-y divide-[#181522]/10">
              {guests.map((g) => {
                const proj = projectMap.get(g.projectId);
                return (
                  <div key={g.id} className="p-4 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#181522] truncate">{g.name}</p>
                        <p className="text-[#5C5768] truncate">{g.email}</p>
                      </div>
                      <span className="capitalize text-[#5C5768] shrink-0">{g.rsvpStatus}</span>
                    </div>
                    {proj && (
                      <Link to={`/dashboard/projects/${proj.id}`} className="block text-[#6842D9] hover:underline font-medium truncate">
                        {proj.title}
                      </Link>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono text-[#5C5768] truncate">{g.qrCodeToken}</span>
                      {g.attendanceStatus === 'checked_in' ? (
                        <span className="text-emerald-700 font-semibold shrink-0">Checked In</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            validateQrCheckIn(g.projectId, g.qrCodeToken);
                            pushToast('success', 'Guest checked in', g.name);
                          }}
                          className="px-3 min-h-[34px] rounded-lg bg-[#181522] text-white font-semibold shrink-0"
                        >
                          Check In
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#181522]/10 text-[#5C5768]">
                    <th className="py-3 px-4 font-medium">Guest</th>
                    <th className="py-3 px-4 font-medium">Experience</th>
                    <th className="py-3 px-4 font-medium">RSVP</th>
                    <th className="py-3 px-4 font-medium">QR Pass</th>
                    <th className="py-3 px-4 font-medium text-right">Check-in</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#181522]/10">
                  {guests.map((g) => {
                    const proj = projectMap.get(g.projectId);
                    return (
                      <tr key={g.id} className="hover:bg-[#FCFBF7]">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#181522]">{g.name}</p>
                          <p className="text-[#5C5768]">{g.email}</p>
                        </td>
                        <td className="py-3 px-4">
                          {proj && (
                            <Link to={`/dashboard/projects/${proj.id}`} className="text-[#6842D9] hover:underline font-medium">
                              {proj.title}
                            </Link>
                          )}
                        </td>
                        <td className="py-3 px-4 capitalize">{g.rsvpStatus}</td>
                        <td className="py-3 px-4 font-mono">{g.qrCodeToken}</td>
                        <td className="py-3 px-4 text-right">
                          {g.attendanceStatus === 'checked_in' ? (
                            <span className="text-emerald-700 font-semibold">Checked In</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                validateQrCheckIn(g.projectId, g.qrCodeToken);
                                pushToast('success', 'Guest checked in', g.name);
                              }}
                              className="px-3 py-1 rounded-lg bg-[#181522] text-white font-semibold"
                            >
                              Check In
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const DashboardRegistrationsQrPage: React.FC = () => {
  const { currentUser, state, validateQrCheckIn, pushToast } = usePlatform();
  const userProjects = state.projects.filter((p) => p.ownerId === currentUser?.id);
  const [projectId, setProjectId] = useState(userProjects[0]?.id || '');
  const [token, setToken] = useState('');
  const [result, setResult] = useState<ReturnType<typeof validateQrCheckIn> | null>(null);

  if (!currentUser) return null;

  const projectGuests = state.registrations.filter((r) => r.projectId === projectId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Registrations & QR Check-in</h1>
        <p className="text-sm text-[#5C5768]">
          Validate guest passes at the door or manage ticketing capacity per experience.
        </p>
      </div>

      {userProjects.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#181522]/10 p-10 text-center">
          <Ticket className="w-8 h-8 text-[#6842D9] mx-auto mb-2" />
          <p className="text-sm text-[#5C5768]">Create a project first to validate QR tickets.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4">
            <CustomSelect
              label="Select Experience"
              value={projectId}
              onChange={(v) => {
                setProjectId(v);
                setResult(null);
              }}
              options={userProjects.map((p) => ({ value: p.id, label: p.title }))}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!token.trim()) {
                  pushToast('error', 'Enter a QR pass token first');
                  return;
                }
                if (!projectId) return;
                setResult(validateQrCheckIn(projectId, token));
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste QR pass token..."
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold shrink-0"
              >
                Verify
              </button>
            </form>
            {result && (
              <div className="p-4 rounded-xl bg-[#F0EBFF] text-[#39216F] text-sm">
                <p className="font-semibold">
                  {result.status === 'checked_in'
                    ? 'Pass Approved — Guest Checked In'
                    : result.status === 'already_checked_in'
                    ? 'Notice: Already Checked In'
                    : 'Invalid Pass for Selected Experience'}
                </p>
                {result.guest && (
                  <p className="text-xs mt-1">
                    {result.guest.name} · {result.guest.qrCodeToken}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#181522]">
                Issued Passes ({projectGuests.length})
              </h2>
              <QrCode className="w-4 h-4 text-[#6842D9]" />
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pf-scroll">
              {projectGuests.length === 0 ? (
                <p className="text-xs text-[#5C5768]">No registrations yet for this experience.</p>
              ) : (
                projectGuests.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setToken(g.qrCodeToken);
                      setResult(validateQrCheckIn(projectId, g.qrCodeToken));
                    }}
                    className="w-full text-left p-3 rounded-lg border border-[#181522]/10 hover:bg-[#FCFBF7] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#181522]">{g.name}</p>
                      <p className="font-mono text-[#6842D9]">{g.qrCodeToken}</p>
                    </div>
                    <span className={g.attendanceStatus === 'checked_in' ? 'text-emerald-700 font-semibold' : 'text-[#5C5768]'}>
                      {g.attendanceStatus === 'checked_in' ? 'Checked In' : 'Check In'}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const DashboardAnalyticsPage: React.FC = () => {
  const { currentUser, state } = usePlatform();
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [projectFilter, setProjectFilter] = useState<string>('all');

  if (!currentUser) return null;

  const userProjects = state.projects.filter((p) => p.ownerId === currentUser.id);
  const scopedProjects =
    projectFilter === 'all' ? userProjects : userProjects.filter((p) => p.id === projectFilter);
  const scopedIds = new Set(scopedProjects.map((p) => p.id));
  const scopedRegistrations = state.registrations.filter((r) => scopedIds.has(r.projectId));

  const scale = range === '30d' ? 2.4 : 1;
  const totalViews = scopedProjects.reduce((acc, p) => acc + Math.round(p.analytics.views * scale), 0);
  const uniqueVisitors = scopedProjects.reduce(
    (acc, p) => acc + Math.round(p.analytics.uniqueVisitors * scale),
    0
  );
  const linkShares = scopedProjects.reduce((acc, p) => acc + p.analytics.linkShares, 0);
  const regCount = scopedRegistrations.length;
  const checkedInCount = scopedRegistrations.filter((r) => r.attendanceStatus === 'checked_in').length;
  const conversionRate = totalViews > 0 ? ((regCount / totalViews) * 100).toFixed(1) : '0.0';

  const chartData = useMemo(
    () =>
      scopedProjects.map((p) => ({
        name: p.title.slice(0, 18),
        views: Math.round(p.analytics.views * scale),
        responses: state.registrations.filter((r) => r.projectId === p.id).length,
      })),
    [scopedProjects, state.registrations, scale]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">Analytics</h1>
          <p className="text-sm text-[#5C5768]">
            Engagement metrics across your experiences (combines live local counters with simulated baselines).
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <CustomSelect
            value={projectFilter}
            onChange={setProjectFilter}
            className="w-full sm:w-56"
            options={[
              { value: 'all', label: 'All Experiences' },
              ...userProjects.map((p) => ({ value: p.id, label: p.title })),
            ]}
          />
          <CustomSelect
            value={range}
            onChange={(v) => setRange(v as '7d' | '30d')}
            className="w-full sm:w-40"
            options={[
              { value: '7d', label: 'Last 7 Days' },
              { value: '30d', label: 'Last 30 Days' },
            ]}
          />
        </div>
      </div>

      {/* KPI Strip */}
      <section className="bg-white rounded-xl border border-[#181522]/12 grid grid-cols-2 lg:grid-cols-6 divide-y lg:divide-y-0 lg:divide-x divide-[#181522]/10 overflow-hidden">
        {[
          ['01 / Page Views', totalViews],
          ['02 / Visitors', uniqueVisitors],
          ['03 / Responses', regCount],
          ['04 / Conversion', `${conversionRate}%`],
          ['05 / Shares', linkShares],
          ['06 / Checked In', checkedInCount],
        ].map(([label, val]) => (
          <div key={String(label)} className="p-4">
            <p className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#5C5768]">{label}</p>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#181522] mt-1">{val}</p>
          </div>
        ))}
      </section>

      <div className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-base font-semibold text-[#181522]">Views vs Registrations by Experience</h2>
          <span className="text-[11px] font-mono text-[#5C5768]">Simulated + Local Telemetry</span>
        </div>
        {chartData.length === 0 ? (
          <p className="text-sm text-[#5C5768] py-10 text-center">No projects available to chart yet.</p>
        ) : (
          <div className="h-64 sm:h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5C5768' }} />
                <YAxis tick={{ fontSize: 12, fill: '#5C5768' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#181522',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '8px',
                    color: '#FCFBF7',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="views" fill="#6842D9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="responses" fill="#DDF44A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#181522]/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#181522]">Device Breakdown (Simulated)</h2>
            <span className="text-[11px] font-mono text-[#5C5768]">Demo Split</span>
          </div>
          {[
            { label: 'Mobile Safari / Chrome', pct: 68 },
            { label: 'Desktop Web', pct: 24 },
            { label: 'Tablet', pct: 8 },
          ].map((item) => (
            <div key={item.label} className="space-y-1.5 text-xs">
              <div className="flex justify-between font-medium">
                <span>{item.label}</span>
                <span className="font-mono-tabular">{item.pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#F3F1EE] overflow-hidden">
                <div className="h-full bg-[#6842D9]" style={{ width: `${item.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-[#181522]/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#181522]">Traffic Sources (Simulated)</h2>
            <span className="text-[11px] font-mono text-[#5C5768]">Referral Mix</span>
          </div>
          {[
            { label: 'WhatsApp & Messaging', pct: 46 },
            { label: 'Direct /m/ Link', pct: 29 },
            { label: 'QR Code Scan', pct: 16 },
            { label: 'Social Profile Bio', pct: 9 },
          ].map((item) => (
            <div key={item.label} className="space-y-1.5 text-xs">
              <div className="flex justify-between font-medium">
                <span>{item.label}</span>
                <span className="font-mono-tabular">{item.pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#F3F1EE] overflow-hidden">
                <div className="h-full bg-[#181522]" style={{ width: `${item.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const DashboardNotificationsPage: React.FC = () => {
  const { currentUser, state, markNotificationRead, markAllNotificationsRead } = usePlatform();
  const [catFilter, setCatFilter] = useState<'all' | 'registration' | 'publication' | 'payment' | 'custom_order' | 'support' | 'account'>('all');
  const [unreadOnly, setUnreadOnly] = useState(false);

  if (!currentUser) return null;

  const userNotifs = state.notifications.filter((n) => n.userId === currentUser.id);
  const list = userNotifs.filter((n) => {
    if (catFilter !== 'all' && n.category !== catFilter) return false;
    if (unreadOnly && n.read) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">Notification Centre</h1>
          <p className="text-sm text-[#5C5768]">Updates for RSVPs, published links, payments, and custom orders.</p>
        </div>
        {userNotifs.some((n) => !n.read) && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="min-h-[38px] px-4 py-2 rounded-lg border border-[#181522]/15 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-[#6842D9]" /> Mark All Read
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <CustomSelect
          value={catFilter}
          onChange={(v) => setCatFilter(v as any)}
          className="w-full sm:w-56"
          options={[
            { value: 'all', label: 'All Categories' },
            { value: 'registration', label: 'Guest Registrations' },
            { value: 'publication', label: 'Publications' },
            { value: 'payment', label: 'Billing & Payments' },
            { value: 'custom_order', label: 'Custom Design' },
            { value: 'support', label: 'Support Replies' },
            { value: 'account', label: 'Account' },
          ]}
        />
        <label className="flex items-center gap-2 text-xs font-medium text-[#181522] cursor-pointer">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="accent-[#6842D9]"
          />
          <span>Unread only</span>
        </label>
      </div>

      <div className="bg-white rounded-xl border border-[#181522]/10 divide-y divide-[#181522]/10">
        {list.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="w-8 h-8 text-[#6842D9] mx-auto mb-2" />
            <p className="text-sm text-[#5C5768]">No notifications match this filter.</p>
          </div>
        ) : (
          list.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                !n.read ? 'bg-[#F0EBFF]/30' : ''
              }`}
            >
              <div>
                <p className="text-[11px] font-mono uppercase text-[#6842D9]">
                  {n.category.replace('_', ' ')} · {new Date(n.createdAt).toLocaleDateString()}
                </p>
                <h2 className="font-display text-base font-semibold text-[#181522] mt-0.5">{n.title}</h2>
                <p className="text-sm text-[#4A4656] mt-0.5">{n.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 rounded-lg border border-[#181522]/15 text-xs font-medium"
                  >
                    Mark Read
                  </button>
                )}
                {n.actionUrl && (
                  <Link
                    to={n.actionUrl}
                    className="px-3 py-1.5 rounded-lg bg-[#181522] text-white text-xs font-medium inline-flex items-center gap-1"
                  >
                    Open <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const DashboardCustomDesignPage: React.FC = () => {
  const { currentUser, submitCustomDesignRequest, pushToast } = usePlatform();
  const [title, setTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState('Brand / Product Launch');
  const [style, setStyle] = useState('Editorial');
  const [budget, setBudget] = useState('$1,500 – $3,000');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [description, setDescription] = useState('');
  const [features, setFeatures] = useState<string[]>(['RSVP & QR Check-in']);
  const [files, setFiles] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!currentUser) return null;

  const toggleFeature = (feat: string) =>
    setFeatures((prev) => (prev.includes(feat) ? prev.filter((x) => x !== feat) : [...prev, feat]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a project title.');
      return;
    }
    if (!description.trim()) {
      setError('Please describe your creative brief and goals.');
      return;
    }
    setError('');
    submitCustomDesignRequest({
      userId: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      phone: phone.trim(),
      projectType,
      projectTitle: title.trim(),
      description: description.trim(),
      preferredStyle: style,
      budgetRange: budget,
      expectedDeliveryDate: deliveryDate || 'Flexible',
      requiredFunctionality: features.length > 0 ? features : ['Custom Interactive Direction'],
      referenceFileNames: files,
    });
    setSubmitted(true);
    pushToast('success', 'Brief submitted to Pocket Foyer Studio');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#181522]">Commission Custom Design</h1>
        <p className="text-sm text-[#5C5768]">
          Need a bespoke interactive portal crafted by our studio? Submit your project brief directly from your workspace.
        </p>
      </div>

      {submitted ? (
        <div className="bg-white rounded-xl border border-[#181522]/10 p-8 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
          <h2 className="font-display text-xl font-semibold text-[#181522]">Brief Received</h2>
          <p className="text-sm text-[#4A4656]">
            Your custom experience order is queued for review. Track status updates and message the team in Requests & Orders.
          </p>
          <Link
            to="/dashboard/requests"
            className="inline-flex px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold"
          >
            View My Requests
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Project Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Autumn Capsule Interactive Lookbook"
                className="w-full min-w-0 min-h-[44px] px-3.5 py-2 text-base sm:text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Contact Phone (optional)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                className="w-full min-w-0 min-h-[44px] px-3.5 py-2 text-base sm:text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomSelect
              label="Experience Category"
              value={projectType}
              onChange={setProjectType}
              options={[
                { value: 'Brand / Product Launch', label: 'Brand / Product Launch' },
                { value: 'Wedding & Milestone', label: 'Wedding & Milestone' },
                { value: 'Summit & Conference', label: 'Summit & Conference' },
                { value: 'Release & Cultural Showcase', label: 'Release & Cultural Showcase' },
              ]}
            />
            <CustomSelect
              label="Estimated Budget"
              value={budget}
              onChange={setBudget}
              options={[
                { value: '$800 – $1,500', label: '$800 – $1,500' },
                { value: '$1,500 – $3,000', label: '$1,500 – $3,000' },
                { value: '$3,000+', label: '$3,000+' },
              ]}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomSelect
              label="Preferred Visual Direction"
              value={style}
              onChange={setStyle}
              options={[
                { value: 'Editorial', label: 'Editorial' },
                { value: 'Architectural', label: 'Architectural' },
                { value: 'Playful', label: 'Playful' },
                { value: 'Cinematic', label: 'Cinematic' },
              ]}
            />
            <div className="min-w-0">
              <label className="block text-xs font-medium mb-1">Target Launch Date</label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full min-w-0 max-w-full box-border min-h-[44px] px-3.5 py-2 text-base sm:text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
            </div>
          </div>
          <div>
            <span className="block text-xs font-medium mb-2">Requested Mechanics</span>
            <div className="flex flex-wrap gap-2">
              {['RSVP & QR Check-in', 'Envelope Reveal', 'Audio Room', 'Product Rotator', 'Private Password Gate'].map(
                (f) => {
                  const on = features.includes(f);
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleFeature(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                        on
                          ? 'bg-[#181522] text-[#DDF44A] border-[#181522]'
                          : 'bg-[#FCFBF7] border-[#181522]/15 text-[#181522]'
                      }`}
                    >
                      {on ? '✓ ' : '+ '}
                      {f}
                    </button>
                  );
                }
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Creative Brief & Goals *</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us about your story, key moments, and interactive mechanics you envision..."
              className="w-full min-w-0 px-3.5 py-2 text-base sm:text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Reference Files (optional)</label>
            <input
              type="file"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []).map((f) => f.name))}
              className="block w-full text-xs text-[#5C5768]"
            />
          </div>
          {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#39216F]"
          >
            <Paintbrush className="w-4 h-4" /> Submit Studio Brief
          </button>
        </form>
      )}
    </div>
  );
};

export const DashboardRequestsPage: React.FC = () => {
  const { currentUser, state, updateCustomRequest, pushToast } = usePlatform();
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const orders = state.customRequests.filter(
    (r) => r.userId === currentUser.id || r.email.toLowerCase() === currentUser.email.toLowerCase()
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">Requests & Custom Orders</h1>
          <p className="text-sm text-[#5C5768]">
            Follow studio progress and reply directly on your custom design commissions.
          </p>
        </div>
        <Link
          to="/dashboard/custom-design"
          className="px-4 min-h-[38px] py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold inline-flex items-center justify-center self-start sm:self-auto shrink-0"
        >
          New Brief
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#181522]/10 p-12 text-center">
          <MessageSquare className="w-8 h-8 text-[#6842D9] mx-auto mb-2" />
          <p className="text-sm text-[#5C5768]">You have no custom design requests yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-[#6842D9]">
                    {order.status} · {order.budgetRange}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-[#181522] mt-0.5">
                    {order.projectTitle}
                  </h2>
                  <p className="text-xs text-[#5C5768]">
                    {order.projectType} · Target: {order.expectedDeliveryDate}
                  </p>
                </div>
                <span className="text-xs text-[#5C5768]">
                  Submitted {new Date(order.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="space-y-2 bg-[#FCFBF7] p-4 rounded-xl border border-[#181522]/10">
                {order.messages.map((m) => (
                  <div key={m.id} className="text-xs">
                    <span className="font-semibold text-[#181522]">{m.senderName}</span>{' '}
                    <span className="text-[#5C5768]">({m.senderRole === 'team' ? 'Studio' : 'You'}):</span>{' '}
                    <span className="text-[#4A4656]">{m.body}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={replyText[order.id] || ''}
                  onChange={(e) => setReplyText((prev) => ({ ...prev, [order.id]: e.target.value }))}
                  placeholder="Write a reply to the design team..."
                  className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const txt = (replyText[order.id] || '').trim();
                    if (!txt) {
                      pushToast('error', 'Enter a reply message first');
                      return;
                    }
                    updateCustomRequest(order.id, {}, txt, 'customer');
                    setReplyText((prev) => ({ ...prev, [order.id]: '' }));
                    pushToast('success', 'Message sent');
                  }}
                  className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-lg bg-[#181522] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" /> Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
