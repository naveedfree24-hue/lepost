import React, { useMemo, useState } from 'react';
import { ArrowLeft, Clock, UtensilsCrossed } from 'lucide-react';
import { MENU_ITEMS, type MenuCategory } from '../data/venueData';

interface MenuPageViewProps {
  onBackToSite: () => void;
  onJumpToReserve: () => void;
}

const CATEGORY_TABS: { id: 'all' | MenuCategory; label: string }[] = [
  { id: 'all', label: 'Toute la carte' },
  { id: 'croques_tartines', label: 'Croques & Tartines' },
  { id: 'petits_plats', label: 'Petits Plats & Planches' },
  { id: 'plats', label: 'Omelettes & Brasserie' },
  { id: 'desserts_bar', label: 'Desserts & Bar' },
];

export const MenuPageView: React.FC<MenuPageViewProps> = ({
  onBackToSite,
  onJumpToReserve,
}) => {
  const [activeCat, setActiveCat] = useState<'all' | MenuCategory>('all');

  const filteredItems = useMemo(() => {
    if (activeCat === 'all') return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => item.category === activeCat);
  }, [activeCat]);

  return (
    <main className="min-h-screen bg-[#F7F1E5] py-10 text-[#211913] lg:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#211913]/12 pb-6">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 rounded-lg border border-[#211913]/18 bg-[#FBF8F1] px-4 py-2 text-sm font-medium text-[#211913] transition-colors hover:border-[#7D2634] hover:text-[#7D2634] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Retour à l’accueil</span>
          </button>

          <button
            type="button"
            onClick={onJumpToReserve}
            className="rounded-lg bg-[#7D2634] px-4 py-2 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] cursor-pointer"
          >
            Réserver une table (40 p.)
          </button>
        </div>

        {/* Editorial Menu Header */}
        <section className="mt-8 rounded-2xl border border-[#211913]/12 bg-[#EFE6D5] p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-[#7D2634]">
                La Carte du Comptoir &amp; Brasserie · 24 Rue de Vouillé, Paris 15e
              </p>
              <h1
                className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#211913] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Tartines avec salade, Croque-Madame &amp; Monsieur et petits plats simples à partager.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5E4F43] sm:text-base">
                Une vraie cuisine de bistro parisien sans chichi : des plats préparés rapidement à
                la commande pour bien manger midi et soir au comptoir, dans la grande salle
                karaoké de 40 places ou sur la terrasse d’été (10 places).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-[#211913]/12 pt-4 text-xs lg:border-t-0 lg:pt-0">
              <div>
                <p className="font-mono text-lg font-semibold tabular-nums text-[#7D2634]">
                  7€ – 18€
                </p>
                <p className="text-[#5E4F43]">Petits plats &amp; assiettes</p>
              </div>
              <div>
                <p className="font-mono text-lg font-semibold tabular-nums text-[#7D2634]">
                  4 – 12 min
                </p>
                <p className="text-[#5E4F43]">Service minute continu</p>
              </div>
            </div>
          </div>

          {/* Interactive Category Tabs */}
          <div
            role="tablist"
            aria-label="Filtrer les catégories du menu"
            className="mt-8 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#211913]/10 bg-[#FBF8F1] p-1"
          >
            {CATEGORY_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? MENU_ITEMS.length
                  : MENU_ITEMS.filter((item) => item.category === tab.id).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCat === tab.id}
                  onClick={() => setActiveCat(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeCat === tab.id
                      ? 'bg-[#7D2634] text-[#FAF6EE]'
                      : 'text-[#5E4F43] hover:text-[#211913]'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {/* Full Realistic Photo Menu Grid */}
        <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#FBF8F1]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE6D5]">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E4F43]">
                    <span>{item.note}</span>
                    {item.prepTime && (
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#7D2634]">
                        <Clock className="h-3 w-3" />
                        {item.prepTime}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-xl font-semibold text-[#211913]">
                      {item.name}
                    </h2>
                    <span className="font-mono text-lg font-semibold tabular-nums text-[#7D2634] shrink-0">
                      {item.price}€
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#5E4F43]">
                    {item.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Bottom Callout to Book Table */}
        <section className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#211913]/12 bg-[#EFE6D5] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <UtensilsCrossed className="mt-1 h-6 w-6 shrink-0 text-[#7D2634]" />
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#211913]">
                Envie de dîner ou de partager une planche ce soir ?
              </h3>
              <p className="mt-1 text-sm text-[#5E4F43]">
                Réservez votre table en salle karaoké (40 places) ou en terrasse (10 places) sans
                prépaiement.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onJumpToReserve}
            className="rounded-lg bg-[#7D2634] px-5 py-3 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Réserver une table maintenant
          </button>
        </section>
      </div>
    </main>
  );
};
