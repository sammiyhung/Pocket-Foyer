export type PlanTier = 'free' | 'pro';
export type UserRole = 'customer' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'pending_verification';

export type TemplateCategory =
  | 'Weddings & Celebrations'
  | 'Events & Conferences'
  | 'Business & Brands'
  | 'Products & Promotions'
  | 'Entertainment & Releases'
  | 'Professional & Portfolio'
  | 'Personal Stories'
  | 'Seasonal Experiences'
  | 'Culture & Community'
  | 'Unconventional Experiences';

export type TemplateStyleTag =
  | 'Editorial'
  | 'Architectural'
  | 'Playful'
  | 'Minimal'
  | 'Cinematic'
  | 'Tactile';

export type InteractiveCapability =
  | 'RSVP'
  | 'Guest Registration'
  | 'QR Check-in'
  | 'Countdown'
  | 'Envelope Reveal'
  | 'Audio Preview'
  | 'Product Rotator'
  | 'Scratch Reveal'
  | 'Digital Zine'
  | 'Contact Enquiry'
  | 'Calendar Sync';

export interface TemplateFieldSchema {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'time' | 'url' | 'email' | 'list' | 'color';
  required?: boolean;
  placeholder?: string;
  helperText?: string;
  section?: 'primary' | 'details' | 'media' | 'links';
}

export interface TemplatePersonalisationSchema {
  themes: { id: string; label: string; bg: string; surface: string; ink: string; accent: string }[];
  optionalSections: { id: string; label: string; defaultEnabled: boolean }[];
  supportsIntroSequence: boolean;
  supportsAmbientAudio: boolean;
}

export interface TemplateDefinition {
  id: string;
  slug: string;
  name: string;
  category: TemplateCategory;
  style: TemplateStyleTag;
  plan: PlanTier;
  status: 'published' | 'draft' | 'archived';
  featured?: boolean;
  isNew?: boolean;
  fullInteractiveDemo: boolean;
  renderMode:
    | 'wedding_editorial'
    | 'fragrance_launch'
    | 'music_vinyl'
    | 'summit_conference'
    | 'culinary_menu'
    | 'property_showcase'
    | 'birthday_soiree'
    | 'fashion_lookbook'
    | 'craft_portfolio'
    | 'personal_tribute'
    | 'generic_editorial';
  tagline: string;
  description: string;
  coverImage: string;
  galleryImages: string[];
  features: InteractiveCapability[];
  supportsRegistration: boolean;
  supportsEnquiry: boolean;
  version: string;
  updatedAt: string;
  contentSchema: TemplateFieldSchema[];
  defaultContent: Record<string, string>;
  personalisation: TemplatePersonalisationSchema;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string; // Prototype-only mock field
  role: UserRole;
  plan: PlanTier;
  status: AccountStatus;
  emailVerified: boolean;
  avatarUrl?: string;
  bio?: string;
  company?: string;
  createdAt: string;
  lastActiveAt: string;
  savedTemplateIds: string[];
  recentlyViewedTemplateIds: string[];
  notificationPrefs: {
    registrations: boolean;
    productUpdates: boolean;
    billing: boolean;
    supportReplies: boolean;
  };
  internalNote?: string;
}

export interface MediaAssetItem {
  id: string;
  name: string;
  type: 'image' | 'audio' | 'video';
  url: string; // ObjectURL / DataURL or static asset path
  sizeBytes: number;
  caption?: string;
}

export interface RegistrationQuestion {
  id: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'single_select' | 'multi_select';
  required: boolean;
  options?: string[];
}

export interface RegistrationSettings {
  enabled: boolean;
  mode: 'rsvp' | 'registration' | 'enquiry' | 'none';
  capacityLimit?: number;
  deadline?: string;
  requireQrTicket: boolean;
  confirmationMessage: string;
  customQuestions: RegistrationQuestion[];
}

export interface BuilderSection {
  id: string;
  type:
    | 'hero'
    | 'editorial'
    | 'gallery'
    | 'timeline'
    | 'countdown'
    | 'video'
    | 'audio'
    | 'product'
    | 'speakers'
    | 'registration'
    | 'contact'
    | 'faq'
    | 'closing';
  title: string;
  subtitle?: string;
  body?: string;
  ctaLabel?: string;
  imageUrl?: string;
  accentColor?: string;
  bgTone?: 'light' | 'dark' | 'violet' | 'citron';
  animation: 'none' | 'fade_up' | 'threshold_reveal' | 'slide_plane';
  visible: boolean;
  interactiveElement?:
    | 'none'
    | 'flip_card'
    | 'envelope'
    | 'scratch_reveal'
    | 'sticker'
    | 'floating_object'
    | 'animated_text'
    | 'confetti'
    | 'expandable_image'
    | 'swipe_gallery'
    | 'draggable';
}

