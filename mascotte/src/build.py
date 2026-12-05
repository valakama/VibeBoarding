"""
Régénère tous les fichiers de Bado à partir de src/bado.py et animations/bado.css.

Usage (depuis le dossier mascotte/) :
    python3 src/build.py

Sorties :
    assets/svg/       SVG statiques (états, stickers, fond sombre, avatar, silhouette, compositions)
    assets/animated/  SVG animés autonomes (CSS embarqué) : utilisables directement dans <img>
    assets/png/       exports PNG (nécessite `rsvg-convert`, sinon étape ignorée)
    animations/demo.html  page de démo de toutes les animations (ouvrir dans un navigateur)
    ../src/app/       icon.svg, favicon.ico (16/32/48), apple-icon.png : icônes de l'app Next
"""
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import bado as B  # noqa: E402

CSS = open(os.path.join(ROOT, "animations", "bado.css"), encoding="utf-8").read()
CSS_MIN = " ".join(line.strip() for line in CSS.splitlines() if line.strip() and not line.strip().startswith(("/*", "*")))

SVG_DIR = os.path.join(ROOT, "assets", "svg")
ANIM_DIR = os.path.join(ROOT, "assets", "animated")
PNG_DIR = os.path.join(ROOT, "assets", "png")
for d in (SVG_DIR, ANIM_DIR, PNG_DIR):
    os.makedirs(d, exist_ok=True)


def write(path, content):
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)


# ---------- SVG statiques ----------
static = {}
for st in B.STATES + B.EXTRA_STATES:
    static[f"bado-{st}.svg"] = B.bado(st, size=512)
for st in ("accueil", "bravo", "pointe"):
    static[f"bado-{st}-sticker.svg"] = B.bado(st, sticker=True, shadow=False, size=512)
for st in ("accueil", "bravo"):
    static[f"bado-{st}-dark.svg"] = B.bado(st, slot=B.NIGHT, shadow=False, size=512).replace(
        'xmlns="http://www.w3.org/2000/svg">', f'xmlns="http://www.w3.org/2000/svg"><rect width="200" height="200" fill="{B.NIGHT}"/>', 1)
static["bado-avatar.svg"] = B.bado("accueil", shadow=False, viewbox=B.TIGHT_VIEWBOX, size=512)
static["bado-silhouette.svg"] = B.silhouette(size=512)
static["bado-icon.svg"] = B.icon(size=512)
static["bado-apple-icon.svg"] = B.icon(background=B.WHITE, viewbox=B.APPLE_VIEWBOX, size=180)
static["bado-logo.svg"] = B.logo(size=146)
static["bado-lanyard.svg"] = B.lanyard(size=400)
static["bado-crowd.svg"] = B.crowd(width=1320)
for name, svg in static.items():
    write(os.path.join(SVG_DIR, name), svg)

# ---------- SVG animés (CSS embarqué) ----------
animated = {}
for st in B.STATES + B.EXTRA_STATES:
    animated[f"bado-{st}.svg"] = B.bado(st, cls=f"s-{st}", style=CSS_MIN, size=512)
for st in ("accueil", "bravo", "pointe"):
    animated[f"bado-{st}-sticker.svg"] = B.bado(st, cls=f"s-{st}", sticker=True, shadow=False, style=CSS_MIN, size=512)
animated["bado-gauge.svg"] = B.bado("accueil", gauge=True, style=CSS_MIN, size=512)
animated["bado-lanyard.svg"] = B.lanyard(style=CSS_MIN, size=400)
animated["bado-crowd.svg"] = B.crowd(style=CSS_MIN, width=1320)
for name, svg in animated.items():
    write(os.path.join(ANIM_DIR, name), svg)

