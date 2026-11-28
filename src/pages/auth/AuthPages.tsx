import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { ArchitecturalCornerMarks, FoyerMark } from '../../components/ui/FoyerIcon';
import { SafeImage } from '../../components/ui/SafeImage';
import { IMG } from '../../data/seedData';
import { isValidEmail } from '../../services/platformService';

const SplitAuthShell: React.FC<{ children: React.ReactNode; heading: string; sub: string }> = ({
  children,
  heading,
  sub,
}) => (
  <div className="min-h-[100dvh] bg-[#FCFBF7] foyer-grid-fine grid grid-cols-1 md:grid-cols-12">
    {/* Left Visual Foyer Gallery (Tablet md+ & Desktop) */}
    <div className="hidden md:flex md:col-span-5 bg-[#181522] foyer-ambient-dark foyer-grid-dark text-[#FCFBF7] p-7 lg:p-10 flex-col justify-between relative overflow-hidden border-r border-white/10">
      <ArchitecturalCornerMarks tone="light" />
      <div className="flex items-center justify-between gap-2.5 z-10">
        <Link to="/" className="flex items-center gap-2.5">
          <FoyerMark className="w-7 h-7" tone="light" />
          <span className="font-display text-lg font-semibold">Pocket Foyer</span>
        </Link>
        <span className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#FCFBF7]/60">
          Folio · Auth
        </span>
      </div>

      <div className="my-auto space-y-6 z-10">
        <div className="grid grid-cols-2 gap-3.5 items-start">
          <div className="aspect-[3/4] rounded-xl overflow-hidden border border-white/15 relative group">
            <SafeImage src={IMG.wedding} alt="Wedding experience" className="transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#181522]/90 via-[#181522]/45 to-transparent flex items-center justify-between text-[10px] font-mono-tabular">
              <span className="text-[#DDF44A]">01</span>
              <span className="text-[#FCFBF7]/90 uppercase tracking-wider">Glasshouse</span>
            </div>
          </div>
          <div className="aspect-[3/4] rounded-xl overflow-hidden border border-white/15 translate-y-4 lg:translate-y-5 relative group">
            <SafeImage src={IMG.fragrance} alt="Product launch experience" className="transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#181522]/90 via-[#181522]/45 to-transparent flex items-center justify-between text-[10px] font-mono-tabular">
              <span className="text-[#DDF44A]">02</span>
              <span className="text-[#FCFBF7]/90 uppercase tracking-wider">Drop 04</span>
            </div>
          </div>
        </div>
        <div className="pt-2 border-t border-white/12">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DDF44A]">
            One link. A world of experiences.
          </span>
          <h2 className="font-display text-xl lg:text-2xl font-semibold mt-2 leading-snug">{heading}</h2>
          <p className="text-xs lg:text-sm text-[#FCFBF7]/80 mt-2 leading-relaxed">{sub}</p>
        </div>
      </div>

      <div className="text-xs text-[#FCFBF7]/65 font-mono-tabular z-10">
        Prototype Authentication · Local browser persistence only
      </div>
    </div>

    {/* Right Form Column */}
    <div className="md:col-span-7 flex flex-col justify-center px-4 sm:px-8 lg:px-10 py-6 sm:py-10">
      <div className="w-full max-w-md mx-auto">
        <div className="md:hidden mb-6 p-4 rounded-xl bg-[#181522] foyer-ambient-dark text-[#FCFBF7] flex items-center justify-between gap-3 border border-white/15">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <FoyerMark className="w-7 h-7" tone="light" />
            <span className="font-display text-base font-semibold">Pocket Foyer</span>
          </Link>
          <span className="text-[11px] font-medium text-[#DDF44A]">One link. A world.</span>
        </div>
        {children}
      </div>
    </div>
  </div>
);

