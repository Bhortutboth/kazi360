import React, { useState } from 'react';
import {
  Award,
  Bell,
  Briefcase,
  CheckSquare,
  Compass,
  FileBadge2,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp, type ActiveRoute } from '../context/AppContext';
import { DEMO_IDS } from '../data/seedData';
import type { UserRole } from '../types/kazi';

interface NavItem {
  id: ActiveRoute;
  label: string;
  Icon: typeof LayoutDashboard;
}

const PROFESSIONAL_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'passport', label: 'Work Passport', Icon: UserCheck },
  { id: 'skills', label: 'Skills & Credentials', Icon: FileBadge2 },
  { id: 'portfolio', label: 'Portfolio', Icon: FolderGit2 },
  { id: 'assessments', label: 'Assessments', Icon: CheckSquare },
  { id: 'readiness', label: 'Work Readiness', Icon: Award },
  { id: 'opportunities', label: 'Opportunities', Icon: Compass },
  { id: 'invoices', label: 'Payments & Invoices', Icon: Receipt },
];

const EMPLOYER_NAV: NavItem[] = [
  { id: 'employer', label: 'Employer Portal', Icon: Briefcase },
  { id: 'verify', label: 'Verify Passport', Icon: ShieldCheck },
];

const ADMIN_NAV: NavItem[] = [
  { id: 'admin', label: 'Admin & Queue', Icon: Users },
  { id: 'verify', label: 'Verify Passport', Icon: ShieldCheck },
];

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const {
    route,
    setRoute,
    activeRole,
    setActiveRole,
    isDemoMode,
    firebaseUser,
    signInWithGoogle,
    signOutUser,
    resetDemoData,
    profile,
    notifications,
    markNotificationRead,
    openPassportVerifier,
  } = useApp();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems =
    activeRole === 'employer'
      ? EMPLOYER_NAV
      : activeRole === 'admin'
        ? ADMIN_NAV
        : PROFESSIONAL_NAV;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleRoleSwitch = (role: UserRole) => {
    setActiveRole(role);
    if (role === 'employer') setRoute('employer');
    else if (role === 'admin') setRoute('admin');
    else setRoute('dashboard');
    setMobileNavOpen(false);
  };

  const handleNavClick = (id: ActiveRoute) => {
    if (id === 'verify') {
      openPassportVerifier(profile.passportId || DEMO_IDS.aminaPassportId);
    } else {
      setRoute(id);
    }
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 text-slate-200 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setRoute('landing')}
              className="font-display text-lg font-bold tracking-tight text-white hover:text-emerald-400 transition-colors whitespace-nowrap"
            >
              KAZI360
            </button>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Role Switcher */}
          <div className="px-4 py-4 border-b border-slate-800">
            <p className="text-[11px] font-mono text-slate-400 mb-2">WORKSPACE ROLE</p>
            <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg">
              {(['professional', 'employer', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSwitch(role)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                    activeRole === role
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {role === 'professional' ? 'Pro' : role === 'employer' ? 'Employer' : 'Admin'}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2 truncate">
              {activeRole === 'professional'
                ? `${profile.fullName} · ${profile.passportId}`
                : activeRole === 'employer'
                  ? 'KaziTech Solutions'
                  : 'KAZI360 Admin'}
            </p>
          </div>

          <nav aria-label="Workspace Navigation" className="px-3 py-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.Icon;
              const isActive = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}

            {activeRole === 'professional' && (
              <button
                type="button"
                onClick={() => handleNavClick('verify')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left whitespace-nowrap ${
                  route === 'verify'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Public Passport View</span>
              </button>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          {isDemoMode && (
            <button
              type="button"
              onClick={resetDemoData}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
          )}
          {firebaseUser ? (
            <button
              type="button"
              onClick={signOutUser}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="truncate">Sign Out ({firebaseUser.email})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => signInWithGoogle(activeRole)}
              className="w-full px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
            >
              Connect Google Account
            </button>
          )}
          <button
            type="button"
            onClick={() => setRoute('landing')}
            className="w-full px-3 py-1.5 text-xs text-slate-400 hover:text-white text-left transition-colors"
          >
            Back to Landing Page
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 truncate">
              <span className="font-medium text-slate-900">KAZI360</span>
              <span aria-hidden="true">/</span>
              <span className="capitalize truncate">{route === 'verify' ? 'Passport Verification' : route}</span>
              {isDemoMode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-xs font-mono text-emerald-700">Interactive Demo Mode</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 px-1 min-w-[16px] h-4 bg-emerald-700 text-white text-[10px] font-mono rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-11 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
                  <span className="text-xs font-semibold text-slate-900">Recent Activity</span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-900"
                  >
                    Close
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">No notifications yet.</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.slice(0, 6).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                          n.read
                            ? 'bg-slate-50 border-slate-100 text-slate-600'
                            : 'bg-white border-slate-200 text-slate-900'
                        }`}
                      >
                        <p className="text-xs font-semibold">{n.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => openPassportVerifier(profile.passportId)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Inspect Passport</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
