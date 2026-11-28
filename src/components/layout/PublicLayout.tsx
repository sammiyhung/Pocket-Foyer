import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Briefcase,
  ChevronDown,
  Compass,
  FileText,
  HelpCircle,
  Layers,
  Mail,
  Menu,
  Music,
  Package,
  Palette,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { FoyerIcon, FoyerMark } from '../ui/FoyerIcon';
import { isValidEmail } from '../../services/platformService';

type MegaKey = 'explore' | 'use-cases' | 'resources' | null;

export const PublicLayout: React.FC = () => {
  const { currentUser, state, setInboxOpen, pushToast } = usePlatform();
  const [openMenu, setOpenMenu] = useState<MegaKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<MegaKey>('explore');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(newsletterEmail)) {
      setNewsletterError('Enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterDone(true);
    pushToast('success', 'Subscribed to Pocket Foyer Dispatch (Demo)', 'Thank you for joining our editorial notes.');
    setNewsletterEmail('');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FCFBF7] text-[#181522]">
      {state.settings.maintenanceMode && state.settings.maintenanceBanner && (
        <div className="bg-[#39216F] text-[#FCFBF7] text-xs py-2 px-4 text-center font-medium">
          {state.settings.maintenanceBanner}
        </div>
      )}

      {/* Sticky 3-Zone Architectural Navigation */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-[#FCFBF7]/94 backdrop-blur-md border-b border-[#181522]/12"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <FoyerMark className="w-7 h-7 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#181522]">
              Pocket Foyer
            </span>
          </Link>

          {/* Zone 2: Concise Single-Line Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#181522]/85">
            <button
              type="button"
              aria-expanded={openMenu === 'explore'}
              onClick={() => setOpenMenu((m) => (m === 'explore' ? null : 'explore'))}
              className={`relative inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 hover:text-[#6842D9] transition-colors ${
                openMenu === 'explore' ? 'text-[#6842D9]' : ''
              }`}
            >
              <span>Explore</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openMenu === 'explore' ? 'rotate-180' : ''}`} />
              {openMenu === 'explore' && (
                <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#6842D9]" />
              )}
            </button>

            <button
              type="button"
              aria-expanded={openMenu === 'use-cases'}
              onClick={() => setOpenMenu((m) => (m === 'use-cases' ? null : 'use-cases'))}
              className={`relative inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 hover:text-[#6842D9] transition-colors ${
                openMenu === 'use-cases' ? 'text-[#6842D9]' : ''
              }`}
            >
              <span>Use Cases</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openMenu === 'use-cases' ? 'rotate-180' : ''}`} />
              {openMenu === 'use-cases' && (
                <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#6842D9]" />
              )}
            </button>

            <NavLink
              to="/how-it-works"
              className={({ isActive }) =>
                `relative py-2 whitespace-nowrap shrink-0 hover:text-[#6842D9] transition-colors ${
                  isActive ? 'text-[#6842D9]' : ''
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>How It Works</span>
                  {isActive && <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#6842D9]" />}
                </>
              )}
            </NavLink>

            <button
              type="button"
              aria-expanded={openMenu === 'resources'}
              onClick={() => setOpenMenu((m) => (m === 'resources' ? null : 'resources'))}
              className={`relative inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 hover:text-[#6842D9] transition-colors ${
                openMenu === 'resources' ? 'text-[#6842D9]' : ''
              }`}
            >
              <span>Resources</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openMenu === 'resources' ? 'rotate-180' : ''}`} />
              {openMenu === 'resources' && (
                <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#6842D9]" />
              )}
            </button>

            <NavLink
              to="/pricing"
              className={({ isActive }) =>
                `relative py-2 whitespace-nowrap shrink-0 hover:text-[#6842D9] transition-colors ${
                  isActive ? 'text-[#6842D9]' : ''
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>Pricing</span>
                  {isActive && <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#6842D9]" />}
                </>
              )}
            </NavLink>
          </nav>

          {/* Zone 3: Primary Action & Mobile Drawer Trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {currentUser ? (
              <>
                <Link
                  to={currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                  className="hidden sm:inline-flex items-center px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-lg text-[#181522] hover:text-[#6842D9] transition-colors whitespace-nowrap shrink-0"
                >
                  {currentUser.role === 'admin' ? 'Admin Console' : 'Dashboard'}
                </Link>
                <Link
                  to="/create"
                  className="px-3.5 sm:px-4 py-2 min-h-[40px] inline-flex items-center text-xs font-semibold rounded-lg bg-[#6842D9] text-white hover:bg-[#39216F] transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="sm:hidden">Create</span>
                  <span className="hidden sm:inline">Create Experience</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/auth/sign-in"
                  className="hidden sm:inline-flex items-center px-3.5 py-2 min-h-[40px] rounded-lg border border-[#181522]/18 bg-white text-xs font-semibold text-[#181522] hover:border-[#6842D9] hover:text-[#6842D9] transition-colors whitespace-nowrap shrink-0"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth/sign-up"
                  className="px-3.5 sm:px-4 py-2 min-h-[40px] inline-flex items-center text-xs font-semibold rounded-lg bg-[#6842D9] text-white hover:bg-[#39216F] transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-11 h-11 rounded-lg border border-[#181522]/15 flex items-center justify-center text-[#181522] hover:bg-[#F3F1EE] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Desktop Architectural Mega Dropdown Panels */}
        {openMenu && (
          <div className="hidden lg:block border-t border-[#181522]/12 bg-[#FCFBF7] shadow-2xl">
            <div className="max-w-7xl mx-auto px-8 py-8">
              {openMenu === 'explore' && (
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-8 grid grid-cols-2 border border-[#181522]/12 bg-white divide-x divide-y divide-[#181522]/10">
                    <Link
                      to="/templates"
                      className="p-5 hover:bg-[#F0EBFF]/35 transition-colors flex items-start gap-4 group"
                    >
                      <FoyerIcon icon={Layers} variant="violet" />
                      <div>
                        <div className="font-mono-tabular text-[10px] text-[#5C5768] uppercase tracking-wider">01 · Catalog</div>
                        <div className="font-display font-semibold text-base text-[#181522] mt-0.5 group-hover:text-[#6842D9] transition-colors">
                          Explore Templates
                        </div>
                        <p className="text-xs text-[#433F50] mt-1 leading-relaxed">
                          24 curated interactive templates across celebrations, launches, releases, and studios.
                        </p>
                      </div>
                    </Link>
                    <Link
                      to="/showcase"
                      className="p-5 hover:bg-[#F0EBFF]/35 transition-colors flex items-start gap-4 group"
                    >
                      <FoyerIcon icon={Compass} variant="citron" />
                      <div>
                        <div className="font-mono-tabular text-[10px] text-[#5C5768] uppercase tracking-wider">02 · Exhibition</div>
                        <div className="font-display font-semibold text-base text-[#181522] mt-0.5 group-hover:text-[#6842D9] transition-colors">
                          Showcase & Inspiration
                        </div>
                        <p className="text-xs text-[#433F50] mt-1 leading-relaxed">
                          Tour live demonstration microsites and inspect the templates behind them.
                        </p>
                      </div>
                    </Link>
                    <Link
                      to="/features"
                      className="p-5 hover:bg-[#F0EBFF]/35 transition-colors flex items-start gap-4 group"
                    >
                      <FoyerIcon icon={Sparkles} variant="neutral" />
                      <div>
                        <div className="font-mono-tabular text-[10px] text-[#5C5768] uppercase tracking-wider">03 · Mechanics</div>
                        <div className="font-display font-semibold text-base text-[#181522] mt-0.5 group-hover:text-[#6842D9] transition-colors">
                          Interactive Features
                        </div>
                        <p className="text-xs text-[#433F50] mt-1 leading-relaxed">
                          Envelopes, product rotators, RSVP forms, QR check-in, and Pro builder controls.
                        </p>
                      </div>
                    </Link>
                    <Link
                      to="/custom-design"
                      className="p-5 hover:bg-[#F0EBFF]/35 transition-colors flex items-start gap-4 group"
                    >
                      <FoyerIcon icon={Palette} variant="ink" />
                      <div>
                        <div className="font-mono-tabular text-[10px] text-[#5C5768] uppercase tracking-wider">04 · Bespoke</div>
                        <div className="font-display font-semibold text-base text-[#181522] mt-0.5 group-hover:text-[#6842D9] transition-colors">
                          Custom Experiences
                        </div>
                        <p className="text-xs text-[#433F50] mt-1 leading-relaxed">
                          Commission a one-of-one interactive microsite tailored to a flagship moment.
                        </p>
                      </div>
                    </Link>
                  </div>
                  <div className="col-span-4 bg-[#181522] foyer-ambient-dark text-[#FCFBF7] p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10">
                      <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#DDF44A]">
                        Instant Readiness
                      </span>
                      <h4 className="font-display text-xl font-semibold mt-2 leading-snug">
                        From blank brief to mobile-ready doorway in five minutes.
                      </h4>
                      <p className="text-xs text-[#FCFBF7]/80 mt-2 leading-relaxed">
                        Every format brings tailored content fields, RSVP capture, and a downloadable QR pass right out of the box.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/create')}
                      className="relative z-10 mt-6 w-full py-2.5 px-4 rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#CEE635] transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <span>Start Creating</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {openMenu === 'use-cases' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 border border-[#181522]/12 bg-white divide-x divide-y divide-[#181522]/10">
                    {[
                      { slug: 'weddings-celebrations', title: 'Weddings & Celebrations', desc: 'Invitations, birthdays, anniversaries & RSVPs', icon: Sparkles, variant: 'violet' as const },
                      { slug: 'products-launches', title: 'Products & Launches', desc: 'Fragrances, lookbooks, drops & waitlists', icon: Package, variant: 'citron' as const },
                      { slug: 'events-conferences', title: 'Events & Conferences', desc: 'Symposium schedules, speakers & QR check-in', icon: Users, variant: 'ink' as const },
                      { slug: 'entertainment-releases', title: 'Entertainment & Releases', desc: 'Albums, premieres, book launches & audio', icon: Music, variant: 'violet' as const },
                      { slug: 'business-brands', title: 'Business & Showcases', desc: 'Menus, architectural properties & studio cards', icon: Briefcase, variant: 'neutral' as const },
                      { slug: 'personal-stories', title: 'Personal Stories & Surprises', desc: 'Tributes, timelines & scratch-off keepsakes', icon: BookOpen, variant: 'citron' as const },
                    ].map((item) => (
                      <Link
                        key={item.slug}
                        to={`/use-cases/${item.slug}`}
                        className="p-4 hover:bg-[#F3F1EE]/70 transition-colors flex items-start gap-3.5 group"
                      >
                        <FoyerIcon icon={item.icon} variant={item.variant} size="sm" />
                        <div>
                          <div className="font-display font-semibold text-sm text-[#181522] group-hover:text-[#6842D9] transition-colors">
                            {item.title}
                          </div>
                          <p className="text-xs text-[#5C5768] mt-0.5">{item.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-[#5C5768]">One unified platform for every announcement and occasion.</span>
                    <Link to="/use-cases" className="font-semibold text-[#6842D9] hover:underline">
                      View all use cases →
                    </Link>
                  </div>
                </div>
              )}

              {openMenu === 'resources' && (
                <div className="grid grid-cols-3 border border-[#181522]/12 bg-white divide-x divide-[#181522]/10">
                  <Link to="/resources" className="p-5 hover:bg-[#F3F1EE]/70 transition-colors flex items-start gap-3.5 group">
                    <FoyerIcon icon={BookOpen} variant="violet" size="sm" />
                    <div>
                      <div className="font-display font-semibold text-sm group-hover:text-[#6842D9] transition-colors">
                        Resources & Blog
                      </div>
                      <p className="text-xs text-[#5C5768] mt-1">Editorial essays, guides, and creative inspiration.</p>
                    </div>
                  </Link>
                  <Link to="/help" className="p-5 hover:bg-[#F3F1EE]/70 transition-colors flex items-start gap-3.5 group">
                    <FoyerIcon icon={HelpCircle} variant="citron" size="sm" />
                    <div>
                      <div className="font-display font-semibold text-sm group-hover:text-[#6842D9] transition-colors">
                        Help Centre & FAQs
                      </div>
                      <p className="text-xs text-[#5C5768] mt-1">Step-by-step walkthroughs for publishing and QR check-in.</p>
                    </div>
                  </Link>
                  <Link to="/contact" className="p-5 hover:bg-[#F3F1EE]/70 transition-colors flex items-start gap-3.5 group">
                    <FoyerIcon icon={FileText} variant="neutral" size="sm" />
                    <div>
                      <div className="font-display font-semibold text-sm group-hover:text-[#6842D9] transition-colors">
                        About & Contact
                      </div>
                      <p className="text-xs text-[#5C5768] mt-1">Our philosophy, enquiries, and partnership desk.</p>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile & Tablet Slide-Over Navigation Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-[#181522] foyer-grid-dark text-[#FCFBF7] flex flex-col h-[100dvh]">
          <div className="h-16 px-4 sm:px-6 flex items-center justify-between border-b border-white/10 shrink-0 bg-[#181522]/90 backdrop-blur-md">
            <Link to="/" className="flex items-center gap-2.5">
              <FoyerMark className="w-7 h-7" tone="light" />
              <span className="font-display font-semibold text-lg">Pocket Foyer</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="w-11 h-11 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
            <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 md:gap-8 space-y-4 md:space-y-0">
              <div className="space-y-3">
                <div className="border-b border-white/10 pb-3">
                  <button
                    type="button"
                    onClick={() => setMobileAccordion(mobileAccordion === 'explore' ? null : 'explore')}
                    className="w-full min-h-[44px] py-2 flex items-center justify-between font-display text-lg font-medium"
                  >
                    <span>Explore</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileAccordion === 'explore' ? 'rotate-180' : ''}`} />
                  </button>
                  {(mobileAccordion === 'explore' || typeof window === 'undefined') && (
                    <div className="pl-3 pt-1 space-y-1 text-sm text-[#FCFBF7]/85">
                      <Link to="/templates" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Template Library</Link>
                      <Link to="/showcase" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Showcase & Inspiration</Link>
                      <Link to="/features" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Interactive Features</Link>
                      <Link to="/custom-design" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Custom Experiences</Link>
                    </div>
                  )}
                </div>

                <div className="border-b border-white/10 pb-3">
                  <button
                    type="button"
                    onClick={() => setMobileAccordion(mobileAccordion === 'use-cases' ? null : 'use-cases')}
                    className="w-full min-h-[44px] py-2 flex items-center justify-between font-display text-lg font-medium"
                  >
                    <span>Use Cases</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileAccordion === 'use-cases' ? 'rotate-180' : ''}`} />
                  </button>
                  {mobileAccordion === 'use-cases' && (
                    <div className="pl-3 pt-1 space-y-1 text-sm text-[#FCFBF7]/85">
                      <Link to="/use-cases" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">All Use Cases</Link>
                      <Link to="/use-cases/weddings-celebrations" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Weddings & Celebrations</Link>
                      <Link to="/use-cases/products-launches" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Products & Launches</Link>
                      <Link to="/use-cases/events-conferences" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Events & Conferences</Link>
                      <Link to="/use-cases/entertainment-releases" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Entertainment & Releases</Link>
                      <Link to="/use-cases/business-brands" className="min-h-[44px] flex items-center hover:text-[#DDF44A]">Business & Showcases</Link>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <Link to="/how-it-works" className="min-h-[44px] flex items-center py-2 font-display text-lg font-medium border-b border-white/10 hover:text-[#DDF44A]">
                  How It Works
                </Link>
                <Link to="/pricing" className="min-h-[44px] flex items-center py-2 font-display text-lg font-medium border-b border-white/10 hover:text-[#DDF44A]">
                  Pricing & Plans
                </Link>
                <Link to="/resources" className="min-h-[44px] flex items-center py-2 font-display text-lg font-medium border-b border-white/10 hover:text-[#DDF44A]">
                  Resources & Blog
                </Link>
                <Link to="/help" className="min-h-[44px] flex items-center py-2 font-display text-lg font-medium border-b border-white/10 hover:text-[#DDF44A]">
                  Help Centre & FAQ
                </Link>
                <Link to="/contact" className="min-h-[44px] flex items-center py-2 font-display text-lg font-medium border-b border-white/10 hover:text-[#DDF44A]">
                  Contact
                </Link>

                <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentUser ? (
                    <>
                      <Link
                        to={currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                        className="py-3 min-h-[44px] flex items-center justify-center rounded-lg bg-white/10 border border-white/15 text-white text-sm font-semibold"
                      >
                        Open {currentUser.role === 'admin' ? 'Admin Console' : 'Dashboard'}
                      </Link>
                      <Link
                        to="/create"
                        className="py-3 min-h-[44px] flex items-center justify-center rounded-lg bg-[#DDF44A] text-[#181522] text-sm font-semibold"
                      >
                        Create Experience
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/auth/sign-in"
                        className="py-3 min-h-[44px] flex items-center justify-center rounded-lg border border-white/25 text-sm font-semibold"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/auth/sign-up"
                        className="py-3 min-h-[44px] flex items-center justify-center rounded-lg bg-[#DDF44A] text-[#181522] text-sm font-semibold"
                      >
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>

      {/* Architectural Editorial Footer */}
      <footer className="bg-[#181522] text-[#FCFBF7] border-t border-white/15 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-10 sm:pb-12 border-b border-white/12">
            <div className="lg:col-span-4 space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <FoyerMark className="w-8 h-8" tone="light" />
                <span className="font-display text-xl font-semibold">Pocket Foyer</span>
              </Link>
              <p className="text-sm text-[#FCFBF7]/80 max-w-sm leading-relaxed">
                One link. A world of experiences. The creative digital threshold for occasions, product launches, releases, and studios that deserve a space of their own.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setInboxOpen(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-lg border border-white/20 text-xs font-medium text-[#DDF44A] hover:bg-white/10 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Demo Email Inbox ({state.simulatedEmails.length})</span>
                </button>
                <Link
                  to="/showcase"
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-white/15 text-xs font-medium text-[#FCFBF7]/80 hover:text-white hover:border-white/35 transition-colors"
                >
                  Exhibition
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-white/15 text-xs font-medium text-[#FCFBF7]/80 hover:text-white hover:border-white/35 transition-colors"
                >
                  Studio Desk
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div>
                <h3 className="font-display font-semibold text-[#FCFBF7] mb-3.5">Platform</h3>
                <ul className="space-y-2.5 text-[#FCFBF7]/75 text-xs">
                  <li><Link to="/templates" className="hover:text-[#DDF44A] transition-colors">Explore Templates</Link></li>
                  <li><Link to="/how-it-works" className="hover:text-[#DDF44A] transition-colors">How It Works</Link></li>
                  <li><Link to="/features" className="hover:text-[#DDF44A] transition-colors">Interactive Features</Link></li>
                  <li><Link to="/pricing" className="hover:text-[#DDF44A] transition-colors">Plans & Pricing</Link></li>
                  <li><Link to="/custom-design" className="hover:text-[#DDF44A] transition-colors">Custom Experiences</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-display font-semibold text-[#FCFBF7] mb-3.5">Use Cases</h3>
                <ul className="space-y-2.5 text-[#FCFBF7]/75 text-xs">
                  <li><Link to="/use-cases/weddings-celebrations" className="hover:text-[#DDF44A] transition-colors">Weddings & Events</Link></li>
                  <li><Link to="/use-cases/products-launches" className="hover:text-[#DDF44A] transition-colors">Product Launches</Link></li>
                  <li><Link to="/use-cases/entertainment-releases" className="hover:text-[#DDF44A] transition-colors">Music & Releases</Link></li>
                  <li><Link to="/use-cases/business-brands" className="hover:text-[#DDF44A] transition-colors">Business Showcases</Link></li>
                  <li><Link to="/showcase" className="hover:text-[#DDF44A] transition-colors">Creative Showcase</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-display font-semibold text-[#FCFBF7] mb-3.5">Company & Help</h3>
                <ul className="space-y-2.5 text-[#FCFBF7]/75 text-xs">
                  <li><Link to="/about" className="hover:text-[#DDF44A] transition-colors">About Pocket Foyer</Link></li>
                  <li><Link to="/resources" className="hover:text-[#DDF44A] transition-colors">Editorial & Guides</Link></li>
                  <li><Link to="/help" className="hover:text-[#DDF44A] transition-colors">Help Centre</Link></li>
                  <li><Link to="/faq" className="hover:text-[#DDF44A] transition-colors">FAQs</Link></li>
                  <li><Link to="/contact" className="hover:text-[#DDF44A] transition-colors">Contact</Link></li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-display font-semibold text-sm text-[#FCFBF7]">Foyer Dispatch</h3>
              <p className="text-xs text-[#FCFBF7]/75 leading-relaxed">
                Seasonal template releases and editorial notes. Simulated prototype subscription.
              </p>
              <form onSubmit={handleNewsletter} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@studio.com"
                    aria-label="Newsletter email address"
                    className="flex-1 min-w-0 px-3 py-2 min-h-[40px] rounded-lg bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/50 focus:border-[#DDF44A]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 min-h-[40px] rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#CEE635] transition-colors shrink-0"
                  >
                    Join
                  </button>
                </div>
                {newsletterError && <p className="text-xs text-red-300">{newsletterError}</p>}
                {newsletterDone && <p className="text-xs text-[#DDF44A]">Subscribed in prototype mode.</p>}
              </form>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FCFBF7]/70">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>© 2026 Pocket Foyer (Interactive Prototype)</span>
              <Link to="/legal/privacy" className="hover:text-white">Privacy Policy</Link>
              <Link to="/legal/terms" className="hover:text-white">Terms of Service</Link>
              <Link to="/legal/cookies" className="hover:text-white">Cookie Policy</Link>
              <Link to="/legal/guidelines" className="hover:text-white">Community Guidelines</Link>
            </div>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-white/20 text-[#FCFBF7]/85 hover:text-white hover:border-white/40 transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
