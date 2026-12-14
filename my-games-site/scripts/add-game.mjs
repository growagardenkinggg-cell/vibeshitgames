#!/usr/bin/env node
// Add a game to the site.
//   node scripts/add-game.mjs <path to .html file OR folder with index.html> --title "Name" [--desc "..."] [--tags a,b] [--thumb image.png] [--slug name]
// Copies the game to games/<slug>/ and adds it to games.json. Run it again with the same slug to update a game.
import { readFileSync, writeFileSync, mkdirSync, cpSync, copyFileSync, existsSync, statSync, rmSync } from 'node:fs';
import { resolve, join, basename, extname } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const flags = {}; const pos = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) flags[args[i].slice(2)] = args[++i];
  else pos.push(args[i]);
}
const src = pos[0] && resolve(pos[0]);
if (!src || !existsSync(src) || !flags.title) {
  console.error('Usage: node scripts/add-game.mjs <game.html | game-folder> --title "Name" [--desc "..."] [--tags a,b] [--thumb image] [--slug name]');
  process.exit(1);
}
const slug = (flags.slug || flags.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
if (!slug) { console.error('Could not make a slug from the title; pass --slug.'); process.exit(1); }
const dest = join(root, 'games', slug);
if (src === dest || src.startsWith(dest + '/') || src.startsWith(dest + '\\')) { console.error('The source is already inside games/' + slug + '. Pass a copy from somewhere else.'); process.exit(1); }

const isDir = statSync(src).isDirectory();
if (isDir && !existsSync(join(src, 'index.html'))) { console.error(`${src} has no index.html`); process.exit(1); }
if (existsSync(dest)) rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
if (isDir) cpSync(src, dest, { recursive: true });
else copyFileSync(src, join(dest, 'index.html'));

let thumb = null;
if (flags.thumb) {
  const t = resolve(flags.thumb);
  if (!existsSync(t)) { console.error(`thumbnail not found: ${t}`); process.exit(1); }
  thumb = `thumb${extname(t).toLowerCase()}`;
  copyFileSync(t, join(dest, thumb));
}

const file = join(root, 'games.json');
const list = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
const old = list.find((g) => g.slug === slug);
const entry = {
  slug, title: flags.title,
  description: flags.desc ?? old?.description ?? '',
  tags: flags.tags ? flags.tags.split(',').map((s) => s.trim()).filter(Boolean) : old?.tags ?? [],
  thumb: thumb ?? old?.thumb ?? null,
  added: old?.added ?? new Date().toISOString().slice(0, 10),
};
if (!entry.thumb) delete entry.thumb;
writeFileSync(file, JSON.stringify(old ? list.map((g) => (g.slug === slug ? entry : g)) : [...list, entry], null, 2) + '\n');
console.log(`${old ? 'Updated' : 'Added'} "${entry.title}" -> /games/${slug}/\nNow commit and push (or run "vercel --prod") to publish.`);
