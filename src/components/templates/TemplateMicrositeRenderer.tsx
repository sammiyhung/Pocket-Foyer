import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Disc3,
  Download,
  ExternalLink,
  MailOpen,
  MapPin,
  Pause,
  Play,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { BuilderSection, GuestRegistration, RegistrationSettings, TemplateDefinition } from '../../types';
import { SafeImage } from '../ui/SafeImage';
import { isValidEmail } from '../../services/platformService';

interface MicrositeRendererProps {
  template: TemplateDefinition;
  content: Record<string, string>;
  mediaUrls?: string[];
  themeId?: string;
  buttonLabel?: string;
  closingMessage?: string;
  introEnabled?: boolean;
  enabledSections?: string[];
  registrationSettings?: RegistrationSettings;
  currentRegistrationCount?: number;
  builderSections?: BuilderSection[];
  restartKey?: number;
  previewMode?: boolean;
  onSubmitRegistration?: (payload: {
    name: string;
    email: string;
    phone?: string;
    rsvpStatus: GuestRegistration['rsvpStatus'];
    answers: Record<string, string>;
    notes?: string;
  }) => GuestRegistration | void;
}

function formatCountdown(targetDateStr?: string) {
  if (!targetDateStr) return { days: 42, hours: 14, mins: 28 };
  const diff = Math.max(0, new Date(targetDateStr).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, mins };
}

