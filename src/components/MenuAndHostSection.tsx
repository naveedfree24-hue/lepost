import React, { useState } from 'react';
import { Wine } from 'lucide-react';
import { MENU_ITEMS, VENUE_IMAGES } from '../data/venueData';

type CategoryFilter = 'all' | 'tapas' | 'plats' | 'desserts' | 'cocktails';

export const MenuAndHostSection: React.FC = () => {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const visibleItems =
    filter === 'all' ? MENU_ITEMS : MENU_ITEMS.filter((item) => item.category === filter);

  return (
    <section id="carte" className="border-b border-[#211913]/12 bg-[#EFE6D5] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Meet Anil — Shining Portrait behind the Bar */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">
                03. L’esprit Le Post · 24 Rue de Vouillé, Paris 15e
              </p>
              <h2
                className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#211913] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Le restaurant karaoké du 15e où l’on vient d’abord pour bien manger avec Anil.
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#5E4F43]">
                Vous cherchez où manger et chanter au karaoké à Paris 15 sans vous enfermer dans
                une boîte impersonnelle ? Chez Le Post, Anil vous accueille dans une salle
                chaleureuse de 40 places (plus 10 places en terrasse aux beaux jours). On partage
                des tapas chaudes au comptoir, on savoure un tartare ou un fish &amp; chips maison,
                puis le micro circule librement entre les tables jusqu’à 2h.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#211913]/12 pt-6 sm:grid-cols-3">
              <div>
                <p className="font-display text-lg font-semibold text-[#211913]">Tapas au comptoir</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5E4F43]">
                  Croquettes jambon-fromage, calamars frits, patatas bravas et planches à partager.
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-[#211913]">Cuisine brasserie</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5E4F43]">
                  Steak tartare au couteau, fish &amp; chips maison et desserts cuits à la commande.
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-[#211913]">Accueil d’Anil</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5E4F43]">
                  Cocktails signatures « Le Florale », pression Gallia/Ypra et micro ouvert en salle.
                </p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#211913]/15 bg-[#FBF8F1] lg:col-span-5">
            <img
              src={VENUE_IMAGES.anilPortraitShining}
              alt="Anil, propriétaire et hôte du restaurant bar karaoké Le Post au 24 Rue de Vouillé, Paris 15e"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="h-full max-h-[500px] w-full object-cover object-top brightness-[1.06] contrast-[1.04] saturate-[1.06]"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1A130F]/80 via-[#1A130F]/30 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute right-5 bottom-5 left-5">
              <p className="font-display text-xl font-semibold text-[#FAF6EE]">
                Anil au comptoir
              </p>
              <p className="mt-0.5 text-xs text-[#F3CA7A]">
                Hôte &amp; Fondateur · 24 Rue de Vouillé, Paris 15e
              </p>
            </div>
          </div>
        </div>

        {/* La Carte Maison: Tapas, Plats, Desserts & Cocktails */}
        <div className="mt-16 border-t border-[#211913]/12 pt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">À table, en terrasse &amp; au comptoir</p>
              <h3 className="mt-2 font-display text-3xl font-semibold text-[#211913]">
                Tapas à partager, Brasserie Maison &amp; Cocktails
              </h3>
            </div>

            {/* Interactive Category Filter Controls */}
            <div
              role="tablist"
              aria-label="Filtrer la carte"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#211913]/10 bg-[#FBF8F1] p-1"
            >
              {(
                [
                  ['all', 'Toute la carte'],
                  ['tapas', 'Tapas'],
                  ['plats', 'Plats Maison'],
                  ['desserts', 'Desserts'],
                  ['cocktails', 'Cocktails & Pression'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={filter === key}
                  onClick={() => setFilter(key)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    filter === key
                      ? 'bg-[#7D2634] text-[#FAF6EE]'
                      : 'text-[#5E4F43] hover:text-[#211913]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#FBF8F1]"
              >
                {item.image ? (
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE6D5]">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03] ${
                        item.brightCss ? 'brightness-[1.06] contrast-[1.05] saturate-[1.08]' : ''
                      }`}
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center bg-[#EFE6D5] p-6 text-center">
                    <Wine className="h-8 w-8 text-[#7D2634]" />
                    <p className="mt-3 font-display text-lg font-medium text-[#211913]">
                      Tireuses &amp; Mixologie
                    </p>
                    <p className="mt-1 text-xs text-[#5E4F43]">
                      Gallia Paris &amp; Ypra Hoppy Tripel au comptoir
                    </p>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs text-[#5E4F43]">{item.note}</p>
                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <h4 className="font-display text-lg font-semibold text-[#211913]">
                        {item.name}
                      </h4>
                      <span className="font-mono text-base font-semibold tabular-nums text-[#7D2634] shrink-0">
                        {item.price}€
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5E4F43]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
