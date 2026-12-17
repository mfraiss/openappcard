import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../lib/validate.mjs';

for (const kind of ['valid', 'invalid']) {
  const dir = new URL(`../examples/${kind}/`, import.meta.url);
  for (const f of fs.readdirSync(dir)) test(`${kind}: ${f}`, () => {
    const { errors } = validate(fs.readFileSync(new URL(f, dir), 'utf8'));
    assert.equal(errors.length === 0, kind === 'valid', errors.join('; '));
  });
}
