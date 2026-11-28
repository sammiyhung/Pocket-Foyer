import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePlatform } from '../../context/PlatformContext';
import { TemplateMicrositeRenderer } from '../../components/templates/TemplateMicrositeRenderer';
import { SafeImage } from '../../components/ui/SafeImage';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { ConfirmDialog } from '../../components/ui/Modal';
import { ArchitecturalCornerMarks } from '../../components/ui/FoyerIcon';
import { generateId, isSlugUnique, slugifyText } from '../../services/platformService';
import { MediaAssetItem, ProjectRecord, RegistrationQuestion, TemplateCategory } from '../../types';

const STEPS = [
  'Purpose',
  'Template',
  'Content',
  'Media',
  'Personalise',
  'Registration',
  'Preview',
  'Publish',
  'Live',
];

const PURPOSES: { category: TemplateCategory; desc: string }[] = [
  { category: 'Weddings & Celebrations', desc: 'Weddings, milestone birthdays, naming days & dinners' },
  { category: 'Products & Promotions', desc: 'Fragrances, fashion lookbooks, drops & pop-ups' },
  { category: 'Events & Conferences', desc: 'Summits, workshops, masterclasses & forums' },
  { category: 'Entertainment & Releases', desc: 'Music albums, film premieres & book launches' },
  { category: 'Business & Brands', desc: 'Menus, architectural showcases & studios' },
  { category: 'Professional & Portfolio', desc: 'Maker folios & digital business cards' },
  { category: 'Personal Stories', desc: 'Tributes, timelines & keepsake letters' },
  { category: 'Seasonal Experiences', desc: 'Holiday dinners & year-end reflections' },
  { category: 'Culture & Community', desc: 'Festivals, community reports & open days' },
  { category: 'Unconventional Experiences', desc: 'Scratch surprises & time capsules' },
];

const DRAFT_RECOVERY_KEY = 'pocket_foyer_active_creation_draft_id';

