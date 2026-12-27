// Draws the QR codes shown beside links that open on a phone (the .qr buttons, assets/site.js) as
// SVG files in assets/qr/, so the site makes no request to a QR service:
//   bun install && bun run qr
// Each URL gets the Pulse tag ?s=praisetc&m=qr added to its query, so the counter tells QR visits
// apart from clicks. Add a line to QRS when a page links to another phone page; the script prints the
// size each <img class="qr-code"> needs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { encode } from 'uqr';

const { url } = JSON.parse(readFileSync(new URL('facts.json', import.meta.url), 'utf8'));
const QRS = [
  { file: 'dawnbringer-beta.svg', url: url['db.android'] },
];
const TAG = { s: 'praisetc', m: 'qr' };

const root = new URL('../assets/qr/', import.meta.url);
mkdirSync(root, { recursive: true });
for (const { file, url } of QRS) {
  const u = new URL(url);
  for (const [k, v] of Object.entries(TAG)) u.searchParams.set(k, v);
  // Black modules on white with the 4-module margin scanners need, one rectangle per dark run, at a
  // whole number of pixels per module and at least 168 px wide.
  const { data, size } = encode(u.href, { ecc: 'M', border: 4 });
  let d = '';
  data.forEach((row, y) => {
    for (let x = 0; x < size; x++) {
      if (!row[x]) continue;
      let w = 1;
      while (x + w < size && row[x + w]) w++;
      d += `M${x} ${y}h${w}v1h-${w}z`;
      x += w - 1;
    }
  });
  const px = size * Math.ceil(168 / size);
  writeFileSync(new URL(file, root), `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>\n`);
  console.log(`assets/qr/${file}: ${u.href}, ${px}x${px} px`);
}
