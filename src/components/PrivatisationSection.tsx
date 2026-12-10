import React, { useState } from 'react';
import { CheckCircle2, Users } from 'lucide-react';
import type { QuoteRequest } from '../types';

interface PrivatisationSectionProps {
  onQuoteCreated: (quote: QuoteRequest) => void;
}

const CAPACITIES = [
  {
    scope: 'grandes_tables' as const,
    name: 'Grandes Tablées en Salle',
    capacity: '10 à 20 personnes',
    detail: 'Tables regroupées au cœur de l’ambiance, dîner tapas & accès libre au karaoké.',
  },
  {
    scope: 'demi_salle' as const,
    name: 'Demi-Salle & Comptoir Tapas',
    capacity: '21 à 30 personnes',
    detail: 'Espace dédié côté bar & écran avec formule tapas à partager et boissons.',
  },
  {
    scope: 'privatisation_totale' as const,
    name: 'Privatisation Totale du Restaurant',
    capacity: '31 à 40 pers. (+10 terrasse été)',
    detail: 'Tout Le Post rien que pour vous : 40 places en salle (50 l’été), cuisine, bar & karaoké.',
  },
];

export const PrivatisationSection: React.FC<PrivatisationSectionProps> = ({
  onQuoteCreated,
}) => {
  const [scope, setScope] = useState<'grandes_tables' | 'demi_salle' | 'privatisation_totale'>(
    'demi_salle'
  );
  const [eventType, setEventType] = useState('Anniversaire');
  const [guests, setGuests] = useState(25);
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 7 * 86400 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedQuote, setSubmittedQuote] = useState<QuoteRequest | null>(null);

  const perGuest = scope === 'privatisation_totale' ? 38 : scope === 'demi_salle' ? 32 : 26;
  const baseFee = scope === 'privatisation_totale' ? 200 : scope === 'demi_salle' ? 90 : 0;
  const liveEstimate = baseFee + guests * perGuest;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!contactName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg('Merci de renseigner vos coordonnées complètes pour recevoir le devis.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          eventType,
          date,
          guests,
          scope,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Impossible d’enregistrer votre demande.');
        return;
      }
      setSubmittedQuote(data.quote);
      onQuoteCreated(data.quote);
    } catch {
      setErrorMsg('Erreur réseau lors de l’envoi du devis.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="privatisation"
      className="border-b border-[#211913]/12 bg-[#EFE6D5] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left: Capacity & Group Advantages */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-[#7D2634]">
              05. Groupes &amp; Privatisation · Paris 15e (40 places + 10 terrasse été)
            </p>
            <h2
              className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#211913] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Anniversaires, Afterworks &amp; Dîners Karaoké jusqu’à 40 personnes (50 l’été)
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5E4F43]">
              Organiser un anniversaire ou un pot d’équipe dans un restaurant karaoké à Paris 15
              devient simple : notre salle accueille jusqu’à 40 personnes assises autour d’un vrai
              dîner maison ou de tapas au comptoir, plus 10 places en terrasse d’été sur la Rue de
              Vouillé.
            </p>

            <div className="mt-8 space-y-4">
              {CAPACITIES.map((cap) => {
                const active = scope === cap.scope;
                return (
                  <button
                    key={cap.scope}
                    type="button"
                    onClick={() => {
                      setScope(cap.scope);
                      if (cap.scope === 'grandes_tables' && guests > 20) setGuests(14);
                      if (cap.scope === 'demi_salle' && (guests < 21 || guests > 30)) setGuests(25);
                      if (cap.scope === 'privatisation_totale' && guests < 31) setGuests(38);
                    }}
                    className={`w-full rounded-2xl border p-5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#7D2634] bg-[#FBF8F1] shadow-sm'
                        : 'border-[#211913]/12 bg-[#F7F1E5] hover:border-[#7D2634]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-lg font-semibold text-[#211913]">
                        {cap.name}
                      </h3>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums text-[#7D2634]">
                        <Users className="h-3.5 w-3.5" />
                        {cap.capacity}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#5E4F43]">{cap.detail}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Quote Request Form */}
          <div className="rounded-2xl border border-[#211913]/15 bg-[#FBF8F1] p-6 sm:p-8 lg:col-span-6">
            {submittedQuote ? (
              <div className="space-y-5 py-4">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#7D2634]">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Demande de devis transmise à Anil</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#211913]">
                  Merci {submittedQuote.contactName}, votre estimation est prête !
                </h3>
                <p className="text-sm text-[#5E4F43]">
                  Anil vous rappelle sous 24h au {submittedQuote.phone} pour finaliser vos tapas,
                  plats brasserie et le programme musical de la soirée.
                </p>
                <div className="grid grid-cols-2 gap-4 border-y border-[#211913]/12 py-4 text-sm">
                  <div>
                    <p className="text-xs text-[#5E4F43]">Format</p>
                    <p className="mt-1 font-medium text-[#211913]">{submittedQuote.eventType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5E4F43]">Estimation indicative</p>
                    <p className="mt-1 font-mono font-semibold tabular-nums text-[#7D2634]">
                      {submittedQuote.estimatedBudget}€ TTC
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedQuote(null)}
                  className="rounded-lg border border-[#211913]/20 px-4 py-2 text-sm font-medium text-[#211913] hover:border-[#7D2634] cursor-pointer"
                >
                  Modifier ou envoyer une autre demande
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#211913]/12 pb-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#211913]">
                      Devis groupe instantané
                    </h3>
                    <p className="mt-0.5 text-xs text-[#5E4F43]">
                      Réponse personnalisée d’Anil sous 24 heures
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-[#5E4F43]">Budget estimé</span>
                    <span className="font-mono text-xl font-semibold tabular-nums text-[#7D2634]">
                      {liveEstimate}€
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-1 block text-xs text-[#5E4F43]">Événement</span>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2 text-sm text-[#211913] focus:border-[#7D2634] focus:outline-none"
                    >
                      <option value="Anniversaire">Anniversaire</option>
                      <option value="Team Building / Afterwork">Team Building</option>
                      <option value="Soirée Tapas & Karaoké">Soirée Tapas &amp; Karaoké</option>
                      <option value="Pot de départ">Pot de départ</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-xs text-[#5E4F43]">Date souhaitée</span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2 text-sm text-[#211913] focus:border-[#7D2634] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-xs text-[#5E4F43]">Convives ({guests})</span>
                    <input
                      type="range"
                      min={6}
                      max={50}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="mt-2.5 w-full accent-[#7D2634]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Nom & Prénom / Entreprise"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Téléphone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                  />
                </div>

                <input
                  type="email"
                  required
                  placeholder="Email professionnel ou personnel"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                />

                <textarea
                  rows={3}
                  placeholder="Précisez vos envies (tapas, cocktails, gâteau, privatisation 40 pers. ou terrasse d’été)..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                />

                {errorMsg && (
                  <p className="rounded-lg border border-[#7D2634] bg-[#7D2634]/10 px-3 py-2 text-xs font-medium text-[#7D2634]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-[#7D2634] px-5 py-3 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Envoi du devis…' : 'Recevoir mon devis personnalisé'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
