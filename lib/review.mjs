// Dates and the state of a card, see section 6 of the specification.

/** Today as YYYY-MM-DD in local time. */
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Day of the next review. If the month is shorter, its last day counts. */
export function nextReview(card) {
  const [y, m, d] = card.last_review.split('-').map(Number), months = card.review_every_months ?? 6;
  const last = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
}

/** True once the last day the app was meant to be used has passed. */
export const expired = (card, day = today()) => ['draft', 'active'].includes(card.status) && Boolean(card.expires) && day > card.expires;

export const reviewDue = (card, day = today()) => ['draft', 'active'].includes(card.status) && day > nextReview(card);
