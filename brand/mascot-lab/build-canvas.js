#!/usr/bin/env node
/* Génère les artboards du canvas PulseBrain à partir de pulse-mascot.js (source unique du dessin).
 *   node build-canvas.js <dossier-de-sortie>
 * Écrit <sortie>/project/Mascot.dc.html (composant) et <sortie>/project/MascotLab.dc.html (labo).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const P = require('./pulse-mascot.js');

const out = path.join(process.argv[2] || '.', 'project');
fs.mkdirSync(out, { recursive: true });

const ACCENTS = ['#D63B0A', '#1F5F5B', '#14532D', '#FF4F00'];

/* ---------------------------------------------------------------- Mascot.dc.html */
let branches = '';
P.VARIANTS.forEach((v) => P.MOODS.forEach((m) => {
  const first = v === 'buddy' && m === 'idle';
  const svg = P.svg(v, m, { accent: 'currentColor' })
    .replace('viewBox="0 0 160 160"', 'viewBox="0 0 160 160" width="100%" height="100%" style="display: block; overflow: visible"')
    .replace(/<(path|circle|rect|ellipse|line)([^>]*?)\s*\/>/g, '<$1$2></$1>');
  branches += `<sc-if value="{{ show.${v}_${m} }}" hint-placeholder-val="{{ ${first} }}">${svg}</sc-if>\n`;
}));

const mascotProps = {
  variant: { editor: 'enum', options: P.VARIANTS, default: 'buddy' },
  mood: { editor: 'enum', options: P.MOODS, default: 'idle' },
  size: { editor: 'enum', options: ['sm', 'md', 'lg'], default: 'lg' },
  accent: { editor: 'color', default: '#D63B0A', options: ACCENTS },
  $preview: { width: 192, height: 192 }
};

const mascot = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>PulseMascot — composant</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{margin:0}
</style>
</helmet>
<div style="width: {{ px }}px; height: {{ px }}px; color: {{ accent }}; line-height: 0; flex: none">
${branches}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='${JSON.stringify(mascotProps)}'>
class Component extends DCLogic {
  renderVals() {
    var sizes = { sm: 48, md: 96, lg: 192 };
    var v = this.props.variant || 'buddy';
    var m = this.props.mood || 'idle';
    var s = this.props.size == null ? 'lg' : this.props.size;
    var px = sizes[s] || Number(s) || 96;
    var show = {};
    ${JSON.stringify(P.VARIANTS)}.forEach(function (a) {
      ${JSON.stringify(P.MOODS)}.forEach(function (b) { show[a + '_' + b] = a === v && b === m; });
    });
    return { px: px, accent: this.props.accent || '#D63B0A', show: show };
  }
}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(out, 'Mascot.dc.html'), mascot);

/* ---------------------------------------------------------------- MascotLab.dc.html */
const SVGS = {};
P.VARIANTS.forEach((v) => { SVGS[v] = {}; P.MOODS.forEach((m) => { SVGS[v][m] = P.svg(v, m, { accent: '__A__', standalone: true }); }); });
const INFO = {};
P.VARIANTS.forEach((v) => { INFO[v] = { name: P.ART[v].name, role: P.ART[v].role }; });

const M = (v, m, size, hint) => `<dc-import name="Mascot" variant="${v}" mood="${m}" size="${size}" accent="{{ accent }}" hint-size="${hint}px,${hint}px"></dc-import>`;

