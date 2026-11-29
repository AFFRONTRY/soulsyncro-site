// Photographie chaque visuel de visuels-en.html en WebP 720 × 900 dans
// ../../images/en/<id>.webp, pour le diaporama de soulsyncro.ci/en/.
//
//   node source/visuels/rendre.mjs
//
// puppeteer-core n'est pas une dépendance du site : il est installé hors des
// dépôts, dans E:\APP DE REMCONTRE\outils\puppeteer, et pilote le Chrome déjà
// installé. PUPPETEER_DIR et CHROME permettent de changer l'un ou l'autre.

import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const OUTILS = process.env.PUPPETEER_DIR ?? join(ICI, '..', '..', '..', 'outils', 'puppeteer');
const puppeteer = createRequire(join(OUTILS, 'package.json'))('puppeteer-core');
const SORTIE = join(ICI, '..', '..', 'images', 'en');
mkdirSync(SORTIE, { recursive: true });

const navigateur = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--allow-file-access-from-files', '--hide-scrollbars'],
});
const page = await navigateur.newPage();
// Les visuels sont dessinés en 1080 × 1350 ; le site les sert en 720 × 900.
await page.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 2 / 3 });
await page.goto(pathToFileURL(join(ICI, 'visuels-en.html')).href, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
for (const post of await page.$$('.post')) {
  const id = await post.evaluate((e) => e.id);
  await post.screenshot({ path: join(SORTIE, `${id}.webp`), type: 'webp', quality: 82 });
  console.log(`images/en/${id}.webp`);
}

// L'image d'aperçu de partage (og:image), 1200 × 630, en JPEG : WhatsApp ne lit
// pas toujours le WebP. Elle se photographie à sa taille réelle.
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(join(ICI, 'apercu.html')).href, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
for (const apercu of await page.$$('.apercu')) {
  const id = await apercu.evaluate((e) => e.id);
  await apercu.screenshot({ path: join(ICI, '..', '..', 'images', `${id}.jpg`), type: 'jpeg', quality: 86 });
  console.log(`images/${id}.jpg`);
}
await navigateur.close();
