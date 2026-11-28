import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Plus,
  QrCode,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePlatform } from '../../context/PlatformContext';
import { TemplateMicrositeRenderer } from '../../components/templates/TemplateMicrositeRenderer';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { generateId, generateQrToken, isValidEmail, slugifyText } from '../../services/platformService';
import { GuestRegistration, RegistrationQuestion } from '../../types';

type ProjectTab = 'overview' | 'preview' | 'guests' | 'form' | 'checkin' | 'analytics' | 'settings';

export const ProjectWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    state,
    currentUser,
    saveProject,
    deleteProject,
    incrementProjectShare,
    addOrUpdateGuest,
    removeGuests,
    bulkImportGuests,
    validateQrCheckIn,
    pushToast,
  } = usePlatform();

  const project = state.projects.find((p) => p.id === id);
  const template = state.templates.find((t) => t.id === project?.templateId);

  const [tab, setTab] = useState<ProjectTab>('overview');
  const [guestSearch, setGuestSearch] = useState('');
  const [guestFilter, setGuestFilter] = useState<'all' | 'checked_in' | 'pending'>('all');
  const [rsvpFilter, setRsvpFilter] = useState<'all' | GuestRegistration['rsvpStatus']>('all');
  const [guestSort, setGuestSort] = useState<'newest' | 'name' | 'rsvp'>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Add / Edit / Detail Guest Modals
  const [addGuestOpen, setAddGuestOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestRegistration | null>(null);
  const [detailGuest, setDetailGuest] = useState<GuestRegistration | null>(null);
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestEmail, setNewGuestEmail] = useState('');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [newGuestRsvp, setNewGuestRsvp] = useState<GuestRegistration['rsvpStatus']>('attending');
  const [newGuestNotes, setNewGuestNotes] = useState('');
  const [qrViewGuest, setQrViewGuest] = useState<GuestRegistration | null>(null);

  // Check-in scanner state
  const [tokenInput, setTokenInput] = useState('');
  const [checkInFeedback, setCheckInFeedback] = useState<{
    status: 'checked_in' | 'already_checked_in' | 'invalid';
    guest?: GuestRegistration;
  } | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Registration Form Configurator local state
  const [regMode, setRegMode] = useState(project?.registrationSettings.mode || 'rsvp');
  const [regEnabled, setRegEnabled] = useState(project?.registrationSettings.enabled ?? true);
  const [regCapacity, setRegCapacity] = useState(String(project?.registrationSettings.capacityLimit || ''));
  const [regDeadline, setRegDeadline] = useState(project?.registrationSettings.deadline || '');
  const [regRequireQr, setRegRequireQr] = useState(project?.registrationSettings.requireQrTicket ?? true);
  const [regConfirmMsg, setRegConfirmMsg] = useState(
    project?.registrationSettings.confirmationMessage || 'Your spot is confirmed.'
  );
  const [newQLabel, setNewQLabel] = useState('');
  const [newQType, setNewQType] = useState<RegistrationQuestion['type']>('text');
  const [newQRequired, setNewQRequired] = useState(false);
  const [newQOptions, setNewQOptions] = useState('Option A, Option B');

  // Settings Tab local state
  const [editTitle, setEditTitle] = useState(project?.title || '');
  const [editSlug, setEditSlug] = useState(project?.slug || '');
  const [editVisibility, setEditVisibility] = useState(project?.visibility || 'public');
  const [editSocialTitle, setEditSocialTitle] = useState(project?.sharing.socialTitle || '');
  const [editSocialDesc, setEditSocialDesc] = useState(project?.sharing.socialDescription || '');
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Sync workspace state whenever route :id changes
  useEffect(() => {
    if (!project) return;
    setTab('overview');
    setSelectedIds([]);
    setRegMode(project.registrationSettings.mode);
    setRegEnabled(project.registrationSettings.enabled);
    setRegCapacity(String(project.registrationSettings.capacityLimit || ''));
    setRegDeadline(project.registrationSettings.deadline || '');
    setRegRequireQr(project.registrationSettings.requireQrTicket);
    setRegConfirmMsg(project.registrationSettings.confirmationMessage || 'Your spot is confirmed.');
    setEditTitle(project.title);
    setEditSlug(project.slug);
    setEditVisibility(project.visibility);
    setEditSocialTitle(project.sharing.socialTitle || '');
    setEditSocialDesc(project.sharing.socialDescription || '');
  }, [project?.id]);

  const projectGuests = useMemo(() => {
    if (!project) return [];
    const filtered = state.registrations.filter((r) => {
      if (r.projectId !== project.id) return false;
      if (guestFilter === 'checked_in' && r.attendanceStatus !== 'checked_in') return false;
      if (guestFilter === 'pending' && r.attendanceStatus === 'checked_in') return false;
      if (rsvpFilter !== 'all' && r.rsvpStatus !== rsvpFilter) return false;
      if (guestSearch.trim()) {
        const q = guestSearch.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.qrCodeToken.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (guestSort === 'name') return a.name.localeCompare(b.name);
      if (guestSort === 'rsvp') return a.rsvpStatus.localeCompare(b.rsvpStatus);
      return new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime();
    });
  }, [state.registrations, project, guestFilter, rsvpFilter, guestSort, guestSearch]);

  const simulatedChartData = useMemo(() => {
    const base = Math.max(12, Math.floor((project?.analytics.views || 40) / 7));
    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => ({
      day,
      views: Math.round(base * (0.65 + ((idx * 3) % 5) * 0.22)),
      responses: Math.max(1, Math.round((projectGuests.length / 7) * (idx % 3 === 0 ? 1.6 : 0.8))),
    }));
  }, [project?.analytics.views, projectGuests.length]);

  if (!project || !template) {
    return (
      <div className="bg-white rounded-xl border border-[#181522]/10 p-10 text-center space-y-4">
        <h1 className="font-display text-xl font-semibold text-[#181522]">Experience not found</h1>
        <p className="text-sm text-[#5C5768]">
          This project may have been removed or belongs to another demonstration account.
        </p>
        <Link
          to="/dashboard/experiences"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6842D9] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Experiences
        </Link>
      </div>
    );
  }

  const openAddGuestModal = () => {
    setEditingGuest(null);
    setNewGuestName('');
    setNewGuestEmail('');
    setNewGuestPhone('');
    setNewGuestRsvp('attending');
    setNewGuestNotes('');
    setAddGuestOpen(true);
  };

  const openEditGuestModal = (g: GuestRegistration) => {
    setEditingGuest(g);
    setNewGuestName(g.name);
    setNewGuestEmail(g.email);
    setNewGuestPhone(g.phone || '');
    setNewGuestRsvp(g.rsvpStatus);
    setNewGuestNotes(g.notes || '');
    setAddGuestOpen(true);
  };

  const handleAddGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuestName.trim() || !isValidEmail(newGuestEmail)) {
      pushToast('error', 'Valid name and email required');
      return;
    }
    const guest: GuestRegistration = editingGuest
      ? {
          ...editingGuest,
          name: newGuestName.trim(),
          email: newGuestEmail.trim(),
          phone: newGuestPhone.trim() || undefined,
          rsvpStatus: newGuestRsvp,
          notes: newGuestNotes.trim() || undefined,
        }
      : {
          id: generateId('reg'),
          projectId: project.id,
          name: newGuestName.trim(),
          email: newGuestEmail.trim(),
          phone: newGuestPhone.trim() || undefined,
          rsvpStatus: newGuestRsvp,
          attendanceStatus: 'pending',
          qrCodeToken: generateQrToken(project.slug),
          registeredAt: new Date().toISOString(),
          answers: {},
          notes: newGuestNotes.trim() || undefined,
        };
    addOrUpdateGuest(guest);
    setEditingGuest(null);
    setNewGuestName('');
    setNewGuestEmail('');
    setNewGuestPhone('');
    setNewGuestNotes('');
    setAddGuestOpen(false);
    pushToast(
      'success',
      editingGuest ? 'Guest record updated' : 'Guest added',
      editingGuest ? guest.name : `Pass ${guest.qrCodeToken} generated.`
    );
  };

  const handleExportCsv = () => {
    const header = 'Name,Email,Phone,RSVP Status,Attendance,QR Token,Registered At\n';
    const rows = projectGuests
      .map(
        (g) =>
          `"${g.name.replace(/"/g, '""')}","${g.email}","${g.phone || ''}","${g.rsvpStatus}","${g.attendanceStatus}","${g.qrCodeToken}","${g.registeredAt}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.slug}-guests.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'Guest list exported', `${projectGuests.length} rows saved as CSV.`);
  };

  const handleDemoCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).filter(Boolean).slice(1);
      const parsed = lines
        .map((line) => {
          const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
          return { name: cols[0] || '', email: cols[1] || '', phone: cols[2] };
        })
        .filter((g) => g.name && isValidEmail(g.email));
      if (parsed.length === 0) {
        pushToast('error', 'No valid rows found', 'Ensure CSV includes Name,Email columns.');
        return;
      }
      const added = bulkImportGuests(project.id, parsed);
      pushToast('success', `Imported ${added} guests`, 'Unique QR tokens generated automatically.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRunCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    const res = validateQrCheckIn(project.id, tokenInput);
    setCheckInFeedback(res);
    if (res.status === 'checked_in') {
      pushToast('success', 'Guest Checked In', res.guest?.name);
    } else if (res.status === 'already_checked_in') {
      pushToast('info', 'Pass already redeemed', res.guest?.name);
    } else {
      pushToast('error', 'Unrecognized QR Pass');
    }
  };

  const toggleWebcamScanner = async () => {
    if (cameraActive) {
      const stream = videoRef.current?.srcObject as MediaStream | null;
      stream?.getTracks().forEach((t) => t.stop());
      setCameraActive(false);
      return;
    }
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraError(
        'Camera permission unavailable in this browser frame. Use manual QR token verification below or click any guest pass to simulate scanning.'
      );
    }
  };

  const handleSaveFormConfig = () => {
    saveProject({
      ...project,
      registrationSettings: {
        ...project.registrationSettings,
        enabled: regEnabled,
        mode: regMode as any,
        capacityLimit: regCapacity ? Number(regCapacity) : undefined,
        deadline: regDeadline || undefined,
        requireQrTicket: regRequireQr,
        confirmationMessage: regConfirmMsg,
      },
    });
    pushToast('success', 'Registration settings saved');
  };

  const handleAddQuestion = () => {
    if (!newQLabel.trim()) {
      pushToast('error', 'Enter a question label first');
      return;
    }
    const parsedOptions =
      newQType === 'single_select' || newQType === 'multi_select'
        ? newQOptions
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        : undefined;
    const q: RegistrationQuestion = {
      id: generateId('q'),
      label: newQLabel.trim(),
      type: newQType,
      required: newQRequired,
      options: parsedOptions && parsedOptions.length > 0 ? parsedOptions : undefined,
    };
    saveProject({
      ...project,
      registrationSettings: {
        ...project.registrationSettings,
        customQuestions: [...project.registrationSettings.customQuestions, q],
      },
    });
    setNewQLabel('');
    setNewQRequired(false);
    pushToast('success', 'Form field added');
  };

  const handleSaveProjectSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveProject({
      ...project,
      title: editTitle.trim() || project.title,
      slug: slugifyText(editSlug) || project.slug,
      visibility: editVisibility as 'public' | 'unlisted',
      sharing: {
        ...project.sharing,
        socialTitle: editSocialTitle.trim() || editTitle.trim() || project.title,
        socialDescription: editSocialDesc.trim() || project.sharing.socialDescription,
      },
    });
    if (!res.ok) {
      pushToast('error', 'Could not update settings', res.error);
      return;
    }
    pushToast('success', 'Experience settings updated');
  };

  const isOwnedOrAdmin = project.ownerId === currentUser?.id || currentUser?.role === 'admin';
  if (!isOwnedOrAdmin) {
    return (
      <div className="bg-white rounded-xl border border-[#181522]/10 p-8 text-center">
        <p className="text-sm text-[#5C5768]">You do not have access to this workspace project.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-xl border border-[#181522]/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#5C5768]">
            <Link to="/dashboard/experiences" className="hover:text-[#181522] inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> My Experiences
            </Link>
            <span>/</span>
            <span className="uppercase font-semibold text-[#6842D9]">{project.status}</span>
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#181522]">{project.title}</h1>
          <p className="text-xs font-mono text-[#5C5768]">
            {template.name} · /m/{project.slug}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/create?projectId=${project.id}`}
            className="min-h-[38px] px-3.5 py-2 rounded-lg border border-[#181522]/15 text-xs font-semibold text-[#181522] hover:bg-[#F3F1EE] inline-flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit Content
          </Link>
          <Link
            to={`/builder?projectId=${project.id}`}
            className="min-h-[38px] px-3.5 py-2 rounded-lg border border-[#181522]/15 text-xs font-semibold text-[#181522] hover:bg-[#F3F1EE] inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#6842D9]" /> Visual Builder
          </Link>
          {project.status === 'published' ? (
            <Link
              to={`/m/${project.slug}`}
              className="min-h-[38px] px-4 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold hover:bg-[#39216F] inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Open Live Link
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                const res = saveProject({ ...project, status: 'published', publishedAt: new Date().toISOString() }, true);
                if (res.ok) pushToast('success', 'Published!', `/m/${project.slug} is now live.`);
                else pushToast('error', 'Slug conflict', res.error);
              }}
              className="min-h-[38px] px-4 py-2 rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#cbe13b]"
            >
              Publish Now
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar bg-white rounded-xl border border-[#181522]/10 p-2">
        {(
          [
            ['overview', 'Overview'],
            ['preview', 'Live Preview'],
            ['guests', `Guests & RSVPs (${projectGuests.length})`],
            ['form', 'Registration Form'],
            ['checkin', 'QR Check-in'],
            ['analytics', 'Analytics'],
            ['settings', 'Sharing & Settings'],
          ] as [ProjectTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3.5 min-h-[38px] rounded-lg text-xs font-semibold transition-colors shrink-0 whitespace-nowrap ${
              tab === key
                ? 'bg-[#181522] text-[#FCFBF7]'
                : 'text-[#5C5768] hover:bg-[#F3F1EE] hover:text-[#181522]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-[#181522]/12 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#181522]/10 overflow-hidden">
              <div className="p-5">
                <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768]">01 / Views</p>
                <p className="font-display text-2xl font-semibold tabular-nums mt-1">
                  {project.analytics.views}
                </p>
              </div>
              <div className="p-5">
                <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768]">02 / Registrations</p>
                <p className="font-display text-2xl font-semibold tabular-nums mt-1">
                  {projectGuests.length}
                </p>
              </div>
              <div className="p-5">
                <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#5C5768]">03 / Checked In</p>
                <p className="font-display text-2xl font-semibold tabular-nums mt-1 text-emerald-700">
                  {projectGuests.filter((g) => g.attendanceStatus === 'checked_in').length}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#181522]/12 p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-[#181522]">Experience Details</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <dt className="text-[#5C5768]">Template Base</dt>
                  <dd className="font-medium text-[#181522] mt-0.5">{template.name}</dd>
                </div>
                <div>
                  <dt className="text-[#5C5768]">Registration Mode</dt>
                  <dd className="font-medium text-[#181522] mt-0.5 uppercase">
                    {project.registrationSettings.enabled ? project.registrationSettings.mode : 'Disabled'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C5768]">Last Updated</dt>
                  <dd className="font-medium text-[#181522] mt-0.5">
                    {new Date(project.updatedAt).toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C5768]">QR Ticketing</dt>
                  <dd className="font-medium text-[#181522] mt-0.5">
                    {project.registrationSettings.requireQrTicket ? 'Issued on registration' : 'Not required'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#181522]/10 p-6 flex flex-col items-center text-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#181522]">Share QR Code</h2>
              <p className="text-xs text-[#5C5768] mt-1">Scan to open /m/{project.slug}</p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#181522]/10">
              <QRCodeSVG
                value={`${window.location.origin}/m/${project.slug}`}
                size={148}
                fgColor="#181522"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`${window.location.origin}/m/${project.slug}`).catch(() => {});
                incrementProjectShare(project.id);
                pushToast('success', 'Experience URL copied');
              }}
              className="w-full py-2 px-3 rounded-lg border border-[#181522]/15 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F3F1EE]"
            >
              <Copy className="w-3.5 h-3.5" /> Copy Link
            </button>
          </div>
        </div>
      )}

      {tab === 'preview' && (
        <div className="bg-white rounded-xl border border-[#181522]/10 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#181522]/10 flex flex-wrap items-center justify-between gap-2 bg-[#FCFBF7]">
            <span className="text-xs font-mono text-[#5C5768]">
              Interactive Preview · Submissions disabled in preview mode
            </span>
            <Link to={`/m/${project.slug}`} className="text-xs font-semibold text-[#6842D9] hover:underline shrink-0">
              Open Live Page →
            </Link>
          </div>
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
            builderSections={project.builderMode ? project.builderSections : undefined}
            previewMode
          />
        </div>
      )}

      {(tab === 'guests' || tab === 'form' || tab === 'checkin') &&
        !project.registrationSettings.enabled &&
        !template.supportsRegistration &&
        !template.supportsEnquiry && (
          <div className="p-4 rounded-xl bg-[#F0EBFF]/70 border border-[#6842D9]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <span className="text-[#39216F]">
              Registration & QR ticketing are currently disabled on this showcase format ({template.name}).
            </span>
            <button
              type="button"
              onClick={() => {
                setRegEnabled(true);
                setRegMode('registration');
                saveProject({
                  ...project,
                  registrationSettings: { ...project.registrationSettings, enabled: true, mode: 'registration' },
                });
                pushToast('success', 'Public response form enabled');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-[#6842D9] text-white font-semibold shrink-0"
            >
              Enable Response Form
            </button>
          </div>
        )}

      {tab === 'guests' && (
        <div className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 min-w-0">
              <div className="relative w-full sm:w-56 min-w-0">
                <Search className="w-4 h-4 text-[#5C5768] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder="Search guest or QR..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
                />
              </div>
              <CustomSelect
                value={guestFilter}
                onChange={(v) => setGuestFilter(v as any)}
                className="w-full sm:w-40"
                options={[
                  { value: 'all', label: 'All Attendance' },
                  { value: 'checked_in', label: 'Checked In' },
                  { value: 'pending', label: 'Awaiting Arrival' },
                ]}
              />
              <CustomSelect
                value={rsvpFilter}
                onChange={(v) => setRsvpFilter(v as any)}
                className="w-full sm:w-36"
                options={[
                  { value: 'all', label: 'All RSVP' },
                  { value: 'attending', label: 'Attending' },
                  { value: 'registered', label: 'Registered' },
                  { value: 'maybe', label: 'Tentative' },
                  { value: 'declined', label: 'Declined' },
                ]}
              />
              <CustomSelect
                value={guestSort}
                onChange={(v) => setGuestSort(v as any)}
                className="w-full sm:w-36"
                options={[
                  { value: 'newest', label: 'Newest First' },
                  { value: 'name', label: 'Name A–Z' },
                  { value: 'rsvp', label: 'RSVP Status' },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openAddGuestModal}
                className="min-h-[38px] px-3.5 py-2 rounded-lg bg-[#6842D9] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#39216F]"
              >
                <UserPlus className="w-3.5 h-3.5" /> Add Guest
              </button>
              <label className="min-h-[38px] px-3.5 py-2 rounded-lg border border-[#181522]/15 text-xs font-semibold cursor-pointer hover:bg-[#F3F1EE] inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>Import CSV</span>
                <input type="file" accept=".csv,text/csv" onChange={handleDemoCsvImport} className="hidden" />
              </label>
              <button
                type="button"
                onClick={handleExportCsv}
                className="min-h-[38px] px-3.5 py-2 rounded-lg border border-[#181522]/15 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F3F1EE]"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>

          {selectedIds.length > 0 && (
            <div className="px-4 py-2.5 rounded-lg bg-[#F0EBFF] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#39216F]">{selectedIds.length} guests selected</span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    selectedIds.forEach((gid) => {
                      const g = projectGuests.find((x) => x.id === gid);
                      if (g) validateQrCheckIn(project.id, g.qrCodeToken);
                    });
                    setSelectedIds([]);
                    pushToast('success', 'Selected guests marked checked-in');
                  }}
                  className="px-3 py-1.5 rounded bg-[#6842D9] text-white font-semibold"
                >
                  Mark Checked In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeGuests(selectedIds);
                    setSelectedIds([]);
                    pushToast('info', 'Removed selected guests');
                  }}
                  className="px-3 py-1.5 rounded bg-[#DC2626] text-white font-semibold"
                >
                  Delete Selected
                </button>
              </div>
            </div>
          )}

          {projectGuests.length === 0 ? (
            <p className="text-sm text-[#5C5768] py-10 text-center">
              No guest records found for this filter.
            </p>
          ) : (
            <>
              <div className="sm:hidden divide-y divide-[#181522]/10 border-t border-[#181522]/10">
                {projectGuests.map((g) => (
                  <div key={g.id} className="py-3.5 space-y-2.5 text-xs">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(g.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked ? [...prev, g.id] : prev.filter((x) => x !== g.id)
                          )
                        }
                        className="mt-1 shrink-0"
                        aria-label={`Select ${g.name}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#181522] truncate">{g.name}</p>
                            <p className="text-[#5C5768] truncate">
                              {g.email} {g.phone ? `· ${g.phone}` : ''}
                            </p>
                          </div>
                          {g.attendanceStatus === 'checked_in' ? (
                            <span className="text-emerald-700 font-semibold shrink-0">Checked In</span>
                          ) : (
                            <span className="text-[#5C5768] capitalize shrink-0">{g.rsvpStatus}</span>
                          )}
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[#6842D9] truncate">{g.qrCodeToken}</span>
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setDetailGuest(g)}
                              className="px-2.5 min-h-[34px] rounded border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE]"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditGuestModal(g)}
                              className="px-2.5 min-h-[34px] rounded border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setQrViewGuest(g)}
                              className="px-2.5 min-h-[34px] rounded border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE]"
                            >
                              QR
                            </button>
                            {g.attendanceStatus !== 'checked_in' && (
                              <button
                                type="button"
                                onClick={() => {
                                  validateQrCheckIn(project.id, g.qrCodeToken);
                                  pushToast('success', 'Checked in', g.name);
                                }}
                                className="px-2.5 min-h-[34px] rounded bg-emerald-700 text-white font-medium"
                              >
                                Check In
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                removeGuests([g.id]);
                                pushToast('info', 'Guest removed', g.name);
                              }}
                              aria-label={`Remove ${g.name}`}
                              className="px-2 min-h-[34px] rounded border border-red-200 text-[#DC2626]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#181522]/10 text-[#5C5768]">
                      <th className="py-2.5 px-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.length === projectGuests.length && projectGuests.length > 0}
                          onChange={(e) =>
                            setSelectedIds(e.target.checked ? projectGuests.map((g) => g.id) : [])
                          }
                        />
                      </th>
                      <th className="py-2.5 font-medium">Guest</th>
                      <th className="py-2.5 font-medium">RSVP</th>
                      <th className="py-2.5 font-medium">Attendance</th>
                      <th className="py-2.5 font-medium">Registered</th>
                      <th className="py-2.5 font-medium">QR Pass</th>
                      <th className="py-2.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#181522]/10">
                    {projectGuests.map((g) => (
                      <tr key={g.id} className="hover:bg-[#FCFBF7]">
                        <td className="py-3 px-2">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(g.id)}
                            onChange={(e) =>
                              setSelectedIds((prev) =>
                                e.target.checked ? [...prev, g.id] : prev.filter((x) => x !== g.id)
                              )
                            }
                          />
                        </td>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-[#181522]">{g.name}</p>
                          <p className="text-[#5C5768]">
                            {g.email} {g.phone ? `· ${g.phone}` : ''}
                          </p>
                        </td>
                        <td className="py-3 pr-3 capitalize">{g.rsvpStatus}</td>
                        <td className="py-3 pr-3">
                          {g.attendanceStatus === 'checked_in' ? (
                            <span className="text-emerald-700 font-semibold">Checked In</span>
                          ) : (
                            <span className="text-[#5C5768]">Pending</span>
                          )}
                        </td>
                        <td className="py-3 pr-3 text-[#5C5768] tabular-nums">
                          {new Date(g.registeredAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 pr-3 font-mono text-[#6842D9]">{g.qrCodeToken}</td>
                        <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailGuest(g)}
                            className="px-2 py-1 rounded border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE]"
                          >
                            Answers
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditGuestModal(g)}
                            className="px-2 py-1 rounded border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setQrViewGuest(g)}
                            className="px-2 py-1 rounded border border-[#181522]/15 text-[#181522] hover:bg-[#F3F1EE]"
                          >
                            QR
                          </button>
                          {g.attendanceStatus !== 'checked_in' && (
                            <button
                              type="button"
                              onClick={() => {
                                validateQrCheckIn(project.id, g.qrCodeToken);
                                pushToast('success', 'Checked in', g.name);
                              }}
                              className="px-2 py-1 rounded bg-emerald-700 text-white font-medium"
                            >
                              Check In
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              removeGuests([g.id]);
                              pushToast('info', 'Guest removed', g.name);
                            }}
                            aria-label={`Remove ${g.name}`}
                            className="px-2 py-1 rounded border border-red-200 text-[#DC2626] hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'form' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-[#181522]">Registration Behaviour</h2>
            <label className="flex items-center justify-between p-3 rounded-lg bg-[#FCFBF7] border border-[#181522]/10 cursor-pointer">
              <span className="text-sm font-medium text-[#181522]">Enable public form submissions</span>
              <input
                type="checkbox"
                checked={regEnabled}
                onChange={(e) => setRegEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#6842D9]"
              />
            </label>

            <CustomSelect
              label="Collection Mode"
              value={regMode}
              onChange={(v) => setRegMode(v as any)}
              options={[
                { value: 'rsvp', label: 'Event RSVP (Attending / Maybe / Declined)' },
                { value: 'registration', label: 'Ticketed Registration' },
                { value: 'enquiry', label: 'Contact / Waitlist Enquiry' },
                { value: 'none', label: 'No Form' },
              ]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label className="block text-xs font-medium text-[#181522] mb-1.5">
                  Capacity Limit (optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={regCapacity}
                  onChange={(e) => setRegCapacity(e.target.value)}
                  placeholder="Leave blank for unlimited"
                  className="w-full min-w-0 max-w-full box-border min-h-[44px] px-3.5 py-2 text-base sm:text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-medium text-[#181522] mb-1.5">
                  Response Deadline (optional)
                </label>
                <input
                  type="date"
                  value={regDeadline}
                  onChange={(e) => setRegDeadline(e.target.value)}
                  className="w-full min-w-0 max-w-full box-border min-h-[44px] px-3.5 py-2 text-base sm:text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
                />
              </div>
            </div>

            <label className="flex items-center justify-between p-3 rounded-lg bg-[#FCFBF7] border border-[#181522]/10 cursor-pointer">
              <span className="text-sm font-medium text-[#181522]">Require &amp; issue QR check-in pass</span>
              <input
                type="checkbox"
                checked={regRequireQr}
                onChange={(e) => setRegRequireQr(e.target.checked)}
                className="w-4 h-4 accent-[#6842D9]"
              />
            </label>

            <div>
              <label className="block text-xs font-medium text-[#181522] mb-1.5">
                Confirmation Message
              </label>
              <textarea
                rows={3}
                value={regConfirmMsg}
                onChange={(e) => setRegConfirmMsg(e.target.value)}
                className="w-full min-w-0 px-3.5 py-2 text-base sm:text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
            </div>

            <button
              type="button"
              onClick={handleSaveFormConfig}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F]"
            >
              Save Form Configuration
            </button>
          </div>

          <div className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-[#181522]">Custom Guest Questions</h2>
            <div className="space-y-2.5">
              {project.registrationSettings.customQuestions.length === 0 ? (
                <p className="text-xs text-[#5C5768]">No custom questions added yet.</p>
              ) : (
                project.registrationSettings.customQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-[#181522]/10 bg-[#FCFBF7]"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#181522]">{q.label}</p>
                      <p className="text-xs text-[#5C5768]">
                        {q.type.replace('_', ' ')} {q.required ? '· Required' : '· Optional'}
                        {q.options?.length ? ` · ${q.options.join(', ')}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        saveProject({
                          ...project,
                          registrationSettings: {
                            ...project.registrationSettings,
                            customQuestions: project.registrationSettings.customQuestions.filter(
                              (x) => x.id !== q.id
                            ),
                          },
                        });
                      }}
                      className="p-1.5 text-[#DC2626] hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 border-t border-[#181522]/10 space-y-3">
              <p className="text-xs font-semibold text-[#181522]">Add New Field</p>
              <input
                type="text"
                value={newQLabel}
                onChange={(e) => setNewQLabel(e.target.value)}
                placeholder="e.g. Dietary Requirements or Company"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
              <div className="flex flex-wrap items-center gap-3">
                <CustomSelect
                  value={newQType}
                  onChange={(v) => setNewQType(v as RegistrationQuestion['type'])}
                  className="flex-1 min-w-[160px]"
                  options={[
                    { value: 'text', label: 'Short Text' },
                    { value: 'email', label: 'Email Address' },
                    { value: 'phone', label: 'Phone Number' },
                    { value: 'single_select', label: 'Single Choice' },
                    { value: 'multi_select', label: 'Multi Choice' },
                  ]}
                />
                <label className="flex items-center gap-2 text-xs text-[#181522]">
                  <input
                    type="checkbox"
                    checked={newQRequired}
                    onChange={(e) => setNewQRequired(e.target.checked)}
                    className="accent-[#6842D9]"
                  />
                  Required
                </label>
              </div>
              {(newQType === 'single_select' || newQType === 'multi_select') && (
                <input
                  type="text"
                  value={newQOptions}
                  onChange={(e) => setNewQOptions(e.target.value)}
                  placeholder="Comma-separated choices (e.g. Option A, Option B, Option C)"
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
                />
              )}
              <button
                type="button"
                onClick={handleAddQuestion}
                className="px-4 py-2 rounded-lg bg-[#181522] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add Question
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'checkin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#181522]">QR Pass Validator (Demo)</h2>
              <p className="text-xs text-[#5C5768] mt-1">
                Enter a guest pass token (for example: <span className="font-mono">{projectGuests[0]?.qrCodeToken || 'PF-DEMO-1001'}</span>) or activate the camera frame.
              </p>
            </div>

            <form onSubmit={handleRunCheckIn} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Enter QR token e.g. PF-SOL-4821-XK"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] shrink-0"
              >
                Verify Pass
              </button>
            </form>

            {checkInFeedback && (
              <div
                className={`p-4 rounded-xl border text-sm flex items-start gap-3 ${
                  checkInFeedback.status === 'checked_in'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : checkInFeedback.status === 'already_checked_in'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {checkInFeedback.status === 'invalid' ? (
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-semibold">
                    {checkInFeedback.status === 'checked_in'
                      ? 'Valid Pass — Checked In'
                      : checkInFeedback.status === 'already_checked_in'
                      ? 'Already Checked In'
                      : 'Invalid or Unknown Token'}
                  </p>
                  {checkInFeedback.guest && (
                    <p className="text-xs mt-1">
                      {checkInFeedback.guest.name} ({checkInFeedback.guest.email}) · {checkInFeedback.guest.qrCodeToken}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#181522]/10 space-y-3">
              <button
                type="button"
                onClick={toggleWebcamScanner}
                className="px-4 py-2 rounded-lg border border-[#181522]/15 text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#F3F1EE]"
              >
                <Camera className="w-4 h-4 text-[#6842D9]" />
                <span>{cameraActive ? 'Stop Camera View' : 'Open Camera Viewfinder'}</span>
              </button>
              {cameraError && <p className="text-xs text-[#5C5768]">{cameraError}</p>}
              {cameraActive && (
                <div className="rounded-xl overflow-hidden bg-black aspect-video relative">
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                  <div className="absolute inset-0 border-2 border-[#DDF44A]/70 m-8 rounded-xl pointer-events-none" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#181522]/10 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#181522]">Quick Test Passes</h2>
            <p className="text-xs text-[#5C5768]">Click any guest below to populate and test check-in instantly.</p>
            <div className="space-y-2 max-h-80 overflow-y-auto pf-scroll">
              {projectGuests.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setTokenInput(g.qrCodeToken);
                    setCheckInFeedback(validateQrCheckIn(project.id, g.qrCodeToken));
                  }}
                  className="w-full text-left p-3 rounded-lg border border-[#181522]/10 hover:border-[#6842D9]/40 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#181522]">{g.name}</p>
                    <p className="font-mono text-[#6842D9]">{g.qrCodeToken}</p>
                  </div>
                  <span
                    className={`font-semibold ${
                      g.attendanceStatus === 'checked_in' ? 'text-emerald-700' : 'text-[#5C5768]'
                    }`}
                  >
                    {g.attendanceStatus === 'checked_in' ? 'Checked In' : 'Tap to Scan'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'analytics' && (
        <div className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#181522]">Experience Performance</h2>
              <p className="text-xs text-[#5C5768]">
                Simulated 7-day trend combined with live local view and registration counters.
              </p>
            </div>
            <span className="text-[11px] font-mono text-[#5C5768]">Demo Telemetry</span>
          </div>
          <div className="h-60 sm:h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={simulatedChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5C5768' }} />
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
                <Area type="monotone" dataKey="views" stroke="#6842D9" fill="#F0EBFF" strokeWidth={2} />
                <Area type="monotone" dataKey="responses" stroke="#181522" fill="#DDF44A" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={handleSaveProjectSettings} className="bg-white rounded-xl border border-[#181522]/10 p-4 sm:p-6 space-y-5 max-w-2xl">
          <h2 className="font-display text-lg font-semibold text-[#181522]">Sharing & Visibility</h2>
          <div>
            <label className="block text-xs font-medium text-[#181522] mb-1.5">Experience Title</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#181522] mb-1.5">Public URL Slug</label>
            <div className="flex items-center min-w-0">
              <span className="px-3 py-2 text-xs font-mono bg-[#F3F1EE] border border-r-0 border-[#181522]/15 rounded-l-lg text-[#5C5768] shrink-0">
                /m/
              </span>
              <input
                type="text"
                value={editSlug}
                onChange={(e) => setEditSlug(slugifyText(e.target.value))}
                className="flex-1 min-w-0 px-3.5 py-2 text-sm font-mono rounded-r-lg border border-[#181522]/15 bg-[#FCFBF7]"
              />
            </div>
          </div>
          <CustomSelect
            label="Visibility"
            value={editVisibility}
            onChange={(v) => setEditVisibility(v as 'public' | 'unlisted')}
            options={[
              { value: 'public', label: 'Public — Indexed & Shareable' },
              { value: 'unlisted', label: 'Unlisted — Direct Link Only' },
            ]}
          />
          <div>
            <label className="block text-xs font-medium text-[#181522] mb-1.5">Social Share Title</label>
            <input
              type="text"
              value={editSocialTitle}
              onChange={(e) => setEditSocialTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#181522] mb-1.5">Social Share Description</label>
            <textarea
              rows={2}
              value={editSocialDesc}
              onChange={(e) => setEditSocialDesc(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-[#FCFBF7]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#181522]/10">
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F]"
            >
              Save Changes
            </button>
            <div className="flex flex-wrap items-center gap-4">
              {project.status === 'published' && (
                <button
                  type="button"
                  onClick={() => setConfirmUnpublish(true)}
                  className="text-xs font-semibold text-[#5C5768] hover:text-[#181522] hover:underline"
                >
                  Unpublish to Draft
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs font-semibold text-[#DC2626] hover:underline"
              >
                Delete Experience
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Add / Edit Guest Modal */}
      <Modal
        open={addGuestOpen}
        onClose={() => {
          setAddGuestOpen(false);
          setEditingGuest(null);
        }}
        title={editingGuest ? `Edit Guest · ${editingGuest.name}` : 'Add Guest Manually'}
      >
        <form onSubmit={handleAddGuestSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={newGuestName}
              onChange={(e) => setNewGuestName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input
              type="email"
              required
              value={newGuestEmail}
              onChange={(e) => setNewGuestEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Phone (optional)</label>
            <input
              type="tel"
              value={newGuestPhone}
              onChange={(e) => setNewGuestPhone(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
          </div>
          <CustomSelect
            label="RSVP Status"
            value={newGuestRsvp}
            onChange={(v) => setNewGuestRsvp(v as any)}
            options={[
              { value: 'attending', label: 'Attending' },
              { value: 'registered', label: 'Registered' },
              { value: 'maybe', label: 'Maybe' },
              { value: 'declined', label: 'Declined' },
            ]}
          />
          <div>
            <label className="block text-xs font-medium mb-1">Host Note (optional)</label>
            <input
              type="text"
              value={newGuestNotes}
              onChange={(e) => setNewGuestNotes(e.target.value)}
              placeholder="VIP seating, dietary tag, etc."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#181522]/15 bg-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F]"
          >
            {editingGuest ? 'Save Guest Changes' : 'Add Guest & Generate QR Pass'}
          </button>
        </form>
      </Modal>

      {/* Guest Custom Answers & Details Modal */}
      <Modal
        open={Boolean(detailGuest)}
        onClose={() => setDetailGuest(null)}
        title={detailGuest?.name || 'Guest Details'}
        subtitle={detailGuest?.email}
      >
        {detailGuest && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-[#F3F1EE] p-3.5 rounded-xl">
              <div>
                <p className="text-[#5C5768]">RSVP Status</p>
                <p className="font-semibold capitalize mt-0.5">{detailGuest.rsvpStatus}</p>
              </div>
              <div>
                <p className="text-[#5C5768]">Attendance</p>
                <p className="font-semibold mt-0.5">
                  {detailGuest.attendanceStatus === 'checked_in'
                    ? `Checked In (${detailGuest.checkedInAt ? new Date(detailGuest.checkedInAt).toLocaleTimeString() : 'Verified'})`
                    : 'Pending Arrival'}
                </p>
              </div>
              <div>
                <p className="text-[#5C5768]">Registered At</p>
                <p className="font-semibold mt-0.5">{new Date(detailGuest.registeredAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[#5C5768]">QR Token</p>
                <p className="font-mono text-[#6842D9] font-semibold mt-0.5">{detailGuest.qrCodeToken}</p>
              </div>
            </div>

            {detailGuest.notes && (
              <div className="p-3 rounded-xl border border-[#181522]/10 bg-[#FCFBF7]">
                <p className="text-[#5C5768] mb-0.5">Host Note</p>
                <p className="font-medium text-[#181522]">{detailGuest.notes}</p>
              </div>
            )}

            <div className="space-y-2">
              <p className="font-semibold text-[#181522]">Submitted Custom Question Answers</p>
              {Object.keys(detailGuest.answers || {}).length === 0 ? (
                <p className="text-[#5C5768]">No custom question answers submitted.</p>
              ) : (
                <div className="divide-y divide-[#181522]/10 border border-[#181522]/10 rounded-xl bg-white">
                  {Object.entries(detailGuest.answers).map(([k, v]) => (
                    <div key={k} className="p-3 flex justify-between gap-4">
                      <span className="text-[#5C5768]">{k}</span>
                      <span className="font-medium text-[#181522] text-right">{v || '—'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* QR Ticket Preview Modal */}
      <Modal
        open={Boolean(qrViewGuest)}
        onClose={() => setQrViewGuest(null)}
        title="Guest QR Pass (Demonstration)"
        subtitle={qrViewGuest?.name}
      >
        {qrViewGuest && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-white border border-[#181522]/10 rounded-xl">
              <QRCodeSVG value={qrViewGuest.qrCodeToken} size={180} fgColor="#181522" />
            </div>
            <div>
              <p className="font-mono text-base font-semibold text-[#6842D9]">{qrViewGuest.qrCodeToken}</p>
              <p className="text-xs text-[#5C5768] mt-1">{qrViewGuest.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(qrViewGuest.qrCodeToken).catch(() => {});
                pushToast('success', 'Token copied');
              }}
              className="px-4 py-2 rounded-lg border border-[#181522]/15 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5" /> Copy Token
            </button>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmUnpublish}
        onClose={() => setConfirmUnpublish(false)}
        onConfirm={() => {
          saveProject({ ...project, status: 'draft' }, true);
          pushToast('info', 'Moved back to drafts');
        }}
        title="Unpublish Experience?"
        message="This moves your microsite back to Draft status so public visitors will no longer see /m/slug until republished."
        confirmLabel="Move to Draft"
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteProject(project.id);
          pushToast('info', 'Experience deleted', project.title);
          navigate('/dashboard/experiences');
        }}
        title="Delete Experience Permanently?"
        message={`This removes "${project.title}" and all associated guest registrations from your local workspace.`}
        confirmLabel="Delete Experience"
        destructive
      />
    </div>
  );
};
