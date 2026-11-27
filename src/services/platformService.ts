import {
  CustomDesignRequest,
  GuestRegistration,
  PaymentSubmission,
  PlatformState,
  ProjectRecord,
  SimulatedEmail,
  SupportTicket,
  TemplateDefinition,
  UserAccount,
} from '../types';

/**
 * Replaceable Service Interfaces for future backend API integration.
 * In prototype mode, all mutations update the unified PlatformState persisted to IndexedDB.
 */
export interface IAuthService {
  signIn(email: string, password: string): Promise<{ ok: true; user: UserAccount } | { ok: false; error: string }>;
  signUp(name: string, email: string, password: string): Promise<{ ok: true; user: UserAccount } | { ok: false; error: string }>;
  requestPasswordReset(email: string): Promise<{ ok: boolean; error?: string }>;
  completePasswordReset(token: string, newPassword: string): Promise<{ ok: boolean; error?: string }>;
}

export interface IProjectService {
  isSlugAvailable(slug: string, excludeProjectId?: string): boolean;
  createOrUpdateProject(project: ProjectRecord): void;
  deleteProject(projectId: string): void;
}

export interface IRegistrationService {
  submitPublicRegistration(
    projectId: string,
    payload: Omit<GuestRegistration, 'id' | 'projectId' | 'qrCodeToken' | 'registeredAt' | 'attendanceStatus'>
  ): GuestRegistration;
  checkInByToken(projectId: string, token: string): { status: 'checked_in' | 'already_checked_in' | 'invalid'; guest?: GuestRegistration };
}

export interface IPaymentService {
  submitBankTransfer(submission: Omit<PaymentSubmission, 'id' | 'status' | 'submittedAt'>): PaymentSubmission;
  reviewPayment(paymentId: string, decision: 'approved' | 'rejected', adminNote?: string): void;
}

export interface ISupportService {
  submitCustomRequest(req: Omit<CustomDesignRequest, 'id' | 'status' | 'createdAt' | 'messages'>): CustomDesignRequest;
  submitSupportTicket(ticket: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'messages'>): SupportTicket;
}

export interface ITemplateService {
  saveTemplateRecord(template: TemplateDefinition): void;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}-${Date.now().toString(36).slice(-4)}`;
}

export function generateQrToken(slugPrefix = 'PF'): string {
  const clean = slugPrefix.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'PF';
  const num = Math.floor(1000 + Math.random() * 9000);
  const tail = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `PF-${clean}-${num}-${tail}`;
}

export function createSimulatedEmail(
  recipientEmail: string,
  workflow: SimulatedEmail['workflow'],
  params: { name?: string; token?: string; newEmail?: string }
): SimulatedEmail {
  const token = params.token || `TOK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const sentAt = new Date().toISOString();

  switch (workflow) {
    case 'account_verification':
      return {
        id: generateId('eml'),
        recipientEmail,
        workflow,
        subject: 'Verify your Pocket Foyer email address (Demo)',
        previewText: 'Confirm your email to activate your foyer workspace.',
        bodyParagraphs: [
          `Hello ${params.name || 'Creator'},`,
          'Welcome to Pocket Foyer. Please confirm this email address using the demonstration token below so your saved templates and published links remain active.',
        ],
        ctaLabel: 'Verify Email Address',
        actionPath: `/auth/verify?token=${token}`,
        token,
        used: false,
        expiresAt,
        sentAt,
      };
    case 'account_invitation':
      return {
        id: generateId('eml'),
        recipientEmail,
        workflow,
        subject: 'You have been invited to collaborate on Pocket Foyer (Demo)',
        previewText: 'Accept your workspace invitation and create your credentials.',
        bodyParagraphs: [
          'A team host has invited you to access a Pocket Foyer experience workspace.',
          'Use the link below to finish setting up your demonstration account.',
        ],
        ctaLabel: 'Accept Invitation',
        actionPath: `/auth/verify?token=${token}&mode=invite`,
        token,
        used: false,
        expiresAt,
        sentAt,
      };
    case 'magic_link':
      return {
        id: generateId('eml'),
        recipientEmail,
        workflow,
        subject: 'Your one-time Pocket Foyer sign-in link (Demo)',
        previewText: 'Sign in instantly without typing a password.',
        bodyParagraphs: [
          `Hello ${params.name || 'Creator'},`,
          'Here is your single-use demonstration magic link. It expires in 24 hours.',
        ],
        ctaLabel: 'Sign In via Magic Link',
        actionPath: `/auth/verify?token=${token}&mode=magic`,
        token,
        used: false,
        expiresAt,
        sentAt,
      };
    case 'password_recovery':
      return {
        id: generateId('eml'),
        recipientEmail,
        workflow,
        subject: 'Reset your Pocket Foyer password (Demo)',
        previewText: 'A password recovery request was received for your account.',
        bodyParagraphs: [
          `Hello ${params.name || 'Creator'},`,
          'We received a request to reset your demonstration password. Click below to choose a new password.',
        ],
        ctaLabel: 'Reset Password',
        actionPath: `/auth/reset-password?token=${token}`,
        token,
        used: false,
        expiresAt,
        sentAt,
      };
    case 'email_change':
      return {
        id: generateId('eml'),
        recipientEmail: params.newEmail || recipientEmail,
        workflow,
        subject: 'Confirm your new Pocket Foyer email address (Demo)',
        previewText: 'Verify your updated account email address.',
        bodyParagraphs: [
          `Hello ${params.name || 'Creator'},`,
          `Please confirm changing your account email to ${params.newEmail || recipientEmail}.`,
        ],
        ctaLabel: 'Confirm New Email',
        actionPath: `/auth/verify?token=${token}&mode=email_change`,
        token,
        used: false,
        expiresAt,
        sentAt,
      };
    case 'reauthentication':
      return {
        id: generateId('eml'),
        recipientEmail,
        workflow,
        subject: 'Confirm sensitive security action (Demo)',
        previewText: 'Security confirmation requested for your Pocket Foyer account.',
        bodyParagraphs: [
          `Hello ${params.name || 'Creator'},`,
          'Please verify this sensitive security change using the confirmation link below.',
        ],
        ctaLabel: 'Confirm Security Action',
        actionPath: `/auth/verify?token=${token}&mode=reauth`,
        token,
        used: false,
        expiresAt,
        sentAt,
      };
  }
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isSlugUnique(state: PlatformState, slug: string, excludeProjectId?: string): boolean {
  const normalized = slug.trim().toLowerCase();
  if (!normalized || normalized.length < 3) return false;
  return !state.projects.some(
    (p) => p.slug.toLowerCase() === normalized && p.id !== excludeProjectId
  );
}