# ---------- PNG ----------
rsvg = shutil.which("rsvg-convert")
if rsvg:
    def png(src, out, w, h=None):
        cmd = [rsvg, "-w", str(w)] + (["-h", str(h)] if h else []) + ["-o", os.path.join(PNG_DIR, out), os.path.join(SVG_DIR, src)]
        subprocess.run(cmd, check=True)
    for st in B.STATES + B.EXTRA_STATES:
        png(f"bado-{st}.svg", f"bado-{st}.png", 512)
    for st in ("accueil", "bravo", "pointe"):
        png(f"bado-{st}-sticker.svg", f"bado-{st}-sticker.png", 512)
    for size in (32, 64, 180, 512):
        png("bado-avatar.svg", f"bado-avatar-{size}.png", size)
    png("bado-silhouette.svg", "bado-silhouette.png", 512)
    png("bado-crowd.svg", "bado-crowd.png", 1320, 400)
    for size in (16, 32, 48):
        png("bado-icon.svg", f"bado-icon-{size}.png", size)
    png("bado-apple-icon.svg", "bado-apple-icon.png", 180)
    print("PNG : ok")
else:
    print("PNG ignorés : installer librsvg (brew install librsvg) pour rsvg-convert")


# ---------- Icônes de l'app Next (src/app/) ----------
def ico(pngs, out):
    """Fichier .ico multi-tailles à PNG embarqués (format accepté par tous les navigateurs actuels)."""
    import struct
    datas = [(sz, open(path, "rb").read()) for sz, path in pngs]
    head = struct.pack("<HHH", 0, 1, len(datas))
    offset, entries = 6 + 16 * len(datas), b""
    for sz, data in datas:
        entries += struct.pack("<BBBBHHII", sz % 256, sz % 256, 0, 0, 1, 32, len(data), offset)
        offset += len(data)
    with open(out, "wb") as f:
        f.write(head + entries + b"".join(d for _, d in datas))


APP_DIR = os.path.join(os.path.dirname(ROOT), "src", "app")
if rsvg and os.path.isdir(APP_DIR):
    shutil.copy(os.path.join(SVG_DIR, "bado-icon.svg"), os.path.join(APP_DIR, "icon.svg"))
    shutil.copy(os.path.join(PNG_DIR, "bado-apple-icon.png"), os.path.join(APP_DIR, "apple-icon.png"))
    ico([(sz, os.path.join(PNG_DIR, f"bado-icon-{sz}.png")) for sz in (16, 32, 48)], os.path.join(APP_DIR, "favicon.ico"))
    print("Icônes de l'app (src/app/icon.svg, favicon.ico, apple-icon.png) : ok")


# ---------- Page de démo ----------
INK, MUTED = "#1F1A17", "#5E554E"
LABELS = {"accueil": ("Accueil", "Premier login"), "pointe": ("Montre", "Tutoriels"), "bravo": ("Bravo", "Mission terminée"),
          "encouragement": ("Encouragement", "Mission en retard"), "reflexion": ("Réflexion", "Génération IA, loader"),
          "repos": ("Repos", "État vide"), "lost": ("Perdu", "Page 404")}


def tile(art, title, sub):
    return f'<figure class="tile"><div class="art">{art}</div><figcaption><strong>{title}</strong><span>{sub}</span></figcaption></figure>'


states = "".join(tile(B.bado(s, f"s-{s}"), *LABELS[s]) for s in B.STATES + B.EXTRA_STATES)
morph_layers = "".join(f'<div class="morph{" on" if i == 0 else ""}" data-state="{s}">{B.bado(s)}</div>' for i, s in enumerate(B.STATES))
peek = ('<div class="peekbox"><div class="peek">' + B.bado("pointe", shadow=False) + '</div></div>')
app = (tile(B.bado("accueil", pupil_attr='data-follow'), "Suivi du curseur", "Survole la page : ses pupilles te suivent")
       + tile(f'<div class="morphbox">{morph_layers}</div>', "Transitions", "<span id=\"morph-label\">Accueil</span>")
       + tile(B.bado("accueil", gauge=True), "Jauge", "La fente se remplit")
       + tile(peek, "Coucou", "Signale un tutoriel"))
