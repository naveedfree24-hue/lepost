export type SpaceType = 'salle_karaoke' | 'terrasse_ete';

export type PackageId =
  | 'afterwork'
  | 'diner_karaoke'
  | 'anniversaire'
  | 'tapas_partage'
  | 'terrasse_ete';

export interface PackageOffer {
  id: PackageId;
  title: string;
  tagline: string;
  priceLabel: string;
  pricePerPerson?: number;
  flatPrice?: number;
  durationLabel: string;
  spaceType: SpaceType;
  highlights: string[];
  recommended?: boolean;
}

export interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g., "19:30"
  guests: number;
  spaceType: SpaceType;
  packageId: PackageId;
  packageTitle: string;
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled';
  estimatedTotal: number;
  notes?: string;
  createdAt: string;
}

export interface PosOrderItem {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface PosSession {
  id: string;
  spaceId: string;
  spaceName: string;
  spaceType: SpaceType;
  customerName: string;
  guests: number;
  packageTitle: string;
  status: 'active' | 'paused' | 'idle';
  startedAt: string | null;
  pausedRemainingSeconds: number | null;
  durationMinutes: number;
  hourlyRate: number;
  items: PosOrderItem[];
  reservationId?: string;
}

export interface QuoteRequest {
  id: string;
  contactName: string;
  email: string;
  phone: string;
  eventType: string;
  date: string;
  guests: number;
  scope: 'grandes_tables' | 'demi_salle' | 'privatisation_totale';
  estimatedBudget: number;
  message: string;
  status: 'nouveau' | 'devis_envoye';
  createdAt: string;
}

export interface VenueEvent {
  id: string;
  dayLabel: string;
  dateLabel: string;
  category: 'blind_test' | 'annees_80_90' | 'karaoke_battle' | 'nocturne';
  title: string;
  timeRange: string;
  description: string;
  perk: string;
  rsvpCount: number;
  spotsLeft: number;
}

export type ReviewCategory =
  | 'karaoke_salle'
  | 'cuisine_tapas'
  | 'terrasse_bar'
  | 'anniversaire';

export interface GuestReview {
  id: string;
  authorName: string;
  verifiedEmail: boolean;
  rating: 1 | 2 | 3 | 4 | 5;
  category: ReviewCategory;
  visitContext: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
}

export interface SlotAvailability {
  timeSlot: string;
  available: boolean;
  reason?: string;
  remainingTables?: number;
}

export interface AppStatePayload {
  reservations: Reservation[];
  posSessions: PosSession[];
  quotes: QuoteRequest[];
  events: VenueEvent[];
  reviews: GuestReview[];
}