export const TemplateMicrositeRenderer: React.FC<MicrositeRendererProps> = ({
  template,
  content,
  mediaUrls,
  themeId = 'warm-ivory',
  buttonLabel,
  closingMessage,
  introEnabled = true,
  enabledSections,
  registrationSettings,
  currentRegistrationCount = 0,
  builderSections,
  restartKey = 0,
  previewMode = false,
  onSubmitRegistration,
}) => {
  const theme =
    template.personalisation.themes.find((t) => t.id === themeId) ||
    template.personalisation.themes[0];

  const heroImage = (mediaUrls && mediaUrls[0]) || template.coverImage;
  const activeSections = enabledSections || ['countdown', 'story', 'schedule', 'gallery', 'rsvp'];

  // Opening sequence states (envelope / portal / vinyl / scratch)
  const [introOpen, setIntroOpen] = useState(!introEnabled);
  const [productAngle, setProductAngle] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [activeTrackIdx, setActiveTrackIdx] = useState(0);
  const [zinePage, setZinePage] = useState(0);
  const [scratchedPct, setScratchedPct] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  // Registration form states
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [rsvpChoice, setRsvpChoice] = useState<GuestRegistration['rsvpStatus']>('attending');
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<GuestRegistration | null>(null);
  const [demoPreviewSubmitted, setDemoPreviewSubmitted] = useState(false);

  useEffect(() => {
    setIntroOpen(!introEnabled);
    setScratchedPct(0);
    setSubmittedRecord(null);
    setDemoPreviewSubmitted(false);
    setProductAngle(0);
    setZinePage(0);
  }, [restartKey, introEnabled, template.id]);

  // Clean Web Audio API synth preview for Music Release templates (no external audio files needed)
  const stopAudio = () => {
    try {
      oscRef.current?.stop();
      oscRef.current?.disconnect();
      audioCtxRef.current?.close();
    } catch {
      // ignore
    }
    oscRef.current = null;
    audioCtxRef.current = null;
    setAudioPlaying(false);
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const toggleAudioPreview = () => {
    if (audioPlaying) {
      stopAudio();
      return;
    }
    try {
      const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextCtor();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseFreqs = [220, 246.94, 293.66, 329.63, 196];
      osc.frequency.setValueAtTime(baseFreqs[activeTrackIdx % baseFreqs.length], ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      oscRef.current = osc;
      setAudioPlaying(true);
    } catch {
      setAudioPlaying(true);
    }
  };

  const targetDate =
    content.eventDate || content.launchDate || content.releaseDate || content.occasionDate;
  const countdown = useMemo(() => formatCountdown(targetDate), [targetDate]);

  const listItems = useMemo(() => {
    const raw =
      content.scheduleHighlights ||
      content.specifications ||
      content.tracklist ||
      content.highlights ||
      content.milestones ||
      '';
    return raw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [content]);

  const primaryTitle =
    content.coupleNames ||
    content.productName ||
    content.releaseTitle ||
    content.eventTitle ||
    content.headline ||
    template.name;

  const secondaryLabel =
    content.brandName ||
    content.artistName ||
    content.hostOrg ||
    content.businessName ||
    content.recipientOrSubject ||
    template.category;

  const bodyCopy =
    content.personalMessage ||
    content.description ||
    content.story ||
    content.letterBody ||
    template.description;

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(guestEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    const questions = registrationSettings?.customQuestions || [];
    for (const q of questions) {
      if (q.required && !customAnswers[q.label]) {
        setFormError(`Please complete "${q.label}".`);
        return;
      }
    }
    setFormError('');

    if (onSubmitRegistration) {
      const created = onSubmitRegistration({
        name: guestName.trim(),
        email: guestEmail.trim(),
        phone: guestPhone.trim() || undefined,
        rsvpStatus: registrationSettings?.mode === 'rsvp' ? rsvpChoice : 'registered',
        answers: customAnswers,
      });
      if (created) {
        setSubmittedRecord(created);
      } else {
        setDemoPreviewSubmitted(true);
      }
    } else {
      setDemoPreviewSubmitted(true);
    }
  };

  // If Pro Visual Builder sections are active, render the customizable block sequence
  if (builderSections && builderSections.length > 0) {
    return (
      <div
        className="microsite-isolation min-h-full font-sans transition-colors"
        style={{ backgroundColor: theme.bg, color: theme.ink }}
      >
        {builderSections
          .filter((s) => s.visible)
          .map((sec) => {
            const bg =
              sec.bgTone === 'dark'
                ? '#181522'
                : sec.bgTone === 'violet'
                ? '#39216F'
                : sec.bgTone === 'citron'
                ? '#DDF44A'
                : theme.bg;
            const fg = sec.bgTone === 'dark' || sec.bgTone === 'violet' ? '#FCFBF7' : '#181522';
            return (
              <section
                key={sec.id}
                className="px-4 sm:px-8 md:px-10 py-10 sm:py-14 border-b border-black/10"
                style={{ backgroundColor: bg, color: fg }}
              >
                <div className="max-w-3xl mx-auto">
                  {sec.subtitle && (
                    <div className="text-xs uppercase tracking-widest opacity-70 mb-2">{sec.subtitle}</div>
                  )}
                  <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight">
                    {sec.title}
                  </h2>
                  {sec.body && <p className="mt-4 text-base opacity-85 leading-relaxed">{sec.body}</p>}
                  {sec.imageUrl && (
                    <div className="mt-6 aspect-[16/9] rounded-xl overflow-hidden border border-black/10">
                      <SafeImage src={sec.imageUrl} alt={sec.title} />
                    </div>
                  )}
                  {sec.ctaLabel && (
                    <div className="mt-6">
                      <span
                        className="inline-flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold"
                        style={{
                          backgroundColor: sec.accentColor || '#6842D9',
                          color: sec.accentColor === '#DDF44A' ? '#181522' : '#FFFFFF',
                        }}
                      >
                        {sec.ctaLabel}
                      </span>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
      </div>
    );
  }

  // Interactive Opening Envelope / Threshold Curtain
  if (!introOpen) {
    return (
      <div
        className="microsite-isolation min-h-[420px] sm:min-h-[540px] flex flex-col items-center justify-center p-4 sm:p-8 text-center relative overflow-hidden"
        style={{ backgroundColor: theme.bg, color: theme.ink }}
      >
        <div
          className="max-w-md w-full p-6 sm:p-8 rounded-2xl border shadow-xl relative"
          style={{ backgroundColor: theme.surface, borderColor: 'rgba(24,21,34,0.12)' }}
        >
          <div className="text-xs uppercase tracking-[0.2em] opacity-65 mb-3">{secondaryLabel}</div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">{primaryTitle}</h2>
          <p className="text-xs opacity-70 mt-3">
            {template.renderMode === 'wedding_editorial'
              ? 'An invitation awaits inside this envelope.'
              : 'Step across the threshold to open this experience.'}
          </p>

          <button
            type="button"
            onClick={() => setIntroOpen(true)}
            className="mt-7 inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
            style={{
              backgroundColor: theme.accent,
              color: theme.accent === '#DDF44A' ? '#181522' : '#FCFBF7',
            }}
          >
            <MailOpen className="w-4 h-4" />
            <span>Open Experience</span>
          </button>
        </div>
      </div>
    );
  }

  const isDarkTheme = theme.id === 'deep-violet';

  return (
    <div
      className="microsite-isolation min-h-full"
      style={{ backgroundColor: theme.bg, color: theme.ink }}
    >
      {/* HERO COMPOSITION tailored by renderMode */}
      <section className="px-4 sm:px-8 md:px-10 pt-8 sm:pt-10 pb-10 sm:pb-12 border-b border-current/10">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs opacity-70 mb-5 sm:mb-6">
            <span className="uppercase tracking-[0.18em] font-medium">{secondaryLabel}</span>
            {targetDate && (
              <span className="font-mono-tabular inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {targetDate}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="md:col-span-7 space-y-4 sm:space-y-5">
              <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-[1.08]">
                {primaryTitle}
              </h1>
              <p className="text-sm sm:text-base opacity-85 leading-relaxed max-w-xl">{bodyCopy}</p>

              {/* Context-specific metadata */}
              <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs opacity-80">
                {content.venueName && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> {content.venueName}
                  </span>
                )}
                {content.ceremonyTime && (
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                    <Clock className="w-3.5 h-3.5" /> {content.ceremonyTime}
                  </span>
                )}
                {content.priceLabel && (
                  <span className="font-semibold" style={{ color: theme.accent }}>
                    {content.priceLabel}
                  </span>
                )}
                {content.locationText && <span>{content.locationText}</span>}
              </div>

              {content.purchaseUrl && (
                <div className="pt-2">
                  <a
                    href={content.purchaseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold"
                    style={{
                      backgroundColor: theme.accent,
                      color: theme.accent === '#DDF44A' ? '#181522' : '#FCFBF7',
                    }}
                  >
                    <span>{buttonLabel || 'Reserve Edition'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="md:col-span-5">
              <div
                className="rounded-2xl overflow-hidden border shadow-md relative"
                style={{ borderColor: isDarkTheme ? 'rgba(255,255,255,0.16)' : 'rgba(24,21,34,0.12)' }}
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <img
                    src={heroImage}
                    alt={primaryTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300"
                    style={{
                      transform:
                        template.renderMode === 'fragrance_launch'
                          ? `perspective(800px) rotateY(${productAngle}deg) scale(1.04)`
                          : template.renderMode === 'music_vinyl' && audioPlaying
                          ? 'scale(1.03)'
                          : 'none',
                    }}
                  />
                </div>

                {/* Product 360° Angle Inspection Control */}
                {template.renderMode === 'fragrance_launch' && (
                  <div className="p-3 bg-black/75 text-white flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                    <span className="text-[11px] flex items-center gap-1.5 shrink-0">
                      <RotateCw className="w-3.5 h-3.5 text-[#DDF44A]" />
                      Inspect Angle ({productAngle}°)
                    </span>
                    <input
                      type="range"
                      min={-28}
                      max={28}
                      value={productAngle}
                      aria-label="Rotate product angle"
                      onChange={(e) => setProductAngle(Number(e.target.value))}
                      className="flex-1 min-w-[90px] max-w-[160px] h-8 accent-[#DDF44A] cursor-pointer"
                    />
                  </div>
                )}

                {/* Music Audio Preview Bar */}
                {template.renderMode === 'music_vinyl' && (
                  <div className="p-3.5 bg-[#181522] text-white flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Disc3 className={`w-5 h-5 text-[#DDF44A] shrink-0 ${audioPlaying ? 'animate-spin' : ''}`} />
                      <span className="text-xs truncate">
                        {listItems[activeTrackIdx] || 'Track 01 · Preview'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={toggleAudioPreview}
                      className="px-3 py-1.5 rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      {audioPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{audioPlaying ? 'Pause' : 'Listen'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COUNTDOWN STRIP */}
      {activeSections.includes('countdown') && targetDate && (
        <section
          className="px-4 sm:px-8 md:px-10 py-5 sm:py-6 border-b border-current/10"
          style={{ backgroundColor: theme.surface }}
        >
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-medium uppercase tracking-widest opacity-70">
              Counting down to {targetDate}
            </span>
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-mono-tabular">
              <div>
                <span className="text-xl sm:text-2xl font-semibold">{countdown.days}</span>
                <span className="text-xs opacity-65 ml-1">Days</span>
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-semibold">{countdown.hours}</span>
                <span className="text-xs opacity-65 ml-1">Hrs</span>
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-semibold">{countdown.mins}</span>
                <span className="text-xs opacity-65 ml-1">Min</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SCRATCH REVEAL SURPRISE (For birthday_soiree / personal_tribute) */}
      {(template.renderMode === 'birthday_soiree' || template.renderMode === 'personal_tribute') && (
        <section className="px-4 sm:px-8 md:px-10 py-10 border-b border-current/10">
          <div className="max-w-2xl mx-auto text-center">
            <div className="text-xs uppercase tracking-widest opacity-65 mb-2">Interactive Keepsake</div>
            <h3 className="font-display text-xl font-semibold mb-4">Scratch or tap to reveal the host note</h3>
            <div
              className="relative rounded-2xl p-6 min-h-[120px] flex items-center justify-center border overflow-hidden select-none"
              style={{ backgroundColor: theme.surface, borderColor: 'rgba(24,21,34,0.15)' }}
            >
              <p className="font-display text-lg font-medium">
                {content.receptionDetails ||
                  content.dressCode ||
                  'A champagne toast & secret live acoustic set awaits at 21:00.'}
              </p>
              {scratchedPct < 100 && (
                <button
                  type="button"
                  onClick={() => setScratchedPct((p) => Math.min(100, p + 50))}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#6842D9] text-white transition-opacity"
                  style={{ opacity: 1 - scratchedPct / 100 }}
                >
                  <Sparkles className="w-5 h-5 text-[#DDF44A]" />
                  <span className="text-xs font-semibold">
                    {scratchedPct === 0 ? 'Tap to Reveal Surprise Detail' : 'Tap Once More to Clear Foil'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* DIGITAL ZINE LOOKBOOK PAGINATOR (For fashion_lookbook) */}
      {template.renderMode === 'fashion_lookbook' && listItems.length > 0 && (
        <section className="px-4 sm:px-8 md:px-10 py-10 border-b border-current/10">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-display text-xl font-semibold">Digital Lookbook Spread</h3>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setZinePage((p) => Math.max(0, p - 1))}
                  disabled={zinePage === 0}
                  aria-label="Previous spread"
                  className="w-11 h-11 rounded-lg border border-current/20 flex items-center justify-center disabled:opacity-35"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono-tabular">
                  {zinePage + 1} / {listItems.length}
                </span>
                <button
                  type="button"
                  onClick={() => setZinePage((p) => Math.min(listItems.length - 1, p + 1))}
                  disabled={zinePage >= listItems.length - 1}
                  aria-label="Next spread"
                  className="w-11 h-11 rounded-lg border border-current/20 flex items-center justify-center disabled:opacity-35"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div
              className="p-6 rounded-2xl border"
              style={{ backgroundColor: theme.surface, borderColor: 'rgba(24,21,34,0.12)' }}
            >
              <div className="text-xs uppercase tracking-widest opacity-60">Spread 0{zinePage + 1}</div>
              <p className="font-display text-xl sm:text-2xl font-semibold mt-2">{listItems[zinePage]}</p>
            </div>
          </div>
        </section>
      )}

      {/* SCHEDULE / SPECIFICATIONS / TRACKLIST / MENU */}
      {activeSections.includes('schedule') && listItems.length > 0 && (
        <section className="px-4 sm:px-8 md:px-10 py-10 sm:py-12 border-b border-current/10">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-display text-xl sm:text-2xl font-semibold mb-5 sm:mb-6">
              {template.renderMode === 'music_vinyl'
                ? 'Tracklist & Liner Preview'
                : template.renderMode === 'fragrance_launch'
                ? 'Notes & Specifications'
                : template.renderMode === 'culinary_menu'
                ? 'Tasting Courses'
                : 'Programme & Details'}
            </h2>
            <div className="divide-y divide-current/12 border-y border-current/12">
              {listItems.map((line, i) => {
                const isTrack = template.renderMode === 'music_vinyl';
                return (
                  <div
                    key={i}
                    className="py-3.5 sm:py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 text-sm"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <span className="font-mono-tabular text-xs opacity-50 shrink-0">0{i + 1}</span>
                      <span className="font-medium break-words">{line}</span>
                    </div>
                    {isTrack && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTrackIdx(i);
                          if (!audioPlaying) toggleAudioPreview();
                        }}
                        className="px-3 py-1.5 min-h-[34px] rounded-md text-xs font-medium border border-current/20 hover:opacity-80 shrink-0"
                      >
                        {audioPlaying && activeTrackIdx === i ? 'Playing' : 'Preview'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {(content.dressCode || content.receptionDetails || content.venueAddress) && (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs opacity-85">
                {content.venueAddress && (
                  <div className="p-4 rounded-xl border border-current/10">
                    <div className="font-semibold mb-1">Address</div>
                    <div>{content.venueAddress}</div>
                  </div>
                )}
                {content.dressCode && (
                  <div className="p-4 rounded-xl border border-current/10">
                    <div className="font-semibold mb-1">Attire</div>
                    <div>{content.dressCode}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* GALLERY (if additional uploaded media exists) */}
      {activeSections.includes('gallery') && mediaUrls && mediaUrls.length > 1 && (
        <section className="px-4 sm:px-8 md:px-10 py-10 sm:py-12 border-b border-current/10">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-display text-xl sm:text-2xl font-semibold mb-5 sm:mb-6">Gallery</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {mediaUrls.map((url, idx) => (
                <div key={idx} className="aspect-[4/3] rounded-xl overflow-hidden border border-current/10">
                  <SafeImage src={url} alt={`${primaryTitle} media ${idx + 1}`} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* INTERACTIVE REGISTRATION / RSVP / ENQUIRY FORM */}
      {activeSections.includes('rsvp') &&
        (registrationSettings?.enabled ?? (template.supportsRegistration || template.supportsEnquiry)) && (
          <section className="px-4 sm:px-8 md:px-10 py-10 sm:py-14" style={{ backgroundColor: theme.surface }}>
            <div className="max-w-xl mx-auto">
              <h2 className="font-display text-2xl font-semibold">
                {registrationSettings?.mode === 'enquiry' || template.supportsEnquiry && !template.supportsRegistration
                  ? 'Send an Enquiry'
                  : registrationSettings?.mode === 'registration'
                  ? 'Reserve Your Spot'
                  : 'Confirm Your Attendance'}
              </h2>
              <p className="text-xs opacity-75 mt-1.5">
                {previewMode
                  ? 'Preview Mode: Test the interactive response form below.'
                  : 'Your confirmation is recorded immediately for the experience host.'}
              </p>

              {submittedRecord ? (
                <div className="mt-6 p-6 rounded-2xl bg-white text-[#181522] border border-[#181522]/15 space-y-4">
                  <div className="flex items-center gap-2.5 text-[#16A34A]">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="font-display font-semibold text-base">Response Confirmed</span>
                  </div>
                  <p className="text-sm text-[#4A4656]">
                    {registrationSettings?.confirmationMessage ||
                      'Thank you! Your registration has been recorded.'}
                  </p>
                  {(registrationSettings?.requireQrTicket ?? true) && (
                    <div className="p-4 rounded-xl bg-[#F3F1EE] flex flex-col sm:flex-row items-center gap-5">
                      <div className="p-2.5 bg-white rounded-lg border border-[#181522]/10">
                        <QRCodeSVG
                          id={`qr-${submittedRecord.qrCodeToken}`}
                          value={submittedRecord.qrCodeToken}
                          size={104}
                        />
                      </div>
                      <div className="text-center sm:text-left">
                        <div className="text-xs text-[#777381]">Demonstration Pass Token</div>
                        <div className="font-mono-tabular text-sm font-semibold text-[#181522] mt-0.5">
                          {submittedRecord.qrCodeToken}
                        </div>
                        <p className="text-[11px] text-[#777381] mt-1">
                          Prototype QR pass for check-in testing.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : demoPreviewSubmitted ? (
                <div className="mt-6 p-5 rounded-xl bg-white text-[#181522] border border-[#181522]/15">
                  <div className="flex items-center gap-2 text-[#6842D9] font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    Preview Submission Captured
                  </div>
                  <p className="text-xs text-[#777381] mt-1">
                    When published, visitor responses create real guest records and QR tickets in your Dashboard.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDemoPreviewSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#6842D9] hover:underline"
                  >
                    Reset form preview
                  </button>
                </div>
              ) : !previewMode && registrationSettings?.deadline && new Date(`${registrationSettings.deadline}T23:59:59`).getTime() < Date.now() ? (
                <div className="mt-6 p-5 rounded-xl bg-white text-[#181522] border border-[#181522]/15 space-y-1.5">
                  <p className="font-display font-semibold text-base">Registrations Closed</p>
                  <p className="text-xs text-[#5C5768]">
                    The response deadline ({registrationSettings.deadline}) for this experience has passed.
                  </p>
                </div>
              ) : !previewMode && registrationSettings?.capacityLimit && currentRegistrationCount >= registrationSettings.capacityLimit ? (
                <div className="mt-6 p-5 rounded-xl bg-white text-[#181522] border border-[#181522]/15 space-y-1.5">
                  <p className="font-display font-semibold text-base">Capacity Reached</p>
                  <p className="text-xs text-[#5C5768]">
                    All {registrationSettings.capacityLimit} demonstration spots have been claimed.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Full Name *</label>
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full min-w-0 px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white text-[#181522] border border-[#181522]/15 text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Email Address *</label>
                      <input
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full min-w-0 px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white text-[#181522] border border-[#181522]/15 text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Phone Number (optional)</label>
                    <input
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full min-w-0 px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white text-[#181522] border border-[#181522]/15 text-base sm:text-sm"
                    />
                  </div>

                  {registrationSettings?.mode === 'rsvp' && (
                    <div>
                      <label className="block text-xs font-medium mb-1.5">Attendance</label>
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                        {(
                          [
                            { v: 'attending', l: 'Attending' },
                            { v: 'maybe', l: 'Tentative' },
                            { v: 'declined', l: 'Unable' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() => setRsvpChoice(opt.v)}
                            className={`py-2.5 min-h-[44px] px-1.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-semibold border transition-colors truncate ${
                              rsvpChoice === opt.v
                                ? 'bg-[#181522] text-[#FCFBF7] border-[#181522]'
                                : 'bg-white text-[#181522] border-[#181522]/15'
                            }`}
                          >
                            {opt.l}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {registrationSettings?.customQuestions?.map((q) => (
                    <div key={q.id}>
                      <label className="block text-xs font-medium mb-1">
                        {q.label} {q.required ? '*' : ''}
                      </label>
                      {q.type === 'single_select' && q.options ? (
                        <div className="flex flex-wrap gap-2">
                          {q.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setCustomAnswers((prev) => ({ ...prev, [q.label]: opt }))
                              }
                              className={`px-3 py-2 min-h-[40px] rounded-lg text-xs border transition-colors ${
                                customAnswers[q.label] === opt
                                  ? 'bg-[#6842D9] text-white border-[#6842D9]'
                                  : 'bg-white text-[#181522] border-[#181522]/15'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      ) : q.type === 'multi_select' && q.options ? (
                        <div className="flex flex-wrap gap-2">
                          {q.options.map((opt) => {
                            const selectedList = (customAnswers[q.label] || '')
                              .split(', ')
                              .filter(Boolean);
                            const isSelected = selectedList.includes(opt);
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  const next = isSelected
                                    ? selectedList.filter((item) => item !== opt)
                                    : [...selectedList, opt];
                                  setCustomAnswers((prev) => ({ ...prev, [q.label]: next.join(', ') }));
                                }}
                                className={`px-3 py-2 min-h-[40px] rounded-lg text-xs border transition-colors ${
                                  isSelected
                                    ? 'bg-[#6842D9] text-white border-[#6842D9]'
                                    : 'bg-white text-[#181522] border-[#181522]/15'
                                }`}
                              >
                                {isSelected ? `✓ ${opt}` : opt}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <input
                          type={q.type === 'email' ? 'email' : q.type === 'phone' ? 'tel' : 'text'}
                          value={customAnswers[q.label] || ''}
                          onChange={(e) =>
                            setCustomAnswers((prev) => ({ ...prev, [q.label]: e.target.value }))
                          }
                          className="w-full min-w-0 px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white text-[#181522] border border-[#181522]/15 text-base sm:text-sm"
                        />
                      )}
                    </div>
                  ))}

                  {formError && <p className="text-xs font-medium text-[#DC2626]">{formError}</p>}

                  <button
                    type="submit"
                    className="w-full py-3 min-h-[44px] rounded-xl text-sm font-semibold transition-opacity hover:opacity-92"
                    style={{
                      backgroundColor: theme.accent,
                      color: theme.accent === '#DDF44A' ? '#181522' : '#FCFBF7',
                    }}
                  >
                    {buttonLabel || 'Submit Response'}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

      {/* CLOSING FOYER FOOTER */}
      <footer className="px-4 sm:px-8 md:px-10 py-8 text-center text-xs opacity-65 border-t border-current/10">
        {closingMessage && <p className="font-display text-sm mb-2 opacity-90">{closingMessage}</p>}
        <p>Crafted with Pocket Foyer · Demonstration Microsite</p>
      </footer>
    </div>
  );
};