const lab = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Mascot Lab — PulseBrain</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap" rel="stylesheet">
<style>
body{margin:0;background:#FAF9F7}
*{box-sizing:border-box}
a{color:#1C1917}a:hover{color:#44403C}
button,input,textarea{font-family:inherit}
button{cursor:pointer}
button:focus-visible,input:focus-visible,textarea:focus-visible,a:focus-visible{outline:2px solid #1C1917;outline-offset:2px}
.pl-m{font-family:'IBM Plex Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
.pl-hov{transition:background-color .12s cubic-bezier(.2,0,0,1)}
.pl-hov:hover{background-color:#F3F1EE !important}
.pl-toast{animation:pl-in .24s cubic-bezier(.2,0,0,1) both}
@keyframes pl-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
${P.CSS.replace(/\}/g, '}\n')}
@media (prefers-reduced-motion: reduce){*{animation:none !important;transition:none !important}}
</style>
</helmet>
<div data-lab="1" style="min-height: 100vh; background: #FAF9F7; color: #1C1917; font-family: 'IBM Plex Sans', system-ui, sans-serif; font-size: 14px; line-height: 20px">
<div style="max-width: 1240px; margin: 0 auto; padding: 24px 32px 64px; display: flex; flex-direction: column; gap: 40px">

<header style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px; padding-bottom: 16px; border-bottom: 1px solid #E7E3DE">
  <span style="display: inline-flex; align-items: baseline; gap: 3px; font-weight: 600; font-size: 18px; letter-spacing: -0.02em">pulsebrain<span aria-hidden="true" style="width: 6px; height: 6px; display: inline-block; background: {{ accent }}"></span><span style="font-weight: 400; color: #6F6A64; letter-spacing: 0; margin-left: 8px">/ Mascot Lab</span></span>
  <span class="pl-m" style="font-size: 12px; line-height: 16px; color: #6F6A64">Exploration · 5 déc. 2026 · à valider</span>
</header>

<div>
  <h1 style="margin: 0; font-size: 28px; line-height: 34px; font-weight: 600; letter-spacing: -0.01em">Mascotte : quatre pistes à comparer</h1>
  <p style="margin: 8px 0 0; max-width: 640px; color: #44403C">Même tête et même trait d’un état à l’autre. Choisissez une piste, un état et une couleur d’accent : la scène, le code et les trois écrans de PulseBrain se mettent à jour. Alma et Noé restent les référents validés tant qu’une piste n’est pas retenue.</p>
</div>

<section aria-label="Choix de la mascotte" style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start">
  <div style="flex: 1 1 300px; max-width: 380px; display: flex; flex-direction: column; gap: 24px">
    <div>
      <h2 style="margin: 0 0 8px; font-size: 13px; line-height: 20px; font-weight: 500; color: #6F6A64">Piste</h2>
      <div style="display: flex; flex-direction: column; border-top: 1px solid #E7E3DE">
        <sc-for list="{{ variants }}" as="item" hint-placeholder-count="4">
          <button class="pl-hov" onClick="{{ item.pick }}" aria-pressed="{{ item.pressed }}" style="display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 8px 12px; border: 0; border-bottom: 1px solid #E7E3DE; text-align: left; color: #1C1917; font-size: 14px; background: {{ item.bg }}; box-shadow: {{ item.bar }}">
            <dc-import name="Mascot" variant="{{ item.v }}" mood="{{ item.mood }}" size="sm" accent="{{ item.accent }}" hint-size="48px,48px"></dc-import>
            <span style="flex: 1; display: flex; flex-direction: column"><span style="font-weight: 500">{{ item.num }}. {{ item.name }}</span><span style="font-size: 13px; color: #6F6A64">{{ item.role }}</span></span>
          </button>
        </sc-for>
      </div>
    </div>
    <div>
      <h2 style="margin: 0 0 8px; font-size: 13px; line-height: 20px; font-weight: 500; color: #6F6A64">État</h2>
      <div role="group" aria-label="État" style="display: flex; gap: 2px; padding: 2px; border: 1px solid #D6D1CA; border-radius: 4px; background: #FFFFFF">
        <sc-for list="{{ moods }}" as="item" hint-placeholder-count="4">
          <button onClick="{{ item.pick }}" aria-pressed="{{ item.pressed }}" style="flex: 1; min-height: 44px; border: 0; border-radius: 2px; padding: 4px 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; background: {{ item.bg }}; color: {{ item.fg }}">{{ item.label }}<span class="pl-m" style="font-size: 11px; line-height: 14px; color: {{ item.sub }}">{{ item.code }}</span></button>
        </sc-for>
      </div>
    </div>
    <div>
      <h2 style="margin: 0 0 8px; font-size: 13px; line-height: 20px; font-weight: 500; color: #6F6A64">Taille</h2>
      <div role="group" aria-label="Taille" style="display: flex; gap: 2px; padding: 2px; border: 1px solid #D6D1CA; border-radius: 4px; background: #FFFFFF">
        <sc-for list="{{ sizes }}" as="item" hint-placeholder-count="3">
          <button onClick="{{ item.pick }}" aria-pressed="{{ item.pressed }}" style="flex: 1; min-height: 44px; border: 0; border-radius: 2px; padding: 4px 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; background: {{ item.bg }}; color: {{ item.fg }}">{{ item.label }}<span class="pl-m" style="font-size: 11px; line-height: 14px; color: {{ item.sub }}">{{ item.px }} px</span></button>
        </sc-for>
      </div>
    </div>
    <div>
      <h2 style="margin: 0 0 8px; font-size: 13px; line-height: 20px; font-weight: 500; color: #6F6A64">Couleur d’accent <span class="pl-m" style="font-size: 12px; margin-left: 6px">--accent-color</span></h2>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
        <sc-for list="{{ swatches }}" as="item" hint-placeholder-count="4">
          <button onClick="{{ item.pick }}" aria-pressed="{{ item.pressed }}" aria-label="{{ item.label }}" title="{{ item.label }}" style="width: 44px; height: 44px; padding: 0; border-radius: 4px; background: #FFFFFF; display: flex; align-items: center; justify-content: center; border: 1px solid {{ item.border }}; box-shadow: {{ item.ring }}"><span style="width: 28px; height: 28px; border-radius: 2px; display: block; background: {{ item.hex }}"></span></button>
        </sc-for>
        <label style="display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 10px; border: 1px solid #D6D1CA; border-radius: 4px; background: #FFFFFF; cursor: pointer">
          <input type="color" value="{{ accent }}" onChange="{{ onPick }}" aria-label="Couleur personnalisée" style="width: 24px; height: 24px; border: 0; padding: 0; background: none; cursor: pointer">
          <span class="pl-m" style="font-size: 12px">{{ accentUpper }}</span>
        </label>
      </div>
    </div>
  </div>

  <div style="flex: 999 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 16px">
    <div style="background: #FFFFFF; border: 1px solid #E7E3DE; border-radius: 6px; display: flex; flex-direction: column">
      <div class="pl-m" style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 12px 16px; border-bottom: 1px solid #E7E3DE; font-size: 12px; line-height: 16px; color: #6F6A64"><span>{{ stageMeta }}</span><span>{{ moodLabel }}</span></div>
      <div style="min-height: 300px; display: flex; align-items: center; justify-content: center; padding: 24px">
        <dc-import name="Mascot" variant="{{ variant }}" mood="{{ mood }}" size="{{ size }}" accent="{{ accent }}" hint-size="192px,192px"></dc-import>
      </div>
      <div role="group" aria-label="Les 4 états" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 1px solid #E7E3DE">
        <sc-for list="{{ moods }}" as="item" hint-placeholder-count="4">
          <button class="pl-hov" onClick="{{ item.pick }}" aria-pressed="{{ item.pressed }}" style="border: 0; border-right: 1px solid #E7E3DE; background: transparent; padding: 12px 8px; display: flex; flex-direction: column; align-items: center; gap: 6px; min-height: 44px; font-size: 13px; color: {{ item.tabFg }}; font-weight: {{ item.tabWeight }}; box-shadow: {{ item.tabBar }}">
            <dc-import name="Mascot" variant="{{ item.variant }}" mood="{{ item.code }}" size="sm" accent="{{ item.accent }}" hint-size="48px,48px"></dc-import>
            <span>{{ item.label }}</span>
          </button>
        </sc-for>
      </div>
    </div>

    <div style="border: 1px solid #E7E3DE; border-radius: 6px; background: #FFFFFF">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 8px 8px 12px; border-bottom: 1px solid #E7E3DE">
        <div role="group" aria-label="Format du code" style="display: flex; gap: 4px">
          <button onClick="{{ tabComponent }}" aria-pressed="{{ tabCompPressed }}" style="min-height: 32px; padding: 0 10px; border: 0; border-radius: 4px; font-size: 13px; background: {{ tabCompBg }}; color: #1C1917">Composant</button>
          <button onClick="{{ tabSvg }}" aria-pressed="{{ tabSvgPressed }}" style="min-height: 32px; padding: 0 10px; border: 0; border-radius: 4px; font-size: 13px; background: {{ tabSvgBg }}; color: #1C1917">SVG</button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
          <span class="pl-m" role="status" style="font-size: 12px; color: #17803D">{{ copied }}</span>
          <button class="pl-hov" onClick="{{ copyComponent }}" style="min-height: 32px; padding: 0 12px; border-radius: 4px; border: 1px solid #D6D1CA; background: transparent; color: #1C1917; font-size: 13px; font-weight: 500">Copier le composant</button>
          <button onClick="{{ copySvg }}" style="min-height: 32px; padding: 0 12px; border-radius: 4px; border: 0; background: #1C1917; color: #FFFFFF; font-size: 13px; font-weight: 500">Copier le SVG</button>
        </div>
      </div>
      <textarea class="pl-m" readonly aria-label="Code" value="{{ code }}" onChange="{{ noop }}" spellcheck="false" style="display: block; width: 100%; height: 200px; margin: 0; padding: 12px; border: 0; border-radius: 0 0 6px 6px; resize: vertical; background: #FAF9F7; color: #44403C; font-size: 12px; line-height: 16px"></textarea>
    </div>
  </div>
</section>

<section aria-label="Mise en situation" style="display: flex; flex-direction: column; gap: 16px">
  <div style="display: flex; flex-direction: column; gap: 4px; padding-bottom: 12px; border-bottom: 1px solid #1C1917">
    <h2 style="margin: 0; font-size: 16px; line-height: 24px; font-weight: 600">Dans PulseBrain · Lucas Martin</h2>
    <span class="pl-m" style="font-size: 12px; line-height: 16px; color: #6F6A64">Développeur Fullstack · Agence de Lille · Jour 2 · Niveau 2 · 210 XP</span>
  </div>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px">

    <figure style="margin: 0; display: flex; flex-direction: column; gap: 8px">
      <figcaption style="display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: #6F6A64"><span>1. Demander au Company Brain</span><span class="pl-m" style="font-size: 12px">tiroir de quête</span></figcaption>
      <div style="position: relative; min-height: 470px; padding: 16px; background: #F3F1EE; border: 1px solid #E7E3DE; border-radius: 6px; overflow: hidden">
        <div style="position: absolute; top: 16px; right: 16px; bottom: 16px; left: 16px; background: #FFFFFF; border-radius: 6px; box-shadow: 0 12px 32px -8px rgba(28, 25, 23, 0.18), 0 0 0 1px rgba(28, 25, 23, 0.06); display: flex; flex-direction: column">
          <div style="padding: 16px; display: flex; flex-direction: column; gap: 6px; border-bottom: 1px solid #E7E3DE">
            <span class="pl-m" style="font-size: 12px; line-height: 16px; color: #6F6A64">Quête essentielle · Jour 2 · 15 min</span>
            <h3 style="margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; letter-spacing: -0.01em">Signer la charte sécurité</h3>
            <span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #44403C"><span aria-hidden="true" style="width: 6px; height: 6px; border-radius: 2px; display: inline-block; background: {{ accent }}"></span>En cours</span>
            <p style="margin: 4px 0 0; font-size: 13px; color: #44403C">Lisez la charte informatique de l’agence de Lille, puis signez-la dans Yousign. Elle conditionne votre accès au dépôt de code.</p>
          </div>
          <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
            <h4 style="margin: 0; font-size: 13px; font-weight: 600">Demander au Company Brain</h4>
            <div style="display: flex; gap: 12px; align-items: flex-start">
              <dc-import name="Mascot" variant="{{ variant }}" mood="{{ askMood }}" size="sm" accent="{{ accent }}" hint-size="48px,48px"></dc-import>
              <div aria-live="polite" style="flex: 1; padding: 10px 12px; background: #F3F1EE; border-radius: 6px; font-size: 13px; line-height: 20px; color: #44403C">
                <sc-if value="{{ ask0 }}" hint-placeholder-val="{{ true }}"><span>Une question sur cette quête ? Je cherche la réponse dans la documentation de l’agence.</span><span class="pl-m" style="display: block; margin-top: 4px; font-size: 12px; line-height: 16px; color: #6F6A64">Synchronisé il y a 4 min</span></sc-if>
                <sc-if value="{{ ask1 }}" hint-placeholder-val="{{ false }}"><span>Je cherche dans Notion, Drive et Slack.</span><span class="pl-m" style="display: block; margin-top: 4px; font-size: 12px; line-height: 16px; color: #6F6A64">1 248 documents · Sécurité, RH, Onboarding</span></sc-if>
                <sc-if value="{{ ask2 }}" hint-placeholder-val="{{ false }}"><span>La signature ouvre votre accès au dépôt GitLab, en général sous 1 h. Sans signature, l’accès reste bloqué.</span><span class="pl-m" style="display: block; margin-top: 4px; font-size: 12px; line-height: 16px; color: #6F6A64">Charte sécurité v3 · p. 2 · mise à jour le 12 nov.</span></sc-if>
              </div>
            </div>
            <form onSubmit="{{ onAsk }}" style="display: flex; gap: 8px">
              <label for="pl-q" style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Votre question</label>
              <input id="pl-q" value="{{ question }}" onChange="{{ onQuestion }}" placeholder="Posez votre question" style="flex: 1; min-width: 0; height: 36px; padding: 0 10px; border: 1px solid #D6D1CA; border-radius: 4px; background: #FFFFFF; font-size: 14px; color: #1C1917">
              <button type="submit" style="min-height: 36px; padding: 0 12px; border: 0; border-radius: 4px; background: #1C1917; color: #FFFFFF; font-size: 13px; font-weight: 500">Demander</button>
            </form>
            <sc-if value="{{ ask0 }}" hint-placeholder-val="{{ true }}">
              <button onClick="{{ askSuggestion }}" style="align-self: flex-start; min-height: 32px; padding: 4px 0; border: 0; background: none; text-align: left; font-size: 13px; color: #44403C; text-decoration: underline; text-underline-offset: 3px">Que se passe-t-il si je ne signe pas aujourd’hui ?</button>
            </sc-if>
            <sc-if value="{{ askDone }}" hint-placeholder-val="{{ false }}">
              <button onClick="{{ askReset }}" style="align-self: flex-start; min-height: 32px; padding: 4px 0; border: 0; background: none; text-align: left; font-size: 13px; color: #44403C; text-decoration: underline; text-underline-offset: 3px">Poser une autre question</button>
            </sc-if>
          </div>
        </div>
      </div>
    </figure>

    <figure style="margin: 0; display: flex; flex-direction: column; gap: 8px">
      <figcaption style="display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: #6F6A64"><span>2. Passage de niveau</span><span class="pl-m" style="font-size: 12px">toast · 6 s</span></figcaption>
      <div style="position: relative; min-height: 470px; padding: 16px; background: #F3F1EE; border: 1px solid #E7E3DE; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; gap: 10px">
        <div aria-hidden="true" style="display: flex; flex-direction: column; gap: 10px; padding: 8px">
          <div style="width: 40%; height: 12px; border-radius: 2px; background: #D6D1CA"></div>
          <div style="width: 90%; height: 8px; border-radius: 2px; background: #E7E3DE"></div>
          <div style="width: 80%; height: 8px; border-radius: 2px; background: #E7E3DE"></div>
          <div style="width: 86%; height: 8px; border-radius: 2px; background: #E7E3DE"></div>
          <div style="width: 50%; height: 8px; border-radius: 2px; background: #E7E3DE"></div>
        </div>
        <button class="pl-hov" onClick="{{ replayToast }}" style="align-self: flex-start; margin: 8px; min-height: 32px; padding: 0 12px; border: 1px solid #D6D1CA; border-radius: 4px; background: #FFFFFF; color: #1C1917; font-size: 13px; font-weight: 500">Rejouer le toast</button>
        <sc-if value="{{ toastOn }}" hint-placeholder-val="{{ true }}">
          <div class="pl-toast" role="status" style="position: absolute; right: 16px; bottom: 16px; left: 16px; max-width: 340px; margin-left: auto; padding: 12px; display: flex; gap: 12px; align-items: flex-start; background: #FFFFFF; border-radius: 6px; box-shadow: 0 12px 32px -8px rgba(28, 25, 23, 0.18), 0 0 0 1px rgba(28, 25, 23, 0.06)">
            <dc-import name="Mascot" variant="{{ variant }}" mood="celebrating" size="sm" accent="{{ accent }}" hint-size="48px,48px"></dc-import>
            <div style="flex: 1; min-width: 0">
              <div style="font-weight: 600">Niveau 3 atteint</div>
              <div class="pl-m" style="margin-top: 2px; font-size: 12px; line-height: 16px; color: #6F6A64">Onboarding à 55% · 6/11</div>
              <div aria-hidden="true" style="display: flex; gap: 2px; margin-top: 8px">
                <span style="flex: 1; height: 6px; border-radius: 2px; background: #1C1917"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #1C1917"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #1C1917"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #1C1917"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #1C1917"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #1C1917"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: {{ accent }}"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #E7E3DE"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #E7E3DE"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #E7E3DE"></span><span style="flex: 1; height: 6px; border-radius: 2px; background: #E7E3DE"></span>
              </div>
              <a href="#parcours" style="display: inline-block; margin-top: 10px; font-size: 13px">Voir le parcours</a>
            </div>
            <button class="pl-hov" onClick="{{ closeToast }}" aria-label="Fermer" style="width: 32px; height: 32px; margin: -4px -4px 0 0; padding: 0; border: 0; border-radius: 4px; background: transparent; color: #6F6A64; display: flex; align-items: center; justify-content: center; flex: none"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>
          </div>
        </sc-if>
      </div>
    </figure>

    <figure style="margin: 0; display: flex; flex-direction: column; gap: 8px">
      <figcaption style="display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: #6F6A64"><span>3. État vide</span><span class="pl-m" style="font-size: 12px">liste du jour</span></figcaption>
      <div style="min-height: 470px; padding: 16px; background: #F3F1EE; border: 1px solid #E7E3DE; border-radius: 6px; display: flex">
        <div style="flex: 1; background: #FFFFFF; border: 1px solid #E7E3DE; border-radius: 6px; display: flex; flex-direction: column">
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid #E7E3DE">
            <h3 style="margin: 0; font-size: 14px; font-weight: 600">Quêtes du jour</h3>
            <span class="pl-m" style="font-size: 12px; color: #6F6A64">5/5 · Jour 2</span>
          </div>
          <div style="display: flex; align-items: center; gap: 10px; min-height: 36px; padding: 0 16px; border-bottom: 1px solid #E7E3DE; font-size: 13px; color: #6F6A64"><span aria-hidden="true" style="width: 6px; height: 6px; border-radius: 2px; background: #17803D"></span><span style="flex: 1">Installer l’environnement local</span><span class="pl-m" style="font-size: 12px">Terminé</span></div>
          <div style="display: flex; align-items: center; gap: 10px; min-height: 36px; padding: 0 16px; border-bottom: 1px solid #E7E3DE; font-size: 13px; color: #6F6A64"><span aria-hidden="true" style="width: 6px; height: 6px; border-radius: 2px; background: #17803D"></span><span style="flex: 1">Signer la charte sécurité</span><span class="pl-m" style="font-size: 12px">Terminé</span></div>
          <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 24px 20px; text-align: center">
            ${M('{{ variant }}', 'empty', 'md', 96)}
            <h3 style="margin: 8px 0 0; font-size: 16px; line-height: 24px; font-weight: 600">Toutes les quêtes du Jour 2 sont terminées</h3>
            <p style="margin: 0; max-width: 300px; font-size: 13px; color: #44403C">Prenez un café. Demain, point d’étape avec Sarah Lefebvre à 10 h, puis votre première revue de code.</p>
            <span class="pl-m" style="font-size: 12px; color: #6F6A64">Jour 3 · 4 quêtes · 2 h 30</span>
            <button class="pl-hov" style="margin-top: 8px; min-height: 40px; padding: 0 12px; border: 1px solid #D6D1CA; border-radius: 4px; background: transparent; color: #1C1917; font-size: 13px; font-weight: 500">Voir le Jour 3</button>
          </div>
        </div>
      </div>
    </figure>

  </div>
</section>

<section aria-label="Toutes les combinaisons" style="display: flex; flex-direction: column">
  <div style="display: flex; flex-direction: column; gap: 4px; padding-bottom: 12px">
    <h2 style="margin: 0; font-size: 16px; line-height: 24px; font-weight: 600">Comparer les 16 combinaisons</h2>
    <span class="pl-m" style="font-size: 12px; line-height: 16px; color: #6F6A64">4 pistes × 4 états · cliquez pour charger dans la scène</span>
  </div>
  <div style="overflow-x: auto; border-top: 1px solid #E7E3DE">
    <div style="min-width: 640px">
      <div style="display: grid; grid-template-columns: 160px repeat(4, minmax(0, 1fr)); border-bottom: 1px solid #E7E3DE">
        <span style="padding: 8px 12px; font-size: 13px; font-weight: 500; color: #6F6A64">Piste</span>
        <sc-for list="{{ moods }}" as="item" hint-placeholder-count="4"><span style="padding: 8px 12px; font-size: 13px; font-weight: 500; color: #6F6A64">{{ item.label }} <span class="pl-m" style="font-size: 12px">{{ item.code }}</span></span></sc-for>
      </div>
      <sc-for list="{{ grid }}" as="row" hint-placeholder-count="4">
        <div style="display: grid; grid-template-columns: 160px repeat(4, minmax(0, 1fr)); align-items: center; border-bottom: 1px solid #E7E3DE">
          <span style="padding: 8px 12px; font-weight: 500">{{ row.name }}</span>
          <sc-for list="{{ row.cells }}" as="cell" hint-placeholder-count="4">
            <div style="padding: 4px">
              <button class="pl-hov" onClick="{{ cell.pick }}" aria-pressed="{{ cell.pressed }}" aria-label="{{ cell.label }}" style="width: 100%; min-height: 84px; border: 0; border-radius: 4px; display: flex; align-items: center; justify-content: center; background: {{ cell.bg }}; box-shadow: {{ cell.ring }}">
                <dc-import name="Mascot" variant="{{ cell.v }}" mood="{{ cell.m }}" size="72" accent="{{ cell.accent }}" hint-size="72px,72px"></dc-import>
              </button>
            </div>
          </sc-for>
        </div>
      </sc-for>
    </div>
  </div>
</section>

<footer class="pl-m" style="display: flex; flex-wrap: wrap; gap: 8px 24px; padding-top: 16px; border-top: 1px solid #E7E3DE; font-size: 12px; line-height: 16px; color: #6F6A64">
  <span>viewBox 160 × 160</span><span>Trait encre #1C1917 · 1,75 px non proportionnel</span><span>1 détail en var(--accent-color)</span><span>Animations coupées si prefers-reduced-motion</span>
</footer>

</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":2300}}'>
var PL_SVGS = ${JSON.stringify(SVGS)};
var PL_INFO = ${JSON.stringify(INFO)};
var PL_LABELS = ${JSON.stringify(P.MOOD_LABELS)};
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { variant: 'buddy', mood: 'idle', size: 'lg', accent: '#D63B0A', tab: 'component', copied: '', asking: 0, question: '', toastOn: true };
  }
  componentWillUnmount() { clearTimeout(this.askT); clearTimeout(this.copyT); clearTimeout(this.toastT); }
  snippet() {
    var s = this.state;
    return '<PulseMascot variant="' + s.variant + '" mood="' + s.mood + '" size="' + s.size + '" />\\n\\n' +
      '/* Thème : la couleur d’accent du dessin */\\n:root { --accent-color: ' + s.accent + '; }\\n\\n' +
      '<!-- Sans framework : brand/mascot-lab/pulse-mascot.js -->\\n' +
      '<pulse-mascot variant="' + s.variant + '" mood="' + s.mood + '" size="' + s.size + '"></pulse-mascot>';
  }
  svgCode() {
    var s = this.state, px = { sm: 48, md: 96, lg: 192 }[s.size];
    return PL_SVGS[s.variant][s.mood]
      .replace('viewBox="0 0 160 160"', 'viewBox="0 0 160 160" width="' + px + '" height="' + px + '"')
      .split('__A__').join('var(--accent-color, ' + s.accent + ')');
  }
  copy(e, text, label) {
    var self = this;
    var area = e && e.currentTarget && e.currentTarget.closest('[data-lab]');
    area = area && area.querySelector('textarea');
    var done = function (msg) {
      self.setState({ copied: msg });
      clearTimeout(self.copyT);
      self.copyT = setTimeout(function () { self.setState({ copied: '' }); }, 2400);
    };
    var fallback = function () {
      try {
        if (!area) throw new Error('no area');
        area.focus(); area.select();
        if (!document.execCommand('copy')) throw new Error('refused');
        done(label + ' copié');
      } catch (err) { done('Code sélectionné : Ctrl+C pour copier'); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(label + ' copié'); }, fallback);
    } else { fallback(); }
  }
  ask() {
    var self = this;
    clearTimeout(this.askT);
    this.setState({ asking: 1, question: this.state.question || 'Que se passe-t-il si je ne signe pas aujourd’hui ?' });
    this.askT = setTimeout(function () { self.setState({ asking: 2 }); }, 1800);
  }
  renderVals() {
    var self = this, s = this.state;
    var set = function (p) { return function () { self.setState(p); }; };
    var sizes = { sm: 48, md: 96, lg: 192 };
    var moodBtn = { idle: 'Disponible', thinking: 'Recherche', celebrating: 'Validation', empty: 'Pause' };
    var variants = ${JSON.stringify(P.VARIANTS)};
    var moodsList = ${JSON.stringify(P.MOODS)};
    var accents = [['#D63B0A', 'Signal'], ['#1F5F5B', 'Sauge'], ['#14532D', 'Vert forêt'], ['#FF4F00', 'Orange international']];
    return {
      variant: s.variant, mood: s.mood, size: s.size, accent: s.accent,
      accentUpper: String(s.accent).toUpperCase(),
      stageMeta: s.variant + ' · ' + s.mood + ' · ' + s.size + ' · ' + sizes[s.size] + ' px',
      moodLabel: PL_LABELS[s.mood],
      variants: variants.map(function (v, i) {
        var on = s.variant === v;
        return { v: v, num: i + 1, name: PL_INFO[v].name, role: PL_INFO[v].role, mood: s.mood, accent: s.accent,
          pick: set({ variant: v }), pressed: String(on), bg: on ? '#F3F1EE' : 'transparent',
          bar: on ? 'inset 2px 0 0 ' + s.accent : 'inset 2px 0 0 transparent' };
      }),
      moods: moodsList.map(function (m) {
        var on = s.mood === m;
        return { code: m, label: moodBtn[m], variant: s.variant, accent: s.accent, pick: set({ mood: m }), pressed: String(on),
          bg: on ? '#1C1917' : 'transparent', fg: on ? '#FFFFFF' : '#44403C', sub: on ? '#D6D1CA' : '#6F6A64',
          tabFg: on ? '#1C1917' : '#44403C', tabWeight: on ? '500' : '400',
          tabBar: on ? 'inset 0 -2px 0 ' + s.accent : 'inset 0 -2px 0 transparent' };
      }),
      sizes: ['sm', 'md', 'lg'].map(function (z) {
        var on = s.size === z;
        return { label: z, px: sizes[z], pick: set({ size: z }), pressed: String(on),
          bg: on ? '#1C1917' : 'transparent', fg: on ? '#FFFFFF' : '#44403C', sub: on ? '#D6D1CA' : '#6F6A64' };
      }),
      swatches: accents.map(function (a) {
        var on = String(s.accent).toUpperCase() === a[0];
        return { hex: a[0], label: a[1] + ' ' + a[0], pick: set({ accent: a[0] }), pressed: String(on),
          border: on ? '#1C1917' : '#D6D1CA', ring: on ? 'inset 0 0 0 1px #1C1917' : 'none' };
      }),
      onPick: function (e) { self.setState({ accent: e.target.value }); },
      tabComponent: set({ tab: 'component' }), tabSvg: set({ tab: 'svg' }),
      tabCompPressed: String(s.tab === 'component'), tabSvgPressed: String(s.tab === 'svg'),
      tabCompBg: s.tab === 'component' ? '#F3F1EE' : 'transparent', tabSvgBg: s.tab === 'svg' ? '#F3F1EE' : 'transparent',
      code: s.tab === 'svg' ? this.svgCode() : this.snippet(),
      noop: function () {},
      copied: s.copied,
      copyComponent: function (e) { self.copy(e, self.snippet(), 'Composant'); },
      copySvg: function (e) { self.copy(e, self.svgCode(), 'SVG'); },
      askMood: s.asking === 1 || s.mood === 'thinking' ? 'thinking' : 'idle',
      ask0: s.asking === 0, ask1: s.asking === 1, ask2: s.asking === 2, askDone: s.asking !== 0,
      question: s.question,
      onQuestion: function (e) { self.setState({ question: e.target.value }); },
      onAsk: function (e) { if (e && e.preventDefault) e.preventDefault(); self.ask(); },
      askSuggestion: function () { self.setState({ question: 'Que se passe-t-il si je ne signe pas aujourd’hui ?' }); self.ask(); },
      askReset: function () { clearTimeout(self.askT); self.setState({ asking: 0, question: '' }); },
      toastOn: s.toastOn,
      closeToast: set({ toastOn: false }),
      replayToast: function () {
        self.setState({ toastOn: false });
        clearTimeout(self.toastT);
        self.toastT = setTimeout(function () { self.setState({ toastOn: true }); }, 80);
      },
      grid: variants.map(function (v) {
        return { name: PL_INFO[v].name, cells: moodsList.map(function (m) {
          var on = s.variant === v && s.mood === m;
          return { v: v, m: m, accent: s.accent, label: PL_INFO[v].name + ', ' + moodBtn[m], pressed: String(on),
            pick: set({ variant: v, mood: m }), bg: on ? '#F3F1EE' : 'transparent', ring: on ? 'inset 0 0 0 1px #1C1917' : 'none' };
        }) };
      })
    };
  }
}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(out, 'MascotLab.dc.html'), lab);
console.log('OK', fs.statSync(path.join(out, 'Mascot.dc.html')).size, fs.statSync(path.join(out, 'MascotLab.dc.html')).size);
