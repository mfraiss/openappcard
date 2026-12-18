// Looks at a project folder. Only reads, never writes.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';

export const CARD = 'APPCARD.yaml';
const MARKERS = ['package.json', 'pubspec.yaml', 'pyproject.toml', 'requirements.txt', 'Cargo.toml', 'go.mod', 'composer.json', 'Gemfile', 'pom.xml', 'build.gradle', 'vercel.json', 'netlify.toml', 'Dockerfile', 'index.html'];
const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'target', 'vendor', 'venv', '__pycache__', 'coverage']);

export const list = (dir) => { try { return fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; } };
export const folders = (dir) => list(dir).filter((e) => e.isDirectory() && !e.name.startsWith('.') && !SKIP.has(e.name)).map((e) => path.join(dir, e.name));
const names = (dir) => new Set(list(dir).map((e) => e.name));
const hasMarker = (dir) => { const n = names(dir); return MARKERS.some((m) => n.has(m)) || [...n].some((f) => /\.(csproj|sln)$/.test(f)); };
const markerBelow = (dir, depth) => hasMarker(dir) || (depth > 0 && folders(dir).some((d) => markerBelow(d, depth - 1)));

/** An app is a folder with a card, with a project file, or a Git repository that has a project file further down. */
export function isApp(dir) {
  const n = names(dir);
  return n.has(CARD) || hasMarker(dir) || (n.has('.git') && markerBelow(dir, 2));
}

/** Static sites often publish their whole root folder, and a card in it would become public. */
export function mayBeServed(dir) {
  const n = names(dir), ignored = [CARD, `/${CARD}`];
  return n.has('index.html') && !['.vercelignore', '.netlifyignore', '.dockerignore'].some((f) => text(path.join(dir, f)).split(/\r?\n/).some((l) => ignored.includes(l.trim())));
}

/** A card under a wrong name, such as appcard.yml. */
export const misnamed = (dir) => list(dir).map((e) => e.name).find((f) => /^appcard\.ya?ml$/i.test(f) && f !== CARD);

const text = (file) => { try { return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); } catch { return ''; } };
const data = (file) => { try { return parse(text(file)) ?? {}; } catch { return {}; } };
const git = (dir, ...args) => { try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim(); } catch { return ''; } };

/** Turns a Git remote into a web address, without any user name or token. */
export function webAddress(remote) {
  const ssh = remote.match(/^(?:ssh:\/\/)?[^@/\s]+@([^:/]+)(?::\d+)?[:/](.+?)(?:\.git)?$/);
  if (ssh) return `https://${ssh[1]}/${ssh[2]}`;
  try { const u = new URL(remote); return /^https?:$/.test(u.protocol) ? `https://${u.host}${u.pathname.replace(/\.git$/, '')}` : ''; } catch { return ''; }
}

