import React, { useState } from 'react';
import { Check, Clock, Copy, ExternalLink, MapPin, Phone, TrainFront } from 'lucide-react';
import { VENUE_ADDRESS } from '../data/venueData';

export const LocationMapSection: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(VENUE_ADDRESS.full);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="acces" className="border-b border-[#211913]/12 bg-[#F7F1E5] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#211913]/12 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#7D2634]">
              06. Accès &amp; Plan Google Maps · Paris 15e
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#211913] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Retrouvez Le Post au 24 Rue de Vouillé
            </h2>
          </div>

          <a
            href={VENUE_ADDRESS.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#7D2634] px-4 py-2.5 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] whitespace-nowrap shrink-0"
          >
            <span>Ouvrir dans Google Maps</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left: Embedded Google Map */}
          <div className="overflow-hidden rounded-2xl border border-[#211913]/15 bg-[#FBF8F1] lg:col-span-7">
            <div className="relative h-[360px] w-full sm:h-[420px] lg:h-full lg:min-h-[420px]">
              <iframe
                title="Plan d’accès Le Post — 24 Rue de Vouillé, 75015 Paris"
                src={VENUE_ADDRESS.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
          </div>

          {/* Right: Address, Transit & Hours */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-[#7D2634]">Adresse du restaurant-bar</p>
                <div className="mt-2 flex items-start gap-2.5">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#7D2634]" />
                  <div>
                    <p className="font-display text-2xl font-semibold text-[#211913]">
                      {VENUE_ADDRESS.street}
                    </p>
                    <p className="text-sm text-[#5E4F43]">
                      {VENUE_ADDRESS.postalCode} {VENUE_ADDRESS.city} · 40 places en salle &amp; 10
                      en terrasse d’été
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#211913]/15 bg-[#F7F1E5] px-3.5 py-2 text-xs font-medium text-[#211913] transition-colors hover:border-[#7D2634] hover:text-[#7D2634] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#7D2634]" />
                      <span>Adresse copiée</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copier l’adresse</span>
                    </>
                  )}
                </button>
              </div>

              <div className="border-t border-[#211913]/10 pt-5">
                <p className="flex items-center gap-2 text-xs font-medium text-[#7D2634]">
                  <TrainFront className="h-4 w-4" />
                  <span>Transports à proximité</span>
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#211913]">
                  <li>Métro Convention (Ligne 12) · 7 min à pied</li>
                  <li>Métro Plaisance (Ligne 13) · 8 min à pied</li>
                  <li>Tramway T3a Georges Brassens · 6 min à pied</li>
                </ul>
              </div>

              <div className="border-t border-[#211913]/10 pt-5">
                <p className="flex items-center gap-2 text-xs font-medium text-[#7D2634]">
                  <Clock className="h-4 w-4" />
                  <span>Horaires d’ouverture</span>
                </p>
                <dl className="mt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5E4F43]">Mardi – Jeudi</dt>
                    <dd className="font-mono tabular-nums text-[#211913]">12h00 – 00h30</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5E4F43]">Vendredi – Samedi</dt>
                    <dd className="font-mono tabular-nums text-[#211913]">12h00 – 02h00</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5E4F43]">Dimanche</dt>
                    <dd className="font-mono tabular-nums text-[#211913]">12h00 – 23h00</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#211913]/10 pt-5">
              <a
                href="tel:+33145580015"
                className="inline-flex items-center gap-2 font-mono text-sm font-medium tabular-nums text-[#211913] hover:text-[#7D2634]"
              >
                <Phone className="h-4 w-4 text-[#7D2634]" />
                <span>01 45 58 00 15</span>
              </a>
              <a
                href={VENUE_ADDRESS.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#7D2634] hover:underline"
              >
                Calculer mon itinéraire →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
