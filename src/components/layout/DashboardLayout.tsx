import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Bookmark,
  CheckCheck,
  CreditCard,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  MessageSquarePlus,
  Paintbrush,
  Plus,
  Settings,
  Shield,
  Ticket,
  User,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { FoyerMark } from '../ui/FoyerIcon';

export const DashboardLayout: React.FC = () => {
  const {
    currentUser,
    state,
    signOut,
    markNotificationRead,
    markAllNotificationsRead,
    setInboxOpen,
  } = usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  if (!currentUser) {
    return null;
  }

  const userNotifications = state.notifications.filter((n) => n.userId === currentUser.id);
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const navGroups = [
    {
      label: 'Workspace',
      items: [
        { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/dashboard/experiences', label: 'My Experiences', icon: FolderKanban },
        { to: '/dashboard/templates', label: 'Templates', icon: Layers },
        { to: '/dashboard/saved', label: 'Saved Templates', icon: Bookmark },
      ],
    },
    {
      label: 'Management',
      items: [
        { to: '/dashboard/guests', label: 'Invitations & Guests', icon: Users },
        { to: '/dashboard/registrations', label: 'Registrations & QR', icon: Ticket },
        { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
      ],
    },
    {
      label: 'Services',
      items: [
        { to: '/dashboard/custom-design', label: 'Custom Design', icon: Paintbrush },
        { to: '/dashboard/requests', label: 'Requests & Orders', icon: MessageSquarePlus },
      ],
    },
    {
      label: 'Account',
      items: [
        { to: '/dashboard/profile', label: 'Profile', icon: User },
        { to: '/dashboard/billing', label: 'Plans & Billing', icon: CreditCard },
        { to: '/dashboard/settings', label: 'Settings & Security', icon: Settings },
        { to: '/dashboard/help', label: 'Help & Support', icon: HelpCircle },
      ],
    },
  ];

  const pathSegments = location.pathname.split('/').filter(Boolean);

  const SidebarInner = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#181522]/10 shrink-0">
        <Link to="/" className="flex items-center gap-2.5">
          <FoyerMark className="w-6 h-6" />
          <span className="font-display font-semibold text-base text-[#181522]">Pocket Foyer</span>
        </Link>
        <span className="font-mono-tabular text-[10px] font-semibold px-2 py-0.5 rounded border border-[#6842D9]/25 bg-[#F0EBFF] text-[#39216F] uppercase">
          {currentUser.plan}
        </span>
      </div>

      <div className="p-4 border-b border-[#181522]/10 shrink-0">
        <Link
          to="/create"
          className="w-full py-2.5 px-3.5 rounded-lg bg-[#6842D9] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#39216F] transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Experience</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto pf-scroll px-3 py-4 space-y-6" aria-label="Dashboard Navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider uppercase text-[#5C5768]">
              {group.label}
            </div>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#F0EBFF] text-[#39216F]'
                            : 'text-[#181522]/75 hover:bg-[#F3F1EE] hover:text-[#181522]'
                        }`
                      }
                    >
                      <span className="w-7 h-7 rounded-md bg-white border border-[#181522]/10 flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {currentUser.role === 'admin' && (
          <div className="pt-2 border-t border-[#181522]/10">
            <Link
              to="/admin"
              className="flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-sm font-medium text-[#6842D9] hover:bg-[#F0EBFF]/60"
            >
              <span className="w-7 h-7 rounded-md bg-[#181522] text-[#DDF44A] flex items-center justify-center shrink-0">
                <Shield className="w-3.5 h-3.5" />
              </span>
              <span>Admin Console</span>
            </Link>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-[#181522]/10 shrink-0 bg-[#F3F1EE]/60">
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#181522] truncate">{currentUser.name}</p>
            <p className="text-[11px] text-[#5C5768] truncate">{currentUser.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              signOut();
              navigate('/');
            }}
            title="Sign out"
            aria-label="Sign out"
            className="w-9 h-9 rounded-lg border border-[#181522]/10 bg-white flex items-center justify-center text-[#5C5768] hover:text-[#DC2626] transition-colors shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#F5F3EF] text-[#181522] flex">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#181522]/12 h-screen sticky top-0">
        <SidebarInner />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] bg-white h-[100dvh] shadow-2xl border-r border-[#181522]/15">
            <SidebarInner />
          </div>
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-[#181522]/50"
          >
            <span className="sr-only">Close</span>
          </button>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#181522]/10 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden w-10 h-10 rounded-lg border border-[#181522]/15 flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#5C5768] min-w-0 truncate">
              {pathSegments.map((seg, i) => (
                <React.Fragment key={`${seg}-${i}`}>
                  {i > 0 && <span aria-hidden="true">/</span>}
                  <span className={`${i === pathSegments.length - 1 ? 'text-[#181522] font-medium capitalize truncate' : 'capitalize shrink-0'}`}>
                    {seg.replace(/-/g, ' ')}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            <button
              type="button"
              onClick={() => setInboxOpen(true)}
              aria-label="Open Demo Inbox"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-lg border border-[#181522]/15 text-xs font-medium hover:bg-[#F3F1EE] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#6842D9]" />
              <span className="hidden sm:inline">Demo Inbox</span>
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-lg border border-[#181522]/15 flex items-center justify-center hover:bg-[#F3F1EE] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#6842D9] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <Link
              to="/builder"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#DDF44A] text-[#181522] text-xs font-semibold hover:bg-[#c8df32] transition-colors"
            >
              <span>Pro Builder</span>
            </Link>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-[calc(100vw-1.5rem)] max-w-sm bg-white border border-[#181522]/15 rounded-xl shadow-xl overflow-hidden z-40">
                <div className="px-4 py-3 border-b border-[#181522]/10 flex items-center justify-between">
                  <span className="font-display text-sm font-semibold">Notifications</span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs text-[#6842D9] hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                      </button>
                    )}
                    <button type="button" onClick={() => setNotifOpen(false)} aria-label="Close notifications">
                      <X className="w-4 h-4 text-[#5C5768]" />
                    </button>
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto pf-scroll divide-y divide-[#181522]/10">
                  {userNotifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#5C5768]">You are all caught up.</div>
                  ) : (
                    userNotifications.slice(0, 6).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.actionUrl) navigate(n.actionUrl);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-[#F3F1EE]/60 transition-colors ${
                          !n.read ? 'bg-[#F0EBFF]/35' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#181522]">{n.title}</span>
                          {!n.read && <span className="text-[10px] font-semibold text-[#6842D9]">New</span>}
                        </div>
                        <p className="text-xs text-[#5C5768] mt-0.5 line-clamp-2">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
                <Link
                  to="/dashboard/notifications"
                  className="block py-2.5 text-center text-xs font-semibold text-[#6842D9] bg-[#F3F1EE]/60 hover:bg-[#F3F1EE]"
                >
                  Open Notification Centre
                </Link>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