/** The first plain paragraph of the README, if it reads like a description: no badges, links-only lines, code or lists. */
export function readmePurpose(dir) {
  const file = list(dir).map((e) => e.name).find((f) => /^readme(\.md|\.txt)?$/i.test(f));
  if (!file) return undefined;
  const lines = text(path.join(dir, file)).replace(/<!--[\s\S]*?-->/g, '').replace(/```[\s\S]*?```/g, '').split(/\r?\n/), para = [];
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) { if (para.length) break; continue; }
    if (/^(#|[-*+]\s|\d+[.)]\s|>|\||<|!\[|\[!\[|---|===)/.test(l)) { if (para.length) break; continue; }
    para.push(l);
  }
  const plain = para.join(' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();
  if (plain.length < 15) return undefined;
  const sentences = plain.match(/[^.!?]+[.!?]+/g) ?? [plain];
  const short = sentences.slice(0, 2).map((x) => x.trim()).join(' ');
  return short.length <= 300 ? short : undefined;
}

// Libraries that point to a system the app talks to. The direction (reads or writes) is not known, so they only become hints.
const SYSTEMS = { '@vercel/blob': 'Vercel Blob', '@vercel/kv': 'Vercel KV', '@vercel/postgres': 'Postgres', pg: 'Postgres', postgres: 'Postgres', mysql2: 'MySQL', mongodb: 'MongoDB', mongoose: 'MongoDB', redis: 'Redis', ioredis: 'Redis', '@supabase/supabase-js': 'Supabase', firebase: 'Firebase', 'firebase-admin': 'Firebase', stripe: 'Stripe', openai: 'OpenAI API', '@anthropic-ai/sdk': 'Anthropic API', '@google/genai': 'Google Gemini API', '@microsoft/microsoft-graph-client': 'Microsoft 365', nodemailer: 'Email', resend: 'Email (Resend)', '@sendgrid/mail': 'Email (SendGrid)', 'better-sqlite3': 'SQLite', sqlite3: 'SQLite', '@prisma/client': 'a database (Prisma)', 'drizzle-orm': 'a database (Drizzle)' };

/** Things a person should check, because the files only hint at them. */
export function hints(dir) {
  const n = names(dir), pkg = data(path.join(dir, 'package.json')), deps = { ...pkg.dependencies, ...pkg.devDependencies }, out = [];
  const systems = [...new Set(Object.keys(deps).map((d) => SYSTEMS[d]).filter(Boolean))];
  if (systems.length) out.push(`Uses ${systems.join(', ')}. Add each one to data.reads or data.writes.`);
  if (n.has('.env') || n.has('.env.example') || n.has('.env.local') || n.has('.dev.vars')) out.push('Has environment files. Say in data.secrets_in where the secrets are managed.');
  if (n.has('index.html') && mayBeServed(dir)) out.push(`Has an index.html. If the host publishes this folder, exclude ${CARD}.`);
  return out;
}

/** What the files say about the app. Anything unknown is left out. */
export function detect(dir) {
  const n = names(dir), pkg = data(path.join(dir, 'package.json')), pub = data(path.join(dir, 'pubspec.yaml')), found = {};
  const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
  found.name = str(pkg.name) ?? str(pub.name) ?? path.basename(path.resolve(dir));
  const toml = (f, key) => text(path.join(dir, f)).match(new RegExp(`^\\s*${key}\\s*=\\s*"([^"]+)"`, 'm'))?.[1];
  found.purpose = str(pkg.description) ?? (str(pub.description) === 'A new Flutter project.' ? undefined : str(pub.description)) ?? str(toml('pyproject.toml', 'description')) ?? str(toml('Cargo.toml', 'description')) ?? str(data(path.join(dir, 'composer.json')).description) ?? readmePurpose(dir);
  const start = ['start', 'dev', 'serve'].find((s) => str(pkg.scripts?.[s]));
  const hosted = n.has('vercel.json') || n.has('.vercel') ? 'Vercel' : n.has('netlify.toml') ? 'Netlify' : undefined;
  const run = { start: start ? (start === 'start' ? 'npm start' : `npm run ${start}`) : pub.name ? 'flutter run' : undefined, hosted_on: hosted };
  if (run.start || run.hosted_on) found.run = run;
  if (n.has('.git')) found.source = webAddress(git(dir, 'remote', 'get-url', 'origin')) || undefined;
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const built = [(n.has('CLAUDE.md') || n.has('.claude')) && 'Claude Code', (n.has('.cursor') || n.has('.cursorrules')) && 'Cursor', (n.has('.windsurfrules') || n.has('.windsurf')) && 'Windsurf', fs.existsSync(path.join(dir, '.github', 'copilot-instructions.md')) && 'GitHub Copilot', deps['lovable-tagger'] && 'Lovable', (n.has('.replit') || n.has('replit.nix')) && 'Replit', n.has('.bolt') && 'Bolt'].filter(Boolean);
  if (built.length) found.built_with = built;
  return found;
}

export const gitUser = (dir) => ({ name: git(dir, 'config', 'user.name'), contact: git(dir, 'config', 'user.email') });