site = (f'<figure class="tile wide"><div class="art logo"><div class="drop">{B.bado("accueil", shadow=False)}</div>'
        f'<span class="word">VibeBoarding</span></div><figcaption><strong>Logo</strong><span>Intro vidéo, écran de lancement</span></figcaption></figure>'
        + tile(B.lanyard(), "Cordon", "Hero de landing page")
        + f'<figure class="tile wide"><div class="art crowd">{B.crowd()}</div><figcaption><strong>Le nouvel arrivant</strong><span>Com, réseaux</span></figcaption></figure>'
        + "".join(tile(B.bado(s, f"s-{s}", sticker=True, shadow=False), t, "Sticker Slack / Teams")
                  for s, t in (("accueil", "Bienvenue !"), ("bravo", "Bravo !"), ("pointe", "On y va ?"))))

demo = f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bado, démo des animations</title>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="bado.css">
<style>
body{{margin:0;background:#F6F3EF;color:{INK};font-family:Inter,system-ui,sans-serif}}
main{{max-width:1280px;margin:0 auto;padding:56px 24px;display:flex;flex-direction:column;gap:48px}}
h1,h2,strong{{font-family:'Bricolage Grotesque',sans-serif;font-weight:800}}
h1{{font-size:72px;margin:0;letter-spacing:-.02em}} h2{{font-size:32px;margin:0 0 16px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}}
.tile{{margin:0;background:#fff;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:10px}}
.tile.wide{{grid-column:span 2}}
.art{{height:200px;display:flex;justify-content:center;align-items:center;position:relative}}
.art > svg{{width:200px;height:200px}} .crowd svg{{width:100%;height:100%}}
figcaption{{display:flex;flex-direction:column;gap:2px}} figcaption span{{color:{MUTED};font-size:14px}}
.morphbox{{position:relative;width:200px;height:200px}}
.peekbox{{position:relative;width:100%;height:200px;overflow:hidden;background:#FBF8F5;border-radius:14px}}
.peek{{position:absolute;right:-60px;bottom:-10px;width:180px;height:180px}}
.logo{{gap:8px}} .drop{{width:130px;height:130px}} .word{{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:48px}}
</style>
</head>
<body>
<main>
<header><p style="margin:0;color:{MUTED};font-weight:600;letter-spacing:.08em;text-transform:uppercase;font-size:14px">VibeBoarding · Mascotte</p>
<h1>Bado bouge</h1><p style="font-size:18px;max-width:760px">Page générée par <code>src/build.py</code>. Les animations viennent de <code>bado.css</code>, le dessin de <code>src/bado.py</code>.</p></header>
<section><h2>Les états</h2><div class="grid">{states}</div></section>
<section><h2>Dans l’app</h2><div class="grid">{app}</div></section>
<section><h2>Site et com</h2><div class="grid">{site}</div></section>
</main>
<script>
// Suivi du curseur : déplace les pupilles marquées data-follow (max 5 px en x, 4 px en y, unités du viewBox).
document.addEventListener('mousemove', (e) => {{
  document.querySelectorAll('[data-follow]').forEach((p) => {{
    const r = p.ownerSVGElement.getBoundingClientRect();
    const dx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
    const dy = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height * .45) / (r.height / 2)));
    p.setAttribute('transform', `translate(${{(dx * 5).toFixed(1)}} ${{(dy * 4).toFixed(1)}})`);
  }});
}});
// Transitions : change d'état toutes les 1,8 s ; la classe .on déclenche l'effet gelée.
const names = {{accueil:'Accueil', pointe:'Montre', bravo:'Bravo', encouragement:'Encouragement', reflexion:'Réflexion', repos:'Repos'}};
const layers = [...document.querySelectorAll('.morph')]; let i = 0;
setInterval(() => {{
  layers[i].classList.remove('on'); i = (i + 1) % layers.length; layers[i].classList.add('on');
  document.getElementById('morph-label').textContent = names[layers[i].dataset.state];
}}, 1800);
</script>
</body>
</html>
"""
write(os.path.join(ROOT, "animations", "demo.html"), demo)
print("SVG statiques :", len(static), "| SVG animés :", len(animated), "| demo.html : ok")
