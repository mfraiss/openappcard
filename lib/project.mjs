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

/** What the files say about the app. Anything unknown is left out. */
export function detect(dir) {
  const n = names(dir), pkg = data(path.join(dir, 'package.json')), pub = data(path.join(dir, 'pubspec.yaml')), found = {};
  const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
  found.name = str(pkg.name) ?? str(pub.name) ?? path.basename(path.resolve(dir));
  found.purpose = str(pkg.description) ?? (str(pub.description) === 'A new Flutter project.' ? undefined : str(pub.description));
  const start = ['start', 'dev', 'serve'].find((s) => str(pkg.scripts?.[s]));
  const hosted = n.has('vercel.json') || n.has('.vercel') ? 'Vercel' : n.has('netlify.toml') ? 'Netlify' : undefined;
  const run = { start: start ? (start === 'start' ? 'npm start' : `npm run ${start}`) : pub.name ? 'flutter run' : undefined, hosted_on: hosted };
  if (run.start || run.hosted_on) found.run = run;
  if (n.has('.git')) found.source = webAddress(git(dir, 'remote', 'get-url', 'origin')) || undefined;
  const built = [(n.has('CLAUDE.md') || n.has('.claude')) && 'Claude Code', (n.has('.cursor') || n.has('.cursorrules')) && 'Cursor'].filter(Boolean);
  if (built.length) found.built_with = built;
  return found;
}

export const gitUser = (dir) => ({ name: git(dir, 'config', 'user.name'), contact: git(dir, 'config', 'user.email') });
