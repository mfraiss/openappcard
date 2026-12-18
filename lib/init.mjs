// Creates a card by asking a person. Files only provide suggestions.
import fs from 'node:fs';
import path from 'node:path';
import { CARD, detect, gitUser, hints, list, mayBeServed, misnamed } from './project.mjs';
import { today } from './review.mjs';
import { schema, validate } from './validate.mjs';
import { toYaml } from './write.mjs';

export const CATEGORIES = schema.properties.data.properties.personal_data.oneOf[1].items.enum;

/** "contact, financial" or "1 4" or "none" or "unknown". Returns null if it is none of these. */
export function readCategories(answer) {
  const words = answer.toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (words.length === 1 && words[0] === 'none') return [];
  if (words.length === 1 && words[0] === 'unknown') return 'unknown';
  const picked = words.map((w) => (/^\d+$/.test(w) ? CATEGORIES[w - 1] : CATEGORIES.find((c) => c === w)));
  return picked.length && picked.every(Boolean) ? [...new Set(picked)] : null;
}

/** "45 EUR" or "12,50 eur". Returns undefined if it is anything else. */
export function readCosts(answer) {
  const m = /^(\d+(?:[.,]\d{1,2})?)\s*([a-z]{3})$/i.exec(answer.trim());
  return m ? { per_month: Number(m[1].replace(',', '.')), currency: m[2].toUpperCase() } : undefined;
}

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

/** A draft from the files alone, for people or AI tools to complete. It is not a valid card. */
export function draft(dir) {
  return `# Draft from the project files. Nobody has confirmed it yet.\n# Still to be answered by a person: ${['purpose', 'owner', 'status', 'last_review', 'data.personal_data'].filter((k) => !(k === 'purpose' && detect(dir).purpose)).join(', ')}\n${hints(dir).map((h) => `# To check: ${h}\n`).join('')}${toYaml({ appcard: '0.1', ...detect(dir) })}`;
}

/** ask(question) returns the answer, say(text) prints. Returns the path, or null if nothing was written. */
export async function init(dir, { ask, say, day = today() }) {
  const file = path.join(dir, CARD), there = list(dir).some((e) => e.name === CARD) ? CARD : misnamed(dir);
  if (there) { say(`There is already a card: ${path.join(dir, there)}. Nothing was changed.`); return null; }
  const found = detect(dir), me = gitUser(dir);
  const prompt = (q, hint) => `${q}${hint}${!hint && q.endsWith('?') ? ' ' : ': '}`;
  const must = async (q, suggestion) => { for (;;) { const a = (await ask(prompt(q, suggestion ? ` [${suggestion}]` : ''))).trim() || suggestion; if (a) return a; say('  Please answer this one.'); } };
  const may = async (q, suggestion) => (await ask(prompt(q, suggestion ? ` [${suggestion}]` : ' (Enter to skip)'))).trim() || suggestion || undefined;

  say('Values in [brackets] come from your files. Press Enter to accept them.\n');
  const card = { appcard: '0.1', ...found };
  card.name = await must('Name of the app', found.name);
  card.purpose = await must('What does it do, and for whom?', found.purpose);
  card.owner = { name: await must('Who answers for it? One person', me.name), contact: await must('  Contact', me.contact) };
  const deputy = await may('Who takes over if they are not available?');
  if (deputy) card.deputy = { name: deputy, contact: await must('  Contact') };
  card.department = await may('Which department does it belong to?');
  card.if_it_stops = await may('What happens if it is gone tomorrow?');
  for (;;) { const s = await must('Status: draft or active', 'active'); if (['draft', 'active'].includes(s)) { card.status = s; break; } say('  Please write draft or active.'); }
  for (;;) { const x = await may('Only needed for a limited time? Last day as YYYY-MM-DD'); if (!x || isDate(x)) { card.expires = x; break; } say('  Please write it like 2027-03-31, or press Enter.'); }
  for (;;) { const x = await may('What does it cost a month? For example 45 EUR'); card.costs = x && readCosts(x); if (!x || card.costs) break; say('  Please write an amount and a currency, like 45 EUR, or press Enter.'); }
  say(`\nWhich data about people does it handle?\n${CATEGORIES.map((c, i) => `  ${i + 1} ${c}`).join('\n')}`);
  for (;;) { const p = readCategories(await must('Numbers or names, or none, or unknown')); if (p) { card.data = { personal_data: p }; break; } say('  Please choose from the list.'); }
  card.last_review = day;

  const text = toYaml(card), { errors } = validate(text);
  if (errors.length) { say(`This card is not valid:\n  ${errors.join('\n  ')}`); return null; }
  say(`\n${text}`);
  if (!/^(y|yes)$/i.test((await ask(`Write this to ${file}? (y/n): `)).trim())) { say('Nothing was written.'); return null; }
  fs.writeFileSync(file, text, { flag: 'wx' });
  say(`Written. In a public repository, use a shared address as the contact.`);
  if (mayBeServed(dir)) say(`Careful: this folder has an index.html. If your host publishes the whole folder, exclude ${CARD}, for example in .vercelignore.`);
  return file;
}
