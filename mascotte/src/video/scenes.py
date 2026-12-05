"""
Génère les scènes HTML de la vidéo de démo de Bado (1280x720), dans src/video/build/.
Étape 1 de la vidéo : python3 src/video/scenes.py   (depuis mascotte/)
Étape 2 : node src/video/capture.mjs                  (images PNG via Chromium headless)
Étape 3 : swiftc -O src/video/encode.swift -o src/video/build/encode && src/video/build/encode …  (voir README)
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.dirname(HERE))
import bado as B
from bado import bado

CSS = open(os.path.join(ROOT, "animations", "bado.css"), encoding="utf-8").read().split("@media (prefers-reduced-motion")[0]
OUT = os.path.join(HERE, "build") + "/"
os.makedirs(OUT, exist_ok=True)
INK, MUTED, BG, CORAL = "#1F1A17", "#5E554E", "#F6F3EF", "#EC5638"
FONT = "font-family:'Bricolage Grotesque',sans-serif;font-weight:800"

EXTRA_CSS = """
html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#F6F3EF;font-family:Inter,system-ui,sans-serif}
.scene{width:1280px;height:720px;box-sizing:border-box;padding:56px 64px;display:flex;flex-direction:column;gap:28px}
.fade{animation:sceneFade var(--d) linear both}
@keyframes sceneFade{0%{opacity:0}7%,93%{opacity:1}100%{opacity:0}}
.tile{background:#fff;border-radius:22px;padding:18px;display:flex;flex-direction:column;align-items:center;gap:10px;box-sizing:border-box}
.label{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:22px;color:#1F1A17}
.sub{font-size:15px;color:#5E554E;text-align:center;line-height:1.4}
.follow .pupil{animation:orbit 2.4s infinite linear}
@keyframes orbit{0%,100%{transform:translate(5px,0)}25%{transform:translate(0,4px)}50%{transform:translate(-5px,0)}75%{transform:translate(0,-4px)}}
.cursor{position:absolute;left:50%;top:45%;animation:corbit 2.4s infinite linear}
@keyframes corbit{0%,100%{transform:translate(110px,-10px)}25%{transform:translate(0,90px)}50%{transform:translate(-120px,-10px)}75%{transform:translate(0,-110px)}}
.cyc{position:absolute;inset:0;opacity:0;transform-origin:50% 92%;animation:cyc 7.2s infinite}
@keyframes cyc{0%{opacity:1;transform:scale(1.15,.85)}4%{transform:scale(.92,1.08)}8%{transform:scale(1.04,.97)}12%{transform:none}16.6%{opacity:1}16.7%,100%{opacity:0}}
"""

HEAD = """<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Bado</title>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>{css}</style></head><body>"""


def page(inner, dur):
    css = CSS + EXTRA_CSS
    return HEAD.format(css=css) + f'<div class="scene fade" style="--d:{dur}s">{inner}</div></body></html>'


def title(t, eyebrow):
    return (f'<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:14px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:{MUTED}">{eyebrow}</span>'
            f'<h1 style="margin:0;{FONT};font-size:52px;line-height:1;color:{INK}">{t}</h1></div>')


def box(svg, w, h):
    return f'<div style="width:{w}px;height:{h}px;position:relative">{svg}</div>'


SCENES = []

# 1. Intro
SCENES.append((3.6, f'''<div style="flex:1;display:flex;align-items:center;justify-content:center;gap:56px">
{box(bado("accueil", "s-accueil"), 380, 380)}
<div style="display:flex;flex-direction:column;gap:14px">
<span style="font-size:16px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:{MUTED}">VibeBoarding · Mascotte</span>
<h1 style="margin:0;{FONT};font-size:120px;line-height:.95;color:{INK};letter-spacing:-.02em">Voici Bado</h1>
<p style="margin:0;font-size:26px;line-height:1.35;color:{INK};max-width:520px">Le badge du premier jour, devenu le guide de chaque nouvel arrivant.</p>
</div></div>'''))

# 2. Les 6 états
ST = [("accueil", "Accueil", "Premier login"), ("pointe", "Montre", "Tutoriels"), ("bravo", "Bravo", "Mission terminée"),
      ("encouragement", "Encouragement", "Mission en retard"), ("reflexion", "Réflexion", "Génération IA"), ("repos", "Repos", "État vide")]
tiles = "".join(f'<div class="tile">{box(bado(k, "s-" + k), 160, 160)}<span class="label" style="font-size:19px">{t}</span><span class="sub">{s}</span></div>' for k, t, s in ST)
SCENES.append((6.4, title("Ses 6 états", "L’énergie suit l’émotion")
               + f'<div style="flex:1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px;align-content:center">{tiles}</div>'))

# 3. Dans l'app
cursor_svg = ('<svg class="cursor" width="28" height="34" viewBox="0 0 28 34" style="margin:-4px 0 0 -4px">'
              '<path d="M3 2 L3 26 L9 20 L14 31 L19 29 L14 18 L23 18 Z" fill="#1F1A17" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>')
follow = f'<div class="tile" style="position:relative;overflow:hidden">{box(bado("accueil", "follow"), 230, 230)}{cursor_svg}<span class="label">Il te suit des yeux</span><span class="sub">Ses pupilles suivent le curseur</span></div>'
order = ["accueil", "pointe", "bravo", "encouragement", "reflexion", "repos"]
cyc = "".join(f'<div class="cyc" style="animation-delay:{round(i*1.2-7.2, 2)}s">{bado(k)}</div>' for i, k in enumerate(order))
morph = f'<div class="tile">{box(cyc, 230, 230)}<span class="label">Transitions</span><span class="sub">Il change d’émotion en gelée</span></div>'
peek = (f'<div class="tile"><div style="width:230px;height:230px;position:relative;overflow:hidden;background:#FBF8F5;border-radius:14px">'
        '<div style="position:absolute;left:18px;top:24px;display:flex;flex-direction:column;gap:8px">'
        + "".join(f'<div style="height:11px;border-radius:6px;background:#E9E2DA;width:{w}px"></div>' for w in (150, 110, 130, 80)) +
        f'</div><div class="peek" style="position:absolute;right:-70px;bottom:-10px;width:200px;height:200px">{bado("pointe", "", shadow=False)}</div></div>'
        '<span class="label">Coucou</span><span class="sub">Il signale un nouveau tutoriel</span></div>')
loader = f'<div class="tile">{box(bado("reflexion", "s-reflexion"), 230, 230)}<span class="label">Loader</span><span class="sub">« Je prépare ton parcours… »</span></div>'
SCENES.append((6.0, title("Dans l’app", "Animations d’interface")
               + f'<div style="flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;align-content:center">{follow}{morph}{peek}{loader}</div>'))

# 4. Logo + cordon
SCENES.append((4.6, title("Site et com", "Logo et landing page")
               + f'''<div style="flex:1;display:grid;grid-template-columns:2fr 1fr;gap:18px">
<div class="tile" style="justify-content:center;flex-direction:row;gap:10px"><div class="drop" style="width:190px;height:190px">{bado("accueil", "", shadow=False)}</div>
<span class="word" style="{FONT};font-size:76px;color:{INK};letter-spacing:-.02em">VibeBoarding</span></div>
<div class="tile" style="justify-content:center">{box(B.lanyard(), 260, 300)}<span class="label">Suspendu à son cordon</span></div></div>'''))

# 5. Nouvel arrivant + stickers
stick = "".join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px">{box(bado(k, "s-" + k, sticker=True, shadow=False), 150, 150)}'
                f'<span style="background:{INK};color:#fff;{FONT};font-size:18px;padding:6px 14px;border-radius:999px;transform:rotate(-3deg)">{t}</span></div>'
                for k, t in [("accueil", "Bienvenue !"), ("bravo", "Bravo !"), ("pointe", "On y va ?")])
SCENES.append((6.0, title("Le nouvel arrivant", "Com et réseaux")
               + f'''<div class="tile" style="padding:10px 18px">{box(B.crowd(), 760, 230)}</div>
<div style="display:grid;grid-template-columns:1fr 1.4fr;gap:18px;align-items:center">
<p style="margin:0;font-size:22px;line-height:1.4;color:{INK}">Et des stickers animés pour Slack et Teams.</p>
<div class="tile" style="flex-direction:row;justify-content:space-around;background:#FCE6DF">{stick}</div></div>'''))

# 6. Fin
SCENES.append((3.0, f'''<div style="flex:1;display:flex;align-items:center;justify-content:center;gap:40px">
{box(bado("bravo", "s-bravo"), 300, 300)}
<div style="display:flex;flex-direction:column;gap:12px"><h1 style="margin:0;{FONT};font-size:96px;line-height:1;color:{INK}">Bado</h1>
<p style="margin:0;font-size:24px;color:{MUTED}">Planche complète et animations dans l’artifact.</p></div></div>'''))

meta = []
for i, (dur, inner) in enumerate(SCENES):
    fn = f"scene{i+1}.html"
    open(OUT + fn, "w").write(page(inner, dur))
    meta.append({"file": fn, "dur": dur})
json.dump(meta, open(OUT + "scenes.json", "w"))
print(meta, sum(m["dur"] for m in meta))
