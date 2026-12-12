import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, Star, ThumbsUp } from 'lucide-react';
import type { GuestReview, ReviewCategory } from '../types';

interface ReviewsPageViewProps {
  reviews: GuestReview[];
  onReviewCreated: (review: GuestReview) => void;
  onReviewUpdated: (review: GuestReview) => void;
  onBackToSite: () => void;
  onJumpToReserve: () => void;
}

const CATEGORY_LABELS: Record<ReviewCategory, string> = {
  karaoke_salle: 'Karaoké en salle',
  cuisine_tapas: 'Tapas & Cuisine',
  terrasse_bar: 'Terrasse & Bar',
  anniversaire: 'Anniversaire & Groupes',
};

function formatDateFr(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Récent';
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const ReviewsPageView: React.FC<ReviewsPageViewProps> = ({
  reviews,
  onReviewCreated,
  onReviewUpdated,
  onBackToSite,
  onJumpToReserve,
}) => {
  const [filterCategory, setFilterCategory] = useState<'all' | ReviewCategory>('all');
  const [helpfulBusyId, setHelpfulBusyId] = useState<string | null>(null);
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});

  // Write a review form state
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [category, setCategory] = useState<ReviewCategory>('karaoke_salle');
  const [visitContext, setVisitContext] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedReview, setSubmittedReview] = useState<GuestReview | null>(null);

  const stats = useMemo(() => {
    const total = reviews.length;
    if (total === 0) {
      return {
        total: 0,
        average: '5.0',
        counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      };
    }
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      counts[r.rating] = (counts[r.rating] || 0) + 1;
    }
    return {
      total,
      average: (sum / total).toFixed(1),
      counts,
    };
  }, [reviews]);

  const visibleReviews = useMemo(() => {
    if (filterCategory === 'all') return reviews;
    return reviews.filter((r) => r.category === filterCategory);
  }, [reviews, filterCategory]);

  const handleHelpful = async (reviewId: string) => {
    if (votedIds[reviewId] || helpfulBusyId) return;
    setHelpfulBusyId(reviewId);
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(reviewId)}/helpful`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        if (data.review) {
          onReviewUpdated(data.review);
          setVotedIds((prev) => ({ ...prev, [reviewId]: true }));
        }
      }
    } finally {
      setHelpfulBusyId(null);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = authorName.trim();
    const trimmedEmail = authorEmail.trim();
    const trimmedComment = comment.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Merci d’indiquer votre prénom ou pseudo (2 caractères minimum).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMsg('Merci d’entrer une adresse email valide pour publier votre avis.');
      return;
    }
    if (trimmedComment.length < 10) {
      setErrorMsg('Merci de rédiger un commentaire d’au moins 10 caractères.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: trimmedName,
          authorEmail: trimmedEmail,
          rating,
          category,
          visitContext: visitContext.trim(),
          comment: trimmedComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Impossible d’enregistrer votre avis pour le moment.');
        return;
      }
      if (data.review) {
        onReviewCreated(data.review);
        setSubmittedReview(data.review);
        setAuthorName('');
        setAuthorEmail('');
        setVisitContext('');
        setComment('');
        setRating(5);
      }
    } catch {
      setErrorMsg('Erreur de connexion au serveur lors de la publication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F1E5] py-10 text-[#211913] lg:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Return & CTA Bar */}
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

        {/* Page Hero & Write a Review Split */}
        <section className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left 5 cols: Rating Summary & Breakdown */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#211913]/12 bg-[#EFE6D5] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">
                Avis clients · Le Post · 24 Rue de Vouillé, Paris 15e
              </p>
              <h1
                className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#211913] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Ce que nos convives disent de leurs soirées chez Anil.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5E4F43]">
                Retours authentiques sur nos tapas au comptoir, nos plats brasserie, notre grande
                salle karaoké de 40 places sans box fermée, notre table d’échecs et la terrasse
                d’été.
              </p>

              {/* Rating Aggregate */}
              <div className="mt-6 flex items-baseline gap-4 border-y border-[#211913]/12 py-5">
                <span className="font-mono text-5xl font-semibold tabular-nums text-[#7D2634]">
                  {stats.average}
                </span>
                <div>
                  <div className="flex items-center gap-1 text-[#B8822A]" aria-label={`Note moyenne ${stats.average} sur 5`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-1 font-mono text-xs tabular-nums text-[#5E4F43]">
                    Basé sur {stats.total} avis vérifiés
                  </p>
                </div>
              </div>

              {/* Distribution Bars */}
              <div className="mt-5 space-y-2.5">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = stats.counts[star] || 0;
                  const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-3 text-xs">
                      <span className="w-10 font-mono tabular-nums text-[#211913]">
                        {star} ★
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#FBF8F1]">
                        <div
                          className="h-full rounded-full bg-[#7D2634] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-10 text-right font-mono tabular-nums text-[#5E4F43]">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-6 border-t border-[#211913]/10 pt-4 text-xs text-[#5E4F43]">
              Vous avez dîné ou chanté au 24 Rue de Vouillé ? Partagez votre expérience ci-contre
              avec votre adresse email.
            </p>
          </div>

          {/* Right 7 cols: Write a Review with Email Form */}
          <div className="rounded-2xl border border-[#211913]/15 bg-[#FBF8F1] p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#211913]">
              Laisser un avis sur Le Post
            </h2>
            <p className="mt-1 text-xs text-[#5E4F43]">
              Votre adresse email est demandée pour vérifier l’avis et n’est jamais affichée
              publiquement.
            </p>

            {submittedReview && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#7D2634]/30 bg-[#EFE6D5] p-4 text-sm">
                <div className="flex items-center gap-2 font-medium text-[#7D2634]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>
                    Merci {submittedReview.authorName} ! Votre avis a été publié en tête de liste.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedReview(null)}
                  className="text-xs font-medium text-[#211913] underline cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#5E4F43]">
                    Votre prénom ou nom *
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="ex. Sarah B."
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#5E4F43]">
                    <Mail className="h-3.5 w-3.5 text-[#7D2634]" />
                    Votre email (obligatoire, reste privé) *
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="vous@exemple.fr"
                    value={authorEmail}
                    onChange={(e) => setAuthorEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-[#5E4F43]">
                    Votre note *
                  </span>
                  <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Note sur 5">
                    {([1, 2, 3, 4, 5] as const).map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Noter ${star} sur 5`}
                        aria-pressed={rating >= star}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#211913]/15 bg-[#F7F1E5] transition-colors hover:border-[#7D2634] cursor-pointer"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= rating
                              ? 'fill-[#B8822A] text-[#B8822A]'
                              : 'text-[#5E4F43]/35'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 font-mono text-sm font-semibold tabular-nums text-[#7D2634]">
                      {rating}/5
                    </span>
                  </div>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#5E4F43]">
                    Expérience principale
                  </span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ReviewCategory)}
                    className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] focus:border-[#7D2634] focus:outline-none"
                  >
                    <option value="karaoke_salle">Karaoké en salle (40 places)</option>
                    <option value="cuisine_tapas">Tapas &amp; Cuisine Brasserie</option>
                    <option value="terrasse_bar">Comptoir, Échecs &amp; Terrasse d’été</option>
                    <option value="anniversaire">Anniversaire / Soirée groupe</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#5E4F43]">
                  Contexte de votre visite (optionnel)
                </span>
                <input
                  type="text"
                  placeholder="ex. Vendredi soir entre amis · Dîner + karaoké"
                  value={visitContext}
                  onChange={(e) => setVisitContext(e.target.value)}
                  className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#5E4F43]">
                  Votre avis *
                </span>
                <textarea
                  rows={3}
                  required
                  placeholder="Racontez votre soirée chez Le Post : les tapas, les plats, l’accueil d’Anil ou l’ambiance karaoké en salle…"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-lg border border-[#211913]/20 bg-[#F7F1E5] px-3 py-2.5 text-sm text-[#211913] placeholder:text-[#5E4F43]/60 focus:border-[#7D2634] focus:outline-none"
                />
              </label>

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
                {submitting ? 'Publication en cours…' : 'Publier mon avis'}
              </button>
            </form>
          </div>
        </section>

        {/* Reviews Filter & List */}
        <section className="mt-14 border-t border-[#211913]/12 pt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#7D2634]">
                Tous les retours · Paris 15e
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#211913] sm:text-3xl">
                {visibleReviews.length} avis affichés
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filtrer les avis par thème"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#211913]/10 bg-[#FBF8F1] p-1"
            >
              {(
                [
                  ['all', `Tous (${reviews.length})`],
                  ['karaoke_salle', 'Karaoké en salle'],
                  ['cuisine_tapas', 'Tapas & Cuisine'],
                  ['terrasse_bar', 'Bar, Échecs & Terrasse'],
                  ['anniversaire', 'Anniversaires'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={filterCategory === key}
                  onClick={() => setFilterCategory(key)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    filterCategory === key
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
            {visibleReviews.map((review) => {
              const hasVoted = Boolean(votedIds[review.id]);
              return (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#211913]/12 bg-[#FBF8F1] p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-[#B8822A]" aria-label={`${review.rating} sur 5`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating ? 'fill-current' : 'text-[#5E4F43]/25'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#5E4F43]">
                        {formatDateFr(review.createdAt)}
                      </span>
                    </div>

                    <div className="mt-3">
                      <h3 className="font-display text-lg font-semibold text-[#211913]">
                        {review.authorName}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#5E4F43]">
                        <span>{CATEGORY_LABELS[review.category]}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{review.visitContext}</span>
                        {review.verifiedEmail && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-[#7D2634]">Email vérifié</span>
                          </>
                        )}
                      </p>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#211913]">
                      « {review.comment} »
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#211913]/10 pt-4 text-xs">
                    <span className="text-[#5E4F43]">24 Rue de Vouillé · Paris 15e</span>
                    <button
                      type="button"
                      disabled={hasVoted || helpfulBusyId === review.id}
                      onClick={() => handleHelpful(review.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                        hasVoted
                          ? 'border-[#7D2634]/40 bg-[#7D2634]/10 text-[#7D2634]'
                          : 'border-[#211913]/15 bg-[#F7F1E5] text-[#5E4F43] hover:border-[#7D2634] hover:text-[#211913]'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span className="font-mono tabular-nums">
                        Utile ({review.helpfulCount})
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
};
