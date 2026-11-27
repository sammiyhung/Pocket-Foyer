import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  CreditCard,
  FileText,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Paintbrush,
  Settings,
  Tag,
  Upload,
  Users,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { FoyerMark } from '../ui/FoyerIcon';

export const AdminLayout: React.FC = () => {
  const { currentUser, signOut } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (!currentUser || currentUser.role !== 'admin') return null;

  const links = [
    { to: '/admin', label: 'Admin Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/templates', label: 'Template Management', icon: Layers },
    { to: '/admin/importer', label: 'Template Importer', icon: Upload },
    { to: '/admin/categories', label: 'Categories', icon: Tag },
    { to: '/admin/projects', label: 'Project Moderation', icon: FolderKanban },
    { to: '/admin/payments', label: 'Payment Queue', icon: CreditCard },
    { to: '/admin/custom-orders', label: 'Custom Orders', icon: Paintbrush },
    { to: '/admin/enquiries', label: 'Support & Enquiries', icon: MessageSquare },
    { to: '/admin/content', label: 'Content Management', icon: FileText },
    { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
    { to: '/admin/logs', label: 'Activity Logs', icon: Activity },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#181522] foyer-ambient-dark text-[#FCFBF7]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link to="/admin" className="flex items-center gap-2.5">
          <FoyerMark className="w-6 h-6" tone="light" />
          <span className="font-display font-semibold text-base">Foyer Admin</span>
        </Link>
        <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#DDF44A] text-[#181522]">
          Ops
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto pf-scroll px-3 py-4 space-y-1" aria-label="Administration Navigation">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#6842D9] text-white'
                    : 'text-[#FCFBF7]/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          to="/dashboard"
          className="block w-full py-2 px-3 rounded-lg border border-white/15 text-xs text-center font-medium hover:bg-white/10 transition-colors"
        >
          Customer View
        </Link>
        <button
          type="button"
          onClick={() => {
            signOut();
            navigate('/');
          }}
          className="w-full py-2 px-3 rounded-lg bg-white/10 text-xs font-medium flex items-center justify-center gap-2 hover:bg-red-500/20 text-red-200 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#F3F1EE] text-[#181522] flex">
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-[100dvh] shadow-2xl">
            <SidebarContent />
          </div>
          <button
            type="button"
            aria-label="Close admin sidebar"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#181522]/10 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-10 h-10 rounded-lg border border-[#181522]/15 flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-[#5C5768] min-w-0 truncate">
              Administration Console <span className="hidden md:inline">· Demonstration Operations Environment</span>
            </span>
          </div>
          <Link to="/" className="text-xs font-semibold text-[#6842D9] hover:underline shrink-0 whitespace-nowrap">
            Public Website →
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
