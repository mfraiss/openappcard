// Finds apps in a folder and says which of them need attention. Only reads.
import fs from 'node:fs';
import path from 'node:path';
import { costText } from './costs.mjs';
import { CARD, folders, isApp, list, misnamed } from './project.mjs';
import { expired, nextReview, reviewDue, today } from './review.mjs';
import { validate } from './validate.mjs';

const has = (dir) => list(dir).some((e) => e.name === CARD);

function look(dir, day) {
  if (!has(dir)) { const wrong = misnamed(dir); return wrong ? { state: 'invalid', notes: [`${wrong} must be named ${CARD}`] } : { state: 'no-card', notes: [] }; }
  const { card, errors } = validate(fs.readFileSync(path.join(dir, CARD), 'utf8'));
  if (errors.length) return { state: 'invalid', notes: errors };
  const notes = [], pd = card.data.personal_data;
  if (pd === 'unknown') notes.push('personal data not checked');
  else if (pd.includes('special')) notes.push('specially protected data');
  const state = card.status === 'orphaned' ? 'orphaned' : expired(card, day) ? 'expired' : reviewDue(card, day) ? 'review-due' : card.status === 'retired' ? 'retired' : 'ok';
  if (card.expires && state !== 'retired') notes.unshift(`${day > card.expires ? 'was needed until' : 'needed until'} ${card.expires}`);
  if (state === 'review-due') notes.unshift(`since ${nextReview(card)}`);
  if (state !== 'retired' && costText(card)) notes.push(costText(card));
  return { state, notes, name: card.name, owner: card.owner.name, ...(card.costs && { costs: card.costs }) };
}

/** Returns one entry per app, those that need attention first. */
export function scan(root, { depth = 4, day = today() } = {}) {
  const base = path.resolve(root), apps = [];
  const add = (dir) => apps.push({ path: path.relative(base, dir).replaceAll(path.sep, '/') || '.', ...look(dir, day) });
  // Inside an app only further cards count, so that its parts are not listed as apps of their own.
  const inside = (dir, left) => { if (left > 0) for (const d of folders(dir)) { if (has(d)) add(d); inside(d, left - 1); } };
  const walk = (dir, left) => { if (isApp(dir)) { add(dir); inside(dir, left); } else if (left > 0) for (const d of folders(dir)) walk(d, left - 1); };
  walk(base, depth);
  const rank = ['orphaned', 'invalid', 'no-card', 'expired', 'review-due', 'ok', 'retired'];
  return apps.sort((a, b) => rank.indexOf(a.state) - rank.indexOf(b.state) || a.path.localeCompare(b.path));
}
