import { mkdir, writeFile } from 'node:fs/promises';
const response = await fetch(
  'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap',
  {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
  },
);
if (!response.ok) throw new Error('Font stylesheet could not be downloaded');
const css = await response.text();
const matches = [...css.matchAll(/url\((https:[^)]+)\) format\('(woff2|truetype)'\)/g)];
const match = matches.at(-1);
if (!match) throw new Error('Font file not found');
const font = await fetch(match[1]);
if (!font.ok) throw new Error('Font download failed');
await mkdir('public/fonts', { recursive: true });
await writeFile('public/fonts/space-grotesk.woff2', Buffer.from(await font.arrayBuffer()));
console.log(`Downloaded Space Grotesk (${match[2]}).`);
