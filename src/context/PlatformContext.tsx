import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialSeedState } from '../data/seedData';
import { clearPersistedState, loadPersistedState, savePersistedState } from '../services/storage';
import { createSimulatedEmail, generateId, generateQrToken, isSlugUnique } from '../services/platformService';
import {
  ActivityLogEntry,
  BlogPost,
  CustomDesignRequest,
  FAQItem,
  GuestRegistration,
  HelpArticle,
  NotificationItem,
  PaymentSubmission,
  PlatformSettings,
  PlatformState,
  PlanTier,
  ProjectRecord,
  RequestStatus,
  ShowcaseEntry,
  SimulatedEmail,
  SupportTicket,
  TemplateDefinition,
  UserAccount,
} from '../types';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface PlatformContextValue {
  state: PlatformState;
  hydrated: boolean;
  currentUser: UserAccount | null;
  toasts: ToastMessage[];
  inboxOpen: boolean;
  setInboxOpen: (open: boolean) => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  pendingTemplateId: string | null;
  setPendingTemplateId: (id: string | null) => void;
  pushToast: (tone: ToastMessage['tone'], title: string, description?: string) => void;
  dismissToast: (id: string) => void;

  // Auth & Email Simulator
  signIn: (email: string, password: string) => { ok: boolean; error?: string; user?: UserAccount };
  quickSignIn: (userId: string) => void;
  signUp: (name: string, email: string, password: string) => { ok: boolean; error?: string; user?: UserAccount };
  signOut: () => void;
  sendSimulatedEmail: (recipientEmail: string, workflow: SimulatedEmail['workflow'], extra?: { newEmail?: string; name?: string }) => SimulatedEmail;
  consumeEmailToken: (token: string) => { ok: boolean; email?: SimulatedEmail; error?: string };
  requestPasswordReset: (email: string) => { ok: boolean; error?: string };
  resetPasswordWithToken: (token: string, newPassword: string) => { ok: boolean; error?: string };

  // User Profile & Preferences
  updateProfile: (updates: Partial<Pick<UserAccount, 'name' | 'bio' | 'company' | 'avatarUrl' | 'notificationPrefs'>>) => void;
  requestEmailChange: (newEmail: string) => { ok: boolean; error?: string };
  changePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
  deleteCurrentAccount: () => void;

  // Templates
  toggleSaveTemplate: (templateId: string) => void;
  recordTemplateView: (templateId: string) => void;
  upsertTemplate: (template: TemplateDefinition) => void;

  // Projects
  saveProject: (project: ProjectRecord, logActivity?: boolean) => { ok: boolean; error?: string };
  deleteProject: (projectId: string) => void;
  duplicateProject: (projectId: string) => ProjectRecord | null;
  incrementProjectView: (projectId: string) => void;
  incrementProjectShare: (projectId: string) => void;

  // Guests & QR Check-in
  submitPublicRegistration: (
    projectId: string,
    payload: Omit<GuestRegistration, 'id' | 'projectId' | 'qrCodeToken' | 'registeredAt' | 'attendanceStatus'>
  ) => GuestRegistration;
  addOrUpdateGuest: (guest: GuestRegistration) => void;
  removeGuests: (guestIds: string[]) => void;
  bulkImportGuests: (projectId: string, guests: Array<{ name: string; email: string; phone?: string; rsvpStatus?: GuestRegistration['rsvpStatus'] }>) => number;
  validateQrCheckIn: (projectId: string, token: string) => { status: 'checked_in' | 'already_checked_in' | 'invalid'; guest?: GuestRegistration };

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Billing & Payments
  submitBankPayment: (targetPlan: PlanTier, billingCycle: 'monthly' | 'annual', referenceCode: string, proofFileName?: string, notes?: string) => PaymentSubmission;
  reviewPayment: (paymentId: string, decision: 'approved' | 'rejected', adminNote?: string) => void;

  // Custom Requests & Support
  submitCustomDesignRequest: (payload: Omit<CustomDesignRequest, 'id' | 'status' | 'createdAt' | 'messages'>) => CustomDesignRequest;
  updateCustomRequest: (id: string, updates: Partial<Pick<CustomDesignRequest, 'status' | 'assignedTo' | 'internalNote'>>, replyText?: string, senderRole?: 'customer' | 'team') => void;
  submitSupportTicket: (payload: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'messages'>) => SupportTicket;
  updateSupportTicket: (id: string, updates: Partial<Pick<SupportTicket, 'status' | 'assignedTo' | 'internalNote'>>, replyText?: string, senderRole?: 'customer' | 'team') => void;

  // Admin Operations
  adminUpdateUser: (userId: string, updates: Partial<Pick<UserAccount, 'plan' | 'status' | 'internalNote'>>) => void;
  adminUpsertBlogPost: (post: BlogPost) => void;
  adminUpsertHelpArticle: (article: HelpArticle) => void;
  adminUpsertFaq: (faq: FAQItem) => void;
  adminUpsertShowcase: (entry: ShowcaseEntry) => void;
  adminUpdateSettings: (settings: PlatformSettings) => void;

  // Reset Demo Data
  resetDemonstrationData: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlatformState>(() => createInitialSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [pendingTemplateId, setPendingTemplateId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    let active = true;
    loadPersistedState().then((persisted) => {
      if (!active) return;
      if (persisted && persisted.users && persisted.templates && persisted.projects) {
        setState(persisted);
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      savePersistedState(state);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [state, hydrated]);

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [reducedMotion]);

  const pushToast = useCallback((tone: ToastMessage['tone'], title: string, description?: string) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, tone, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const appendLog = (prev: PlatformState, action: string, target: string, actor?: UserAccount): ActivityLogEntry[] => {
    const who = actor || prev.users.find((u) => u.id === prev.currentUserId);
    const entry: ActivityLogEntry = {
      id: generateId('log'),
      actorName: who?.name || 'System',
      actorRole: who?.role || 'customer',
      action,
      target,
      timestamp: new Date().toISOString(),
    };
    return [entry, ...prev.activityLogs].slice(0, 80);
  };

  const signIn = useCallback(
    (email: string, password: string) => {
      const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) {
        return { ok: false, error: 'No demonstration account found for that email address.' };
      }
      if (found.password !== password) {
        return { ok: false, error: 'Incorrect password for this demonstration account.' };
      }
      if (found.status === 'suspended') {
        return { ok: false, error: 'This demonstration account is currently suspended by an administrator.' };
      }
      setState((prev) => ({
        ...prev,
        currentUserId: found.id,
        users: prev.users.map((u) =>
          u.id === found.id ? { ...u, lastActiveAt: new Date().toISOString() } : u
        ),
      }));
      return { ok: true, user: found };
    },
    [state.users]
  );

  const quickSignIn = useCallback((userId: string) => {
    setState((prev) => ({
      ...prev,
      currentUserId: userId,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, lastActiveAt: new Date().toISOString() } : u
      ),
    }));
  }, []);

  const signUp = useCallback(
    (name: string, email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists in the demonstration system.' };
      }
      const newUser: UserAccount = {
        id: generateId('usr'),
        name: name.trim(),
        email: normalized,
        password,
        role: 'customer',
        plan: 'free',
        status: 'active',
        emailVerified: false,
        createdAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
        savedTemplateIds: [],
        recentlyViewedTemplateIds: [],
        notificationPrefs: {
          registrations: true,
          productUpdates: true,
          billing: true,
          supportReplies: true,
        },
      };
      const verificationEmail = createSimulatedEmail(normalized, 'account_verification', { name: newUser.name });
      const welcomeNotif: NotificationItem = {
        id: generateId('not'),
        userId: newUser.id,
        category: 'account',
        title: 'Welcome to Pocket Foyer',
        message: 'Check the Demo Email Inbox to verify your account email address.',
        read: false,
        createdAt: new Date().toISOString(),
        actionUrl: '/dashboard/settings',
      };
      setState((prev) => ({
        ...prev,
        currentUserId: newUser.id,
        users: [...prev.users, newUser],
        simulatedEmails: [verificationEmail, ...prev.simulatedEmails],
        notifications: [welcomeNotif, ...prev.notifications],
      }));
      return { ok: true, user: newUser };
    },
    [state.users]
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    pushToast('info', 'Signed out', 'You have returned to guest mode.');
  }, [pushToast]);

  const sendSimulatedEmail = useCallback(
    (recipientEmail: string, workflow: SimulatedEmail['workflow'], extra?: { newEmail?: string; name?: string }) => {
      const user = state.users.find((u) => u.email.toLowerCase() === recipientEmail.toLowerCase());
      const emailObj = createSimulatedEmail(recipientEmail, workflow, {
        name: extra?.name || user?.name,
        newEmail: extra?.newEmail,
      });
      setState((prev) => ({
        ...prev,
        simulatedEmails: [emailObj, ...prev.simulatedEmails],
      }));
      return emailObj;
    },
    [state.users]
  );

  const consumeEmailToken = useCallback(
    (token: string) => {
      const target = state.simulatedEmails.find((e) => e.token === token);
      if (!target) {
        return { ok: false, error: 'Verification token not found or invalid.' };
      }
      if (target.used) {
        return { ok: false, error: 'This demonstration token has already been used.' };
      }
      if (new Date(target.expiresAt).getTime() < Date.now()) {
        return { ok: false, error: 'This demonstration token has expired.' };
      }
      setState((prev) => {
        let updatedUsers = prev.users;
        let nextCurrentUserId = prev.currentUserId;

        if (target.workflow === 'account_verification') {
          updatedUsers = prev.users.map((u) =>
            u.email.toLowerCase() === target.recipientEmail.toLowerCase() ? { ...u, emailVerified: true } : u
          );
        } else if (target.workflow === 'magic_link') {
          const matched = prev.users.find((u) => u.email.toLowerCase() === target.recipientEmail.toLowerCase());
          if (matched) nextCurrentUserId = matched.id;
        } else if (target.workflow === 'email_change' && prev.currentUserId) {
          updatedUsers = prev.users.map((u) =>
            u.id === prev.currentUserId ? { ...u, email: target.recipientEmail, emailVerified: true } : u
          );
        }

        return {
          ...prev,
          currentUserId: nextCurrentUserId,
          users: updatedUsers,
          simulatedEmails: prev.simulatedEmails.map((e) => (e.id === target.id ? { ...e, used: true } : e)),
        };
      });
      return { ok: true, email: target };
    },
    [state.simulatedEmails]
  );

  const requestPasswordReset = useCallback(
    (email: string) => {
      const user = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) {
        return { ok: false, error: 'No account matches that email in our demonstration directory.' };
      }
      const eml = createSimulatedEmail(user.email, 'password_recovery', { name: user.name });
      setState((prev) => ({
        ...prev,
        simulatedEmails: [eml, ...prev.simulatedEmails],
      }));
      return { ok: true };
    },
    [state.users]
  );

  const resetPasswordWithToken = useCallback(
    (token: string, newPassword: string) => {
      const eml = state.simulatedEmails.find((e) => e.token === token && e.workflow === 'password_recovery');
      if (!eml) return { ok: false, error: 'Invalid password reset token.' };
      if (eml.used) return { ok: false, error: 'This reset link has already been used.' };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.email.toLowerCase() === eml.recipientEmail.toLowerCase() ? { ...u, password: newPassword } : u
        ),
        simulatedEmails: prev.simulatedEmails.map((e) => (e.id === eml.id ? { ...e, used: true } : e)),
      }));
      return { ok: true };
    },
    [state.simulatedEmails]
  );

  const updateProfile = useCallback(
    (updates: Partial<Pick<UserAccount, 'name' | 'bio' | 'company' | 'avatarUrl' | 'notificationPrefs'>>) => {
      if (!state.currentUserId) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...updates } : u)),
      }));
      pushToast('success', 'Profile saved', 'Your account updates are persisted locally.');
    },
    [state.currentUserId, pushToast]
  );

  const requestEmailChange = useCallback(
    (newEmail: string) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      const clean = newEmail.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === clean && u.id !== currentUser.id)) {
        return { ok: false, error: 'That email address is already in use by another account.' };
      }
      const eml = createSimulatedEmail(currentUser.email, 'email_change', { name: currentUser.name, newEmail: clean });
      setState((prev) => ({
        ...prev,
        simulatedEmails: [eml, ...prev.simulatedEmails],
      }));
      setInboxOpen(true);
      return { ok: true };
    },
    [currentUser, state.users]
  );

  const changePassword = useCallback(
    (currentPassword: string, newPassword: string) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      if (currentUser.password !== currentPassword) {
        return { ok: false, error: 'Current password does not match.' };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, password: newPassword } : u)),
      }));
      return { ok: true };
    },
    [currentUser]
  );

  const deleteCurrentAccount = useCallback(() => {
    if (!state.currentUserId) return;
    const uid = state.currentUserId;
    setState((prev) => ({
      ...prev,
      currentUserId: null,
      users: prev.users.filter((u) => u.id !== uid),
      projects: prev.projects.filter((p) => p.ownerId !== uid),
    }));
    pushToast('info', 'Demonstration account removed');
  }, [state.currentUserId, pushToast]);

  const toggleSaveTemplate = useCallback(
    (templateId: string) => {
      if (!state.currentUserId) {
        pushToast('info', 'Sign in to save templates', 'Create or select a demo account to keep saved templates.');
        return;
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== prev.currentUserId) return u;
          const exists = u.savedTemplateIds.includes(templateId);
          const next = exists
            ? u.savedTemplateIds.filter((id) => id !== templateId)
            : [templateId, ...u.savedTemplateIds];
          return { ...u, savedTemplateIds: next };
        }),
      }));
    },
    [state.currentUserId, pushToast]
  );

  const recordTemplateView = useCallback((templateId: string) => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      return {
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== prev.currentUserId) return u;
          const filtered = u.recentlyViewedTemplateIds.filter((id) => id !== templateId);
          return { ...u, recentlyViewedTemplateIds: [templateId, ...filtered].slice(0, 8) };
        }),
      };
    });
  }, []);

  const upsertTemplate = useCallback((template: TemplateDefinition) => {
    setState((prev) => {
      const exists = prev.templates.some((t) => t.id === template.id);
      const templates = exists
        ? prev.templates.map((t) => (t.id === template.id ? template : t))
        : [template, ...prev.templates];
      return {
        ...prev,
        templates,
        activityLogs: appendLog(prev, exists ? 'Updated template record' : 'Created template record', template.name),
      };
    });
  }, []);

  const saveProject = useCallback(
    (project: ProjectRecord, logActivity = false) => {
      if (project.status === 'published' && !isSlugUnique(state, project.slug, project.id)) {
        return { ok: false, error: 'This URL slug is already used by another experience. Choose a unique slug.' };
      }
      setState((prev) => {
        const exists = prev.projects.some((p) => p.id === project.id);
        const updated: ProjectRecord = { ...project, updatedAt: new Date().toISOString() };
        const projects = exists
          ? prev.projects.map((p) => (p.id === project.id ? updated : p))
          : [updated, ...prev.projects];

        let notifications = prev.notifications;
        if (project.status === 'published' && (!exists || prev.projects.find((p) => p.id === project.id)?.status !== 'published')) {
          notifications = [
            {
              id: generateId('not'),
              userId: project.ownerId,
              category: 'publication',
              title: 'Experience published',
              message: `${project.title} is now live on /m/${project.slug}.`,
              read: false,
              createdAt: new Date().toISOString(),
              actionUrl: `/m/${project.slug}`,
            },
            ...prev.notifications,
          ];
        }

        return {
          ...prev,
          projects,
          notifications,
          activityLogs: logActivity
            ? appendLog(prev, exists ? 'Updated experience' : 'Created experience', project.title)
            : prev.activityLogs,
        };
      });
      return { ok: true };
    },
    [state]
  );

  const deleteProject = useCallback((projectId: string) => {
    setState((prev) => {
      const target = prev.projects.find((p) => p.id === projectId);
      return {
        ...prev,
        projects: prev.projects.filter((p) => p.id !== projectId),
        registrations: prev.registrations.filter((r) => r.projectId !== projectId),
        activityLogs: target ? appendLog(prev, 'Deleted experience', target.title) : prev.activityLogs,
      };
    });
  }, []);

  const duplicateProject = useCallback(
    (projectId: string) => {
      const src = state.projects.find((p) => p.id === projectId);
      if (!src) return null;
      const copy: ProjectRecord = {
        ...src,
        id: generateId('prj'),
        title: `${src.title} (Copy)`,
        slug: `${src.slug}-${Math.random().toString(36).slice(2, 5)}`,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        publishedAt: undefined,
        analytics: { views: 0, uniqueVisitors: 0, linkShares: 0, conversionClicks: 0 },
      };
      setState((prev) => ({
        ...prev,
        projects: [copy, ...prev.projects],
      }));
      return copy;
    },
    [state.projects]
  );

  const incrementProjectView = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              analytics: {
                ...p.analytics,
                views: p.analytics.views + 1,
                uniqueVisitors: p.analytics.uniqueVisitors + 1,
              },
            }
          : p
      ),
    }));
  }, []);

  const incrementProjectShare = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              analytics: { ...p.analytics, linkShares: p.analytics.linkShares + 1 },
            }
          : p
      ),
    }));
  }, []);

  const submitPublicRegistration = useCallback(
    (
      projectId: string,
      payload: Omit<GuestRegistration, 'id' | 'projectId' | 'qrCodeToken' | 'registeredAt' | 'attendanceStatus'>
    ) => {
      const proj = state.projects.find((p) => p.id === projectId);
      const reg: GuestRegistration = {
        ...payload,
        id: generateId('reg'),
        projectId,
        attendanceStatus: 'pending',
        qrCodeToken: generateQrToken(proj?.slug || 'PF'),
        registeredAt: new Date().toISOString(),
      };
      setState((prev) => {
        const ownerNotif: NotificationItem | null = proj
          ? {
              id: generateId('not'),
              userId: proj.ownerId,
              category: 'registration',
              title: 'New registration received',
              message: `${reg.name} submitted a response for ${proj.title}.`,
              read: false,
              createdAt: new Date().toISOString(),
              actionUrl: `/dashboard/projects/${proj.id}`,
            }
          : null;
        return {
          ...prev,
          registrations: [reg, ...prev.registrations],
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? { ...p, analytics: { ...p.analytics, conversionClicks: p.analytics.conversionClicks + 1 } }
              : p
          ),
          notifications: ownerNotif ? [ownerNotif, ...prev.notifications] : prev.notifications,
        };
      });
      return reg;
    },
    [state.projects]
  );

  const addOrUpdateGuest = useCallback((guest: GuestRegistration) => {
    setState((prev) => {
      const exists = prev.registrations.some((r) => r.id === guest.id);
      return {
        ...prev,
        registrations: exists
          ? prev.registrations.map((r) => (r.id === guest.id ? guest : r))
          : [guest, ...prev.registrations],
      };
    });
  }, []);

  const removeGuests = useCallback((guestIds: string[]) => {
    setState((prev) => ({
      ...prev,
      registrations: prev.registrations.filter((r) => !guestIds.includes(r.id)),
    }));
  }, []);

  const bulkImportGuests = useCallback(
    (
      projectId: string,
      guests: Array<{ name: string; email: string; phone?: string; rsvpStatus?: GuestRegistration['rsvpStatus'] }>
    ) => {
      const proj = state.projects.find((p) => p.id === projectId);
      const created: GuestRegistration[] = guests.map((g) => ({
        id: generateId('reg'),
        projectId,
        name: g.name,
        email: g.email,
        phone: g.phone,
        rsvpStatus: g.rsvpStatus || 'registered',
        attendanceStatus: 'pending',
        qrCodeToken: generateQrToken(proj?.slug || 'PF'),
        registeredAt: new Date().toISOString(),
        answers: {},
      }));
      setState((prev) => ({
        ...prev,
        registrations: [...created, ...prev.registrations],
      }));
      return created.length;
    },
    [state.projects]
  );

  const validateQrCheckIn = useCallback(
    (projectId: string, token: string) => {
      const clean = token.trim().toUpperCase();
      const match = state.registrations.find(
        (r) => r.projectId === projectId && r.qrCodeToken.toUpperCase() === clean
      );
      if (!match) {
        return { status: 'invalid' as const };
      }
      if (match.attendanceStatus === 'checked_in') {
        return { status: 'already_checked_in' as const, guest: match };
      }
      const updated: GuestRegistration = {
        ...match,
        attendanceStatus: 'checked_in',
        checkedInAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) => (r.id === match.id ? updated : r)),
      }));
      return { status: 'checked_in' as const, guest: updated };
    },
    [state.registrations]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === prev.currentUserId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const submitBankPayment = useCallback(
    (
      targetPlan: PlanTier,
      billingCycle: 'monthly' | 'annual',
      referenceCode: string,
      proofFileName?: string,
      notes?: string
    ) => {
      const u = currentUser!;
      const price =
        billingCycle === 'annual' ? state.settings.proAnnualPrice : state.settings.proMonthlyPrice;
      const payment: PaymentSubmission = {
        id: generateId('pay'),
        userId: u.id,
        userName: u.name,
        userEmail: u.email,
        targetPlan,
        billingCycle,
        amountDisplay: `$${price}.00 (Demo)`,
        referenceCode: referenceCode.trim(),
        proofFileName,
        notes,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        payments: [payment, ...prev.payments],
        notifications: [
          {
            id: generateId('not'),
            userId: u.id,
            category: 'payment',
            title: 'Payment reference submitted',
            message: `Transfer reference ${payment.referenceCode} is queued for demonstration review.`,
            read: false,
            createdAt: new Date().toISOString(),
            actionUrl: '/dashboard/billing',
          },
          ...prev.notifications,
        ],
      }));
      return payment;
    },
    [currentUser, state.settings.proAnnualPrice, state.settings.proMonthlyPrice]
  );

  const reviewPayment = useCallback((paymentId: string, decision: 'approved' | 'rejected', adminNote?: string) => {
    setState((prev) => {
      const target = prev.payments.find((p) => p.id === paymentId);
      if (!target) return prev;
      const updatedPayments = prev.payments.map((p) =>
        p.id === paymentId
          ? { ...p, status: decision, reviewedAt: new Date().toISOString(), adminNote }
          : p
      );
      const updatedUsers =
        decision === 'approved'
          ? prev.users.map((u) => (u.id === target.userId ? { ...u, plan: target.targetPlan } : u))
          : prev.users;
      const notif: NotificationItem = {
        id: generateId('not'),
        userId: target.userId,
        category: 'payment',
        title: decision === 'approved' ? 'Pro Plan Activated' : 'Payment Submission Declined',
        message:
          decision === 'approved'
            ? `Your demonstration payment (${target.referenceCode}) was approved. Pro features are now unlocked.`
            : `Your demonstration payment (${target.referenceCode}) was declined. ${adminNote || ''}`,
        read: false,
        createdAt: new Date().toISOString(),
        actionUrl: '/dashboard/billing',
      };
      return {
        ...prev,
        payments: updatedPayments,
        users: updatedUsers,
        notifications: [notif, ...prev.notifications],
        activityLogs: appendLog(
          prev,
          decision === 'approved' ? 'Approved payment submission' : 'Rejected payment submission',
          `${target.userName} · ${target.referenceCode}`
        ),
      };
    });
  }, []);

  const submitCustomDesignRequest = useCallback(
    (payload: Omit<CustomDesignRequest, 'id' | 'status' | 'createdAt' | 'messages'>) => {
      const req: CustomDesignRequest = {
        ...payload,
        id: generateId('creq'),
        status: 'Received',
        createdAt: new Date().toISOString(),
        messages: [
          {
            id: generateId('msg'),
            senderName: payload.name,
            senderRole: 'customer',
            body: payload.description,
            sentAt: new Date().toISOString(),
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        customRequests: [req, ...prev.customRequests],
        notifications: req.userId
          ? [
              {
                id: generateId('not'),
                userId: req.userId,
                category: 'custom_order',
                title: 'Custom design brief received',
                message: `We received your brief for "${req.projectTitle}".`,
                read: false,
                createdAt: new Date().toISOString(),
                actionUrl: '/dashboard/requests',
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      }));
      return req;
    },
    []
  );

  const updateCustomRequest = useCallback(
    (
      id: string,
      updates: Partial<Pick<CustomDesignRequest, 'status' | 'assignedTo' | 'internalNote'>>,
      replyText?: string,
      senderRole: 'customer' | 'team' = 'team'
    ) => {
      setState((prev) => {
        const target = prev.customRequests.find((r) => r.id === id);
        if (!target) return prev;
        const actor = prev.users.find((u) => u.id === prev.currentUserId);
        const nextMessages = replyText
          ? [
              ...target.messages,
              {
                id: generateId('msg'),
                senderName: senderRole === 'team' ? actor?.name || 'Pocket Foyer Concierge' : target.name,
                senderRole,
                body: replyText,
                sentAt: new Date().toISOString(),
              },
            ]
          : target.messages;

        let notifications = prev.notifications;
        if (senderRole === 'team' && target.userId && (updates.status || replyText)) {
          notifications = [
            {
              id: generateId('not'),
              userId: target.userId,
              category: 'custom_order',
              title: 'Custom design update',
              message: `${target.projectTitle}: ${updates.status ? `Status moved to ${updates.status}` : 'New studio reply'}`,
              read: false,
              createdAt: new Date().toISOString(),
              actionUrl: '/dashboard/requests',
            },
            ...prev.notifications,
          ];
        }

        return {
          ...prev,
          customRequests: prev.customRequests.map((r) =>
            r.id === id ? { ...r, ...updates, messages: nextMessages } : r
          ),
          notifications,
          activityLogs:
            senderRole === 'team'
              ? appendLog(prev, 'Updated custom design request', `${target.projectTitle} (${updates.status || target.status})`)
              : prev.activityLogs,
        };
      });
    },
    []
  );

  const submitSupportTicket = useCallback(
    (payload: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'messages'>) => {
      const ticket: SupportTicket = {
        ...payload,
        id: generateId('tkt'),
        status: 'Received',
        createdAt: new Date().toISOString(),
        messages: [
          {
            id: generateId('tmsg'),
            senderName: payload.name,
            senderRole: 'customer',
            body: payload.description,
            sentAt: new Date().toISOString(),
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        supportTickets: [ticket, ...prev.supportTickets],
      }));
      return ticket;
    },
    []
  );

  const updateSupportTicket = useCallback(
    (
      id: string,
      updates: Partial<Pick<SupportTicket, 'status' | 'assignedTo' | 'internalNote'>>,
      replyText?: string,
      senderRole: 'customer' | 'team' = 'team'
    ) => {
      setState((prev) => {
        const target = prev.supportTickets.find((t) => t.id === id);
        if (!target) return prev;
        const actor = prev.users.find((u) => u.id === prev.currentUserId);
        const nextMessages = replyText
          ? [
              ...target.messages,
              {
                id: generateId('tmsg'),
                senderName: senderRole === 'team' ? actor?.name || 'Pocket Foyer Support' : target.name,
                senderRole,
                body: replyText,
                sentAt: new Date().toISOString(),
              },
            ]
          : target.messages;

        let notifications = prev.notifications;
        if (senderRole === 'team' && target.userId && (updates.status || replyText)) {
          notifications = [
            {
              id: generateId('not'),
              userId: target.userId,
              category: 'support',
              title: 'Support ticket update',
              message: `${target.subject}: ${updates.status ? `Status: ${updates.status}` : 'New response'}`,
              read: false,
              createdAt: new Date().toISOString(),
              actionUrl: '/dashboard/help',
            },
            ...prev.notifications,
          ];
        }
        return {
          ...prev,
          supportTickets: prev.supportTickets.map((t) =>
            t.id === id ? { ...t, ...updates, messages: nextMessages } : t
          ),
          notifications,
          activityLogs:
            senderRole === 'team'
              ? appendLog(prev, 'Updated support ticket', `${target.subject} (${updates.status || target.status})`)
              : prev.activityLogs,
        };
      });
    },
    []
  );

  const adminUpdateUser = useCallback(
    (userId: string, updates: Partial<Pick<UserAccount, 'plan' | 'status' | 'internalNote'>>) => {
      setState((prev) => {
        const target = prev.users.find((u) => u.id === userId);
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
          activityLogs: target
            ? appendLog(prev, 'Modified user account', `${target.name} (${Object.keys(updates).join(', ')})`)
            : prev.activityLogs,
        };
      });
    },
    []
  );

  const adminUpsertBlogPost = useCallback((post: BlogPost) => {
    setState((prev) => {
      const exists = prev.blogPosts.some((b) => b.id === post.id);
      return {
        ...prev,
        blogPosts: exists ? prev.blogPosts.map((b) => (b.id === post.id ? post : b)) : [post, ...prev.blogPosts],
        activityLogs: appendLog(prev, exists ? 'Updated blog post' : 'Created blog post', post.title),
      };
    });
  }, []);

  const adminUpsertHelpArticle = useCallback((article: HelpArticle) => {
    setState((prev) => {
      const exists = prev.helpArticles.some((a) => a.id === article.id);
      return {
        ...prev,
        helpArticles: exists
          ? prev.helpArticles.map((a) => (a.id === article.id ? article : a))
          : [article, ...prev.helpArticles],
        activityLogs: appendLog(prev, exists ? 'Updated help article' : 'Created help article', article.title),
      };
    });
  }, []);

  const adminUpsertFaq = useCallback((faq: FAQItem) => {
    setState((prev) => {
      const exists = prev.faqs.some((f) => f.id === faq.id);
      return {
        ...prev,
        faqs: exists ? prev.faqs.map((f) => (f.id === faq.id ? faq : f)) : [faq, ...prev.faqs],
        activityLogs: appendLog(prev, exists ? 'Updated FAQ' : 'Added FAQ', faq.question),
      };
    });
  }, []);

  const adminUpsertShowcase = useCallback((entry: ShowcaseEntry) => {
    setState((prev) => {
      const exists = prev.showcaseEntries.some((s) => s.id === entry.id);
      return {
        ...prev,
        showcaseEntries: exists
          ? prev.showcaseEntries.map((s) => (s.id === entry.id ? entry : s))
          : [entry, ...prev.showcaseEntries],
        activityLogs: appendLog(prev, exists ? 'Updated showcase entry' : 'Added showcase entry', entry.title),
      };
    });
  }, []);

  const adminUpdateSettings = useCallback((settings: PlatformSettings) => {
    setState((prev) => ({
      ...prev,
      settings,
      activityLogs: appendLog(prev, 'Updated platform settings', settings.brandName),
    }));
  }, []);

  const resetDemonstrationData = useCallback(async () => {
    await clearPersistedState();
    const fresh = createInitialSeedState();
    setState(fresh);
    await savePersistedState(fresh);
    pushToast('success', 'Demonstration data reset', 'All accounts, templates, and projects restored to initial state.');
  }, [pushToast]);

  const value: PlatformContextValue = {
    state,
    hydrated,
    currentUser,
    toasts,
    inboxOpen,
    setInboxOpen,
    reducedMotion,
    setReducedMotion,
    pendingTemplateId,
    setPendingTemplateId,
    pushToast,
    dismissToast,
    signIn,
    quickSignIn,
    signUp,
    signOut,
    sendSimulatedEmail,
    consumeEmailToken,
    requestPasswordReset,
    resetPasswordWithToken,
    updateProfile,
    requestEmailChange,
    changePassword,
    deleteCurrentAccount,
    toggleSaveTemplate,
    recordTemplateView,
    upsertTemplate,
    saveProject,
    deleteProject,
    duplicateProject,
    incrementProjectView,
    incrementProjectShare,
    submitPublicRegistration,
    addOrUpdateGuest,
    removeGuests,
    bulkImportGuests,
    validateQrCheckIn,
    markNotificationRead,
    markAllNotificationsRead,
    submitBankPayment,
    reviewPayment,
    submitCustomDesignRequest,
    updateCustomRequest,
    submitSupportTicket,
    updateSupportTicket,
    adminUpdateUser,
    adminUpsertBlogPost,
    adminUpsertHelpArticle,
    adminUpsertFaq,
    adminUpsertShowcase,
    adminUpdateSettings,
    resetDemonstrationData,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
