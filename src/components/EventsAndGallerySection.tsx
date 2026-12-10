import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Download,
  Film,
  Music2,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { VENUE_GALLERY_PHOTOS, VENUE_IMAGES } from '../data/venueData';
import type { VenueEvent } from '../types';
import { polishPhotoToDataUrl, type PolishPreset } from '../utils/polishPhoto';
import { PolishedImage } from './PolishedImage';

interface EventsAndGallerySectionProps {
  events: VenueEvent[];
  onEventUpdated: (evt: VenueEvent) => void;
}

type EventCategory = 'all' | VenueEvent['category'];

const PRESET_OPTIONS: { id: PolishPreset; label: string }[] = [
  { id: 'bistro', label: 'Bistro Chaleureux' },
  { id: 'espresso', label: 'Comptoir Espresso' },
  { id: 'daylight', label: 'Lumière Claire' },
  { id: 'original', label: 'Original Brut' },
];

export const EventsAndGallerySection: React.FC<EventsAndGallerySectionProps> = ({
  events,
  onEventUpdated,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<EventCategory>('all');
  const [rsvpedIds, setRsvpedIds] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const [mediaMode, setMediaMode] = useState<'photos' | 'video'>('photos');
  const [selectedPhoto, setSelectedPhoto] = useState<number>(0);
  const [tourMuted, setTourMuted] = useState(true);

  const [studioOpen, setStudioOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<PolishPreset>('bistro');
  const [splitPercent, setSplitPercent] = useState(55);
  const [studioPolishedUrl, setStudioPolishedUrl] = useState<string>('');
  const [downloading, setDownloading] = useState(false);

  const currentPhoto = VENUE_GALLERY_PHOTOS[selectedPhoto];

  useEffect(() => {
    if (!studioOpen || !currentPhoto) return;
    if (activePreset === 'original') {
      setStudioPolishedUrl(currentPhoto.originalRawSrc ?? currentPhoto.src);
      return;
    }
    if (currentPhoto.originalRawSrc && activePreset === 'bistro') {
      setStudioPolishedUrl(currentPhoto.src);
      return;
    }
    let cancelled = false;
    polishPhotoToDataUrl(currentPhoto.src, {
      preset: activePreset,
      maxDimension: 1800,
    }).then((url) => {
      if (!cancelled) setStudioPolishedUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [studioOpen, currentPhoto, activePreset]);

  const openStudioForPhoto = (idx: number) => {
    const item = VENUE_GALLERY_PHOTOS[idx];
    setSelectedPhoto(idx);
    setActivePreset(item.defaultPreset ?? 'bistro');
    setSplitPercent(55);
    setStudioPolishedUrl(item.src);
    setStudioOpen(true);
  };

  const handleDownloadPolished = async () => {
    if (!currentPhoto) return;
    setDownloading(true);
    try {
      const url =
        currentPhoto.originalRawSrc && (activePreset === 'bistro' || activePreset === 'original')
          ? currentPhoto.src
          : await polishPhotoToDataUrl(currentPhoto.src, {
              preset: activePreset === 'original' ? 'bistro' : activePreset,
              maxDimension: 2048,
            });
      const a = document.createElement('a');
      a.href = url;
      a.download = `le-post-${currentPhoto.id}-retouche.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  const filteredEvents =
    categoryFilter === 'all' ? events : events.filter((e) => e.category === categoryFilter);

  const handleRsvp = async (eventId: string) => {
    if (rsvpedIds[eventId]) return;
    setBusyId(eventId);
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(eventId)}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guests: 2 }),
      });
      if (res.ok) {
        const data = await res.json();
        onEventUpdated(data.event);
        setRsvpedIds((prev) => ({ ...prev, [eventId]: true }));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section id="soirees" className="border-b border-[#211913]/12 bg-[#F7F1E5] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Dynamic Agenda */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#211913]/12 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#7D2634]">
              04. Soirées &amp; Karaoké en Salle · Agenda Paris 15e
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#211913] sm:text-4xl">
              Chaque soir, on dîne et on chante ensemble dans la grande salle
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#211913]/10 bg-[#FBF8F1] p-1">
            {(
              [
                ['all', 'Toute la semaine'],
                ['blind_test', 'Mardi · Blind Test'],
                ['annees_80_90', 'Mercredi · 80/90'],
                ['karaoke_battle', 'Jeudi · Karaoké'],
                ['nocturne', 'Week-end'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key)}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  categoryFilter === key
                    ? 'bg-[#7D2634] text-[#FAF6EE]'
                    : 'text-[#5E4F43] hover:text-[#211913]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredEvents.map((evt) => {
            const isJoined = Boolean(rsvpedIds[evt.id]);
            return (
              <article
                key={evt.id}
                className="flex flex-col justify-between rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E4F43]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#7D2634]">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {evt.dateLabel}
                    </span>
                    <span className="font-mono tabular-nums">
                      {evt.timeRange} · {evt.spotsLeft} places restantes
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-semibold text-[#211913]">
                    {evt.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5E4F43]">
                    {evt.description}
                  </p>

                  <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#211913]">
                    <Sparkles className="h-3.5 w-3.5 text-[#B8822A]" />
                    <span>{evt.perk}</span>
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#211913]/10 pt-5">
                  <span className="font-mono text-xs tabular-nums text-[#5E4F43]">
                    {evt.rsvpCount} convives inscrits
                  </span>

                  <button
                    type="button"
                    disabled={isJoined || evt.spotsLeft === 0 || busyId === evt.id}
                    onClick={() => handleRsvp(evt.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                      isJoined
                        ? 'border border-[#7D2634]/40 bg-[#7D2634]/10 text-[#7D2634] cursor-default'
                        : evt.spotsLeft === 0
                        ? 'bg-[#EFE6D5] text-[#5E4F43] cursor-not-allowed'
                        : 'bg-[#7D2634] text-[#FAF6EE] hover:bg-[#641D29] cursor-pointer'
                    }`}
                  >
                    {isJoined ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Table bloquée (2 pers.)</span>
                      </>
                    ) : evt.spotsLeft === 0 ? (
                      <span>Complet</span>
                    ) : (
                      <>
                        <Music2 className="h-4 w-4" />
                        <span>{busyId === evt.id ? 'Inscription…' : 'Bloquer une table'}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Living Gallery & Fixed Polished Videos */}
        <div id="galerie" className="mt-16 border-t border-[#211913]/12 pt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">
                Galerie vivante &amp; Vidéos retouchées · 24 Rue de Vouillé
              </p>
              <h3 className="mt-2 font-display text-3xl font-semibold text-[#211913]">
                Tapas au comptoir, salle animée, terrasse d’été &amp; visite vidéo
              </h3>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-[#211913]/10 bg-[#FBF8F1] p-1">
              <button
                type="button"
                onClick={() => setMediaMode('photos')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  mediaMode === 'photos'
                    ? 'bg-[#7D2634] text-[#FAF6EE]'
                    : 'text-[#5E4F43] hover:text-[#211913]'
                }`}
              >
                Photos ({VENUE_GALLERY_PHOTOS.length})
              </button>
              <button
                type="button"
                onClick={() => setMediaMode('video')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  mediaMode === 'video'
                    ? 'bg-[#7D2634] text-[#FAF6EE]'
                    : 'text-[#5E4F43] hover:text-[#211913]'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                <span>Vidéos du lieu (2)</span>
              </button>
            </div>
          </div>

          {mediaMode === 'video' ? (
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* 16:9 Living Ambiance Video */}
              <div className="overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] lg:col-span-8">
                <video
                  src={VENUE_IMAGES.livingAmbianceVideo}
                  poster={VENUE_IMAGES.barCounterPeopleLiving}
                  controls
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="aspect-[16/9] w-full bg-[#211913] object-cover brightness-[1.08] contrast-[1.04] saturate-[1.06]"
                />
                <div className="border-t border-[#211913]/10 px-5 py-4">
                  <p className="font-display text-lg font-semibold text-[#211913]">
                    Ambiance vivante · Comptoir animé, salle 40 places, échecs &amp; terrasse
                  </p>
                  <p className="mt-1 text-xs text-[#5E4F43]">
                    Montage animé HD éclairci et encodé en H.264 fluide.
                  </p>
                </div>
              </div>

              {/* 9:16 Real Bar Walkthrough Video (Brightened & Fast-Start) */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] lg:col-span-4">
                <div className="relative flex-1 bg-[#211913]">
                  <video
                    src={VENUE_IMAGES.realTourVideo}
                    poster={VENUE_IMAGES.barCounterPeopleLiving}
                    controls
                    autoPlay
                    loop
                    muted={tourMuted}
                    playsInline
                    preload="auto"
                    className="mx-auto aspect-[9/16] max-h-[420px] w-full object-contain brightness-[1.10] contrast-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[#211913]/10 px-4 py-3.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#211913]">Visite réelle du comptoir</p>
                    <p className="text-[#5E4F43]">Vidéo originale éclaircie</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTourMuted((m) => !m)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-1.5 font-medium text-[#211913] hover:border-[#7D2634] cursor-pointer"
                  >
                    {tourMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    <span>{tourMuted ? 'Son coupé' : 'Son actif'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Large Featured Frame */}
              <div className="relative overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] lg:col-span-8">
                <PolishedImage
                  src={currentPhoto.src}
                  alt={currentPhoto.title}
                  polish={
                    currentPhoto.needsCanvasPolish
                      ? { preset: currentPhoto.defaultPreset ?? 'bistro', maxDimension: 1600 }
                      : false
                  }
                  className="aspect-[16/10] w-full object-cover brightness-[1.04]"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#1A130F]/88 via-[#1A130F]/35 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute right-5 bottom-5 left-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#F3CA7A]">{currentPhoto.meta}</p>
                    <p className="mt-1 font-display text-2xl font-semibold text-[#FAF6EE]">
                      {currentPhoto.title}
                    </p>
                    <p className="mt-1 text-xs text-[#EFE6D5]">{currentPhoto.caption}</p>
                  </div>

                  {(currentPhoto.originalRawSrc || currentPhoto.needsCanvasPolish) && (
                    <button
                      type="button"
                      onClick={() => openStudioForPhoto(selectedPhoto)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#FAF6EE]/30 bg-[#211913]/85 px-3.5 py-2 text-xs font-semibold text-[#FAF6EE] backdrop-blur-sm transition-colors hover:border-[#F3CA7A] hover:text-[#F3CA7A] whitespace-nowrap cursor-pointer"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#F3CA7A]" />
                      <span>Comparer Avant / Après</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Selector Thumbnails */}
              <div className="grid grid-cols-2 gap-3 lg:col-span-4">
                {VENUE_GALLERY_PHOTOS.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedPhoto(idx)}
                    className={`group relative overflow-hidden rounded-xl border text-left transition-colors cursor-pointer ${
                      idx === selectedPhoto
                        ? 'border-[#7D2634] ring-2 ring-[#7D2634]/25'
                        : 'border-[#211913]/12 hover:border-[#7D2634]/50'
                    }`}
                  >
                    <PolishedImage
                      src={photo.src}
                      alt={photo.title}
                      polish={
                        photo.needsCanvasPolish
                          ? { preset: photo.defaultPreset ?? 'bistro', maxDimension: 700 }
                          : false
                      }
                      className="aspect-[4/3] w-full object-cover brightness-[1.04] transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1A130F]/85 via-[#1A130F]/30 to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute right-2.5 bottom-2 left-2.5 truncate text-xs font-medium text-[#FAF6EE]">
                      {photo.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Before / After Photo Polish Studio Modal */}
      {studioOpen && currentPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Studio retouche : ${currentPhoto.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#211913]/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#211913]/15 bg-[#FBF8F1] text-[#211913] shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-[#211913]/12 px-6 py-4">
              <div>
                <p className="text-xs font-medium text-[#7D2634]">
                  Atelier retouche photo · Voile lumineux corrigé &amp; netteté
                </p>
                <h4 className="font-display text-xl font-semibold text-[#211913]">
                  {currentPhoto.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setStudioOpen(false)}
                aria-label="Fermer l’aperçu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#211913]/15 text-[#211913] hover:border-[#7D2634] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#211913]/12 bg-[#211913]">
                <img
                  src={currentPhoto.originalRawSrc ?? currentPhoto.src}
                  alt={`Original : ${currentPhoto.title}`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-contain"
                />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                >
                  <img
                    src={studioPolishedUrl || currentPhoto.src}
                    alt={`Retouchée : ${currentPhoto.title}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#F3CA7A]"
                  style={{ left: `${splitPercent}%` }}
                />

                <span className="pointer-events-none absolute top-3 left-3 rounded bg-[#211913]/85 px-2.5 py-1 text-xs font-medium text-[#F3CA7A]">
                  Retouchée ({PRESET_OPTIONS.find((p) => p.id === activePreset)?.label})
                </span>
                <span className="pointer-events-none absolute top-3 right-3 rounded bg-[#211913]/85 px-2.5 py-1 text-xs font-medium text-[#EFE6D5]">
                  Photo originale
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <span className="text-xs text-[#5E4F43] whitespace-nowrap">Curseur Avant / Après</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  aria-label="Position du comparateur avant et après"
                  className="w-full accent-[#7D2634]"
                />
                <span className="font-mono text-xs tabular-nums text-[#7D2634]">{splitPercent}%</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#211913]/12 pt-5">
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EFE6D5] p-1">
                  {PRESET_OPTIONS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActivePreset(preset.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        activePreset === preset.id
                          ? 'bg-[#7D2634] text-[#FAF6EE]'
                          : 'text-[#5E4F43] hover:text-[#211913]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadPolished}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7D2634] px-4 py-2 text-xs font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] disabled:opacity-60 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{downloading ? 'Exportation…' : 'Télécharger la photo retouchée'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