export const SignInPage: React.FC = () => {
  const { signIn, quickSignIn, sendSimulatedEmail, setInboxOpen, pendingTemplateId, setPendingTemplateId, state, pushToast } = usePlatform();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTarget = searchParams.get('redirect');

  const routeAfterAuth = (role: 'customer' | 'admin') => {
    if (pendingTemplateId) {
      const id = pendingTemplateId;
      setPendingTemplateId(null);
      navigate(`/create?template=${id}`);
      return;
    }
    if (redirectTarget) {
      navigate(redirectTarget);
      return;
    }
    navigate(role === 'admin' ? '/admin' : '/dashboard');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your demonstration password.');
      return;
    }
    setError('');
    setLoading(true);
    window.setTimeout(() => {
      const res = signIn(email, password);
      setLoading(false);
      if (!res.ok || !res.user) {
        setError(res.error || 'Sign-in failed.');
        return;
      }
      pushToast('success', `Welcome back, ${res.user.name}`);
      routeAfterAuth(res.user.role);
    }, 180);
  };

  const handleQuickDemo = (userId: string) => {
    const u = state.users.find((x) => x.id === userId);
    if (!u) return;
    quickSignIn(u.id);
    pushToast('success', `Signed in as ${u.name} (${u.role === 'admin' ? 'Admin' : u.plan.toUpperCase()})`);
    routeAfterAuth(u.role);
  };

  const handleMagicLink = () => {
    if (!isValidEmail(email)) {
      setError('Enter your account email address first to receive a magic sign-in link.');
      return;
    }
    const matched = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!matched) {
      setError('No demonstration account matches that email address.');
      return;
    }
    if (matched.status === 'suspended') {
      setError('This demonstration account is currently suspended by an administrator.');
      return;
    }
    setError('');
    sendSimulatedEmail(matched.email, 'magic_link', { name: matched.name });
    setInboxOpen(true);
    pushToast('info', 'Magic sign-in link sent', 'Open the link inside the Demo Email Inbox to sign in.');
  };

  return (
    <SplitAuthShell
      heading="Welcome back to your foyer."
      sub="Manage drafts, inspect guest RSVPs, check in QR passes, and publish updates instantly."
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#181522]">Sign In</h1>
          <p className="text-sm text-[#5C5768] mt-1">
            Access your experiences, saved templates, or admin console.
          </p>
        </div>

        {pendingTemplateId && (
          <div className="p-3.5 rounded-xl bg-[#F0EBFF] text-[#39216F] text-xs font-medium">
            Your selected template is preserved—sign in to continue into the guided creation studio.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="signin-email" className="block text-xs font-medium mb-1">
              Email Address
            </label>
            <input
              id="signin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="amara@demo.pocketfoyer.app"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-base sm:text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="signin-pass" className="text-xs font-medium">
                Password
              </label>
              <Link to="/auth/forgot-password" className="text-xs font-semibold text-[#6842D9] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="signin-pass"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter demonstration password"
                className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-base sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-[#5C5768] hover:text-[#181522]"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#4A4656] cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded accent-[#6842D9]"
            />
            <span>Keep demonstration session active in this browser</span>
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={handleMagicLink}
              className="w-full py-2.5 rounded-xl border border-[#181522]/15 bg-white text-[#181522] text-xs font-semibold hover:border-[#6842D9] hover:text-[#6842D9] transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email One-Time Magic Link (Demo)</span>
            </button>
          </div>
        </form>

        <div className="text-xs text-center text-[#5C5768]">
          New to Pocket Foyer?{' '}
          <Link to="/auth/sign-up" className="font-semibold text-[#6842D9] hover:underline">
            Create an account
          </Link>
        </div>

        {/* Demonstration Access Panel */}
        <div className="p-4 rounded-xl bg-[#F3F1EE] border border-[#181522]/12 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#181522]">
            <span>Demonstration Accounts</span>
            <span className="font-mono-tabular text-[11px] text-[#5C5768]">One-Click Access</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'usr-free-amara', label: 'Free User', sub: 'Amara Okafor', icon: User },
              { id: 'usr-pro-kwame', label: 'Pro User', sub: 'Kwame Mensah', icon: Sparkles },
              { id: 'usr-admin-tunde', label: 'Admin Ops', sub: 'Tunde Adeyemi', icon: Shield },
            ].map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => handleQuickDemo(acc.id)}
                  className="foyer-card-interactive p-2.5 rounded-lg bg-white border border-[#181522]/12 hover:border-[#6842D9] text-left"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6842D9]">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{acc.label}</span>
                  </div>
                  <div className="text-xs font-medium text-[#181522] mt-0.5 truncate">{acc.sub}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SplitAuthShell>
  );
};

