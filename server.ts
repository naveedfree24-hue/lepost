import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'lepost-store.json');

type SpaceType = 'salle_karaoke' | 'terrasse_ete';
type ReviewCategory = 'karaoke_salle' | 'cuisine_tapas' | 'terrasse_bar' | 'anniversaire';

interface PosOrderItem {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
}

interface PosSession {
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

interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  date: string;
  timeSlot: string;
  guests: number;
  spaceType: SpaceType;
  packageId: string;
  packageTitle: string;
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled';
  estimatedTotal: number;
  notes?: string;
  createdAt: string;
}

interface QuoteRequest {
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

interface VenueEvent {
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

interface StoredReview {
  id: string;
  authorName: string;
  authorEmail: string;
  verifiedEmail: boolean;
  rating: 1 | 2 | 3 | 4 | 5;
  category: ReviewCategory;
  visitContext: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
}

interface PublicReview {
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

interface StoreData {
  reservations: Reservation[];
  posSessions: PosSession[];
  quotes: QuoteRequest[];
  events: VenueEvent[];
  reviews: StoredReview[];
}

function toPublicReview(r: StoredReview): PublicReview {
  return {
    id: r.id,
    authorName: r.authorName,
    verifiedEmail: r.verifiedEmail,
    rating: r.rating,
    category: r.category,
    visitContext: r.visitContext,
    comment: r.comment,
    createdAt: r.createdAt,
    helpfulCount: r.helpfulCount,
  };
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeSpaceType(raw: unknown): SpaceType {
  if (raw === 'terrasse_ete') return 'terrasse_ete';
  return 'salle_karaoke';
}

function createInitialReviews(): StoredReview[] {
  const day = 86400 * 1000;
  const now = Date.now();

  return [
    {
      id: 'rev-101',
      authorName: 'Camille Laurent',
      authorEmail: 'camille.l@paris15.fr',
      verifiedEmail: true,
      rating: 5,
      category: 'cuisine_tapas',
      visitContext: 'Afterwork entre collègues · 6 personnes',
      comment:
        'Meilleure trouvaille du 15e rue de Vouillé ! On a pris des planches de tapas croquettes jambon-fromage et patatas bravas au comptoir, puis toute la salle s’est mise à chanter ensemble sans prise de tête.',
      createdAt: new Date(now - day * 2).toISOString(),
      helpfulCount: 14,
    },
    {
      id: 'rev-102',
      authorName: 'Mehdi & Inès',
      authorEmail: 'mehdi.b@gmail.com',
      verifiedEmail: true,
      rating: 5,
      category: 'karaoke_salle',
      visitContext: 'Vendredi soir · Dîner & Karaoké',
      comment:
        'Ce qu’on adore chez Le Post, c’est qu’il n’y a pas de box fermée : on dîne tranquillement dans la grande salle de 40 places et dès 21h le micro passe de table en table dans une ambiance ultra bienveillante.',
      createdAt: new Date(now - day * 4).toISOString(),
      helpfulCount: 19,
    },
    {
      id: 'rev-103',
      authorName: 'Sophie Delacroix',
      authorEmail: 'sophie.delacroix@orange.fr',
      verifiedEmail: true,
      rating: 5,
      category: 'anniversaire',
      visitContext: 'Anniversaire surprise · 18 invités',
      comment:
        'J’ai fêté mes 30 ans chez Anil avec 18 amis. Tapas chaudes à l’arrivée, steak tartare délicieux, fondant au chocolat avec bougies et tout le restaurant qui chante pour moi. Souvenir mémorable !',
      createdAt: new Date(now - day * 6).toISOString(),
      helpfulCount: 23,
    },
    {
      id: 'rev-104',
      authorName: 'Lucas Moreau',
      authorEmail: 'lucas.moreau15@yahoo.fr',
      verifiedEmail: true,
      rating: 5,
      category: 'cuisine_tapas',
      visitContext: 'Dîner brasserie à deux',
      comment:
        'Le steak tartare préparé minute et les frites maison n’ont rien à envier aux meilleures brasseries du quartier. Avec une pinte de Gallia bien fraîche au bar, c’est parfait.',
      createdAt: new Date(now - day * 9).toISOString(),
      helpfulCount: 11,
    },
    {
      id: 'rev-105',
      authorName: 'Claire Fontaine',
      authorEmail: 'claire.f@outlook.fr',
      verifiedEmail: true,
      rating: 5,
      category: 'terrasse_bar',
      visitContext: 'Apéro sur la terrasse d’été',
      comment:
        'Super petite terrasse de 10 places sur la rue de Vouillé dès les beaux jours ! On a commencé dehors avec des cocktails Le Florale et des tartines chaudes, avant de rentrer chanter deux morceaux en salle.',
      createdAt: new Date(now - day * 12).toISOString(),
      helpfulCount: 9,
    },
    {
      id: 'rev-106',
      authorName: 'Antoine & Julien',
      authorEmail: 'antoine.r@free.fr',
      verifiedEmail: true,
      rating: 5,
      category: 'terrasse_bar',
      visitContext: 'Café & partie d’échecs à 18h',
      comment:
        'Gros coup de cœur pour la table avec le jeu d’échecs juste près de la verrière ! On s’est posés pour un espresso sur la machine Conti d’Anil avant de rester dîner sur place.',
      createdAt: new Date(now - day * 15).toISOString(),
      helpfulCount: 16,
    },
    {
      id: 'rev-107',
      authorName: 'Nadia Benkacem',
      authorEmail: 'nadia.bk@gmail.com',
      verifiedEmail: true,
      rating: 5,
      category: 'karaoke_salle',
      visitContext: 'Jeudi soir · Karaoké ouvert',
      comment:
        'Enfin un restaurant karaoké à Paris 15 où l’on vient autant pour la cuisine maison que pour chanter. Anil met tout le monde à l’aise dès qu’on passe la porte.',
      createdAt: new Date(now - day * 18).toISOString(),
      helpfulCount: 12,
    },
    {
      id: 'rev-108',
      authorName: 'Thomas Vasseur',
      authorEmail: 't.vasseur@laposte.net',
      verifiedEmail: true,
      rating: 5,
      category: 'cuisine_tapas',
      visitContext: 'Dîner entre amis · Fish & Chips',
      comment:
        'Fish & chips ultra croustillant avec sauce tartare maison et crème brûlée à la vanille en dessert. Les cocktails du moment à l’ardoise valent vraiment le détour.',
      createdAt: new Date(now - day * 21).toISOString(),
      helpfulCount: 8,
    },
    {
      id: 'rev-109',
      authorName: 'Élodie Girard',
      authorEmail: 'elodie.girard@gmail.com',
      verifiedEmail: true,
      rating: 5,
      category: 'karaoke_salle',
      visitContext: 'Mercredi · Soirée Années 80/90',
      comment:
        'Mercredi années 80-90 incroyable ! Tout le monde reprend Céline Dion et Balavoine en chœur d’une table à l’autre. Zéro prétention, 100 % bonne humeur.',
      createdAt: new Date(now - day * 25).toISOString(),
      helpfulCount: 15,
    },
    {
      id: 'rev-110',
      authorName: 'Karim Ziani',
      authorEmail: 'karim.z@icloud.com',
      verifiedEmail: true,
      rating: 4,
      category: 'terrasse_bar',
      visitContext: 'Soirée tapas & bière pression',
      comment:
        'Comptoir en inox super convivial avec de la vraie Ypra pression et des tapas généreuses. Le week-end la salle de 40 places se remplit vite, pensez à réserver votre table !',
      createdAt: new Date(now - day * 28).toISOString(),
      helpfulCount: 7,
    },
    {
      id: 'rev-111',
      authorName: 'Pauline & Marc',
      authorEmail: 'pauline.marc@rivegauche.fr',
      verifiedEmail: true,
      rating: 5,
      category: 'anniversaire',
      visitContext: 'Pot de départ · 32 personnes',
      comment:
        'Nous avons réservé la quasi-totalité de la salle pour un pot de départ à 32 : service fluide, planches renouvelées sans attente, addition claire et soirée karaoké jusqu’à 1h30.',
      createdAt: new Date(now - day * 32).toISOString(),
      helpfulCount: 21,
    },
    {
      id: 'rev-112',
      authorName: 'Bastien Lefèvre',
      authorEmail: 'bastien.lefevre@gmail.com',
      verifiedEmail: true,
      rating: 5,
      category: 'karaoke_salle',
      visitContext: 'Mardi · Blind Test & Tapas',
      comment:
        'Le blind test du mardi soir est génial entre potes du quartier Convention / Plaisance. On mange des tapas chaudes, on rit beaucoup et l’ambiance reste chaleureuse.',
      createdAt: new Date(now - day * 35).toISOString(),
      helpfulCount: 10,
    },
    {
      id: 'rev-113',
      authorName: 'Manon Chevalier',
      authorEmail: 'manon.chevalier@proton.me',
      verifiedEmail: true,
      rating: 5,
      category: 'cuisine_tapas',
      visitContext: 'Samedi soir · Dîner & Dessert',
      comment:
        'Omelette fermière généreuse pour moi, tartare pour mon compagnon et fondant chocolat à partager. Le rapport qualité-prix dans le 15e est imbattable.',
      createdAt: new Date(now - day * 40).toISOString(),
      helpfulCount: 6,
    },
    {
      id: 'rev-114',
      authorName: 'Olivier Garnier',
      authorEmail: 'o.garnier@paris15.fr',
      verifiedEmail: true,
      rating: 5,
      category: 'terrasse_bar',
      visitContext: 'Habitué du 24 Rue de Vouillé',
      comment:
        'Mon QG du quartier : partie d’échecs à 18h avec un café ou une pression, puis dîner tapas et premières chansons à 21h. L’accueil d’Anil fait toute la différence.',
      createdAt: new Date(now - day * 45).toISOString(),
      helpfulCount: 13,
    },
  ];
}

function createInitialStore(): StoreData {
  const today = getTodayIso();
  const nowMinus22Min = new Date(Date.now() - 22 * 60 * 1000).toISOString();

  return {
    reservations: [
      {
        id: 'res-101',
        customerName: 'Camille Laurent',
        customerPhone: '06 42 18 90 11',
        customerEmail: 'camille.l@paris15.fr',
        date: today,
        timeSlot: '19:30',
        guests: 6,
        spaceType: 'salle_karaoke',
        packageId: 'afterwork',
        packageTitle: 'Afterwork Tapas & Karaoké',
        status: 'seated',
        estimatedTotal: 114,
        notes: 'Grande table en salle · Planche tapas + cocktails Le Florale',
        createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
      },
      {
        id: 'res-102',
        customerName: 'Théo & Lina',
        customerPhone: '06 77 31 54 02',
        customerEmail: 'theo.m@gmail.com',
        date: today,
        timeSlot: '21:00',
        guests: 10,
        spaceType: 'salle_karaoke',
        packageId: 'anniversaire',
        packageTitle: 'Formule Anniversaire en Salle',
        status: 'confirmed',
        estimatedTotal: 350,
        notes: 'Anniversaire de Lina · Fondant chocolat avec bougies + micro ouvert',
        createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
      {
        id: 'res-103',
        customerName: 'Hugo Mercier',
        customerPhone: '07 81 09 44 29',
        customerEmail: 'hugo.mercier@outlook.fr',
        date: today,
        timeSlot: '19:30',
        guests: 4,
        spaceType: 'terrasse_ete',
        packageId: 'terrasse_ete',
        packageTitle: 'Apéro & Tapas en Terrasse',
        status: 'confirmed',
        estimatedTotal: 52,
        notes: 'Table en terrasse Rue de Vouillé · Tapas & pression artisanale',
        createdAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
      },
    ],
    posSessions: [
      {
        id: 'pos-salle-1',
        spaceId: 'salle-principale',
        spaceName: 'Salle Principale · Dîner & Karaoké (40 places)',
        spaceType: 'salle_karaoke',
        customerName: 'Camille Laurent',
        guests: 6,
        packageTitle: 'Afterwork Tapas & Karaoké',
        status: 'active',
        startedAt: nowMinus22Min,
        pausedRemainingSeconds: null,
        durationMinutes: 120,
        hourlyRate: 0,
        reservationId: 'res-101',
        items: [
          { id: 'item-1', name: 'Cocktail Le Florale', qty: 4, unitPrice: 11 },
          { id: 'item-2', name: 'Planche Mixte', qty: 2, unitPrice: 18 },
          { id: 'item-3', name: 'Pinte Pression (50 cl)', qty: 3, unitPrice: 8 },
        ],
      },
      {
        id: 'pos-terrasse-1',
        spaceId: 'terrasse-vouille',
        spaceName: 'Terrasse d’Été · Rue de Vouillé (10 places)',
        spaceType: 'terrasse_ete',
        customerName: 'Libre pour accueil',
        guests: 0,
        packageTitle: 'Service Terrasse & Tapas',
        status: 'idle',
        startedAt: null,
        pausedRemainingSeconds: null,
        durationMinutes: 90,
        hourlyRate: 0,
        items: [],
      },
    ],
    quotes: [
      {
        id: 'quo-201',
        contactName: 'Sarah Benali',
        email: 'sarah.benali@agence-rivegauche.fr',
        phone: '06 59 12 88 30',
        eventType: 'Team Building / Afterwork Entreprise',
        date: today,
        guests: 35,
        scope: 'privatisation_totale',
        estimatedBudget: 1580,
        message: 'Équipe de 35 personnes dans le 15e : on veut privatiser la salle de 40 places avec tapas, dîner et karaoké ouvert.',
        status: 'nouveau',
        createdAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
      },
    ],
    events: [
      {
        id: 'evt-mardi',
        dayLabel: 'Mardi',
        dateLabel: 'Chaque mardi · 20h00',
        category: 'blind_test',
        title: 'Blind Test Pop & Tapas au Comptoir',
        timeRange: '20h00 – 23h00',
        description:
          'Formez votre équipe dans la grande salle : 4 manches musicales, buzzers sans fil et une tournée de shots offerte aux vainqueurs.',
        perk: '1ère pinte Gallia ou mocktail à 6€ pour les équipes inscrites',
        rsvpCount: 18,
        spotsLeft: 22,
      },
      {
        id: 'evt-mercredi',
        dayLabel: 'Mercredi',
        dateLabel: 'Chaque mercredi · 20h30',
        category: 'annees_80_90',
        title: 'Dîner Karaoké Années 80/90 en Salle',
        timeRange: '20h30 – 00h00',
        description:
          'De Céline Dion à Balavoine en passant par Daft Punk : toute la salle de 40 places reprend les classiques en chœur entre deux plats.',
        perk: 'Assiette tapas offerte dès 4 convives sur réservation',
        rsvpCount: 22,
        spotsLeft: 18,
      },
      {
        id: 'evt-jeudi',
        dayLabel: 'Jeudi',
        dateLabel: 'Chaque jeudi · 21h00',
        category: 'karaoke_battle',
        title: 'Karaoké Ouvert & Duos du 15e',
        timeRange: '21h00 – 00h30',
        description:
          'Duos improvisés et chansons entre tables animés au comptoir par Anil. Pas de box isolée : toute la salle vous applaudit.',
        perk: 'Fondant au chocolat offert à la meilleure prestation',
        rsvpCount: 27,
        spotsLeft: 13,
      },
      {
        id: 'evt-weekend',
        dayLabel: 'Ven & Sam',
        dateLabel: 'Week-end · 19h00 – 02h00',
        category: 'nocturne',
        title: 'Nocturnes Dîner, Tapas & Karaoké jusqu’à 02h',
        timeRange: '19h00 – 02h00',
        description:
          'Cuisine brasserie et tapas servies tard, cocktails maison et grande soirée karaoké dans la salle principale jusqu’à 2h du matin.',
        perk: 'Tables groupes & anniversaires jusqu’à 40 personnes',
        rsvpCount: 30,
        spotsLeft: 10,
      },
    ],
    reviews: createInitialReviews(),
  };
}

function loadStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      if (parsed && Array.isArray(parsed.reservations) && Array.isArray(parsed.posSessions)) {
        const needsReviewsBackfill = !Array.isArray(parsed.reviews) || parsed.reviews.length < 10;
        const hydrated: StoreData = {
          reservations: parsed.reservations,
          posSessions: parsed.posSessions,
          quotes: Array.isArray(parsed.quotes) ? parsed.quotes : createInitialStore().quotes,
          events: Array.isArray(parsed.events) ? parsed.events : createInitialStore().events,
          reviews: needsReviewsBackfill ? createInitialReviews() : (parsed.reviews as StoredReview[]),
        };
        if (needsReviewsBackfill) {
          saveStore(hydrated);
        }
        return hydrated;
      }
    }
  } catch (err) {
    console.error('Failed to read store, initializing fresh data:', err);
  }
  const initial = createInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(data: StoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist store:', err);
  }
}

const ALL_TIME_SLOTS = ['18:00', '19:30', '21:00', '22:30', '00:00'];

function computeAvailability(store: StoreData, date: string, spaceType: SpaceType) {
  const maxSeats = spaceType === 'terrasse_ete' ? 10 : 40;

  return ALL_TIME_SLOTS.map((slot) => {
    const matching = store.reservations.filter(
      (r) =>
        r.date === date &&
        r.timeSlot === slot &&
        normalizeSpaceType(r.spaceType) === spaceType &&
        r.status !== 'cancelled' &&
        r.status !== 'completed'
    );

    const reservedSeats = matching.reduce((sum, r) => sum + (Number(r.guests) || 0), 0);
    const remainingSeats = Math.max(0, maxSeats - reservedSeats);
    const remainingTables = Math.max(0, Math.ceil(remainingSeats / 4));

    return {
      timeSlot: slot,
      available: remainingSeats > 0,
      remainingTables,
      reason: remainingSeats === 0 ? 'Complet' : `${remainingSeats} places`,
    };
  });
}

const PACKAGE_TITLES: Record<string, string> = {
  afterwork: 'Afterwork Tapas & Karaoké',
  diner_karaoke: 'Dîner Brasserie & Scène',
  anniversaire: 'Formule Anniversaire en Salle',
  tapas_partage: 'Soirée Tapas au Comptoir',
  terrasse_ete: 'Apéro & Tapas en Terrasse',
};

function computeEstimatedTotal(packageId: string, guests: number): number {
  switch (packageId) {
    case 'afterwork':
      return guests * 19;
    case 'diner_karaoke':
      return guests * 29;
    case 'anniversaire':
      return guests * 35;
    case 'terrasse_ete':
      return guests * 13;
    default:
      return guests * 24;
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function startServer() {
  const app = express();
  app.use(express.json());

  let store = loadStore();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, venue: 'Le Post Paris 15e · 24 Rue de Vouillé' });
  });

