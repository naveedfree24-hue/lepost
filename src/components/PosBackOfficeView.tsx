import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Plus,
  Printer,
  Receipt,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { POS_QUICK_ITEMS } from '../data/venueData';
import type { PosSession, QuoteRequest, Reservation, SpaceType } from '../types';

interface PosBackOfficeViewProps {
  sessions: PosSession[];
  reservations: Reservation[];
  quotes: QuoteRequest[];
  onRefreshState: () => Promise<void>;
  onPosChanged: () => void;
  onBackToSite: () => void;
}

function formatDurationSeconds(totalSec: number): string {
  const clamped = Math.max(0, totalSec);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const PosBackOfficeView: React.FC<PosBackOfficeViewProps> = ({
  sessions,
  reservations,
  quotes,
  onRefreshState,
  onPosChanged,
  onBackToSite,
}) => {
  const [activeTab, setActiveTab] = useState<'pos' | 'reservations' | 'seo'>('pos');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [walkInName, setWalkInName] = useState('');
  const [walkInGuests, setWalkInGuests] = useState(5);
  const [walkInDuration, setWalkInDuration] = useState(90);
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'seated'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [receiptPreview, setReceiptPreview] = useState<{
    spaceName: string;
    customerName: string;
    durationLabel: string;
    items: { name: string; qty: number; total: number }[];
    sessionFee: number;
    grandTotal: number;
    printedAt: string;
  } | null>(null);
  const [busySessionId, setBusySessionId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const getRemainingSeconds = (session: PosSession): number => {
    if (session.status === 'idle') return session.durationMinutes * 60;
    if (session.status === 'paused' && session.pausedRemainingSeconds !== null) {
      return session.pausedRemainingSeconds;
    }
    if (!session.startedAt) return session.durationMinutes * 60;
    const elapsed = Math.floor((nowMs - new Date(session.startedAt).getTime()) / 1000);
    return Math.max(0, session.durationMinutes * 60 - elapsed);
  };

  const getSessionTotals = (session: PosSession) => {
    const hours = session.durationMinutes / 60;
    const roomFee =
      session.status === 'idle' ? 0 : Math.round(session.hourlyRate * hours * 100) / 100;
    const barTotal = session.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    return { roomFee, barTotal, grandTotal: roomFee + barTotal };
  };

  const handleStartSession = async (
    spaceType: SpaceType,
    opts?: {
      customerName?: string;
      guests?: number;
      packageTitle?: string;
      reservationId?: string;
      durationMinutes?: number;
    }
  ) => {
    const res = await fetch('/api/pos/sessions/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        spaceType,
        customerName: opts?.customerName || walkInName.trim() || 'Table sur place',
        guests: opts?.guests || walkInGuests,
        packageTitle:
          opts?.packageTitle ||
          (spaceType === 'terrasse_ete'
            ? 'Service Terrasse & Tapas'
            : 'Dîner & Karaoké en Salle'),
        durationMinutes: opts?.durationMinutes || walkInDuration,
        reservationId: opts?.reservationId,
      }),
    });
    if (res.ok) {
      setWalkInName('');
      await onRefreshState();
      onPosChanged();
      setActiveTab('pos');
    }
  };

  const handleSessionAction = async (
    session: PosSession,
    action: 'add_time' | 'add_item' | 'pause' | 'resume' | 'checkout',
    extra?: { itemName?: string; unitPrice?: number; addMinutes?: number }
  ) => {
    setBusySessionId(session.id);
    try {
      if (action === 'checkout') {
        const totals = getSessionTotals(session);
        setReceiptPreview({
          spaceName: session.spaceName,
          customerName: session.customerName,
          durationLabel: `${session.durationMinutes} min`,
          items: session.items.map((it) => ({
            name: it.name,
            qty: it.qty,
            total: it.qty * it.unitPrice,
          })),
          sessionFee: totals.roomFee,
          grandTotal: totals.grandTotal,
          printedAt: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        });
      }
      const res = await fetch(`/api/pos/sessions/${encodeURIComponent(session.id)}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      });
      if (res.ok) {
        await onRefreshState();
        onPosChanged();
      }
    } finally {
      setBusySessionId(null);
    }
  };

  const handleCancelReservation = async (id: string) => {
    const res = await fetch(`/api/reservations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    if (res.ok) {
      await onRefreshState();
      onPosChanged();
    }
  };

  const filteredReservations = reservations.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.customerName.toLowerCase().includes(q) ||
      r.customerPhone.toLowerCase().includes(q) ||
      r.packageTitle.toLowerCase().includes(q)
    );
  });

  return (
    <main className="min-h-[calc(100vh-72px)] bg-[#F7F1E5] py-8 text-[#211913] lg:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar Breadcrumb & Controls */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#211913]/12 pb-6 md:flex-row md:items-center">
          <div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D2634] hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retour au site public Le Post</span>
            </button>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#211913]">
              Caisse POS · Salle 40 places &amp; Terrasse 10 places
            </h1>
            <p className="mt-1 text-sm text-[#5E4F43]">
              Synchronisation Keivi / Xprinter POS · 24 Rue de Vouillé, 75015 Paris
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-[#211913]/10 bg-[#FBF8F1] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('pos')}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'pos'
                  ? 'bg-[#7D2634] text-[#FAF6EE]'
                  : 'text-[#5E4F43] hover:text-[#211913]'
              }`}
            >
              Tables &amp; Caisse
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reservations')}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'reservations'
                  ? 'bg-[#7D2634] text-[#FAF6EE]'
                  : 'text-[#5E4F43] hover:text-[#211913]'
              }`}
            >
              Réservations &amp; Devis ({reservations.length + quotes.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seo')}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'seo'
                  ? 'bg-[#7D2634] text-[#FAF6EE]'
                  : 'text-[#5E4F43] hover:text-[#211913]'
              }`}
            >
              SEO Paris 15 &amp; Google
            </button>
          </div>
        </div>

        {/* TAB 1: Live POS Sessions & Thermal Ticket */}
        {activeTab === 'pos' && (
          <div className="mt-8 space-y-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {sessions.map((session) => {
                const remainingSec = getRemainingSeconds(session);
                const totals = getSessionTotals(session);
                const isLowTime = session.status === 'active' && remainingSec <= 600;

                return (
                  <section
                    key={session.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#211913]/10 pb-4">
                        <div>
                          <p className="text-xs text-[#5E4F43]">
                            {session.spaceType === 'terrasse_ete'
                              ? 'Terrasse d’été · 10 places max'
                              : 'Salle principale · 40 places · Karaoké ouvert'}
                          </p>
                          <h2 className="mt-0.5 font-display text-xl font-semibold text-[#211913]">
                            {session.spaceName}
                          </h2>
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            session.status === 'active'
                              ? 'text-emerald-700'
                              : session.status === 'paused'
                              ? 'text-[#B8822A]'
                              : 'text-[#5E4F43]'
                          }`}
                        >
                          {session.status === 'active'
                            ? 'Service actif'
                            : session.status === 'paused'
                            ? 'En pause'
                            : 'Disponible'}
                        </span>
                      </div>

                      {session.status === 'idle' ? (
                        <div className="mt-5 space-y-4">
                          <p className="text-sm text-[#5E4F43]">
                            Aucune table ouverte sur cet espace. Ouvrez une note comptoir / salle
                            ou installez une réservation web depuis l’onglet Réservations.
                          </p>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <input
                              type="text"
                              placeholder="Nom du client / table"
                              value={walkInName}
                              onChange={(e) => setWalkInName(e.target.value)}
                              className="rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                            />
                            <select
                              value={walkInGuests}
                              onChange={(e) => setWalkInGuests(Number(e.target.value))}
                              className="rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2 text-sm text-[#211913] focus:border-[#7D2634] focus:outline-none"
                            >
                              {[2, 4, 6, 8, 10, 15, 20, 30, 40].map((n) => (
                                <option key={n} value={n}>
                                  {n} pers.
                                </option>
                              ))}
                            </select>
                            <select
                              value={walkInDuration}
                              onChange={(e) => setWalkInDuration(Number(e.target.value))}
                              className="rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2 text-sm text-[#211913] focus:border-[#7D2634] focus:outline-none"
                            >
                              <option value={60}>1h00</option>
                              <option value={90}>1h30</option>
                              <option value={120}>2h00</option>
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleStartSession(session.spaceType)}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#7D2634] px-4 py-2.5 text-sm font-semibold text-[#FAF6EE] hover:bg-[#641D29] cursor-pointer"
                          >
                            <Play className="h-4 w-4" />
                            <span>Ouvrir la table en caisse</span>
                          </button>
                        </div>
                      ) : (
                        <div className="mt-5 space-y-5">
                          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#211913]/10 bg-[#F7F1E5] p-4">
                            <div>
                              <p className="text-xs text-[#5E4F43]">
                                {session.packageTitle} · {session.guests} pers.
                              </p>
                              <p className="mt-0.5 text-base font-semibold text-[#211913]">
                                {session.customerName}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-[#5E4F43]">Durée de présence</p>
                              <p
                                className={`font-mono text-2xl font-semibold tabular-nums ${
                                  isLowTime ? 'text-rose-700' : 'text-[#7D2634]'
                                }`}
                              >
                                {formatDurationSeconds(remainingSec)}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {session.status === 'active' ? (
                              <button
                                type="button"
                                disabled={busySessionId === session.id}
                                onClick={() => handleSessionAction(session, 'pause')}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#211913]/15 bg-[#F7F1E5] px-3 py-2 text-xs font-medium text-[#211913] hover:border-[#7D2634] cursor-pointer"
                              >
                                <Pause className="h-3.5 w-3.5" />
                                <span>Pause</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busySessionId === session.id}
                                onClick={() => handleSessionAction(session, 'resume')}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#7D2634] bg-[#7D2634]/10 px-3 py-2 text-xs font-medium text-[#7D2634] cursor-pointer"
                              >
                                <Play className="h-3.5 w-3.5" />
                                <span>Reprendre</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busySessionId === session.id}
                              onClick={() =>
                                handleSessionAction(session, 'add_time', { addMinutes: 30 })
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#211913]/15 bg-[#F7F1E5] px-3 py-2 text-xs font-medium text-[#211913] hover:border-[#7D2634] cursor-pointer"
                            >
                              <Clock className="h-3.5 w-3.5 text-[#7D2634]" />
                              <span>+30 min</span>
                            </button>
                          </div>

                          <div>
                            <p className="mb-2 text-xs font-medium text-[#5E4F43]">
                              Ajouter tapas, plat ou boisson sur la note :
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {POS_QUICK_ITEMS.map((item) => (
                                <button
                                  key={item.name}
                                  type="button"
                                  disabled={busySessionId === session.id}
                                  onClick={() =>
                                    handleSessionAction(session, 'add_item', {
                                      itemName: item.name,
                                      unitPrice: item.price,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#211913]/12 bg-[#F7F1E5] px-2.5 py-1.5 text-xs text-[#211913] hover:border-[#7D2634] cursor-pointer"
                                >
                                  <Plus className="h-3 w-3 text-[#7D2634]" />
                                  <span>{item.name}</span>
                                  <span className="font-mono tabular-nums text-[#5E4F43]">
                                    {item.price}€
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="border-t border-[#211913]/10 pt-4">
                            <div className="space-y-1.5 text-xs">
                              {session.items.map((it) => (
                                <div key={it.id} className="flex justify-between text-[#211913]">
                                  <span>
                                    {it.qty}× {it.name}
                                  </span>
                                  <span className="font-mono tabular-nums">
                                    {(it.qty * it.unitPrice).toFixed(2)}€
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-[#211913]/10 pt-3">
                              <div>
                                <span className="text-xs text-[#5E4F43]">Total en cours</span>
                                <p className="font-mono text-xl font-semibold tabular-nums text-[#7D2634]">
                                  {totals.grandTotal.toFixed(2)}€
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={busySessionId === session.id}
                                onClick={() => handleSessionAction(session, 'checkout')}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#7D2634] px-4 py-2.5 text-sm font-semibold text-[#FAF6EE] hover:bg-[#641D29] cursor-pointer"
                              >
                                <Printer className="h-4 w-4" />
                                <span>Encaisser &amp; Ticket</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>

            {receiptPreview && (
              <div className="rounded-2xl border border-[#7D2634]/35 bg-[#FBF8F1] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#7D2634]">
                    <Receipt className="h-5 w-5" />
                    <span>Ticket Xprinter 80mm généré — Note clôturée &amp; table libérée</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceiptPreview(null)}
                    className="text-xs text-[#5E4F43] hover:text-[#211913] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>

                <div className="mt-4 max-w-sm rounded-lg border border-[#211913]/20 bg-white p-5 font-mono text-xs text-[#211913]">
                  <p className="text-center font-bold">LE POST — PARIS 15e</p>
                  <p className="text-center text-[11px]">24 Rue de Vouillé · 75015 Paris</p>
                  <p className="my-2 border-y border-dashed border-[#211913]/30 py-1">
                    {receiptPreview.spaceName} · {receiptPreview.printedAt}
                    <br />
                    Client : {receiptPreview.customerName}
                  </p>
                  <div className="space-y-1">
                    {receiptPreview.items.map((it) => (
                      <div key={it.name} className="flex justify-between">
                        <span>
                          {it.qty}x {it.name}
                        </span>
                        <span>{it.total.toFixed(2)}€</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex justify-between border-t border-dashed border-[#211913]/30 pt-2 text-sm font-bold">
                    <span>TOTAL TTC</span>
                    <span>{receiptPreview.grandTotal.toFixed(2)}€</span>
                  </div>
                  <p className="mt-3 text-center text-[11px]">
                    Merci de votre visite chez Anil !
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Reservations & Group Quotes */}
        {activeTab === 'reservations' && (
          <div className="mt-8 space-y-8">
            <div className="rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-[#211913]/10 pb-4 sm:flex-row sm:items-center">
                <h2 className="font-display text-xl font-semibold text-[#211913]">
                  Réservations clients en ligne
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#5E4F43]" />
                    <input
                      type="text"
                      placeholder="Rechercher un nom, tél…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="rounded-lg border border-[#211913]/20 bg-[#F7F1E5] py-2 pr-3 pl-9 text-xs text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                    />
                  </div>
                  <div className="inline-flex rounded-lg bg-[#EFE6D5] p-1">
                    {(['all', 'confirmed', 'seated'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          statusFilter === st
                            ? 'bg-[#7D2634] text-[#FAF6EE]'
                            : 'text-[#5E4F43] hover:text-[#211913]'
                        }`}
                      >
                        {st === 'all' ? 'Toutes' : st === 'confirmed' ? 'À venir' : 'Installées'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#211913]/10 text-xs text-[#5E4F43]">
                      <th className="py-3 pr-4 font-medium">Client</th>
                      <th className="py-3 pr-4 font-medium">Date &amp; Créneau</th>
                      <th className="py-3 pr-4 font-medium">Espace &amp; Formule</th>
                      <th className="py-3 pr-4 font-medium text-right">Pers.</th>
                      <th className="py-3 pr-4 font-medium text-right">Est.</th>
                      <th className="py-3 pr-4 font-medium">Statut</th>
                      <th className="py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#211913]/8">
                    {filteredReservations.map((r) => (
                      <tr key={r.id} className="hover:bg-[#EFE6D5]/50">
                        <td className="py-3 pr-4">
                          <p className="font-medium text-[#211913]">{r.customerName}</p>
                          <p className="font-mono text-xs text-[#5E4F43]">{r.customerPhone}</p>
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#211913]">
                          {r.date} · {r.timeSlot}
                        </td>
                        <td className="py-3 pr-4">
                          <p className="text-xs font-medium text-[#211913]">
                            {r.spaceType === 'terrasse_ete'
                              ? 'Terrasse d’Été (10 p.)'
                              : 'Salle Karaoké (40 p.)'}
                          </p>
                          <p className="text-xs text-[#5E4F43]">{r.packageTitle}</p>
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-[#211913]">
                          {r.guests}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-[#7D2634]">
                          {r.estimatedTotal}€
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {r.status === 'confirmed'
                            ? 'Confirmée'
                            : r.status === 'seated'
                            ? 'En service'
                            : r.status === 'completed'
                            ? 'Encaissée'
                            : 'Annulée'}
                        </td>
                        <td className="py-3 text-right">
                          {r.status === 'confirmed' && (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleStartSession(r.spaceType, {
                                    customerName: r.customerName,
                                    guests: r.guests,
                                    packageTitle: r.packageTitle,
                                    reservationId: r.id,
                                    durationMinutes: 120,
                                  })
                                }
                                className="rounded bg-[#7D2634] px-2.5 py-1 text-xs font-semibold text-[#FAF6EE] hover:bg-[#641D29] cursor-pointer"
                              >
                                Ouvrir en caisse
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCancelReservation(r.id)}
                                className="rounded border border-[#211913]/20 px-2.5 py-1 text-xs text-[#5E4F43] hover:text-[#211913] cursor-pointer"
                              >
                                Annuler
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quotes List */}
            <div className="rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6">
              <h2 className="font-display text-xl font-semibold text-[#211913]">
                Demandes Groupes &amp; Privatisation ({quotes.length})
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {quotes.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#211913]/12 bg-[#F7F1E5] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-[#211913]">{q.contactName}</p>
                        <p className="text-xs text-[#5E4F43]">
                          {q.eventType} · {q.date}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#7D2634]">
                        {q.estimatedBudget}€
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#211913]">{q.message || 'Pas de note.'}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-[#5E4F43]">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Users className="h-3.5 w-3.5" />
                        {q.guests} convives
                      </span>
                      <span>
                        {q.phone} · {q.email}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Long-Tail SEO Paris 15 & Google Business Profile Guide */}
        {activeTab === 'seo' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-medium text-[#7D2634]">
                <Sparkles className="h-4 w-4" />
                <span>Mots-clés longue traîne · Karaoké &amp; Restaurant Paris 15</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#211913]">
                Référencement actif sur « où manger et chanter au karaoké à Paris 15 »
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5E4F43]">
                Le code source du site et les données structurées Schema.org (JSON-LD) ciblent
                précisément les recherches locales autour du 24 Rue de Vouillé :
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#211913]/10 pt-5 text-sm text-[#211913]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D2634]" />
                  <span>
                    <strong>Requêtes principales :</strong> « restaurant karaoké Paris 15 », « où
                    manger et chanter au karaoké à Paris 15e », « bar tapas karaoké Rue de Vouillé »
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D2634]" />
                  <span>
                    <strong>Positionnement sans box :</strong> « karaoké en salle sans box fermée
                    Paris 15 », « dîner spectacle karaoké entre amis Paris 15e »
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D2634]" />
                  <span>
                    <strong>Capacité &amp; saison :</strong> « privatisation restaurant karaoké 40
                    personnes Paris 15 », « bar brasserie terrasse d’été karaoké Paris 15 »
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6 lg:col-span-5">
              <h3 className="font-display text-xl font-semibold text-[#211913]">
                Checklist Google Business Profile
              </h3>
              <ol className="mt-4 space-y-3 text-sm text-[#5E4F43]">
                <li>
                  <strong className="text-[#211913]">1. Catégories :</strong> Définir « Bar à
                  karaoké » et « Restaurant brasserie » au 24 Rue de Vouillé, 75015 Paris.
                </li>
                <li>
                  <strong className="text-[#211913]">2. Photos tapas &amp; salle :</strong> Publier
                  chaque semaine les photos retouchées des tapas au comptoir, de la salle de 40
                  places et de la terrasse d’été.
                </li>
                <li>
                  <strong className="text-[#211913]">3. Réponse aux avis :</strong> Répondre sous
                  48h en citant « dîner tapas et karaoké convivial à Paris 15 ».
                </li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