export const SignUpPage: React.FC = () => {
  const { signUp, setInboxOpen, pushToast } = usePlatform();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const planIntent = searchParams.get('plan');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState('');

  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const strengthLabel = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][strength];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Choose a demonstration password of at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Password confirmation does not match.');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the illustrative prototype terms.');
      return;
    }
    const res = signUp(name, email, password);
    if (!res.ok) {
      setError(res.error || 'Could not create account.');
      return;
    }
    pushToast('success', 'Account created', 'A verification email has been delivered to the Demo Inbox.');
    navigate(planIntent ? `/auth/onboarding?plan=${encodeURIComponent(planIntent)}` : '/auth/onboarding');
  };

  return (
    <SplitAuthShell
      heading="Create your first experience in minutes."
      sub="Start with a curated template, add your story and details, and publish one shareable link."
    >
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#181522]">Create Account</h1>
          <p className="text-sm text-[#5C5768] mt-1">
            Demonstration workspace only—please do not use real banking or sensitive passwords.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="su-name" className="block text-xs font-medium mb-1">Full Name *</label>
            <input
              id="su-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Zainab Bello"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-base sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="su-email" className="block text-xs font-medium mb-1">Email Address *</label>
            <input
              id="su-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-base sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="su-pass" className="block text-xs font-medium mb-1">Password *</label>
            <div className="relative">
              <input
                id="su-pass"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-base sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-[#5C5768] hover:text-[#181522]"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {password && (
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-[#F3F1EE] rounded-full overflow-hidden flex gap-0.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <span
                      key={lvl}
                      className={`flex-1 ${
                        strength >= lvl
                          ? strength >= 3
                            ? 'bg-[#16A34A]'
                            : 'bg-[#6842D9]'
                          : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-medium text-[#5C5768]">{strengthLabel}</span>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="su-confirm" className="block text-xs font-medium mb-1">Confirm Password *</label>
            <input
              id="su-confirm"
              type={showPass ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-base sm:text-sm"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#4A4656] cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 rounded accent-[#6842D9]"
            />
            <span>
              I accept the illustrative{' '}
              <Link to="/legal/terms" className="text-[#6842D9] underline">
                Terms of Service
              </Link>{' '}
              and understand this is a local prototype.
            </span>
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors"
          >
            Create Account
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-[#5C5768]">
          <span>
            Already have an account?{' '}
            <Link to="/auth/sign-in" className="font-semibold text-[#6842D9] hover:underline">
              Sign In
            </Link>
          </span>
          <button type="button" onClick={() => setInboxOpen(true)} className="text-[#6842D9] hover:underline">
            Open Demo Inbox
          </button>
        </div>
      </div>
    </SplitAuthShell>
  );
};

export const OnboardingPage: React.FC = () => {
  const { state, pendingTemplateId, setPendingTemplateId, currentUser } = usePlatform();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const planIntent = searchParams.get('plan');

  const [creatingFor, setCreatingFor] = useState('Myself');
  const [experienceType, setExperienceType] = useState('Weddings & Celebrations');

  const recommended = state.templates
    .filter((t) => t.status === 'published' && t.category === experienceType)
    .slice(0, 3);

  const finishOnboarding = (chosenTemplateId?: string) => {
    if (chosenTemplateId) {
      navigate(`/create?template=${chosenTemplateId}`);
      return;
    }
    if (pendingTemplateId) {
      const id = pendingTemplateId;
      setPendingTemplateId(null);
      navigate(`/create?template=${id}`);
      return;
    }
    if (planIntent === 'pro') {
      navigate('/dashboard/billing');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FCFBF7] foyer-grid-fine py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FoyerMark className="w-7 h-7" />
            <span className="font-display font-semibold text-lg">Pocket Foyer</span>
          </div>
          <button
            type="button"
            onClick={() => finishOnboarding()}
            className="text-xs font-semibold text-[#5C5768] hover:text-[#181522]"
          >
            Skip for now →
          </button>
        </div>

        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6842D9]">
            Welcome {currentUser?.name || 'Creator'}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
            Tell us what brings you across the threshold.
          </h1>
        </div>

        <div className="bg-white border border-[#181522]/12 rounded-xl p-6 space-y-6 relative">
          <ArchitecturalCornerMarks />
          <div>
            <div className="text-xs font-semibold text-[#181522] mb-2.5">1. Who are you creating for?</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {['Myself', 'A Business or Brand', 'Someone Else / Client'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCreatingFor(opt)}
                  className={`py-3 px-3 min-h-[44px] rounded-lg text-xs font-semibold border transition-colors ${
                    creatingFor === opt
                      ? 'bg-[#181522] text-[#DDF44A] border-[#181522]'
                      : 'bg-[#F3F1EE] border-transparent text-[#181522] hover:border-[#181522]/20'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#181522] mb-2.5">2. What type of experience interests you?</div>
            <div className="flex flex-wrap gap-2">
              {[
                'Weddings & Celebrations',
                'Products & Promotions',
                'Events & Conferences',
                'Entertainment & Releases',
                'Business & Brands',
                'Personal Stories',
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setExperienceType(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    experienceType === cat
                      ? 'bg-[#6842D9] text-white border-[#6842D9]'
                      : 'bg-white border-[#181522]/15 text-[#181522] hover:border-[#6842D9]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold mb-4">Recommended for your answer</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {recommended.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => finishOnboarding(tpl.id)}
                className="foyer-card-interactive text-left bg-white border border-[#181522]/12 rounded-xl overflow-hidden hover:border-[#6842D9]"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <SafeImage src={tpl.coverImage} alt={tpl.name} />
                </div>
                <div className="p-4">
                  <div className="font-display font-semibold text-base">{tpl.name}</div>
                  <div className="text-xs text-[#6842D9] mt-1 font-semibold inline-flex items-center gap-1">
                    Use Template <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => finishOnboarding()}
            className="px-6 py-3 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors"
          >
            {pendingTemplateId ? 'Continue to Selected Template' : 'Enter My Dashboard'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { requestPasswordReset, setInboxOpen, pushToast } = usePlatform();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    const res = requestPasswordReset(email);
    if (!res.ok) {
      setError(res.error || 'Could not process recovery.');
      return;
    }
    setError('');
    setSent(true);
    pushToast('info', 'Recovery email generated', 'Open the Demo Email Inbox to reset your password.');
  };

  return (
    <SplitAuthShell
      heading="Recover access smoothly."
      sub="Request a demonstration recovery email and open our built-in Prototype Email Inbox to complete the reset."
    >
      <div className="space-y-5">
        <h1 className="font-display text-3xl font-semibold">Forgot Password</h1>
        {sent ? (
          <div className="p-6 rounded-2xl bg-white border border-[#181522]/15 space-y-4">
            <CheckCircle2 className="w-8 h-8 text-[#16A34A]" />
            <h2 className="font-display text-xl font-semibold">Check the Demonstration Email Inbox</h2>
            <p className="text-sm text-[#4A4656]">
              Because this is a local prototype, no real email was sent. Open the Demo Inbox to click your recovery link.
            </p>
            <button
              type="button"
              onClick={() => setInboxOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#6842D9] text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <Mail className="w-4 h-4" /> Open Demo Email Inbox
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-[#4A4656]">
              Enter your account email (try <span className="font-mono-tabular text-xs">amara@demo.pocketfoyer.app</span>) to generate a simulated recovery link.
            </p>
            <div>
              <label className="block text-xs font-medium mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-sm"
              />
            </div>
            {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#6842D9] text-white text-sm font-semibold"
            >
              Send Simulated Reset Link
            </button>
          </form>
        )}
        <Link to="/auth/sign-in" className="block text-xs font-semibold text-[#6842D9] hover:underline">
          ← Back to Sign In
        </Link>
      </div>
    </SplitAuthShell>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { resetPasswordWithToken, pushToast } = usePlatform();
  const navigate = useNavigate();

  const token = searchParams.get('token') || '';
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (pass !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    const res = resetPasswordWithToken(token, pass);
    if (!res.ok) {
      setError(res.error || 'Reset failed.');
      return;
    }
    pushToast('success', 'Password updated', 'You can now sign in with your new password.');
    navigate('/auth/success?mode=password_reset');
  };

  return (
    <SplitAuthShell heading="Set a fresh password." sub="Complete your simulated password recovery workflow.">
      <div className="space-y-5">
        <h1 className="font-display text-3xl font-semibold">Reset Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 rounded-xl bg-[#F3F1EE] text-xs font-mono-tabular text-[#5C5768]">
            Token: {token || 'Missing'}
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">New Password</label>
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#181522]/15 text-sm"
            />
          </div>
          {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}
          <button type="submit" className="w-full py-3 rounded-xl bg-[#6842D9] text-white text-sm font-semibold">
            Save New Password
          </button>
        </form>
      </div>
    </SplitAuthShell>
  );
};

export const AuthVerifyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { consumeEmailToken, currentUser } = usePlatform();
  const token = searchParams.get('token') || '';
  const [result, setResult] = useState<{ ok: boolean; msg: string; workflow?: string } | null>(null);

  useEffect(() => {
    if (!token) {
      setResult({ ok: false, msg: 'No demonstration token provided.' });
      return;
    }
    const res = consumeEmailToken(token);
    if (res.ok) {
      setResult({
        ok: true,
        msg: `Confirmed workflow: ${res.email?.workflow.replace(/_/g, ' ')}`,
        workflow: res.email?.workflow,
      });
    } else {
      setResult({ ok: false, msg: res.error || 'Token could not be verified.' });
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-[#FCFBF7] foyer-grid-fine flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-[#181522]/12 rounded-2xl p-8 text-center space-y-4 relative">
        <ArchitecturalCornerMarks />
        {result?.ok ? (
          <>
            <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
            <h1 className="font-display text-2xl font-semibold">
              {result.workflow === 'account_invitation' ? 'Invitation Accepted' : 'Verification Confirmed'}
            </h1>
            <p className="text-sm text-[#433F50]">{result.msg}</p>
            {result.workflow === 'account_invitation' && !currentUser ? (
              <Link to="/auth/sign-up" className="inline-block px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors">
                Complete Account Setup
              </Link>
            ) : (
              <Link to="/dashboard" className="inline-block px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors">
                Continue to Dashboard
              </Link>
            )}
          </>
        ) : (
          <>
            <AlertCircle className="w-10 h-10 text-[#DC2626] mx-auto" />
            <h1 className="font-display text-2xl font-semibold">Verification Error</h1>
            <p className="text-sm text-[#433F50]">{result?.msg || 'Checking token...'}</p>
            <Link to="/auth/sign-in" className="inline-block px-5 py-2.5 rounded-lg bg-[#181522] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors">
              Return to Sign In
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export const AuthStatusPage: React.FC<{ status: 'success' | 'error' }> = ({ status }) => {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');
  return (
    <div className="min-h-screen bg-[#FCFBF7] foyer-grid-fine flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-[#181522]/12 rounded-2xl p-8 text-center space-y-4 relative">
        <ArchitecturalCornerMarks />
        {status === 'success' ? (
          <>
            <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
            <h1 className="font-display text-2xl font-semibold">
              {mode === 'password_reset' ? 'Password Updated' : 'Authentication Complete'}
            </h1>
            <p className="text-sm text-[#433F50]">Your demonstration credentials are ready.</p>
            <Link to="/auth/sign-in" className="inline-block px-5 py-2.5 rounded-lg bg-[#6842D9] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors">
              Sign In Now
            </Link>
          </>
        ) : (
          <>
            <AlertCircle className="w-10 h-10 text-[#DC2626] mx-auto" />
            <h1 className="font-display text-2xl font-semibold">Authentication Issue</h1>
            <p className="text-sm text-[#433F50]">We could not complete that demonstration authentication step.</p>
            <Link to="/auth/sign-in" className="inline-block px-5 py-2.5 rounded-lg bg-[#181522] text-white text-sm font-semibold hover:bg-[#39216F] transition-colors">
              Try Again
            </Link>
          </>
        )}
      </div>
    </div>
  );
};
