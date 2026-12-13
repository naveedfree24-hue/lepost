import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  activeView: 'public' | 'menu' | 'reviews' | 'pos';
  onSelectView: (view: 'public' | 'menu' | 'reviews' | 'pos') => void;
  onJumpToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onSelectView,
  onJumpToSection,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (
    target: string,
    targetView: 'public' | 'menu' | 'reviews' | 'pos' = 'public'
  ) => {
    setMobileOpen(false);
    if (targetView !== 'public') {
      onSelectView(targetView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (activeView !== 'public') {
      onSelectView('public');
      setTimeout(() => onJumpToSection(target), 60);
    } else {
      onJumpToSection(target);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#211913]/12 bg-[#FBF8F1]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleLink('top')}
          className="font-display text-2xl font-semibold tracking-tight text-[#211913] transition-colors hover:text-[#7D2634] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D2634]"
        >
          Le Post
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5E4F43]"
        >
          <button
            type="button"
            onClick={() => handleLink('formules')}
            className="hover:text-[#211913] hover:underline underline-offset-4 decoration-[#7D2634] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            La Salle &amp; Formules
          </button>
          <button
            type="button"
            onClick={() => handleLink('menu', 'menu')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4 decoration-[#7D2634] ${
              activeView === 'menu' ? 'text-[#7D2634] font-semibold' : 'hover:text-[#211913]'
            }`}
          >
            La Carte &amp; Menu
          </button>
          <button
            type="button"
            onClick={() => handleLink('galerie')}
            className="hover:text-[#211913] hover:underline underline-offset-4 decoration-[#7D2634] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Galerie
          </button>
          <button
            type="button"
            onClick={() => handleLink('reviews', 'reviews')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4 decoration-[#7D2634] ${
              activeView === 'reviews' ? 'text-[#7D2634] font-semibold' : 'hover:text-[#211913]'
            }`}
          >
            Avis clients
          </button>
          <button
            type="button"
            onClick={() => handleLink('pos', 'pos')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4 decoration-[#7D2634] ${
              activeView === 'pos' ? 'text-[#7D2634] font-semibold' : 'hover:text-[#211913]'
            }`}
          >
            Caisse POS
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('reserver')}
            className="rounded-lg bg-[#7D2634] px-4 py-2 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D2634]"
          >
            Réserver une table
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#211913]/15 text-[#211913] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#211913]/10 bg-[#F7F1E5] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleLink('formules')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#211913] hover:bg-[#EFE6D5]"
            >
              Salle 40 pers. &amp; Formules
            </button>
            <button
              type="button"
              onClick={() => handleLink('menu', 'menu')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#7D2634] hover:bg-[#EFE6D5]"
            >
              La Carte &amp; Menu (Tartines, Croques, Tapas)
            </button>
            <button
              type="button"
              onClick={() => handleLink('galerie')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#211913] hover:bg-[#EFE6D5]"
            >
              Galerie &amp; Vidéo
            </button>
            <button
              type="button"
              onClick={() => handleLink('reviews', 'reviews')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#7D2634] hover:bg-[#EFE6D5]"
            >
              Avis clients (14+) &amp; Laisser un avis
            </button>
            <button
              type="button"
              onClick={() => handleLink('acces')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#211913] hover:bg-[#EFE6D5]"
            >
              Accès · 24 Rue de Vouillé
            </button>
            <button
              type="button"
              onClick={() => handleLink('pos', 'pos')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#7D2634] hover:bg-[#EFE6D5]"
            >
              Caisse POS &amp; Synchronisation
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