  app.get('/api/state', (_req, res) => {
    res.json({
      reservations: store.reservations,
      posSessions: store.posSessions,
      quotes: store.quotes,
      events: store.events,
      reviews: store.reviews.map(toPublicReview),
    });
  });

  app.get('/api/reviews', (_req, res) => {
    res.json({
      reviews: store.reviews.map(toPublicReview),
    });
  });

  app.post('/api/reviews', (req, res) => {
    const { authorName, authorEmail, rating, category, visitContext, comment } = req.body ?? {};

    const cleanName = typeof authorName === 'string' ? authorName.trim().slice(0, 60) : '';
    const cleanEmail = typeof authorEmail === 'string' ? authorEmail.trim().toLowerCase().slice(0, 120) : '';
    const cleanComment = typeof comment === 'string' ? comment.trim().slice(0, 800) : '';
    const cleanContext = typeof visitContext === 'string' ? visitContext.trim().slice(0, 80) : '';

    if (cleanName.length < 2) {
      res.status(400).json({ error: 'Merci d’indiquer votre prénom ou pseudo (2 caractères min.).' });
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      res.status(400).json({ error: 'Merci de saisir une adresse email valide pour publier votre avis.' });
      return;
    }
    if (cleanComment.length < 10) {
      res.status(400).json({ error: 'Votre avis doit contenir au moins 10 caractères.' });
      return;
    }

    const numericRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 5))) as
      | 1
      | 2
      | 3
      | 4
      | 5;

    const validCategories: ReviewCategory[] = [
      'karaoke_salle',
      'cuisine_tapas',
      'terrasse_bar',
      'anniversaire',
    ];
    const safeCategory: ReviewCategory = validCategories.includes(category)
      ? category
      : 'karaoke_salle';

    const stored: StoredReview = {
      id: `rev-${Date.now().toString(36)}`,
      authorName: cleanName,
      authorEmail: cleanEmail,
      verifiedEmail: true,
      rating: numericRating,
      category: safeCategory,
      visitContext: cleanContext || 'Visite chez Le Post · 24 Rue de Vouillé',
      comment: cleanComment,
      createdAt: new Date().toISOString(),
      helpfulCount: 0,
    };

    store.reviews = [stored, ...store.reviews];
    saveStore(store);

    res.status(201).json({ review: toPublicReview(stored) });
  });

  app.post('/api/reviews/:id/helpful', (req, res) => {
    const { id } = req.params;
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Avis introuvable' });
      return;
    }
    store.reviews[idx] = {
      ...store.reviews[idx],
      helpfulCount: (store.reviews[idx].helpfulCount || 0) + 1,
    };
    saveStore(store);
    res.json({ review: toPublicReview(store.reviews[idx]) });
  });

  app.get('/api/availability', (req, res) => {
    const date = typeof req.query.date === 'string' && req.query.date ? req.query.date : getTodayIso();
    const spaceType = normalizeSpaceType(req.query.space);
    res.json({
      date,
      spaceType,
      slots: computeAvailability(store, date, spaceType),
    });
  });

  app.post('/api/reservations', (req, res) => {
    const {
      customerName,
      customerPhone,
      customerEmail,
      date,
      timeSlot,
      guests,
      spaceType,
      packageId,
      notes,
    } = req.body ?? {};

    if (!customerName || !customerPhone || !date || !timeSlot) {
      res.status(400).json({ error: 'Merci de renseigner votre nom, téléphone, date et créneau.' });
      return;
    }

    const safeSpace = normalizeSpaceType(spaceType);
    const maxForSpace = safeSpace === 'terrasse_ete' ? 10 : 40;
    const safeGuests = Math.max(1, Math.min(maxForSpace, Number(guests) || 4));
    const safePackageId = typeof packageId === 'string' && PACKAGE_TITLES[packageId] ? packageId : 'afterwork';

    const availability = computeAvailability(store, String(date), safeSpace);
    const targetSlot = availability.find((s) => s.timeSlot === String(timeSlot));
    if (targetSlot && !targetSlot.available) {
      res.status(409).json({
        error: `Ce créneau (${timeSlot}) est complet. Choisissez un autre horaire disponible.`,
      });
      return;
    }

    const newReservation: Reservation = {
      id: `res-${Date.now().toString(36)}`,
      customerName: String(customerName).trim().slice(0, 80),
      customerPhone: String(customerPhone).trim().slice(0, 30),
      customerEmail: String(customerEmail ?? '').trim().slice(0, 100),
      date: String(date),
      timeSlot: String(timeSlot),
      guests: safeGuests,
      spaceType: safeSpace,
      packageId: safePackageId,
      packageTitle: PACKAGE_TITLES[safePackageId],
      status: 'confirmed',
      estimatedTotal: computeEstimatedTotal(safePackageId, safeGuests),
      notes: notes ? String(notes).trim().slice(0, 240) : undefined,
      createdAt: new Date().toISOString(),
    };

    store.reservations = [newReservation, ...store.reservations];
    saveStore(store);

    res.status(201).json({
      reservation: newReservation,
      availability: computeAvailability(store, newReservation.date, safeSpace),
    });
  });

  app.patch('/api/reservations/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};
    const validStatuses = ['confirmed', 'seated', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Statut invalide' });
      return;
    }
    const idx = store.reservations.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Réservation introuvable' });
      return;
    }
    store.reservations[idx] = { ...store.reservations[idx], status };
    saveStore(store);
    res.json({ reservation: store.reservations[idx] });
  });

  app.post('/api/pos/sessions/start', (req, res) => {
    const { spaceType, customerName, guests, packageTitle, durationMinutes, reservationId } = req.body ?? {};
    const targetType = normalizeSpaceType(spaceType);
    const sessionIdx = store.posSessions.findIndex((s) => s.spaceType === targetType);
    if (sessionIdx === -1) {
      res.status(404).json({ error: 'Espace POS introuvable' });
      return;
    }

    const dur = Math.max(30, Math.min(240, Number(durationMinutes) || 90));
    const safeGuests = Math.max(1, Math.min(40, Number(guests) || 4));
    const current = store.posSessions[sessionIdx];

    store.posSessions[sessionIdx] = {
      ...current,
      customerName: String(customerName || 'Client sur place').trim().slice(0, 60),
      guests: safeGuests,
      packageTitle: String(
        packageTitle || (targetType === 'terrasse_ete' ? 'Service Terrasse & Tapas' : 'Dîner & Karaoké en Salle')
      ),
      status: 'active',
      startedAt: new Date().toISOString(),
      pausedRemainingSeconds: null,
      durationMinutes: dur,
      hourlyRate: 0,
      items: current.items.length > 0 && current.status !== 'idle' ? current.items : [],
      reservationId: reservationId ? String(reservationId) : undefined,
    };

    if (reservationId) {
      const rIdx = store.reservations.findIndex((r) => r.id === reservationId);
      if (rIdx !== -1) {
        store.reservations[rIdx] = { ...store.reservations[rIdx], status: 'seated' };
      }
    }

    saveStore(store);
    res.json({ session: store.posSessions[sessionIdx], reservations: store.reservations });
  });

  app.post('/api/pos/sessions/:id/action', (req, res) => {
    const { id } = req.params;
    const { action, itemName, unitPrice, addMinutes } = req.body ?? {};
    const idx = store.posSessions.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Session POS introuvable' });
      return;
    }

    const session = store.posSessions[idx];

    if (action === 'add_time') {
      const extra = Number(addMinutes) || 30;
      session.durationMinutes += extra;
    } else if (action === 'add_item') {
      const name = String(itemName || '').trim();
      const price = Number(unitPrice) || 0;
      if (name && price > 0) {
        const existing = session.items.find((i) => i.name === name);
        if (existing) {
          existing.qty += 1;
        } else {
          session.items.push({
            id: `it-${Date.now().toString(36)}`,
            name,
            qty: 1,
            unitPrice: price,
          });
        }
      }
    } else if (action === 'pause') {
      if (session.status === 'active' && session.startedAt) {
        const elapsed = Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000);
        const total = session.durationMinutes * 60;
        session.pausedRemainingSeconds = Math.max(0, total - elapsed);
        session.status = 'paused';
      }
    } else if (action === 'resume') {
      if (session.status === 'paused' && session.pausedRemainingSeconds !== null) {
        const totalSec = session.durationMinutes * 60;
        const elapsedSec = Math.max(0, totalSec - session.pausedRemainingSeconds);
        session.startedAt = new Date(Date.now() - elapsedSec * 1000).toISOString();
        session.pausedRemainingSeconds = null;
        session.status = 'active';
      }
    } else if (action === 'checkout') {
      if (session.reservationId) {
        const rIdx = store.reservations.findIndex((r) => r.id === session.reservationId);
        if (rIdx !== -1) {
          store.reservations[rIdx] = { ...store.reservations[rIdx], status: 'completed' };
        }
      }
      store.posSessions[idx] = {
        ...session,
        customerName: 'Libre pour accueil',
        guests: 0,
        packageTitle: session.spaceType === 'terrasse_ete' ? 'Service Terrasse' : 'Service Salle & Karaoké',
        status: 'idle',
        startedAt: null,
        pausedRemainingSeconds: null,
        durationMinutes: 90,
        items: [],
        reservationId: undefined,
      };
    }

    saveStore(store);
    res.json({ session: store.posSessions[idx], reservations: store.reservations });
  });

  app.post('/api/quotes', (req, res) => {
    const { contactName, email, phone, eventType, date, guests, scope, message } = req.body ?? {};
    if (!contactName || !email || !phone || !date) {
      res.status(400).json({ error: 'Merci de compléter vos coordonnées et la date souhaitée.' });
      return;
    }

    const safeGuests = Math.max(6, Math.min(50, Number(guests) || 15));
    const safeScope: 'grandes_tables' | 'demi_salle' | 'privatisation_totale' =
      scope === 'privatisation_totale' || scope === 'demi_salle' ? scope : 'grandes_tables';

    const perGuest = safeScope === 'privatisation_totale' ? 38 : safeScope === 'demi_salle' ? 32 : 26;
    const baseFee = safeScope === 'privatisation_totale' ? 200 : safeScope === 'demi_salle' ? 90 : 0;
    const estimatedBudget = baseFee + safeGuests * perGuest;

    const quote: QuoteRequest = {
      id: `quo-${Date.now().toString(36)}`,
      contactName: String(contactName).trim().slice(0, 80),
      email: String(email).trim().slice(0, 100),
      phone: String(phone).trim().slice(0, 30),
      eventType: String(eventType || 'Anniversaire / Soirée privée').trim().slice(0, 80),
      date: String(date),
      guests: safeGuests,
      scope: safeScope,
      estimatedBudget,
      message: String(message || '').trim().slice(0, 500),
      status: 'nouveau',
      createdAt: new Date().toISOString(),
    };

    store.quotes = [quote, ...store.quotes];
    saveStore(store);
    res.status(201).json({ quote });
  });

  app.post('/api/events/:id/rsvp', (req, res) => {
    const { id } = req.params;
    const guests = Math.max(1, Math.min(10, Number(req.body?.guests) || 2));
    const idx = store.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Soirée introuvable' });
      return;
    }
    const evt = store.events[idx];
    if (evt.spotsLeft <= 0) {
      res.status(409).json({ error: 'Cette soirée est complète.' });
      return;
    }
    evt.rsvpCount += guests;
    evt.spotsLeft = Math.max(0, evt.spotsLeft - guests);
    saveStore(store);
    res.json({ event: evt });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Le Post server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Le Post server:', err);
  process.exit(1);
});