export const CreateExperiencePage: React.FC = () => {
  const { state, currentUser, saveProject, incrementProjectShare, pushToast } = usePlatform();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const paramTemplateId = searchParams.get('template');
  const paramProjectId = searchParams.get('projectId');
  const paramPurpose = searchParams.get('purpose');

  const [step, setStep] = useState<number>(0);
  const [purpose, setPurpose] = useState<string>(paramPurpose || 'Weddings & Celebrations');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    paramTemplateId || state.templates[0]?.id || ''
  );

  // Project draft state
  const [projectId, setProjectId] = useState<string>(() => {
    if (paramProjectId) return paramProjectId;
    const savedId = window.localStorage.getItem(DRAFT_RECOVERY_KEY);
    if (savedId && state.projects.some((p) => p.id === savedId && p.status === 'draft')) {
      return savedId;
    }
    return generateId('prj');
  });

  const existingProject = useMemo(
    () => state.projects.find((p) => p.id === projectId),
    [state.projects, projectId]
  );

  const template = useMemo(
    () =>
      state.templates.find((t) => t.id === selectedTemplateId) ||
      state.templates[0],
    [state.templates, selectedTemplateId]
  );

  const [title, setTitle] = useState(existingProject?.title || '');
  const [slug, setSlug] = useState(existingProject?.slug || '');
  const [visibility, setVisibility] = useState<'public' | 'unlisted'>(
    existingProject?.visibility || 'public'
  );
  const [content, setContent] = useState<Record<string, string>>(
    existingProject?.content || { ...template.defaultContent }
  );
  const [media, setMedia] = useState<MediaAssetItem[]>(
    existingProject?.media || [
      {
        id: generateId('med'),
        name: 'template-cover.jpg',
        type: 'image',
        url: template.coverImage,
        sizeBytes: 240000,
      },
    ]
  );
  const [themeId, setThemeId] = useState(existingProject?.personalisation.themeId || 'warm-ivory');
  const [buttonLabel, setButtonLabel] = useState(
    existingProject?.personalisation.buttonLabel || 'Confirm Attendance'
  );
  const [introEnabled, setIntroEnabled] = useState(
    existingProject?.personalisation.introEnabled ?? true
  );
  const [ambientAudio, setAmbientAudio] = useState(
    existingProject?.personalisation.ambientAudioEnabled ?? false
  );
  const [closingMessage, setClosingMessage] = useState(
    existingProject?.personalisation.closingMessage || 'Thank you for stepping inside.'
  );
  const [enabledSections, setEnabledSections] = useState<string[]>(
    existingProject?.personalisation.enabledSections || [
      'countdown',
      'story',
      'schedule',
      'gallery',
      'rsvp',
    ]
  );

  const [regEnabled, setRegEnabled] = useState(
    existingProject?.registrationSettings.enabled ?? template.supportsRegistration
  );
  const [regMode, setRegMode] = useState<'rsvp' | 'registration' | 'enquiry' | 'none'>(
    existingProject?.registrationSettings.mode ||
      (template.supportsRegistration ? 'rsvp' : template.supportsEnquiry ? 'enquiry' : 'none')
  );
  const [capacityLimit, setCapacityLimit] = useState<string>(
    existingProject?.registrationSettings.capacityLimit?.toString() || ''
  );
  const [regDeadline, setRegDeadline] = useState(
    existingProject?.registrationSettings.deadline || ''
  );
  const [requireQr, setRequireQr] = useState(
    existingProject?.registrationSettings.requireQrTicket ?? true
  );
  const [confirmMessage, setConfirmMessage] = useState(
    existingProject?.registrationSettings.confirmationMessage ||
      'Your response has been recorded. See you soon!'
  );
  const [customQuestions, setCustomQuestions] = useState<RegistrationQuestion[]>(
    existingProject?.registrationSettings.customQuestions || []
  );
  const [newQuestionLabel, setNewQuestionLabel] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<RegistrationQuestion['type']>('text');
  const [newQuestionRequired, setNewQuestionRequired] = useState(false);
  const [newQuestionOptions, setNewQuestionOptions] = useState('Option A, Option B');

  const [socialTitle, setSocialTitle] = useState(existingProject?.sharing.socialTitle || '');
  const [socialDesc, setSocialDesc] = useState(existingProject?.sharing.socialDescription || '');
  const [socialImage, setSocialImage] = useState(existingProject?.sharing.socialImage || '');

  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [restartKey, setRestartKey] = useState(0);
  const [stepError, setStepError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [exitPromptOpen, setExitPromptOpen] = useState(false);
  const [recoveryBannerDismissed, setRecoveryBannerDismissed] = useState(false);

  const qrContainerRef = useRef<HTMLDivElement>(null);

  const hasRecoveredDraft =
    !paramProjectId &&
    !paramTemplateId &&
    !recoveryBannerDismissed &&
    Boolean(existingProject && existingProject.status === 'draft' && step < 8);

  const resetFreshWizard = () => {
    window.localStorage.removeItem(DRAFT_RECOVERY_KEY);
    const freshTpl = state.templates[0];
    setProjectId(generateId('prj'));
    setSelectedTemplateId(freshTpl.id);
    setPurpose(freshTpl.category);
    setTitle('');
    setSlug('');
    setVisibility('public');
    setContent({ ...freshTpl.defaultContent });
    setMedia([{ id: generateId('med'), name: 'cover.jpg', type: 'image', url: freshTpl.coverImage, sizeBytes: 220000 }]);
    setThemeId(freshTpl.personalisation.themes[0]?.id || 'warm-ivory');
    setButtonLabel('Confirm Attendance');
    setIntroEnabled(freshTpl.personalisation.supportsIntroSequence);
    setAmbientAudio(false);
    setClosingMessage('Thank you for stepping inside.');
    setEnabledSections(['countdown', 'story', 'schedule', 'gallery', 'rsvp']);
    setRegEnabled(freshTpl.supportsRegistration);
    setRegMode(freshTpl.supportsRegistration ? 'rsvp' : freshTpl.supportsEnquiry ? 'enquiry' : 'none');
    setCapacityLimit('');
    setRegDeadline('');
    setRequireQr(true);
    setConfirmMessage('Your response has been recorded. See you soon!');
    setCustomQuestions([]);
    setSocialTitle('');
    setSocialDesc('');
    setSocialImage('');
    setStep(0);
    setRecoveryBannerDismissed(true);
    pushToast('info', 'Started a fresh experience draft');
  };

  // Sync if launched directly with ?template=... or ?projectId=...
  useEffect(() => {
    if (paramProjectId) {
      const targetProj = state.projects.find((p) => p.id === paramProjectId);
      if (targetProj) {
        setProjectId(targetProj.id);
        setSelectedTemplateId(targetProj.templateId);
        setPurpose(targetProj.purpose);
        setTitle(targetProj.title);
        setSlug(targetProj.slug);
        setVisibility(targetProj.visibility);
        setContent(targetProj.content);
        setMedia(targetProj.media);
        setThemeId(targetProj.personalisation.themeId);
        setButtonLabel(targetProj.personalisation.buttonLabel);
        setIntroEnabled(targetProj.personalisation.introEnabled);
        setAmbientAudio(targetProj.personalisation.ambientAudioEnabled);
        setClosingMessage(targetProj.personalisation.closingMessage);
        setEnabledSections(targetProj.personalisation.enabledSections);
        setRegEnabled(targetProj.registrationSettings.enabled);
        setRegMode(targetProj.registrationSettings.mode);
        setCapacityLimit(targetProj.registrationSettings.capacityLimit?.toString() || '');
        setRegDeadline(targetProj.registrationSettings.deadline || '');
        setRequireQr(targetProj.registrationSettings.requireQrTicket);
        setConfirmMessage(targetProj.registrationSettings.confirmationMessage);
        setCustomQuestions(targetProj.registrationSettings.customQuestions || []);
        setSocialTitle(targetProj.sharing.socialTitle || '');
        setSocialDesc(targetProj.sharing.socialDescription || '');
        setSocialImage(targetProj.sharing.socialImage || '');
        setStep(2);
      }
    } else if (paramTemplateId) {
      const t = state.templates.find((x) => x.id === paramTemplateId);
      if (t) {
        setSelectedTemplateId(t.id);
        setPurpose(t.category);
        setContent({ ...t.defaultContent });
        setMedia([{ id: generateId('med'), name: 'cover.jpg', type: 'image', url: t.coverImage, sizeBytes: 220000 }]);
        setThemeId(t.personalisation.themes[0]?.id || 'warm-ivory');
        setIntroEnabled(t.personalisation.supportsIntroSequence);
        setRegEnabled(t.supportsRegistration || t.supportsEnquiry);
        setRegMode(t.supportsRegistration ? 'rsvp' : t.supportsEnquiry ? 'enquiry' : 'none');
        setStep(2);
      }
    }
  }, [paramProjectId, paramTemplateId]);

  const applyTemplateChoice = (tplId: string) => {
    const t = state.templates.find((x) => x.id === tplId);
    if (!t) return;
    if (t.plan === 'pro' && currentUser?.plan !== 'pro' && currentUser?.role !== 'admin') {
      pushToast('info', 'Pro Template Selected (Preview)', 'You can configure this Pro template in demo mode, or upgrade in Billing.');
    }
    setSelectedTemplateId(t.id);
    setPurpose(t.category);
    setContent({ ...t.defaultContent });
    setMedia([{ id: generateId('med'), name: 'cover.jpg', type: 'image', url: t.coverImage, sizeBytes: 220000 }]);
    const baseName = Object.values(t.defaultContent)[0] || t.name;
    if (!title) setTitle(baseName);
    if (!slug) setSlug(`${slugifyText(baseName)}-${Math.random().toString(36).slice(2, 5)}`);
  };

  const buildProjectObject = (status: ProjectRecord['status']): ProjectRecord => {
    const fallbackTitle =
      title.trim() ||
      content.coupleNames ||
      content.productName ||
      content.eventTitle ||
      content.headline ||
      template.name;
    const cleanSlug =
      slugifyText(slug || fallbackTitle) || `foyer-${Math.random().toString(36).slice(2, 6)}`;

    return {
      id: projectId,
      ownerId: currentUser?.id || 'usr-free-amara',
      templateId: template.id,
      purpose,
      title: fallbackTitle,
      slug: cleanSlug,
      status,
      visibility,
      createdAt: existingProject?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publishedAt:
        status === 'published' ? existingProject?.publishedAt || new Date().toISOString() : undefined,
      content,
      media,
      personalisation: {
        themeId,
        buttonLabel,
        introEnabled,
        ambientAudioEnabled: ambientAudio,
        closingMessage,
        enabledSections,
      },
      registrationSettings: {
        enabled: regEnabled,
        mode: regMode,
        capacityLimit: capacityLimit ? Number(capacityLimit) : undefined,
        deadline: regDeadline || undefined,
        requireQrTicket: requireQr,
        confirmationMessage: confirmMessage,
        customQuestions,
      },
      sharing: {
        socialTitle: socialTitle || fallbackTitle,
        socialDescription: socialDesc || template.tagline,
        socialImage: socialImage || media[0]?.url || template.coverImage,
      },
      analytics: existingProject?.analytics || {
        views: 0,
        uniqueVisitors: 0,
        linkShares: 0,
        conversionClicks: 0,
      },
    };
  };

  const persistDraft = (silent = true) => {
    if (!currentUser) return;
    const draft = buildProjectObject(existingProject?.status === 'published' ? 'published' : 'draft');
    saveProject(draft);
    window.localStorage.setItem(DRAFT_RECOVERY_KEY, draft.id);
    setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    if (!silent) {
      pushToast('success', 'Draft saved', `"${draft.title}" is saved in My Experiences.`);
    }
  };

  // Automatic draft saving every time user progresses or edits key sections (when signed in)
  useEffect(() => {
    if (!currentUser || step < 2 || step === 8) return;
    const timer = window.setTimeout(() => {
      persistDraft(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [content, media, themeId, buttonLabel, title, slug, step, currentUser]);

  const missingRequiredFields = useMemo(() => {
    return template.contentSchema.filter((f) => f.required && !content[f.key]?.trim());
  }, [template, content]);

  const handleNext = () => {
    setStepError('');
    if (step === 2 && missingRequiredFields.length > 0) {
      setStepError(`Please complete required field: ${missingRequiredFields[0].label}`);
      return;
    }
    if (step === 7) {
      if (!title.trim()) {
        setStepError('Please enter a project title.');
        return;
      }
      const cleanSlug = slugifyText(slug);
      if (cleanSlug.length < 3) {
        setStepError('URL slug must be at least 3 characters.');
        return;
      }
      if (!isSlugUnique(state, cleanSlug, projectId)) {
        setStepError('That URL slug is already taken. Try adding a year or city.');
        return;
      }
      if (!currentUser) {
        setStepError('Sign in to publish and host this demonstration microsite.');
        return;
      }
      const published = buildProjectObject('published');
      const res = saveProject(published, true);
      if (!res.ok) {
        setStepError(res.error || 'Could not publish.');
        return;
      }
      window.localStorage.removeItem(DRAFT_RECOVERY_KEY);
      setSlug(published.slug);
      pushToast('success', 'Experience published!', `Live at /m/${published.slug}`);
      setStep(8);
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      if (file.size > 4 * 1024 * 1024) {
        pushToast('error', 'File too large', `${file.name} exceeds 4MB prototype limit.`);
        return;
      }
      const isImage = file.type.startsWith('image/');
      const isAudio = file.type.startsWith('audio/');
      const isVideo = file.type.startsWith('video/');
      if (!isImage && !isAudio && !isVideo) {
        pushToast('error', 'Unsupported format', `${file.name} is not an image, audio, or video file.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || '');
        setMedia((prev) => [
          ...prev,
          {
            id: generateId('med'),
            name: file.name,
            type: isImage ? 'image' : isAudio ? 'audio' : 'video',
            url,
            sizeBytes: file.size,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleReplaceMedia = (mediaId: string, file: File | undefined) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      pushToast('error', 'File too large', `${file.name} exceeds 4MB prototype limit.`);
      return;
    }
    const isImage = file.type.startsWith('image/');
    const isAudio = file.type.startsWith('audio/');
    const isVideo = file.type.startsWith('video/');
    if (!isImage && !isAudio && !isVideo) {
      pushToast('error', 'Unsupported format', `${file.name} is not an image, audio, or video file.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      setMedia((prev) =>
        prev.map((m) =>
          m.id === mediaId
            ? {
                ...m,
                name: file.name,
                type: isImage ? 'image' : isAudio ? 'audio' : 'video',
                url,
                sizeBytes: file.size,
              }
            : m
        )
      );
      pushToast('success', 'Media replaced', file.name);
    };
    reader.readAsDataURL(file);
  };

  const moveMedia = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= media.length) return;
    const copy = [...media];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setMedia(copy);
  };

  const downloadQrSvg = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const blob = new Blob([serializer.serializeToString(svg)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'pocket-foyer'}-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const templatesForPurpose = state.templates.filter(
    (t) => t.status === 'published' && (t.category === purpose || purpose === 'All')
  );

  return (
    <div className="min-h-[100dvh] bg-[#F5F3EF] foyer-grid-fine text-[#181522] flex flex-col">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#181522]/12 px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (step > 0 && step < 8) {
                setExitPromptOpen(true);
              } else {
                navigate(currentUser ? '/dashboard/experiences' : '/');
              }
            }}
            className="w-10 h-10 rounded-lg border border-[#181522]/15 flex items-center justify-center hover:bg-[#F3F1EE] shrink-0 transition-colors"
            aria-label="Exit creation flow"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="font-display text-sm sm:text-base font-semibold truncate max-w-[165px] sm:max-w-xs">
              {title || 'Create an Experience'}
            </div>
            <div className="text-[11px] font-mono-tabular text-[#5C5768] truncate">
              STEP 0{step + 1}/0{STEPS.length} · {STEPS[step].toUpperCase()}
              {lastSavedAt && ` · SAVED ${lastSavedAt}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {currentUser && step < 8 && (
            <button
              type="button"
              onClick={() => persistDraft(false)}
              className="px-3 sm:px-3.5 min-h-[40px] rounded-lg border border-[#181522]/15 text-xs font-semibold hover:bg-[#F3F1EE] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save Draft</span>
            </button>
          )}
          {!currentUser && (
            <Link
              to="/auth/sign-in?redirect=/create"
              className="px-3 sm:px-3.5 min-h-[40px] rounded-lg bg-[#F0EBFF] text-[#39216F] text-xs font-semibold inline-flex items-center whitespace-nowrap"
            >
              Sign In to Save
            </Link>
          )}
        </div>
      </header>

      {/* Progress Stepper + Hairline Progress Bar */}
      <div className="bg-white border-b border-[#181522]/10 relative">
        <div className="px-3 sm:px-6 py-2.5 overflow-x-auto no-scrollbar">
          <div className="max-w-6xl mx-auto flex items-center gap-1.5 min-w-max">
            {STEPS.map((label, idx) => {
              const done = idx < step;
              const active = idx === step;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={step === 8 && idx < 8}
                  onClick={() => idx <= step && setStep(idx)}
                  className={`px-3 min-h-[36px] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#181522] text-[#DDF44A]'
                      : done
                      ? 'bg-[#F0EBFF] text-[#39216F] hover:bg-[#e5dcff]'
                      : 'bg-[#F3F1EE] text-[#5C5768]'
                  }`}
                >
                  <span className="font-mono-tabular text-[11px]">{done ? '✓' : `0${idx + 1}`}</span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="h-[2px] w-full bg-[#181522]/8">
          <div
            className="h-full bg-[#6842D9] transition-all duration-200"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Step Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 min-w-0">
        {hasRecoveredDraft && existingProject && (
          <div className="mb-6 p-4 rounded-xl bg-[#F0EBFF] border border-[#6842D9]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs">
              <span className="font-semibold text-[#39216F]">Saved draft recovered:</span>{' '}
              <span className="text-[#181522]">"{existingProject.title || 'Untitled draft'}"</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setRecoveryBannerDismissed(true);
                  setStep(2);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#6842D9] text-white text-xs font-semibold"
              >
                Resume Draft
              </button>
              <button
                type="button"
                onClick={resetFreshWizard}
                className="px-3.5 py-1.5 rounded-lg border border-[#181522]/15 bg-white text-[#181522] text-xs font-semibold"
              >
                Discard & Start Fresh
              </button>
            </div>
          </div>
        )}
        {/* STEP 1: PURPOSE */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-3xl font-semibold">What are you creating today?</h1>
              <p className="text-sm text-[#4A4656] mt-1">
                Choose the purpose that best fits your moment. We will surface tailored templates and content fields automatically.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PURPOSES.map((p, idx) => {
                const active = purpose === p.category;
                return (
                  <button
                    key={p.category}
                    type="button"
                    onClick={() => {
                      setPurpose(p.category);
                      const match = state.templates.find((t) => t.category === p.category && t.status === 'published');
                      if (match) applyTemplateChoice(match.id);
                    }}
                    className={`foyer-card-interactive p-5 rounded-xl border text-left relative ${
                      active
                        ? 'bg-[#181522] foyer-ambient-dark text-[#FCFBF7] border-[#181522] shadow-md'
                        : 'bg-white border-[#181522]/12 hover:border-[#6842D9]'
                    }`}
                  >
                    <div className={`font-mono-tabular text-[10px] uppercase tracking-widest mb-2 ${active ? 'text-[#DDF44A]' : 'text-[#5C5768]'}`}>
                      0{idx + 1} · Category
                    </div>
                    <div className={`font-display text-lg font-semibold ${active ? 'text-[#DDF44A]' : 'text-[#181522]'}`}>
                      {p.category}
                    </div>
                    <p className={`text-xs mt-1.5 leading-relaxed ${active ? 'text-white/80' : 'text-[#5C5768]'}`}>
                      {p.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: TEMPLATE */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-semibold">Select a template for {purpose}</h1>
                <p className="text-sm text-[#4A4656] mt-1">
                  Every template handles typography, layout, and mobile responsiveness automatically.
                </p>
              </div>
              <div className="w-full sm:w-64">
                <CustomSelect
                  value={purpose}
                  onChange={setPurpose}
                  options={[
                    { value: 'All', label: 'Show All Categories' },
                    ...PURPOSES.map((p) => ({ value: p.category, label: p.category })),
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {templatesForPurpose.map((tpl) => {
                const selected = selectedTemplateId === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                      selected ? 'border-[#6842D9] ring-2 ring-[#6842D9]/20' : 'border-[#181522]/12'
                    }`}
                  >
                    <div>
                      <div className="aspect-[16/10] overflow-hidden">
                        <SafeImage src={tpl.coverImage} alt={tpl.name} />
                      </div>
                      <div className="p-5">
                        <div className="flex justify-between text-xs text-[#5C5768]">
                          <span>{tpl.style}</span>
                          <span className="font-semibold uppercase text-[#6842D9]">{tpl.plan}</span>
                        </div>
                        <h2 className="font-display text-xl font-semibold mt-1">{tpl.name}</h2>
                        <p className="text-xs text-[#4A4656] mt-1.5">{tpl.tagline}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 flex gap-2">
                      <Link
                        to={`/templates/${tpl.slug}/preview`}
                        target="_blank"
                        className="px-3.5 min-h-[40px] rounded-lg border border-[#181522]/15 text-xs font-semibold hover:bg-[#F3F1EE] inline-flex items-center justify-center"
                      >
                        Preview
                      </Link>
                      <button
                        type="button"
                        onClick={() => applyTemplateChoice(tpl.id)}
                        className={`flex-1 min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center ${
                          selected
                            ? 'bg-[#181522] text-[#DDF44A]'
                            : 'bg-[#6842D9] text-white hover:bg-[#39216F]'
                        }`}
                      >
                        {selected ? 'Selected ✓' : 'Select Template'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: SCHEMA-DRIVEN CONTENT CONFIGURATION */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white border border-[#181522]/12 rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-xs font-semibold text-[#6842D9]">Template: {template.name}</span>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
                  Configure your details
                </h1>
                <p className="text-xs text-[#5C5768] mt-1">
                  These fields were generated from the {template.name} content schema.
                </p>
              </div>

              <div className="space-y-4">
                {template.contentSchema.map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-medium text-[#181522] mb-1">
                      {field.label} {field.required ? '*' : ''}
                    </label>
                    {field.type === 'textarea' || field.type === 'list' ? (
                      <textarea
                        rows={field.type === 'list' ? 4 : 3}
                        value={content[field.key] || ''}
                        onChange={(e) =>
                          setContent((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className="w-full min-w-0 px-3.5 py-2.5 rounded-xl border border-[#181522]/15 text-base sm:text-sm bg-[#FCFBF7]"
                      />
                    ) : (
                      <input
                        type={field.type === 'date' ? 'date' : field.type === 'time' ? 'time' : field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'}
                        value={content[field.key] || ''}
                        onChange={(e) =>
                          setContent((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className="w-full min-w-0 max-w-full box-border min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#181522]/15 text-base sm:text-sm bg-[#FCFBF7]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-[#181522]/12 rounded-2xl p-5">
                <div className="text-xs font-semibold text-[#5C5768] mb-3">Quick Live Snapshot</div>
                <div className="rounded-xl overflow-hidden border border-[#181522]/10 max-h-[480px] overflow-y-auto pf-scroll">
                  <TemplateMicrositeRenderer
                    template={template}
                    content={content}
                    mediaUrls={media.map((m) => m.url)}
                    themeId={themeId}
                    introEnabled={false}
                    previewMode
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: MEDIA UPLOAD */}
        {step === 3 && (
          <div className="bg-white border border-[#181522]/12 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold">Upload & arrange media</h1>
              <p className="text-sm text-[#4A4656] mt-1">
                Drag and drop photos, audio, or video (up to 4MB each in browser storage). The first image appears as your main showcase visual.
              </p>
            </div>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload(e.dataTransfer.files);
              }}
              className="block p-6 sm:p-8 rounded-2xl border-2 border-dashed border-[#6842D9]/35 bg-[#F0EBFF]/35 text-center cursor-pointer hover:bg-[#F0EBFF]/55 transition-colors"
            >
              <Upload className="w-8 h-8 text-[#6842D9] mx-auto mb-2" />
              <div className="font-display font-semibold text-base">
                Drop images or audio here, or click to browse
              </div>
              <div className="text-xs text-[#5C5768] mt-1">
                Supports JPG, PNG, WebP, MP3, MP4 · Stored locally in IndexedDB
              </div>
              <input
                type="file"
                multiple
                accept="image/*,audio/*,video/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {media.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#181522]/12 overflow-hidden bg-[#FCFBF7]"
                >
                  <div className="aspect-[16/10] bg-[#181522]">
                    {item.type === 'image' ? (
                      <SafeImage src={item.url} alt={item.name} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-white">
                        {item.type.toUpperCase()} · {item.name}
                      </div>
                    )}
                  </div>
                  <div className="p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">
                          {idx === 0 ? 'Cover · ' : ''}
                          {item.name}
                        </div>
                        <div className="text-[11px] text-[#5C5768] font-mono-tabular">
                          {Math.round(item.sizeBytes / 1024)} KB
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <label
                          title="Replace file"
                          className="w-10 h-10 rounded-lg border border-[#181522]/15 flex items-center justify-center cursor-pointer hover:bg-white"
                        >
                          <Upload className="w-4 h-4" />
                          <input
                            type="file"
                            accept="image/*,audio/*,video/*"
                            className="hidden"
                            onChange={(e) => handleReplaceMedia(item.id, e.target.files?.[0])}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => moveMedia(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move earlier"
                          className="w-10 h-10 rounded-lg border border-[#181522]/15 flex items-center justify-center disabled:opacity-30"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMedia(idx, 1)}
                          disabled={idx === media.length - 1}
                          aria-label="Move later"
                          className="w-10 h-10 rounded-lg border border-[#181522]/15 flex items-center justify-center disabled:opacity-30"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMedia((prev) => prev.filter((m) => m.id !== item.id))}
                          aria-label="Remove media"
                          className="w-10 h-10 rounded-lg border border-red-200 text-[#DC2626] flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={item.caption || ''}
                      onChange={(e) =>
                        setMedia((prev) =>
                          prev.map((m) => (m.id === item.id ? { ...m, caption: e.target.value } : m))
                        )
                      }
                      placeholder="Optional caption..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#181522]/12 bg-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5: PERSONALISATION */}
        {step === 4 && (
          <div className="bg-white border border-[#181522]/12 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold">Personalise the atmosphere</h1>
              <p className="text-sm text-[#4A4656] mt-1">
                Refine colours, opening transitions, and section visibility while preserving your template’s design harmony.
              </p>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-2.5">Curated Colour Theme</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {template.personalisation.themes.map((th) => {
                  const active = themeId === th.id;
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => setThemeId(th.id)}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        active ? 'ring-2 ring-[#6842D9] border-[#6842D9]' : 'border-[#181522]/15'
                      }`}
                      style={{ backgroundColor: th.bg, color: th.ink }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display font-semibold text-sm">{th.label}</span>
                        <span className="w-4 h-4 rounded-full" style={{ backgroundColor: th.accent }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Primary Action Button Label</label>
                <input
                  type="text"
                  value={buttonLabel}
                  onChange={(e) => setButtonLabel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#181522]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Closing Message</label>
                <input
                  type="text"
                  value={closingMessage}
                  onChange={(e) => setClosingMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#181522]/15 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#181522]/10">
              <label className="flex items-center justify-between p-4 rounded-xl bg-[#F3F1EE] cursor-pointer">
                <div>
                  <div className="text-sm font-semibold">Opening Envelope / Threshold Intro</div>
                  <div className="text-xs text-[#5C5768]">Greet visitors with a tap-to-open welcome card</div>
                </div>
                <input
                  type="checkbox"
                  checked={introEnabled}
                  onChange={(e) => setIntroEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#6842D9]"
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-xl bg-[#F3F1EE] cursor-pointer">
                <div>
                  <div className="text-sm font-semibold">Ambient Audio Cue</div>
                  <div className="text-xs text-[#5C5768]">Enable gentle sound preview where supported</div>
                </div>
                <input
                  type="checkbox"
                  checked={ambientAudio}
                  onChange={(e) => setAmbientAudio(e.target.checked)}
                  className="w-4 h-4 accent-[#6842D9]"
                />
              </label>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-2">Optional Sections</span>
              <div className="flex flex-wrap gap-2">
                {template.personalisation.optionalSections.map((sec) => {
                  const on = enabledSections.includes(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() =>
                        setEnabledSections((prev) =>
                          on ? prev.filter((x) => x !== sec.id) : [...prev, sec.id]
                        )
                      }
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                        on
                          ? 'bg-[#181522] text-[#DDF44A] border-[#181522]'
                          : 'bg-white border-[#181522]/15 text-[#5C5768]'
                      }`}
                    >
                      {on ? '✓ ' : '+ '}
                      {sec.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: REGISTRATION & INTERACTION SETTINGS */}
        {step === 5 && (
          <div className="bg-white border border-[#181522]/12 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold">Registration & RSVP settings</h1>
              <p className="text-sm text-[#4A4656] mt-1">
                Configure how guests register, receive demonstration QR tickets, and answer custom questions.
              </p>
            </div>

            <label className="flex items-center justify-between p-4 rounded-xl bg-[#F0EBFF]/60 border border-[#6842D9]/20 cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-[#181522]">Enable Public Response Form</div>
                <div className="text-xs text-[#4A4656]">Submissions appear immediately inside your Guests & Registrations tab</div>
              </div>
              <input
                type="checkbox"
                checked={regEnabled}
                onChange={(e) => setRegEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#6842D9]"
              />
            </label>

            {regEnabled && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <CustomSelect
                    label="Interaction Mode"
                    value={regMode}
                    onChange={(v) => setRegMode(v as typeof regMode)}
                    options={[
                      { value: 'rsvp', label: 'Event RSVP (Attending / Unable)' },
                      { value: 'registration', label: 'Ticket / Waitlist Registration' },
                      { value: 'enquiry', label: 'Booking / Contact Enquiry' },
                    ]}
                  />
                  <div className="min-w-0">
                    <label className="block text-xs font-medium mb-1">Attendance Limit (optional)</label>
                    <input
                      type="number"
                      min={1}
                      value={capacityLimit}
                      onChange={(e) => setCapacityLimit(e.target.value)}
                      placeholder="e.g. 150"
                      className="w-full min-w-0 max-w-full box-border min-h-[44px] px-3.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-medium mb-1">Registration Deadline</label>
                    <input
                      type="date"
                      value={regDeadline}
                      onChange={(e) => setRegDeadline(e.target.value)}
                      className="w-full min-w-0 max-w-full box-border min-h-[44px] px-3.5 rounded-lg border border-[#181522]/15 text-base sm:text-sm"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireQr}
                    onChange={(e) => setRequireQr(e.target.checked)}
                    className="w-4 h-4 accent-[#6842D9]"
                  />
                  <span>Generate a demonstration QR check-in pass after submission</span>
                </label>

                <div>
                  <label className="block text-xs font-medium mb-1">Confirmation Message</label>
                  <input
                    type="text"
                    value={confirmMessage}
                    onChange={(e) => setConfirmMessage(e.target.value)}
                    className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#181522]/15 text-base sm:text-sm"
                  />
                </div>

                <div className="pt-4 border-t border-[#181522]/10 space-y-3">
                  <div className="text-xs font-semibold text-[#181522]">Custom Questions</div>
                  {customQuestions.map((q) => (
                    <div key={q.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F3F1EE] text-xs">
                      <div className="min-w-0">
                        <span className="font-semibold text-[#181522]">{q.label}</span>
                        <span className="text-[#5C5768] ml-2">
                          ({q.type.replace('_', ' ')}
                          {q.required ? ' · Required' : ''}
                          {q.options?.length ? ` · ${q.options.join(', ')}` : ''})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomQuestions((prev) => prev.filter((x) => x.id !== q.id))}
                        className="min-h-[36px] px-2.5 text-[#DC2626] font-semibold shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <div className="space-y-2.5 p-3.5 rounded-xl bg-[#FCFBF7] border border-[#181522]/10">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <input
                        type="text"
                        value={newQuestionLabel}
                        onChange={(e) => setNewQuestionLabel(e.target.value)}
                        placeholder="Add a custom question (e.g. Dietary needs or Song request)"
                        className="sm:col-span-6 px-3.5 py-2.5 rounded-lg border border-[#181522]/15 text-sm bg-white"
                      />
                      <CustomSelect
                        value={newQuestionType}
                        onChange={(v) => setNewQuestionType(v as RegistrationQuestion['type'])}
                        className="sm:col-span-4"
                        options={[
                          { value: 'text', label: 'Short Text' },
                          { value: 'email', label: 'Email Field' },
                          { value: 'phone', label: 'Phone Number' },
                          { value: 'single_select', label: 'Single Select' },
                          { value: 'multi_select', label: 'Multi Select' },
                        ]}
                      />
                      <label className="sm:col-span-2 flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newQuestionRequired}
                          onChange={(e) => setNewQuestionRequired(e.target.checked)}
                          className="accent-[#6842D9]"
                        />
                        <span>Required</span>
                      </label>
                    </div>
                    {(newQuestionType === 'single_select' || newQuestionType === 'multi_select') && (
                      <input
                        type="text"
                        value={newQuestionOptions}
                        onChange={(e) => setNewQuestionOptions(e.target.value)}
                        placeholder="Comma-separated options (e.g. Standard, Vegan, Gluten-Free)"
                        className="w-full px-3.5 py-2 rounded-lg border border-[#181522]/15 text-xs bg-white"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!newQuestionLabel.trim()) return;
                        const parsedOpts =
                          newQuestionType === 'single_select' || newQuestionType === 'multi_select'
                            ? newQuestionOptions
                                .split(',')
                                .map((o) => o.trim())
                                .filter(Boolean)
                            : undefined;
                        setCustomQuestions((prev) => [
                          ...prev,
                          {
                            id: generateId('q'),
                            label: newQuestionLabel.trim(),
                            type: newQuestionType,
                            required: newQuestionRequired,
                            options: parsedOpts && parsedOpts.length > 0 ? parsedOpts : undefined,
                          },
                        ]);
                        setNewQuestionLabel('');
                        setNewQuestionRequired(false);
                      }}
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-[#181522] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Question
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 7: LIVE RESPONSIVE PREVIEW */}
        {step === 6 && (
          <div className="space-y-4">
            {missingRequiredFields.length > 0 && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <span>
                  Missing required fields: {missingRequiredFields.map((f) => f.label).join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="font-semibold underline shrink-0"
                >
                  Fix in Content
                </button>
              </div>
            )}

            <div className="bg-white border border-[#181522]/12 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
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
                      onClick={() => setPreviewViewport(vp.id)}
                      className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                        previewViewport === vp.id ? 'bg-[#181522] text-[#DDF44A]' : 'bg-[#F3F1EE]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{vp.label}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setRestartKey((k) => k + 1)}
                className="px-3.5 py-2 min-h-[40px] rounded-lg border border-[#181522]/15 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restart Opening Sequence
              </button>
            </div>

            <div className="bg-[#181522] foyer-ambient-dark foyer-grid-dark rounded-2xl p-4 sm:p-8 relative border border-white/10 overflow-x-hidden">
              <ArchitecturalCornerMarks tone="light" />
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#FCFBF7]/70 mb-4 relative z-10">
                <span>LIVE FOYER STAGE · {previewViewport.toUpperCase()}</span>
                <span className="text-[#DDF44A]">{template.name}</span>
              </div>
              <div className="flex justify-center relative z-10">
                <div
                  className={`w-full bg-white rounded-xl overflow-hidden border border-white/15 shadow-2xl transition-all ${
                    previewViewport === 'mobile'
                      ? 'max-w-[390px]'
                      : previewViewport === 'tablet'
                      ? 'max-w-[780px]'
                      : 'max-w-full'
                  }`}
                >
                  <TemplateMicrositeRenderer
                    template={template}
                    content={content}
                    mediaUrls={media.map((m) => m.url)}
                    themeId={themeId}
                    buttonLabel={buttonLabel}
                    closingMessage={closingMessage}
                    introEnabled={introEnabled}
                    enabledSections={enabledSections}
                    registrationSettings={{
                      enabled: regEnabled,
                      mode: regMode,
                      capacityLimit: capacityLimit ? Number(capacityLimit) : undefined,
                      deadline: regDeadline || undefined,
                      requireQrTicket: requireQr,
                      confirmationMessage: confirmMessage,
                      customQuestions,
                    }}
                    restartKey={restartKey}
                    previewMode
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: PUBLISHING SETTINGS */}
        {step === 7 && (
          <div className="max-w-2xl mx-auto bg-white border border-[#181522]/12 rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold">Publish your experience</h1>
              <p className="text-sm text-[#4A4656] mt-1">
                Choose your unique demonstration URL slug and sharing preview details.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Project Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Chidi & Sade Glasshouse Wedding"
                className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#181522]/15 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Unique URL Slug *</label>
              <div className="flex items-center rounded-xl border border-[#181522]/15 overflow-hidden bg-[#FCFBF7]">
                <span className="px-3 text-xs font-mono-tabular text-[#5C5768] bg-[#F3F1EE] h-[44px] flex items-center border-r border-[#181522]/10 shrink-0">
                  /m/
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(slugifyText(e.target.value))}
                  className="flex-1 min-w-0 px-3.5 h-[44px] text-base sm:text-sm font-mono-tabular bg-transparent"
                />
              </div>
              {slug && (
                <p
                  className={`text-xs mt-1 ${
                    isSlugUnique(state, slug, projectId) ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {isSlugUnique(state, slug, projectId)
                    ? '✓ Slug is available in this prototype'
                    : 'This slug is already in use'}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Social Share Title</label>
                <input
                  type="text"
                  value={socialTitle}
                  onChange={(e) => setSocialTitle(e.target.value)}
                  placeholder={title || template.name}
                  className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#181522]/15 text-base sm:text-sm"
                />
              </div>
              <CustomSelect
                label="Visibility"
                value={visibility}
                onChange={(v) => setVisibility(v as 'public' | 'unlisted')}
                options={[
                  { value: 'public', label: 'Public Demonstration Route' },
                  { value: 'unlisted', label: 'Unlisted (Link Only)' },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Social Share Description</label>
              <textarea
                rows={2}
                value={socialDesc}
                onChange={(e) => setSocialDesc(e.target.value)}
                placeholder={template.tagline}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#181522]/15 text-sm"
              />
            </div>

            <div>
              <span className="block text-xs font-medium mb-2">Social Share Preview Image</span>
              <div className="flex flex-wrap gap-2.5">
                {media
                  .filter((m) => m.type === 'image')
                  .map((m) => {
                    const active = (socialImage || media[0]?.url) === m.url;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSocialImage(m.url)}
                        className={`w-20 h-14 rounded-lg overflow-hidden border ${
                          active ? 'ring-2 ring-[#6842D9] border-[#6842D9]' : 'border-[#181522]/15'
                        }`}
                      >
                        <SafeImage src={m.url} alt={m.name} />
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 9: PUBLISH SUCCESS */}
        {step === 8 && (
          <div className="max-w-2xl mx-auto bg-[#181522] foyer-ambient-dark foyer-grid-dark text-[#FCFBF7] rounded-2xl p-6 sm:p-10 text-center space-y-6 border border-white/15 shadow-2xl relative overflow-hidden">
            <ArchitecturalCornerMarks tone="light" />
            <div className="w-14 h-14 rounded-xl bg-[#DDF44A] text-[#181522] flex items-center justify-center mx-auto relative z-10">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DDF44A]">
                Threshold Opened
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-semibold mt-2">
                Your experience is live!
              </h1>
              <p className="text-sm text-[#FCFBF7]/75 mt-2">
                Note: This link is a local demonstration route hosted inside your browser session.
              </p>
            </div>

            <div className="w-full min-w-0 p-4 rounded-xl bg-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="font-mono-tabular text-xs text-[#DDF44A] break-all sm:truncate min-w-0 text-center sm:text-left">
                {window.location.origin}/m/{slug}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`${window.location.origin}/m/${slug}`).catch(() => {});
                  incrementProjectShare(projectId);
                  setCopiedLink(true);
                  pushToast('success', 'Link copied');
                }}
                className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-2 text-xs">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${title || 'Check out my Pocket Foyer experience'}: ${window.location.origin}/m/${slug}`)}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => incrementProjectShare(projectId)}
                className="px-3.5 py-2 rounded-lg border border-white/20 hover:bg-white/10 inline-flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5 text-[#DDF44A]" /> Share on WhatsApp
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(socialTitle || title)}&body=${encodeURIComponent(`${socialDesc || template.tagline}\n\n${window.location.origin}/m/${slug}`)}`}
                onClick={() => incrementProjectShare(projectId)}
                className="px-3.5 py-2 rounded-lg border border-white/20 hover:bg-white/10 inline-flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5 text-[#DDF44A]" /> Share via Email
              </a>
            </div>

            <div ref={qrContainerRef} className="inline-flex flex-col items-center bg-white p-4 rounded-2xl text-[#181522]">
              <QRCodeSVG value={`${window.location.origin}/m/${slug}`} size={132} />
              <button
                type="button"
                onClick={downloadQrSvg}
                className="mt-3 text-xs font-semibold text-[#6842D9] inline-flex items-center gap-1 hover:underline"
              >
                <Download className="w-3.5 h-3.5" /> Download QR SVG
              </button>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 pt-2">
              <Link
                to={`/m/${slug}`}
                className="min-h-[44px] px-5 py-3 rounded-xl bg-[#6842D9] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#5633c4]"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Live Experience
              </Link>
              <Link
                to={`/dashboard/projects/${projectId}`}
                className="min-h-[44px] px-5 py-3 rounded-xl border border-white/20 text-xs font-semibold inline-flex items-center justify-center hover:bg-white/10"
              >
                Manage Project & Guests
              </Link>
              <Link
                to="/dashboard"
                className="min-h-[44px] px-5 py-3 rounded-xl border border-white/20 text-xs font-semibold inline-flex items-center justify-center hover:bg-white/10"
              >
                Return to Dashboard
              </Link>
            </div>
          </div>
        )}

        {stepError && (
          <div className="mt-5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626] font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{stepError}</span>
          </div>
        )}
      </main>

      {/* Bottom Wizard Navigation */}
      {step < 8 && (
        <footer className="sticky bottom-0 z-30 bg-white border-t border-[#181522]/10 px-4 sm:px-6 py-2.5 sm:py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => {
                setStepError('');
                setStep((s) => Math.max(0, s - 1));
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#181522]/15 text-xs font-semibold disabled:opacity-35 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#6842D9] text-white text-xs font-semibold hover:bg-[#39216F] transition-colors inline-flex items-center gap-2"
            >
              <span>{step === 7 ? 'Publish Experience' : 'Continue'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </footer>
      )}

      <ConfirmDialog
        open={exitPromptOpen}
        onClose={() => setExitPromptOpen(false)}
        onConfirm={() => {
          persistDraft(true);
          navigate(currentUser ? '/dashboard/experiences' : '/');
        }}
        title="Leave Creation Studio?"
        message="Your progress is saved as a draft so you can return anytime from My Experiences or Resume Draft."
        confirmLabel="Save Draft & Exit"
      />
    </div>
  );
};