export interface ProjectRecord {
  id: string;
  ownerId: string;
  templateId: string;
  purpose: string;
  title: string;
  slug: string;
  status: 'draft' | 'published' | 'archived';
  visibility: 'public' | 'unlisted';
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  content: Record<string, string>;
  media: MediaAssetItem[];
  personalisation: {
    themeId: string;
    buttonLabel: string;
    introEnabled: boolean;
    ambientAudioEnabled: boolean;
    closingMessage: string;
    enabledSections: string[];
  };
  registrationSettings: RegistrationSettings;
  sharing: {
    socialTitle: string;
    socialDescription: string;
    socialImage?: string;
  };
  analytics: {
    views: number;
    uniqueVisitors: number;
    linkShares: number;
    conversionClicks: number;
  };
  builderMode?: boolean;
  builderSections?: BuilderSection[];
}

export interface GuestRegistration {
  id: string;
  projectId: string;
  name: string;
  email: string;
  phone?: string;
  rsvpStatus: 'attending' | 'maybe' | 'declined' | 'registered';
  attendanceStatus: 'pending' | 'checked_in';
  checkedInAt?: string;
  qrCodeToken: string;
  registeredAt: string;
  answers: Record<string, string>;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  category: 'registration' | 'publication' | 'payment' | 'custom_order' | 'account' | 'support';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface PaymentSubmission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  targetPlan: PlanTier;
  billingCycle: 'monthly' | 'annual';
  amountDisplay: string;
  referenceCode: string;
  proofFileName?: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  adminNote?: string;
}

export type RequestStatus =
  | 'Received'
  | 'Under Review'
  | 'In Progress'
  | 'Awaiting Feedback'
  | 'Completed'
  | 'Closed';

export interface RequestThreadMessage {
  id: string;
  senderName: string;
  senderRole: 'customer' | 'team';
  body: string;
  sentAt: string;
}

export interface CustomDesignRequest {
  id: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  projectTitle: string;
  description: string;
  preferredStyle: string;
  budgetRange: string;
  expectedDeliveryDate: string;
  requiredFunctionality: string[];
  referenceFileNames: string[];
  status: RequestStatus;
  assignedTo?: string;
  internalNote?: string;
  createdAt: string;
  messages: RequestThreadMessage[];
}

export interface SupportTicket {
  id: string;
  userId?: string;
  name: string;
  email: string;
  category: 'General Enquiry' | 'Technical Support' | 'Business Partnership' | 'Custom Design' | 'Billing & Plans' | 'Other';
  subject: string;
  description: string;
  attachmentNames: string[];
  status: RequestStatus;
  assignedTo?: string;
  internalNote?: string;
  createdAt: string;
  messages: RequestThreadMessage[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  author: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  coverImage: string;
  content: string[];
  status: 'published' | 'draft';
}

export interface HelpArticle {
  id: string;
  slug: string;
  category: string;
  title: string;
  summary: string;
  steps: string[];
  updatedAt: string;
  status: 'published' | 'draft';
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  featuredOnHome?: boolean;
}

export interface ShowcaseEntry {
  id: string;
  title: string;
  creatorLabel: string;
  category: TemplateCategory;
  style: TemplateStyleTag;
  templateId: string;
  description: string;
  coverImage: string;
  demoSlug?: string;
  highlights: string[];
}

export interface SimulatedEmail {
  id: string;
  recipientEmail: string;
  workflow:
    | 'account_verification'
    | 'account_invitation'
    | 'magic_link'
    | 'password_recovery'
    | 'email_change'
    | 'reauthentication';
  subject: string;
  previewText: string;
  bodyParagraphs: string[];
  ctaLabel: string;
  actionPath: string;
  token: string;
  used: boolean;
  expiresAt: string;
  sentAt: string;
}

export interface ActivityLogEntry {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  timestamp: string;
}

export interface PlatformSettings {
  brandName: string;
  tagline: string;
  proMonthlyPrice: number;
  proAnnualPrice: number;
  freeProjectLimit: number;
  supportEmail: string;
  maintenanceBanner: string;
  maintenanceMode: boolean;
  bankDetailsDemoLabel: string;
  bankAccountDemoName: string;
  bankAccountDemoNumber: string;
}

export interface PlatformState {
  currentUserId: string | null;
  users: UserAccount[];
  templates: TemplateDefinition[];
  projects: ProjectRecord[];
  registrations: GuestRegistration[];
  notifications: NotificationItem[];
  payments: PaymentSubmission[];
  customRequests: CustomDesignRequest[];
  supportTickets: SupportTicket[];
  blogPosts: BlogPost[];
  helpArticles: HelpArticle[];
  faqs: FAQItem[];
  showcaseEntries: ShowcaseEntry[];
  simulatedEmails: SimulatedEmail[];
  activityLogs: ActivityLogEntry[];
  settings: PlatformSettings;
}
