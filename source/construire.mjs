// Fabrique les deux pages du site à partir d'un seul modèle :
//   index.html     (français, https://soulsyncro.ci/)
//   en/index.html  (anglais, https://soulsyncro.ci/en/)
//
//   node source/construire.mjs
//
// Pourquoi un modèle : deux copies d'une même page divergent toujours. Ici, la
// mise en page n'existe qu'une fois (page.html), le français y est écrit à sa
// place, et l'anglais vit à côté, clé par clé (anglais.mjs).
//
// Dans page.html :
//   {{cle|texte français}}  un texte, traduit par anglais[cle] ;
//   {{=nom}}                une valeur propre à la langue (chemins, liens…) ;
//   [[marque]]              dans un texte : le nom en logo, dans la phrase.
//
// Le script refuse de rien écrire si une clé manque d'un côté, si une même clé
// porte deux textes français différents, ou s'il reste une marque non remplacée.
// index.html et en/index.html ne se modifient jamais à la main.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { anglais } from './anglais.mjs';
import { profils } from './profils.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SITE = join(ICI, '..');
const modele = readFileSync(join(ICI, 'page.html'), 'utf8');

const TEXTE = /\{\{([a-z0-9_]+)\|([^}]*)\}\}/g;
const VALEUR = /\{\{=([a-z0-9_]+)\}\}/g;
const MARQUE = '<span class="nom-marque en-ligne">Soul<span class="syncro">Syncro</span><span class="point"></span></span>';

const erreurs = [];

// En français, « : ; ? ! » et les guillemets ne se séparent jamais du mot qui
// les précède : une espace insécable, sinon le « : » peut partir seul en début
// de ligne. Seulement dans les textes : le CSS et le script en ont aussi.
const typographie = (texte) => texte.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');

profils.fr = profils.fr.map((p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typographie(v)])));

// 1. Les textes français du modèle, et leur pendant anglais.
const francais = new Map();
for (const [, cle, texte] of modele.matchAll(TEXTE)) {
  if (francais.has(cle) && francais.get(cle) !== texte) erreurs.push(`« ${cle} » porte deux textes français différents.`);
  francais.set(cle, texte);
}
for (const cle of francais.keys()) if (!(cle in anglais)) erreurs.push(`« ${cle} » n'a pas de traduction dans anglais.mjs.`);
for (const cle of Object.keys(anglais)) if (!francais.has(cle)) erreurs.push(`« ${cle} » est dans anglais.mjs mais plus dans page.html.`);
if (profils.fr.length !== profils.en.length) erreurs.push('profils.mjs : pas le même nombre de profils dans les deux langues.');

// 2. Ce qui change d'une langue à l'autre, hors des textes.
const LANGUES = {
  fr: { fichier: 'index.html', racine: '', url: 'https://soulsyncro.ci/', lien_fr: './', lien_en: 'en/', lien_autre: 'en/', visuels: '', locale: 'fr_FR', locale_autre: 'en_GB' },
  en: { fichier: 'en/index.html', racine: '../', url: 'https://soulsyncro.ci/en/', lien_fr: '../', lien_en: './', lien_autre: '../', visuels: 'en/', locale: 'en_GB', locale_autre: 'fr_FR' },
};

const pages = {};
for (const [lang, l] of Object.entries(LANGUES)) {
  const premier = profils[lang][0];
  const valeurs = {
    lang, racine: l.racine, url: l.url, lien_fr: l.lien_fr, lien_en: l.lien_en, lien_autre: l.lien_autre, visuels: l.visuels,
    locale: l.locale, locale_autre: l.locale_autre,
    courant_fr: lang === 'fr' ? 'aria-current="page"' : '',
    courant_en: lang === 'en' ? 'aria-current="page"' : '',
    profils: JSON.stringify(profils[lang]).replace(/</g, '\\u003c'),
    p_photo: premier.photo, p_alt: premier.alt, p_nom: premier.nom, p_lieu: premier.lieu,
    p_score: premier.score, p_r1: premier.r1, p_r2: premier.r2, p_v: premier.v,
  };
  let html = modele
    .replace(TEXTE, (_, cle, fr) => (lang === 'fr' ? typographie(fr) : anglais[cle] ?? ''))
    .replace(VALEUR, (_, nom) => {
      if (!(nom in valeurs)) { erreurs.push(`{{=${nom}}} : valeur inconnue.`); return ''; }
      return valeurs[nom];
    })
    .replaceAll('[[marque]]', MARQUE);
  if (/\{\{|\}\}|\[\[/.test(html)) erreurs.push(`${l.fichier} : une marque du modèle n'a pas été remplacée.`);
  // L'avertissement va après le doctype : rien ne doit le précéder.
  html = html.replace('<!doctype html>\n', '<!doctype html>\n<!-- Page engendrée par source/construire.mjs depuis source/page.html : ne pas la modifier à la main. -->\n');
  pages[l.fichier] = html;
}

if (erreurs.length) {
  console.error('Rien n\'a été écrit :\n- ' + erreurs.join('\n- '));
  process.exit(1);
}
for (const [fichier, html] of Object.entries(pages)) {
  mkdirSync(dirname(join(SITE, fichier)), { recursive: true });
  writeFileSync(join(SITE, fichier), html);
  console.log(`${fichier} (${francais.size} textes)`);
}
