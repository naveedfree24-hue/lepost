import React from 'react';
import { MapPin, Phone } from 'lucide-react';

interface FooterProps {
  onOpenPos: () => void;
  onOpenMenu: () => void;
  onOpenReviews: () => void;
  onJumpToSection: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPos,
  onOpenMenu,
  onOpenReviews,
  onJumpToSection,
}) => {
  return (
    <footer className="bg-[#EFE6D5] py-14 text-sm text-[#5E4F43]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-[#211913]/12 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold text-[#211913]">Le Post</p>
            <p className="mt-3 max-w-sm leading-relaxed">
              Restaurant karaoké, bar et brasserie maison à Paris 15e. Une salle conviviale de 40
              places pour dîner et chanter ensemble (sans box fermée) + 10 places en terrasse d’été.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="font-medium text-[#211913]">Adresse &amp; Horaires</p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7D2634]" />
              <span>24 Rue de Vouillé, 75015 Paris · Métro Convention / Plaisance</span>
            </p>
            <p className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <Phone className="h-4 w-4 shrink-0 text-[#7D2634]" />
              <span>01 45 58 00 15</span>
            </p>
            <p className="text-xs">
              Mar–Jeu : 12h00 – 00h30 · Ven–Sam : 12h00 – 02h00 · Dim : 12h00 – 23h00
            </p>
          </div>

          <div className="md:col-span-3 space-y-2">
            <p className="font-medium text-[#211913]">Navigation</p>
            <ul className="space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('reserver')}
                  className="hover:text-[#7D2634] cursor-pointer"
                >
                  Réserver une table en salle (40 p.)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenMenu}
                  className="font-medium text-[#7D2634] hover:underline cursor-pointer"
                >
                  La Carte : Tartines, Croques &amp; Petits Plats
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('galerie')}
                  className="hover:text-[#7D2634] cursor-pointer"
                >
                  Galerie &amp; Vidéo du restaurant
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenReviews}
                  className="font-medium text-[#7D2634] hover:underline cursor-pointer"
                >
                  Avis clients &amp; Laisser un avis
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('acces')}
                  className="hover:text-[#7D2634] cursor-pointer"
                >
                  Accès &amp; Plan Google Maps
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('privatisation')}
                  className="hover:text-[#7D2634] cursor-pointer"
                >
                  Privatisation Groupes (40–50 pers.)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPos}
                  className="font-medium text-[#7D2634] hover:underline cursor-pointer"
                >
                  Accès Caisse POS (Anil)
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} Le Post · Restaurant Karaoké &amp; Brasserie Paris 15e</p>
          <p>L’abus d’alcool est dangereux pour la santé, à consommer avec modération.</p>
        </div>
      </div>
    </footer>
  );
};
