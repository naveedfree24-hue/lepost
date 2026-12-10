import { useCallback, useEffect, useState } from 'react';
import { EventsAndGallerySection } from './components/EventsAndGallerySection';
import { Footer } from './components/Footer';
import { HeroVideoStage } from './components/HeroVideoStage';
import { LocationMapSection } from './components/LocationMapSection';
import { MenuAndHostSection } from './components/MenuAndHostSection';
import { Navbar } from './components/Navbar';
import { PackagesAndBoxSection } from './components/PackagesAndBoxSection';
import { PosBackOfficeView } from './components/PosBackOfficeView';
import { PrivatisationSection } from './components/PrivatisationSection';
import type {
  AppStatePayload,
  PackageId,
  PosSession,
  QuoteRequest,
  Reservation,
  SpaceType,
  VenueEvent,
} from './types';

export default function App() {
  const [activeView, setActiveView] = useState<'public' | 'pos'>('public');
  const [selectedPackage, setSelectedPackage] = useState<PackageId>('afterwork');
  const [selectedSpace, setSelectedSpace] = useState<SpaceType>('salle_karaoke');
  const [posSyncTick, setPosSyncTick] = useState(0);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [posSessions, setPosSessions] = useState<PosSession[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [events, setEvents] = useState<VenueEvent[]>([]);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) return;
      const data: AppStatePayload = await res.json();
      setReservations(data.reservations || []);
      setPosSessions(data.posSessions || []);
      setQuotes(data.quotes || []);
      setEvents(data.events || []);
    } catch {
      // Fail gracefully if offline
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectPackage = (pkgId: PackageId, space: SpaceType) => {
    setSelectedPackage(pkgId);
    setSelectedSpace(space);
    jumpToSection('reserver');
  };

  const handleReservationCreated = (res: Reservation) => {
    setReservations((prev) => [res, ...prev]);
    setPosSyncTick((t) => t + 1);
  };

  const handleEventUpdated = (updated: VenueEvent) => {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleQuoteCreated = (quote: QuoteRequest) => {
    setQuotes((prev) => [quote, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#F7F1E5] text-[#211913]">
      <Navbar
        activeView={activeView}
        onSelectView={setActiveView}
        onJumpToSection={jumpToSection}
      />

      {activeView === 'pos' ? (
        <PosBackOfficeView
          sessions={posSessions}
          reservations={reservations}
          quotes={quotes}
          onRefreshState={fetchState}
          onPosChanged={() => setPosSyncTick((t) => t + 1)}
          onBackToSite={() => {
            setActiveView('public');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
        <main>
          <HeroVideoStage
            selectedPackage={selectedPackage}
            selectedSpace={selectedSpace}
            onChangePackage={(pkg, space) => {
              setSelectedPackage(pkg);
              setSelectedSpace(space);
            }}
            onReservationCreated={handleReservationCreated}
            externalPosSyncTick={posSyncTick}
          />
          <PackagesAndBoxSection onSelectPackage={handleSelectPackage} />
          <MenuAndHostSection />
          <EventsAndGallerySection events={events} onEventUpdated={handleEventUpdated} />
          <PrivatisationSection onQuoteCreated={handleQuoteCreated} />
          <LocationMapSection />
        </main>
      )}

      <Footer
        onOpenPos={() => {
          setActiveView('pos');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToSection={(id) => {
          if (activeView !== 'public') {
            setActiveView('public');
            setTimeout(() => jumpToSection(id), 60);
          } else {
            jumpToSection(id);
          }
        }}
      />
    </div>
  );
}
