import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { costText, totalText } from '../lib/costs.mjs';
import { draft, init, readCategories, readCosts } from '../lib/init.mjs';
import { detect, hints, mayBeServed, readmePurpose, webAddress } from '../lib/project.mjs';
import { render } from '../lib/render.mjs';
import { expired, nextReview, reviewDue } from '../lib/review.mjs';
import { scan } from '../lib/scan.mjs';
import { validate } from '../lib/validate.mjs';

const tree = (files) => { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'oac-')); for (const [f, t] of Object.entries(files)) { const p = path.join(root, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); } return root; };
const card = (o = {}) => { const v = { status: 'active', last_review: '2026-12-01', pd: '[]', ...o }; return `appcard: "0.1"\nname: Test\npurpose: Test\nowner: {name: Ann, contact: a@example.com}\nstatus: ${v.status}\n${v.expires ? `expires: "${v.expires}"\n` : ''}last_review: "${v.last_review}"\ndata: {personal_data: ${v.pd}}\n`; };
const answers = (...list) => async () => { if (!list.length) throw new Error('asked too much'); return list.shift(); };

test('next review uses the last day of a shorter month', () => {
  assert.equal(nextReview({ last_review: '2026-08-31' }), '2027-02-28');
  assert.equal(nextReview({ last_review: '2026-11-10', review_every_months: 3 }), '2027-02-10');
});
test('a review is due only after its day, and not for retired apps', () => {
  const c = { last_review: '2026-06-17', status: 'active' };
  assert.equal(reviewDue(c, '2026-12-17'), false);
  assert.equal(reviewDue(c, '2026-12-18'), true);
  assert.equal(reviewDue({ ...c, status: 'retired' }, '2027-12-18'), false);
});
test('an app expires after its last day, but only while it is in use', () => {
  const c = { status: 'active', expires: '2026-12-17' };
  assert.equal(expired(c, '2026-12-17'), false);
  assert.equal(expired(c, '2026-12-18'), true);
  for (const status of ['orphaned', 'retired']) assert.equal(expired({ ...c, status }, '2026-12-18'), false);
  assert.equal(expired({ status: 'active' }, '2026-12-18'), false);
});
test('costs are shown as entered, and currencies are never mixed', () => {
  assert.equal(costText({}), '');
  assert.equal(costText({ costs: { per_month: 1200.5, currency: 'EUR', hours_per_month: 1 } }), '1,200.5 EUR and 1 hour a month');
  assert.equal(costText({ costs: { per_month: 0, currency: 'EUR' } }), '0 EUR a month');
  assert.equal(costText({ costs: { hours_per_month: 2 } }), '2 hours a month');
  assert.equal(totalText([{ costs: { per_month: 0.1, currency: 'EUR' } }, { costs: { per_month: 0.2, currency: 'EUR' } }, { costs: { per_month: 20, currency: 'USD' } }, { costs: { hours_per_month: 5 } }, {}]), '0.3 EUR and 20 USD a month');
  assert.equal(totalText([{}]), '');
});
test('costs are read only when they are clear', () => {
  assert.deepEqual(readCosts('45 EUR'), { per_month: 45, currency: 'EUR' });
  assert.deepEqual(readCosts('12,50eur'), { per_month: 12.5, currency: 'EUR' });
  for (const x of ['45', 'EUR', '1.200 EUR', '-5 EUR', 'about 45 EUR']) assert.equal(readCosts(x), undefined);
});
test('remote addresses lose user names and tokens', () => {
  assert.equal(webAddress('git@github.com:me/app.git'), 'https://github.com/me/app');
  assert.equal(webAddress('https://user:secret@example.com/me/app.git'), 'https://example.com/me/app');
  assert.equal(webAddress('C:/somewhere/app'), '');
});
test('a site that serves its root folder gets a warning until the card is excluded', () => {
  assert.equal(mayBeServed(tree({ 'index.html': '' })), true);
  assert.equal(mayBeServed(tree({ 'index.html': '', '.vercelignore': 'test\r\nAPPCARD.yaml\r\n' })), false);
  assert.equal(mayBeServed(tree({ 'package.json': '{}' })), false);
});
test('categories can be given as numbers, names, none or unknown', () => {
  assert.deepEqual(readCategories('1, 4'), ['contact', 'financial']);
  assert.deepEqual(readCategories('special contact'), ['special', 'contact']);
  assert.deepEqual(readCategories('none'), []);
  assert.equal(readCategories('unknown'), 'unknown');
  assert.equal(readCategories('1, 99'), null);
  assert.equal(readCategories('0'), null);
  assert.equal(readCategories('yes'), null);
});
test('scan finds every state and skips parts and installed packages', () => {
  const root = tree({
    'ok/package.json': '{}', 'ok/APPCARD.yaml': card(), 'ok/web/package.json': '{}', 'ok/node_modules/x/package.json': '{}',
    'bare/package.json': '{}', 'late/APPCARD.yaml': card({ last_review: '2025-01-01' }), 'lost/APPCARD.yaml': card({ status: 'orphaned', pd: '[special]' }),
    'gone/APPCARD.yaml': card({ status: 'retired', last_review: '2020-01-01' }), 'broken/APPCARD.yaml': 'name: [', 'wrong/appcard.yml': card(), 'wrong/package.json': '{}',
    'group/mono/package.json': '{}', 'group/mono/apps/one/APPCARD.yaml': card({ pd: 'unknown' }), 'notes/readme.txt': 'no app',
    'party/APPCARD.yaml': card({ expires: '2026-08-31', last_review: '2025-01-01' }), 'trial/APPCARD.yaml': card({ expires: '2027-01-31' }),
  });
  const got = Object.fromEntries(scan(root, { day: '2026-12-17' }).map((a) => [a.path, a.state]));
  assert.deepEqual(got, { lost: 'orphaned', broken: 'invalid', wrong: 'invalid', bare: 'no-card', 'group/mono': 'no-card', party: 'expired', late: 'review-due', 'group/mono/apps/one': 'ok', ok: 'ok', trial: 'ok', gone: 'retired' });
});
test('init asks, writes a valid card and never overwrites', async () => {
  const root = tree({ 'package.json': JSON.stringify({ name: 'lunch', description: 'Collects lunch orders.', scripts: { dev: 'x' } }), 'CLAUDE.md': '' });
  const out = [], say = (t) => out.push(t);
  const file = await init(root, { day: '2026-12-17', say, ask: answers('', '', 'Ann', 'a@example.com', 'Ben', 'b@example.com', 'Office', '', 'live', 'active', 'soon', '2027-02-30', '2027-03-31', 'cheap', '45 eur', 'maybe', '1 4', 'y') });
  const text = fs.readFileSync(file, 'utf8'), { card: c, errors } = validate(text);
  assert.deepEqual(errors, []);
  assert.deepEqual(c.costs, { per_month: 45, currency: 'EUR' }); assert.equal(c.expires, '2027-03-31'); assert.match(text, /expires: "2027-03-31"/);
  assert.match(text, /appcard: "0\.1"/); assert.match(text, /last_review: "2026-12-17"/);
  assert.deepEqual([c.name, c.purpose, c.deputy.name, c.run.start, c.built_with, c.data.personal_data], ['lunch', 'Collects lunch orders.', 'Ben', 'npm run dev', ['Claude Code'], ['contact', 'financial']]);
  assert.equal('approval' in c || 'compliance' in c || 'if_it_stops' in c, false);
  assert.equal(await init(root, { say, ask: answers() }), null);
  assert.equal(fs.readFileSync(file, 'utf8'), text);
});
test('init writes nothing without a clear yes', async () => {
  const root = tree({ 'package.json': '{}' });
  assert.equal(await init(root, { say: () => {}, ask: answers('App', 'Does things', 'Ann', 'a@example.com', '', '', '', '', '', '', 'none', '') }), null);
  assert.deepEqual(fs.readdirSync(root), ['package.json']);
});
test('the purpose comes from the first plain README paragraph, never from badges, lists or code', () => {
  assert.equal(readmePurpose(tree({ 'README.md': '# Lunch\n\n[![ci](x.svg)](y)\n\nCollects lunch orders for the office. Sends a list at 11:00. Also does more.\n\n- point' })), 'Collects lunch orders for the office. Sends a list at 11:00.');
  assert.equal(readmePurpose(tree({ 'README.md': '# App\n\n- only a list\n\n```\ncode\n```' })), undefined);
  assert.equal(readmePurpose(tree({ 'readme.txt': 'Short' })), undefined);
  assert.equal(readmePurpose(tree({})), undefined);
  assert.equal(detect(tree({ 'package.json': JSON.stringify({ description: 'From package' }), 'README.md': 'From the readme, long enough.' })).purpose, 'From package');
});
test('libraries and files only become hints, never fields', () => {
  const root = tree({ 'package.json': JSON.stringify({ dependencies: { '@vercel/blob': '1', stripe: '1', react: '1' }, devDependencies: { 'lovable-tagger': '1' } }), '.env.example': '', '.windsurfrules': '' });
  const h = hints(root), d = detect(root);
  assert.match(h.join(' '), /Vercel Blob, Stripe/); assert.match(h.join(' '), /secrets_in/);
  assert.deepEqual(d.built_with, ['Windsurf', 'Lovable']); assert.equal(d.data, undefined);
  assert.deepEqual(hints(tree({ 'package.json': '{}' })), []);
});
test('a draft does not guess owner, status or data', () => {
  const d = draft(tree({ 'index.html': '' }));
  assert.doesNotMatch(d, /^(owner|status|last_review|data|approval|compliance|purpose):/m);
  assert.ok(validate(d).errors.length);
});
test('the web page escapes what a card contains', () => {
  const { card: c, errors } = validate(card().replace('name: Test', 'name: "<img src=x onerror=alert(1)>"'));
  assert.deepEqual(errors, []);
  assert.doesNotMatch(render(c, '2026-12-17'), /<img/);
});
test('an expired card says so', () => { const c = validate(card({ expires: '2026-08-31' })).card; assert.match(render(c, '2026-12-17'), /Expired<.*Was only needed until/s); assert.doesNotMatch(render(c, '2026-08-01'), /Expired/); });
test('an overdue card says so', () => assert.match(render(validate(card({ last_review: '2025-01-01' })).card, '2026-12-17'), /Overdue since/));
