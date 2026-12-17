#!/usr/bin/env node
// Checks app cards. Usage: node tools/validate.mjs <APPCARD.yaml> [...]
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';

const schema = JSON.parse(fs.readFileSync(new URL('../schema/appcard-0.1.schema.json', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strictTypes: false });
addFormats(ajv);
const check = ajv.compile(schema);

/** Returns { card, errors }. An empty error list means the card is valid. */
export function validate(text) {
  let card;
  try { card = parse(text); } catch (e) { return { card: null, errors: [`not valid YAML: ${e.message.split('\n')[0]}`] }; }
  return { card, errors: check(card) ? [] : check.errors.map((e) => `${e.instancePath || '/'} ${e.message}`) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  if (!files.length) { console.error('Usage: node tools/validate.mjs <APPCARD.yaml> [...]'); process.exit(2); }
  let bad = 0;
  for (const f of files) {
    const { errors } = validate(fs.readFileSync(f, 'utf8'));
    console.log(`${errors.length ? 'INVALID' : 'valid  '} ${f}`);
    for (const e of errors) console.log(`        ${e}`);
    if (errors.length) bad++;
  }
  process.exit(bad ? 1 : 0);
}
