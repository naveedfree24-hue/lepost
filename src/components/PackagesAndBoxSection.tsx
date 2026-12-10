import React from 'react';
import { ArrowUpRight, Check, Mic2, Sparkles, Sun, Users } from 'lucide-react';
import { PACKAGE_OFFERS, VENUE_IMAGES } from '../data/venueData';
import type { PackageId, SpaceType } from '../types';

interface PackagesAndBoxSectionProps {
  onSelectPackage: (pkgId: PackageId, space: SpaceType) => void;
}

export const PackagesAndBoxSection: React.FC<PackagesAndBoxSectionProps> = ({
  onSelectPackage,
}) => {
  return (
    <section id="formules" className="border-b border-[#211913]/12 bg-[#F7F1E5] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section 1: Main Hall Karaoke (40 seats) + Summer Terrace (10 seats) — NO private box */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#EFE6D5] lg:col-span-7">
            <img
              src={VENUE_IMAGES.diningHallLivingBright}
              alt="Salle principale du restaurant Le Post à Paris 15e : convives en train de dîner et chanter au karaoké"
              referrerPolicy="no-referrer"
              className="h-full min-h-[340px] w-full object-cover brightness-[1.04]"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1A130F]/85 via-[#1A130F]/35 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute right-5 bottom-5 left-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#F3CA7A]">
                  Ambiance Salle Ouverte · Pas de box fermée
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-[#FAF6EE]">
                  Manger, trinquer et chanter tous ensemble dans la grande salle
                </p>
              </div>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#FAF6EE]">
                40 places + 10 terrasse
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-7 lg:col-span-5 sm:p-8">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">
                01. Restaurant karaoké sans box à Paris 15e
              </p>
              <h2
                className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#211913]"
                style={{ textWrap: 'balance' }}
              >
                Un vrai restaurant-bar où le karaoké se vit au cœur de la salle.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5E4F43] sm:text-base">
                Chez Le Post au 24 Rue de Vouillé, pas de petite cabine isolée : le micro circule
                directement dans notre salle principale de 40 places assises. Toute la tablée mange
                des tapas ou un bon plat de brasserie, rit et reprend les refrains en chœur — et
                aux beaux jours, 10 places supplémentaires vous attendent en terrasse d’été.
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#211913]/10 pt-6 text-sm text-[#211913]">
                <li className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#7D2634]" />
                  <span>40 places assises en salle principale (privatisation totale possible)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sun className="mt-0.5 h-4 w-4 shrink-0 text-[#7D2634]" />
                  <span>10 places en terrasse d’été sur la Rue de Vouillé</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mic2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D2634]" />
                  <span>Karaoké convivial en direct sans supplément de location de box</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onSelectPackage('diner_karaoke', 'salle_karaoke')}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#7D2634] px-5 py-3 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] cursor-pointer"
            >
              <span>Réserver une table en salle</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Section 2: Packaged Clear Offers */}
        <div className="mt-16">
          <div className="flex flex-col justify-between gap-4 border-b border-[#211913]/12 pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">
                02. Formules Dîner, Tapas &amp; Karaoké Paris 15
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#211913]">
                Où manger et chanter entre amis à prix doux
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#5E4F43]">
              Choisissez votre formule en 1 clic : elle pré-remplit votre réservation de table en
              salle (40 places) ou en terrasse d’été (10 places).
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PACKAGE_OFFERS.map((offer) => (
              <article
                key={offer.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-transform duration-200 hover:-translate-y-0.5 ${
                  offer.recommended
                    ? 'border-[#7D2634]/45 bg-[#FBF8F1] shadow-sm'
                    : 'border-[#211913]/12 bg-[#FBF8F1]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5E4F43]">
                    <span>{offer.durationLabel}</span>
                    {offer.recommended && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#7D2634]">
                        <Sparkles className="h-3 w-3" />
                        Populaire
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold text-[#211913]">
                    {offer.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5E4F43]">{offer.tagline}</p>

                  <p className="mt-5 font-mono text-2xl font-semibold tabular-nums text-[#7D2634]">
                    {offer.priceLabel}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-[#211913]/10 pt-5 text-xs leading-relaxed text-[#211913]">
                    {offer.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7D2634]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPackage(offer.id, offer.spaceType)}
                  className={`mt-7 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                    offer.recommended
                      ? 'bg-[#7D2634] text-[#FAF6EE] hover:bg-[#641D29]'
                      : 'border border-[#211913]/20 bg-[#F7F1E5] text-[#211913] hover:border-[#7D2634] hover:text-[#7D2634]'
                  }`}
                >
                  Choisir cette formule
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
