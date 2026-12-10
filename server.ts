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

interface StoreData {
  reservations: Reservation[];
  posSessions: PosSession[];
  quotes: QuoteRequest[];
  events: VenueEvent[];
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
        estimatedTotal: 60,
        notes: 'Table en terrasse Rue de Vouillé · Tapas & Gallia pression',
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
          { id: 'item-2', name: 'Planche Tapas Comptoir', qty: 2, unitPrice: 16 },
          { id: 'item-3', name: 'Pinte Gallia / Ypra', qty: 3, unitPrice: 8 },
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
  };
}

function loadStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && Array.isArray(parsed.reservations) && Array.isArray(parsed.posSessions)) {
        return parsed;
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
      return guests * 15;
    default:
      return guests * 24;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  let store = loadStore();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, venue: 'Le Post Paris 15e · 24 Rue de Vouillé' });
  });

  app.get('/api/state', (_req, res) => {
    res.json(store);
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
