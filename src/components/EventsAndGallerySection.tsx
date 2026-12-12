import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Film,
  Music2,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { VENUE_GALLERY_PHOTOS, VENUE_IMAGES } from '../data/venueData';
import type { GuestReview, VenueEvent } from '../types';

interface EventsAndGallerySectionProps {
  events: VenueEvent[];
  reviews: GuestReview[];
  onEventUpdated: (evt: VenueEvent) => void;
  onOpenReviews: () => void;
}

type EventCategory = 'all' | VenueEvent['category'];

export const EventsAndGallerySection: React.FC<EventsAndGallerySectionProps> = ({
  events,
  reviews,
  onEventUpdated,
  onOpenReviews,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<EventCategory>('all');
  const [rsvpedIds, setRsvpedIds] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const [mediaMode, setMediaMode] = useState<'photos' | 'video'>('photos');
  const [selectedPhoto, setSelectedPhoto] = useState<number>(0);
  const [tourMuted, setTourMuted] = useState(true);

  const currentPhoto = VENUE_GALLERY_PHOTOS[selectedPhoto];

  const filteredEvents =
    categoryFilter === 'all' ? events : events.filter((e) => e.category === categoryFilter);

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const featuredReviews = reviews.slice(0, 3);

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

        {/* Clean High-Resolution Gallery & Fast-Start Videos (No Old Raw Photos) */}
        <div id="galerie" className="mt-16 border-t border-[#211913]/12 pt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">
                Galerie &amp; Vidéos · 24 Rue de Vouillé
              </p>
              <h3 className="mt-2 font-display text-3xl font-semibold text-[#211913]">
                Comptoir animé, salle 40 places, table d’échecs &amp; terrasse d’été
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
                  preload="metadata"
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

              {/* 9:16 Real Bar Walkthrough Video */}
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
                    preload="metadata"
                    className="mx-auto aspect-[9/16] max-h-[420px] w-full object-contain brightness-[1.10] contrast-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[#211913]/10 px-4 py-3.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#211913]">Visite réelle du comptoir</p>
                    <p className="text-[#5E4F43]">Vidéo du lieu éclaircie</p>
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
              {/* Large Clean Featured Frame */}
              <div className="relative overflow-hidden rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] lg:col-span-8">
                <img
                  src={currentPhoto.src}
                  alt={currentPhoto.title}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover brightness-[1.04]"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1A130F]/85 via-[#1A130F]/35 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute right-5 bottom-5 left-5">
                  <p className="text-xs text-[#F3CA7A]">{currentPhoto.meta}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#FAF6EE]">
                    {currentPhoto.title}
                  </p>
                  <p className="mt-1 text-xs text-[#EFE6D5]">{currentPhoto.caption}</p>
                </div>
              </div>

              {/* Clean Selector Thumbnails */}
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
                    <img
                      src={photo.src}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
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

        {/* Customer Reviews Preview Strip Leading to Dedicated Reviews Page */}
        <div className="mt-16 border-t border-[#211913]/12 pt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">
                Avis clients vérifiés · {averageRating}/5 sur {reviews.length} avis
              </p>
              <h3 className="mt-2 font-display text-3xl font-semibold text-[#211913]">
                Ils ont mangé, chanté et fêté leurs soirées chez Le Post
              </h3>
            </div>

            <button
              type="button"
              onClick={onOpenReviews}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7D2634] px-4 py-2.5 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#641D29] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Voir les {reviews.length} avis &amp; écrire un avis</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredReviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#B8822A]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= review.rating ? 'fill-current' : 'text-[#5E4F43]/25'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#211913]">
                    « {review.comment} »
                  </p>
                </div>
                <div className="mt-4 border-t border-[#211913]/10 pt-3 text-xs text-[#5E4F43]">
                  <span className="font-semibold text-[#211913]">{review.authorName}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{review.visitContext}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
