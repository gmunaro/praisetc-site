// Writes the release facts of tools/facts.json into the pages, so each one has a single source:
//   bun run facts            fills the pages
//   bun run facts --check    fails if a page is out of date
//   bun run facts --release  also fails while "confirmed" is false; run it before a merge
// In the HTML, <span data-fact="db.version">…</span> takes a text (no tags inside) and
// <a data-url="db.download" href="…"> takes a link, with href right after data-url. The two site.*
// facts are measured from the files. A link that may be off sits between <!--on db.patreon--> and
// <!--off-->: the pages carry nothing of it until its "on" is true.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const { confirmed, text, url, optional } = JSON.parse(readFileSync(new URL('tools/facts.json', root), 'utf8'));
// Counted with LF line ends, as GitHub Pages serves them, whatever the checkout uses.
const kb = f => (Buffer.byteLength(readFileSync(new URL(f, root), 'utf8').replaceAll('\r\n', '\n')) / 1024).toFixed(1) + ' KB';
Object.assign(text, { 'site.css': kb('assets/site.css'), 'site.js': kb('assets/site.js') });

const PAGES = ['index.html', ...['dawnbringer', 'openstrut', 'surto', 'engineering'].map(p => `projects/${p}/index.html`)];
const check = process.argv.includes('--check') || process.argv.includes('--release');
const pick = (map, key, page) => { if (!(key in map)) throw new Error(`${page}: unknown fact "${key}"`); return map[key]; };
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
let stale = 0;
for (const page of PAGES) {
  const file = new URL(page, root), old = readFileSync(file, 'utf8');
  let found = 0;
  const now = old
    .replace(/(<!--on ([^>]+)-->).*?(<!--off-->)/g, (_, open, key, close) => {
      const o = pick(optional, key, page);
      return found++, open + (o.on ? ` <a href="${esc(o.url)}">${esc(o.text)}</a>` : '') + close;
    })
    .replace(/(<(\w+)[^>]* data-fact="([^"]+)"[^>]*>)[^<]*(<\/\2>)/g, (_, open, tag, key, close) => (found++, open + esc(pick(text, key, page)) + close))
    .replace(/(data-url="([^"]+)" href=")[^"]*/g, (_, open, key) => (found++, open + esc(pick(url, key, page))));
  // A marker written another way stops the run instead of silently keeping an old fact.
  if (found != (old.match(/\bdata-(fact|url)\b|<!--on\b/gi) || []).length) throw new Error(`${page}: a data-fact or data-url marker is malformed`);
  if (now == old) continue;
  stale++;
  if (!check) writeFileSync(file, now);
  console.log(`${page}: ${check ? 'OUT OF DATE' : 'updated'}`);
}
if (!confirmed) console.log('facts.json: Dawnbringer facts are PROVISIONAL (confirmed: false)');
if ((check && stale) || (process.argv.includes('--release') && !confirmed)) process.exit(1);
console.log('facts: ok');
