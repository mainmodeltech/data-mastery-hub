/**
 * Types TypeScript des entites metier (contrat de l'API Spring Boot).
 * Ces types representent le contrat d'interface entre le frontend et l'API REST.
 *
 * Convention :
 * - Les types suffixes par "DTO" representent les objets recus/envoyes a l'API.
 * - Les types sans suffixe representent les entites metier cote frontend.
 */

// ============================================================
// Enums & Types communs
// ============================================================

export type RegistrationStatus =
  | 'PENDING'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_TO_CONFIRM'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED';

export type ContactMessageStatus = 'unread' | 'read' | 'replied' | 'archived';


// ============================================================
// Entites Metier
// ============================================================

/** Bootcamp / Programme de formation */
export interface Bootcamp {
  id: string;
  title: string;
  description: string | null;
  duration: string | null;
  audience: string | null;
  prerequisites: string | null;
  price: string | null;
  nextSession: string | null;
  benefits: string[];
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Inscription d'un visiteur a une session de bootcamp */
export interface Registration {
  id: string;
  bootcampId: string | null;
  bootcampTitle: string | null;
  sessionId: string | null;
  sessionName: string | null;
  promoCodeUsed: string | null;
  discountPercent: number | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  country: string | null;
  profile: string | null;
  school: string | null;
  company: string | null;
  position: string | null;
  message: string | null;
  status: RegistrationStatus;
  // Acceptation et paiement (backend enrollment-payment)
  payerType?: 'INDIVIDUAL' | 'COMPANY' | null;
  totalAmount?: number | null;
  acceptedAt?: string | null;
  rejectedReason?: string | null;
  cancelledAt?: string | null;
  cancelledReason?: string | null;
  source?: string | null;
  learnerId?: string | null;
  paymentSummary?: PaymentSummary | null;
  // Entretien de découverte (15 min), jamais obligatoire
  interviewInvitedAt?: string | null;
  interviewRemindedAt?: string | null;
  interviewPlannedAt?: string | null;
  interviewDoneAt?: string | null;
  interviewDoneBy?: string | null;
  interviewNotes?: string | null;
  /** Réponse de la candidature publique : page où réserver l'entretien. */
  bookingUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Résumé des échéances d'une inscription (cartes du Kanban des candidatures). */
export interface PaymentSummary {
  installmentCount: number;
  confirmedCount: number;
  paidAmount: number;
  nextDueDate: string | null;
  linkSentAt: string | null;
  lastReminderAt: string | null;
  declaredMethod: string | null;
  declaredReference: string | null;
  declaredHasProof: boolean | null;
}

/** Alumni - Ancien apprenant ayant termine un bootcamp */
export interface Alumni {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  photoUrl: string | null;
  currentTitle: string | null;
  currentPosition: string | null;
  linkedinUrl: string | null;
  cohort: string | null;
  year: number | null;
  bootcampId: string | null;
  registrationId: string | null;
  published: boolean;
  displayOrder: number | null;
  createdAt: string;
  updatedAt: string;
}

/** Membre d'un projet (liaison Alumni <-> Projet) */
export interface ProjectMember {
  id: string;
  projectId: string;
  alumniId: string;
  role: string | null;
  displayOrder: number | null;
  createdAt: string;
  /** Donnees de l'alumni associe (hydrate par l'API) */
  alumni?: Pick<Alumni, 'id' | 'name' | 'currentTitle' | 'currentPosition' | 'linkedinUrl' | 'photoUrl'>;
}

/** Capture d'ecran d'un projet */
export interface ProjectScreenshot {
  id: string;
  projectId: string;
  photoUrl: string;
  caption: string | null;
  displayOrder: number | null;
  createdAt: string;
}

/** Projet realise par des alumni lors du Demo Day */
export interface Project {
  id: string;
  title: string;
  description: string | null;
  toolsTechnologies: string[];
  accessLink: string | null;
  coverImageUrl: string | null;
  cohort: string | null;
  year: number | null;
  bootcampId: string | null;
  published: boolean;
  displayOrder: number | null;
  createdAt: string;
  updatedAt: string;
  /** Relations hydratees */
  members: ProjectMember[];
  screenshots: ProjectScreenshot[];
}

/** Service propose par Model Technologie */
export interface Service {
  id: string;
  title: string;
  description: string | null;
  features: string[];
  duration: string | null;
  iconName: string | null;
  published: boolean;
  displayOrder: number | null;
  createdAt: string;
  updatedAt: string;
}


/** Message de contact */
export interface ContactMessage {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  company: string | null;
  subject: string | null;
  message: string;
  status: ContactMessageStatus;
  notes: string | null;
  /** CONTACT | DIAGNOSTIC | PARTNER_APPLICATION | SIMULATOR_WAITLIST | SIMULATOR_TRIAL */
  type?: ContactMessageType;
  requesterType?: 'PARTICULIER' | 'ENTREPRISE' | null;
  /** Détails structurés (diagnostic entreprise, candidature partenaire) */
  details?: Record<string, string> | null;
  createdAt: string;
  updatedAt: string;
}

export type ContactMessageType = 'CONTACT' | 'DIAGNOSTIC' | 'PARTNER_APPLICATION' | 'SIMULATOR_WAITLIST' | 'SIMULATOR_TRIAL';


export interface ContactMessage {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  company: string | null;
  subject: string | null;
  message: string;
  status: ContactMessageStatus;
  notes: string | null;
  createdAt: string;
}




export interface MasterclassRegistration {
  id: string;
  masterclassId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  profile: string | null;
  company: string | null;
  emailSent: boolean;
  createdAt: string;
}

export interface MasterclassRegistrationsPage {
  items: MasterclassRegistration[];
  pagination: {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}


// ─── Types internes ───────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface ContactMessagesPage {
  items: ContactMessage[];
  pagination: {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

// ============================================================
// DTOs pour creation/modification (envoi vers l'API)
// ============================================================

export interface CreateRegistrationDTO {
  bootcampId: string | null;
  bootcampTitle: string | null;
  sessionId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  profile: string | null;
  company: string | null;
  country: string | null;
  school: string | null;
  position: string | null;
  message: string | null;
  /** Code promo saisi par le visiteur (le backend valide et applique) */
  promoCode: string | null;
  recaptchaToken: string | null;
  /** Versions des textes légaux acceptées (le serveur vérifie qu'elles sont en vigueur) ; absent tant que rien n'est publié. */
  acceptedDocuments?: string[];
}

export interface CreateContactMessageDTO {
  firstName: string;
  /** Facultatif côté backend (un nom d'un seul mot est accepté) */
  lastName?: string | null;
  email: string;
  phone?: string | null;
  company?: string | null;
  subject?: string | null;
  requesterType?: 'PARTICULIER' | 'ENTREPRISE';
  message: string;
}

export type CreateBootcampDTO = Omit<Bootcamp, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateBootcampDTO = Partial<CreateBootcampDTO>;

export type CreateServiceDTO = Omit<Service, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateServiceDTO = Partial<CreateServiceDTO>;

export type CreateAlumniDTO = Omit<Alumni, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateAlumniDTO = Partial<CreateAlumniDTO>;

export type CreateProjectDTO = Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'members' | 'screenshots'>;
export type UpdateProjectDTO = Partial<CreateProjectDTO>;



// ============================================================
// Types de reponse API
// ============================================================

/** Format Spring Data Page<T> */
export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string[]>;
}

// Types d'authentification : voir src/types/auth.type.ts
