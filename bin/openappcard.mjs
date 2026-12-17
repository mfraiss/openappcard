#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { parseArgs } from 'node:util';
import { totalText } from '../lib/costs.mjs';
import { draft, init } from '../lib/init.mjs';
import { CARD } from '../lib/project.mjs';
import { render } from '../lib/render.mjs';
import { scan } from '../lib/scan.mjs';
import { validate } from '../lib/validate.mjs';

const HELP = `openappcard: says what an app does, who owns it and whether it is still needed

  openappcard init [folder]         Create a card by answering a few questions
      --draft                       Only print what the files say, write nothing
  openappcard check [file ...]      Check cards (default: ./${CARD})
  openappcard show [file]           Draw a card as a web page
      --out <file.html>             Where to save it (default: temporary folder)
  openappcard scan [folder]         Find apps and show which need attention
      --depth <n>                   How many folders deep (default: 4)
      --json                        Print the result as JSON
      --strict                      Fail if an app has no card or an invalid one`;

const LABEL = { orphaned: 'ORPHANED', invalid: 'INVALID', 'no-card': 'NO CARD', expired: 'EXPIRED', 'review-due': 'REVIEW DUE', ok: 'ok', retired: 'retired' };

function questions() {
  const rl = readline.createInterface({ input: process.stdin }), lines = rl[Symbol.asyncIterator]();
  return { ask: async (q) => { process.stdout.write(q); const { value, done } = await lines.next(); if (done) throw new Error('\nStopped. Nothing was written.'); return value; }, close: () => rl.close() };
}

async function main([command, ...rest]) {
  const { values: o, positionals: args } = parseArgs({ args: rest, allowPositionals: true, options: { draft: { type: 'boolean' }, out: { type: 'string' }, depth: { type: 'string' }, json: { type: 'boolean' }, strict: { type: 'boolean' } } });
  const folder = args[0] ?? '.';
  if (['init', 'scan'].includes(command) && !fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`Not a folder: ${folder}`);

  if (command === 'init') {
    if (o.draft) { process.stdout.write(draft(folder)); return 0; }
    const q = questions();
    try { return (await init(folder, { ask: q.ask, say: console.log })) ? 0 : 1; } finally { q.close(); }
  }
  if (command === 'check') {
    let bad = 0;
    for (const f of args.length ? args : [CARD]) {
      const { errors } = validate(fs.readFileSync(f, 'utf8'));
      console.log(`${errors.length ? 'INVALID' : 'valid  '} ${f}`);
      for (const e of errors) console.log(`        ${e}`);
      if (errors.length) bad++;
    }
    return bad ? 1 : 0;
  }
  if (command === 'show') {
    const { card, errors } = validate(fs.readFileSync(args[0] ?? CARD, 'utf8'));
    if (errors.length) throw new Error(`This card is not valid:\n  ${errors.join('\n  ')}`);
    const out = o.out ?? path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'appcard-')), 'card.html');
    fs.writeFileSync(out, render(card));
    console.log(`Open in your browser: ${path.resolve(out)}`);
    return 0;
  }
  if (command === 'scan') {
    const depth = Number(o.depth ?? 4);
    if (!Number.isInteger(depth) || depth < 0) throw new Error('--depth must be a whole number');
    const apps = scan(folder, { depth });
    if (o.json) console.log(JSON.stringify(apps, null, 2));
    else {
      const w = Math.max(0, ...apps.map((a) => a.path.length));
      for (const a of apps) console.log(`${LABEL[a.state].padEnd(11)} ${a.path.padEnd(w)}  ${[a.owner, ...a.notes].filter(Boolean).join(' · ')}`.trimEnd());
      const n = (s) => apps.filter((a) => a.state === s).length;
      console.log(`\n${apps.length} ${apps.length === 1 ? 'app' : 'apps'}: ${Object.keys(LABEL).filter(n).map((s) => `${n(s)} ${LABEL[s].toLowerCase()}`).join(', ') || 'none found'}`);
      const total = totalText(apps.filter((a) => ['orphaned', 'expired'].includes(a.state)));
      if (total) console.log(`Apps that are orphaned or expired cost ${total}.`);
    }
    return o.strict && apps.some((a) => ['no-card', 'invalid'].includes(a.state)) ? 1 : 0;
  }
  console.log(HELP);
  return !command || ['help', '--help', '-h'].includes(command) ? 0 : 2;
}

main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(e.code === 'ENOENT' ? `File not found: ${e.path}` : e.message); process.exitCode = 2; });
