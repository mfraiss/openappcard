// What an app costs to keep running, as entered by a person. Nothing here is estimated.

const num = (n) => n.toLocaleString('en-GB', { maximumFractionDigits: 2 });

/** "45 EUR and 2 hours a month", or an empty string. */
export function costText({ costs: c } = {}) {
  const parts = [c?.per_month !== undefined && `${num(c.per_month)} ${c.currency}`, c?.hours_per_month !== undefined && `${num(c.hours_per_month)} ${c.hours_per_month === 1 ? 'hour' : 'hours'}`].filter(Boolean);
  return parts.length ? `${parts.join(' and ')} a month` : '';
}

/** Adds up the money only, each currency on its own: "100 EUR and 20 USD a month", or an empty string. */
export function totalText(cards) {
  const sum = {};
  for (const { costs: c } of cards) if (c?.per_month) sum[c.currency] = (sum[c.currency] ?? 0) + c.per_month;
  const parts = Object.entries(sum).map(([k, v]) => `${num(v)} ${k}`);
  return parts.length ? `${parts.join(' and ')} a month` : '';
}
