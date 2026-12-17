// Checks app cards against the schema.
import fs from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';

export const schema = JSON.parse(fs.readFileSync(new URL('../schema/appcard-0.1.schema.json', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strictTypes: false });
addFormats(ajv);
const check = ajv.compile(schema);

/** Returns { card, errors }. An empty error list means the card is valid. */
export function validate(text) {
  let card;
  try { card = parse(text); } catch (e) { return { card: null, errors: [`not valid YAML: ${e.message.split('\n')[0]}`] }; }
  if (check(card)) return { card, errors: [] };
  const errors = check.errors.filter((e) => !['if', 'oneOf'].includes(e.keyword)).map((e) => {
    const where = e.instancePath.slice(1).replaceAll('/', '.') || 'card';
    const extra = e.params.additionalProperty ? ` (${e.params.additionalProperty})` : e.params.allowedValues ? ` (${e.params.allowedValues.join(', ')})` : '';
    return `${where}: ${e.message}${extra}`;
  });
  return { card, errors: [...new Set(errors)] };
}
