import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Calendar,
  CheckCircle2,
  Clock,
  Mic2,
  Pause,
  Play,
  Sun,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PACKAGE_OFFERS, REEL_SCENES, VENUE_IMAGES } from '../data/venueData';
import type { PackageId, Reservation, SlotAvailability, SpaceType } from '../types';
import { PolishedImage } from './PolishedImage';

interface HeroVideoStageProps {
  selectedPackage: PackageId;
  selectedSpace: SpaceType;
  onChangePackage: (pkg: PackageId, space: SpaceType) => void;
  onReservationCreated: (res: Reservation) => void;
  externalPosSyncTick: number;
}

function getTodayString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const HeroVideoStage: React.FC<HeroVideoStageProps> = ({
  selectedPackage,
  selectedSpace,
  onChangePackage,
  onReservationCreated,
  externalPosSyncTick,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFeed, setVideoFeed] = useState<'ambiance' | 'tour' | 'diaporama'>('ambiance');
  const [isPlaying, setIsPlaying] = useState(true);
  const [tourMuted, setTourMuted] = useState(true);
  const [elapsedMs, setElapsedMs] = useState(0);

  // Booking state
  const [date, setDate] = useState(getTodayString());
  const [guests, setGuests] = useState(6);
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [chosenSlot, setChosenSlot] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);

  useEffect(() => {
    if (videoFeed !== 'diaporama' || !isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedMs((prev) => (prev + 100) % 15000);
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying, videoFeed]);

  useEffect(() => {
    if (videoFeed === 'diaporama' || !videoRef.current) return;
    if (isPlaying) {
      videoRef.current.play().catch(() => {
        // Browser autoplay policy guard
      });
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying, videoFeed]);

  const activeSceneIndex = Math.floor(elapsedMs / 5000) % REEL_SCENES.length;
  const currentScene = REEL_SCENES[activeSceneIndex];
  const progressPercent = (elapsedMs / 15000) * 100;

  useEffect(() => {
    if (selectedSpace === 'terrasse_ete' && guests > 10) {
      setGuests(6);
    }
  }, [selectedSpace, guests]);

  useEffect(() => {
    let cancelled = false;
    setLoadingSlots(true);
    fetch(`/api/availability?date=${encodeURIComponent(date)}&space=${encodeURIComponent(selectedSpace)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.slots)) {
          setSlots(data.slots);
          if (chosenSlot) {
            const match = data.slots.find((s: SlotAvailability) => s.timeSlot === chosenSlot);
            if (!match || !match.available) {
              setChosenSlot(null);
            }
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSlots([
            { timeSlot: '18:00', available: true },
            { timeSlot: '19:30', available: true },
            { timeSlot: '21:00', available: true },
            { timeSlot: '22:30', available: true },
            { timeSlot: '00:00', available: true },
          ]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date, selectedSpace, externalPosSyncTick]);

  const activePkgObj = PACKAGE_OFFERS.find((p) => p.id === selectedPackage);
  const estimatedPrice = (activePkgObj?.pricePerPerson ?? 19) * guests;

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!chosenSlot) {
      setErrorMsg('Sélectionnez d’abord un créneau horaire disponible.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('Merci d’indiquer votre prénom/nom et votre numéro de téléphone.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          date,
          timeSlot: chosenSlot,
          guests,
          spaceType: selectedSpace,
          packageId: selectedPackage,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setErrorMsg(payload.error || 'Impossible de finaliser la réservation.');
        return;
      }
      setConfirmedReservation(payload.reservation);
      if (Array.isArray(payload.availability)) {
        setSlots(payload.availability);
      }
      setChosenSlot(null);
      onReservationCreated(payload.reservation);
    } catch {
      setErrorMsg('Erreur de connexion au serveur de réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToBooking = () => {
    const el = document.getElementById('reserver');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const guestChoices =
    selectedSpace === 'terrasse_ete'
      ? [2, 3, 4, 5, 6, 8, 10]
      : [2, 4, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40];

  return (
    <>
      {/* Band 1: First-Plane Unobstructed Bright Video Stage */}
      <section id="top" className="border-b border-[#211913]/12 bg-[#F7F1E5] pt-6 pb-12 lg:pt-8 lg:pb-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Compact Editorial Header Above Video (Zero obstruction over the video!) */}
          <div className="flex flex-col justify-between gap-4 pb-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-wide text-[#7D2634]">
                Restaurant Karaoké Paris 15e · 24 Rue de Vouillé · 40 places en salle &amp; 10 en terrasse
              </p>
              <h1
                className="mt-2 font-display font-semibold tracking-tight text-[#211913] leading-[1.08]"
                style={{ fontSize: 'clamp(1.95rem, 3.4vw, 3.1rem)', textWrap: 'balance' }}
              >
                Où manger, partager des tapas et chanter au karaoké à Paris 15e.
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="inline-flex items-center gap-1 rounded-xl border border-[#211913]/12 bg-[#FBF8F1] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setVideoFeed('ambiance');
                    setIsPlaying(true);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    videoFeed === 'ambiance'
                      ? 'bg-[#7D2634] text-[#FAF6EE]'
                      : 'text-[#5E4F43] hover:text-[#211913]'
                  }`}
                >
                  Ambiance &amp; Comptoir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVideoFeed('tour');
                    setIsPlaying(true);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    videoFeed === 'tour'
                      ? 'bg-[#7D2634] text-[#FAF6EE]'
                      : 'text-[#5E4F43] hover:text-[#211913]'
                  }`}
                >
                  Visite réelle
                </button>
                <button
                  type="button"
                  onClick={() => setVideoFeed('diaporama')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    videoFeed === 'diaporama'
                      ? 'bg-[#7D2634] text-[#FAF6EE]'
                      : 'text-[#5E4F43] hover:text-[#211913]'
                  }`}
                >
                  Photos
                </button>
              </div>

              <button
                type="button"
                onClick={scrollToBooking}
                className="inline-flex items-center gap-2 rounded-lg bg-[#7D2634] px-4 py-2.5 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Réserver une table</span>
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* PURE BRIGHT FIRST-PLANE VIDEO STAGE (ZERO CARD OR HEAVY SCRIM OVERLAY!) */}
          <div className="relative overflow-hidden rounded-2xl border border-[#211913]/15 bg-[#EFE6D5] shadow-xl">
            <div className="relative aspect-[16/9] max-h-[70vh] w-full overflow-hidden bg-[#211913]">
              {videoFeed === 'ambiance' ? (
                <video
                  key="hero-ambiance"
                  ref={videoRef}
                  src={VENUE_IMAGES.livingAmbianceVideo}
                  poster={VENUE_IMAGES.barCounterPeopleLiving}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="h-full w-full object-cover object-center brightness-[1.08] contrast-[1.04] saturate-[1.08]"
                />
              ) : videoFeed === 'tour' ? (
                <div className="flex h-full w-full items-center justify-center bg-[#EFE6D5]">
                  <video
                    key="hero-tour"
                    ref={videoRef}
                    src={VENUE_IMAGES.realTourVideo}
                    poster={VENUE_IMAGES.barCounterPeopleLiving}
                    autoPlay
                    loop
                    muted={tourMuted}
                    playsInline
                    preload="auto"
                    className="h-full w-auto max-w-full object-contain brightness-[1.12] contrast-[1.05]"
                  />
                </div>
              ) : (
                REEL_SCENES.map((scene, idx) => (
                  <div
                    key={scene.id}
                    className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                      idx === activeSceneIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <PolishedImage
                      src={scene.image}
                      alt={scene.title}
                      polish={false}
                      className={`h-full w-full object-cover object-center brightness-[1.04] ${
                        isPlaying ? 'animate-ken-burns' : ''
                      }`}
                    />
                  </div>
                ))
              )}

              {/* Subtle bottom-edge controls only — leaves 95% of bright video completely unobstructed */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1A130F]/55 via-[#1A130F]/15 to-transparent" />

              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#FAF6EE] drop-shadow-sm sm:text-sm">
                  {videoFeed === 'ambiance'
                    ? 'Comptoir animé, tapas maison, grande salle karaoké & coin échecs · 24 Rue de Vouillé'
                    : videoFeed === 'tour'
                    ? 'Visite vidéo réelle éclaircie du comptoir et de la salle'
                    : currentScene.caption}
                </p>

                <div className="flex items-center gap-2">
                  {videoFeed === 'tour' && (
                    <button
                      type="button"
                      onClick={() => setTourMuted((m) => !m)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FAF6EE]/35 bg-[#211913]/75 px-3 text-xs font-medium text-[#FAF6EE] backdrop-blur-sm hover:border-[#F3CA7A] cursor-pointer"
                    >
                      {tourMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      <span>{tourMuted ? 'Son coupé' : 'Son actif'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Mettre en pause' : 'Lire la vidéo'}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FAF6EE]/35 bg-[#211913]/75 px-3 text-xs font-medium text-[#FAF6EE] backdrop-blur-sm hover:border-[#F3CA7A] cursor-pointer"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Lire'}</span>
                  </button>
                </div>
              </div>
            </div>

            {videoFeed === 'diaporama' && (
              <div className="flex items-center gap-3 border-t border-[#211913]/10 bg-[#FBF8F1] px-4 py-2.5">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#EFE6D5]">
                  <div
                    className="h-full bg-[#7D2634] transition-[width] duration-100 ease-linear"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  {REEL_SCENES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setElapsedMs(idx * 5000)}
                      className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        idx === activeSceneIndex
                          ? 'bg-[#7D2634] text-[#FAF6EE]'
                          : 'text-[#5E4F43] hover:text-[#211913]'
                      }`}
                    >
                      0{idx + 1}. {idx === 0 ? 'Comptoir' : idx === 1 ? 'La Salle' : 'Échecs & Terrasse'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Full-Width Key Strip Below First-Plane Video */}
          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#211913]/12 pt-7 sm:grid-cols-4">
            <div>
              <p className="font-mono text-xl font-semibold tabular-nums text-[#7D2634]">40 places</p>
              <p className="mt-1 text-sm text-[#5E4F43]">En salle principale · Dîner &amp; Karaoké</p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold tabular-nums text-[#7D2634]">+10 places</p>
              <p className="mt-1 text-sm text-[#5E4F43]">Terrasse d’été au 24 Rue de Vouillé</p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold tabular-nums text-[#7D2634]">Tapas &amp; Bar</p>
              <p className="mt-1 text-sm text-[#5E4F43]">Croquettes, planches &amp; cuisine maison</p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold tabular-nums text-[#7D2634]">Jeu d’échecs</p>
              <p className="mt-1 text-sm text-[#5E4F43]">Table dédiée côté verrière &amp; micro ouvert</p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Reservation Section Below Video (Never Hiding the Video!) */}
      <section id="reserver" className="border-b border-[#211913]/12 bg-[#EFE6D5] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Left Column: Real Counter Guests + Chess Table Visual Showcase */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-[#7D2634]">
                  Réserver sans prépaiement · Paris 15e
                </p>
                <h2
                  className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#211913]"
                  style={{ textWrap: 'balance' }}
                >
                  Bloquez votre table en salle (40 p.) ou en terrasse d’été (10 p.).
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5E4F43]">
                  Pas de box fermée chez Le Post : toute la tablée dîne, partage des tapas devant le
                  comptoir d’Anil ou autour de la table d’échecs, et chante ensemble en salle.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#FBF8F1]">
                  <img
                    src={VENUE_IMAGES.barCounterPeopleLiving}
                    alt="Convives devant le comptoir de Le Post au 24 Rue de Vouillé avec tapas et pressions Gallia et Ypra"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover brightness-[1.03]"
                  />
                  <div className="px-4 py-3">
                    <p className="font-display text-sm font-semibold text-[#211913]">
                      Devant le comptoir · Tapas &amp; Pression
                    </p>
                    <p className="mt-0.5 text-xs text-[#5E4F43]">
                      Photo du bar réel avec planches de croquettes, patatas bravas et cocktails
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#FBF8F1]">
                  <img
                    src={VENUE_IMAGES.chessTableValuable}
                    alt="Table avec jeu d'échecs chez Le Post au 24 Rue de Vouillé, Paris 15e"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="px-4 py-3">
                    <p className="font-display text-sm font-semibold text-[#211913]">
                      La Table d’Échecs côté verrière
                    </p>
                    <p className="mt-0.5 text-xs text-[#5E4F43]">
                      Échiquier bois en libre accès pour un espresso ou l’apéritif avant la soirée
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Champagne Booking Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#211913]/15 bg-[#FBF8F1] p-6 text-[#211913] shadow-lg lg:col-span-7 sm:p-8">
              {confirmedReservation ? (
                <div className="flex h-full flex-col justify-between space-y-6 py-2">
                  <div>
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#7D2634]">
                      <CheckCircle2 className="h-5 w-5" />
                      <span>Table confirmée &amp; synchronisée en caisse</span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-[#211913]">
                      À très vite chez Anil, {confirmedReservation.customerName} !
                    </h3>
                    <p className="mt-2 text-sm text-[#5E4F43]">
                      Votre table est réservée au 24 Rue de Vouillé. Aucun prépaiement requis : vous
                      réglez vos consommations et plats sur place.
                    </p>

                    <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[#211913]/12 py-5 text-sm">
                      <div>
                        <dt className="text-xs text-[#5E4F43]">Espace</dt>
                        <dd className="mt-1 font-medium text-[#211913]">
                          {confirmedReservation.spaceType === 'terrasse_ete'
                            ? 'Terrasse d’Été (10 places)'
                            : 'Salle Principale · Dîner & Karaoké (40 places)'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#5E4F43]">Date &amp; Heure</dt>
                        <dd className="mt-1 font-mono font-medium tabular-nums text-[#211913]">
                          {confirmedReservation.date} · {confirmedReservation.timeSlot}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#5E4F43]">Formule</dt>
                        <dd className="mt-1 font-medium text-[#211913]">
                          {confirmedReservation.packageTitle}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#5E4F43]">Groupe &amp; Budget estimé</dt>
                        <dd className="mt-1 font-mono font-medium tabular-nums text-[#7D2634]">
                          {confirmedReservation.guests} pers. · {confirmedReservation.estimatedTotal}€
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#5E4F43]">
                      Réf. {confirmedReservation.id.toUpperCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmedReservation(null)}
                      className="rounded-lg border border-[#211913]/20 px-4 py-2 text-sm font-medium text-[#211913] transition-colors hover:border-[#7D2634] hover:text-[#7D2634] cursor-pointer"
                    >
                      Faire une autre réservation
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirmBooking} className="space-y-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#211913]/12 pb-4">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#211913]">
                        Réserver votre table en 2 clics
                      </h3>
                      <p className="mt-0.5 text-xs text-[#5E4F43]">
                        Salle karaoké conviviale (40 places) ou Terrasse d’été (10 places)
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#7D2634]">
                      Est. {estimatedPrice}€
                    </span>
                  </div>

                  {/* Space selector */}
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFE6D5] p-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChangePackage(
                          selectedPackage === 'terrasse_ete' ? 'afterwork' : selectedPackage,
                          'salle_karaoke'
                        )
                      }
                      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        selectedSpace === 'salle_karaoke'
                          ? 'bg-[#7D2634] text-[#FAF6EE] shadow-sm'
                          : 'text-[#5E4F43] hover:text-[#211913]'
                      }`}
                    >
                      <Mic2 className="h-4 w-4 shrink-0" />
                      <span>Salle Karaoké (40 p.)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangePackage('terrasse_ete', 'terrasse_ete')}
                      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        selectedSpace === 'terrasse_ete'
                          ? 'bg-[#7D2634] text-[#FAF6EE] shadow-sm'
                          : 'text-[#5E4F43] hover:text-[#211913]'
                      }`}
                    >
                      <Sun className="h-4 w-4 shrink-0" />
                      <span>Terrasse Été (10 p.)</span>
                    </button>
                  </div>

                  {/* Date, Guests & Package Row */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="block">
                      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#5E4F43]">
                        <Calendar className="h-3.5 w-3.5 text-[#7D2634]" />
                        Date
                      </span>
                      <input
                        type="date"
                        value={date}
                        min={getTodayString()}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2 text-sm text-[#211913] focus:border-[#7D2634] focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#5E4F43]">
                        <Users className="h-3.5 w-3.5 text-[#7D2634]" />
                        Convives
                      </span>
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2 text-sm text-[#211913] focus:border-[#7D2634] focus:outline-none"
                      >
                        {guestChoices.map((n) => (
                          <option key={n} value={n}>
                            {n} personnes
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-xs font-medium text-[#5E4F43]">
                        Formule
                      </span>
                      <select
                        value={selectedPackage}
                        onChange={(e) => {
                          const val = e.target.value as PackageId;
                          onChangePackage(val, val === 'terrasse_ete' ? 'terrasse_ete' : 'salle_karaoke');
                        }}
                        className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2 text-sm text-[#211913] focus:border-[#7D2634] focus:outline-none"
                      >
                        <option value="afterwork">Afterwork Tapas · 19€/p</option>
                        <option value="diner_karaoke">Dîner &amp; Scène · 29€/p</option>
                        <option value="anniversaire">Anniversaire · 35€/p</option>
                        <option value="terrasse_ete">Terrasse Tapas · dès 15€</option>
                      </select>
                    </label>
                  </div>

                  {/* Live Available Time Slots */}
                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-[#5E4F43]">
                        <Clock className="h-3.5 w-3.5 text-[#7D2634]" />
                        1. Choisissez votre créneau
                      </span>
                      {loadingSlots && <span className="text-[#5E4F43]">Mise à jour…</span>}
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {slots.map((slot) => {
                        const isSelected = chosenSlot === slot.timeSlot;
                        return (
                          <button
                            key={slot.timeSlot}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setChosenSlot(slot.timeSlot)}
                            className={`flex flex-col items-center justify-center rounded-lg border px-2 py-2 text-center transition-colors ${
                              !slot.available
                                ? 'cursor-not-allowed border-[#211913]/8 bg-[#EFE6D5]/60 text-[#5E4F43]/40 line-through'
                                : isSelected
                                ? 'cursor-pointer border-[#7D2634] bg-[#7D2634] text-[#FAF6EE]'
                                : 'cursor-pointer border-[#211913]/15 bg-[#F7F1E5] text-[#211913] hover:border-[#7D2634]'
                            }`}
                          >
                            <span className="font-mono text-sm font-semibold tabular-nums">
                              {slot.timeSlot}
                            </span>
                            <span
                              className={`text-[11px] ${
                                isSelected ? 'text-[#FAF6EE]/85' : 'text-[#5E4F43]'
                              }`}
                            >
                              {slot.available ? slot.reason || 'Libre' : 'Complet'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Guest Details */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Votre nom (ex. Camille)"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Téléphone (06 …)"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                    />
                  </div>

                  <input
                    type="email"
                    placeholder="Email pour confirmation (optionnel)"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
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
                    {submitting
                      ? 'Confirmation en cours…'
                      : chosenSlot
                      ? `2. Confirmer ma table à ${chosenSlot}`
                      : '2. Confirmer le créneau sélectionné'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
