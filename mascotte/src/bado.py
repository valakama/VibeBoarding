"""
Bado — mascotte de VibeBoarding. Source unique de vérité du dessin.

Toutes les images (SVG, PNG, SVG animés, page de démo, vidéo) sont générées
à partir de ce fichier par `build.py`. Pour modifier Bado, modifier ICI puis
relancer `python3 src/build.py` depuis le dossier `mascotte/`.

Système de coordonnées : viewBox 0 0 200 200, origine en haut à gauche.
Bado est posé au sol à y = 176 (bas des ondulations), centré en x = 100.

Structure SVG produite par `bado()` (les classes servent aux animations CSS) :

    <svg class="bado s-<état>">
      <ellipse class="shadow"/>            ombre au sol (optionnelle)
      <g class="rays"> | <g class="dots">  extras : rayons (bravo) ou points (réflexion)
      <g class="root">                     groupe animé (sauts, balancements, respiration)
        <g transform="…">                  inclinaison statique de l'état (ne pas animer)
          <g class="body">                 corps corail + fente du cordon (+ bosse "nub" pour Montre)
          <g class="face">                 yeux (<g class="eye blink"> > <g class="pupil">) + bouche (.mouth)
"""

# --------------------------------------------------------------------------
# Palette (ne jamais ajouter d'autre couleur au corps)
# --------------------------------------------------------------------------
CORAL = "#EC5638"   # le corps, toujours
INK = "#141414"     # pupilles, bouche, yeux fermés
WHITE = "#FFFFFF"   # blanc des yeux, fente du cordon (sur fond clair)
NIGHT = "#1E2236"   # fond sombre de référence (la fente prend la couleur du fond)
PALE = "#F2D9D1"    # badges "foule" (composition Le nouvel arrivant uniquement)


# --------------------------------------------------------------------------
# Géométrie du corps
# --------------------------------------------------------------------------
def scallop_bottom(x0, x1, y, n, depth=10):
    """Bas ondulé, parcouru de droite (x1) à gauche (x0), en n bosses de profondeur `depth`."""
    w = (x1 - x0) / n
    s = ""
    for i in range(n):
        xa = x1 - i * w
        xb = xa - w
        s += f" Q{xa - w/2:.1f} {y + depth} {xb:.1f} {y}"
    return s


# Rectangle vertical aux coins arrondis (haut), flancs légèrement bombés, bas en 4 ondulations.
BODY_PATH = ("M56 174 Q52 120 54 74 Q55 44 82 42 L118 42 Q145 44 146 74 Q148 120 144 174"
             + scallop_bottom(56, 144, 174, 4) + " Z")
SLOT = dict(x=86, y=54, width=28, height=8, rx=4)        # fente du cordon : signature, toujours présente
EYES = ((84, 104), (116, 104))                           # centres des yeux (gauche, droit)
EYE_R, PUPIL_R = 12, 6.5                                 # rayons blanc / pupille
MOUTH = (100, 126)                                       # centre de la bouche
NUB = (152, 128)                                         # bosse "main" de l'état Montre

# Inclinaison statique par état (rotation autour du point au sol 100,176).
STATIC_TILT = {"pointe": "rotate(7 100 176)", "encouragement": "rotate(-3 100 176)", "reflexion": "rotate(5 100 176)"}

STATES = ["accueil", "pointe", "bravo", "encouragement", "reflexion", "repos"]
EXTRA_STATES = ["lost"]  # page 404 / chargement long


# --------------------------------------------------------------------------
# Visage
# --------------------------------------------------------------------------
def eye(x, y, px, py, r=EYE_R, pr=PUPIL_R, pupil_attr="", lid=None, blink=True):
    """Un œil : blanc + pupille décalée de (px, py). `lid` = "L"/"R" ajoute une paupière tombante corail."""
    lid_svg = ""
    if lid == "L":
        lid_svg = f'<path d="M{x-15} {y-16} L{x+15} {y-16} L{x+15} {y-8} L{x-15} {y-2} Z" fill="{CORAL}"/>'
    elif lid == "R":
        lid_svg = f'<path d="M{x-15} {y-16} L{x+15} {y-16} L{x+15} {y-2} L{x-15} {y-8} Z" fill="{CORAL}"/>'
    return (f'<g class="eye{" blink" if blink else ""}"><circle cx="{x}" cy="{y}" r="{r}" fill="{WHITE}"/>'
            f'<g class="pupil" {pupil_attr}><circle cx="{x+px}" cy="{y+py}" r="{pr}" fill="{INK}"/></g>{lid_svg}</g>')


def face(state, pupil_attr=""):
    """Yeux + bouche selon l'état. Seuls les yeux et la bouche portent l'émotion."""
    (x1, y1), (x2, y2) = EYES
    mx, my = MOUTH
    stroke = f'fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"'
    if state == "bravo":        # grands yeux, bouche ouverte
        e = eye(x1, y1, 0, -1, 13, 7, pupil_attr) + eye(x2, y2, 0, -1, 13, 7, pupil_attr)
        m = (f'<path class="mouth" d="M{mx-9} {my-4} Q{mx} {my-6} {mx+9} {my-4} Q{mx+8} {my+10} {mx} {my+10} '
             f'Q{mx-8} {my+10} {mx-9} {my-4} Z" fill="{INK}"/>')
    elif state == "reflexion":  # regard en haut à droite, petite bouche ronde
        e = eye(x1, y1, 4, -5, pupil_attr=pupil_attr) + eye(x2, y2, 4, -5, pupil_attr=pupil_attr)
        m = f'<circle class="mouth" cx="{mx+4}" cy="{my}" r="2.6" fill="{INK}"/>'
    elif state == "pointe":     # regard vers la droite (là où il montre)
        e = eye(x1, y1, 5, 0, pupil_attr=pupil_attr) + eye(x2, y2, 5, 0, pupil_attr=pupil_attr)
        m = f'<path class="mouth" d="M{mx-4} {my-2} Q{mx+3} {my+5} {mx+10} {my-2}" {stroke}/>'
    elif state == "encouragement":  # paupières tombantes compatissantes
        e = eye(x1, y1, 0, 2, pupil_attr=pupil_attr, lid="L") + eye(x2, y2, 0, 2, pupil_attr=pupil_attr, lid="R")
        m = f'<path class="mouth" d="M{mx-7} {my-1} Q{mx} {my+5} {mx+7} {my-1}" {stroke}/>'
    elif state == "repos":      # yeux fermés apaisés
        a = f'fill="none" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"'
        e = (f'<path d="M{x1-9} {y1} Q{x1} {y1+7} {x1+9} {y1}" {a}/>'
             f'<path d="M{x2-9} {y2} Q{x2} {y2+7} {x2+9} {y2}" {a}/>')
        m = f'<path class="mouth" d="M{mx-5} {my} Q{mx} {my+4} {mx+5} {my}" {a}/>'
    elif state == "lost":       # regard à gauche, bouche hésitante (404)
        e = eye(x1, y1, -4, 0, pupil_attr=pupil_attr) + eye(x2, y2, -4, 0, pupil_attr=pupil_attr)
        m = f'<path class="mouth" d="M{mx-6} {my+2} Q{mx} {my-3} {mx+6} {my+2}" {stroke}/>'
    else:                       # accueil (par défaut) : sourire
        e = eye(x1, y1, 1, 1, pupil_attr=pupil_attr) + eye(x2, y2, 1, 1, pupil_attr=pupil_attr)
        m = f'<path class="mouth" d="M{mx-7} {my-2} Q{mx} {my+5} {mx+7} {my-2}" {stroke}/>'
    return f'<g class="face">{e}{m}</g>'


# --------------------------------------------------------------------------
# Corps
# --------------------------------------------------------------------------
def body(state="accueil", slot=WHITE, sticker=False, gauge=False, fill=CORAL):
    """Corps + fente. `slot` = couleur du fond (la fente est un trou). `sticker` = liseré blanc."""
    stroke = ' stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"' if sticker else ""
    nub = ""
    if state == "pointe":
        nx, ny = NUB
        nub = (f'<g class="nub"><ellipse cx="{nx}" cy="{ny}" rx="17" ry="10" fill="{fill}" '
               f'transform="rotate(-18 {nx} {ny})"/></g>')
    g = f'<rect class="gauge" x="88" y="56" width="24" height="4" rx="2" fill="{fill}"/>' if gauge else ""
    s = SLOT
    return (f'<g class="body">{nub}<path d="{BODY_PATH}" fill="{fill}"{stroke}/>'
            f'<rect x="{s["x"]}" y="{s["y"]}" width="{s["width"]}" height="{s["height"]}" rx="{s["rx"]}" fill="{slot}"/>{g}</g>')


RAYS = (f'<g class="rays" stroke="{CORAL}" stroke-width="4" stroke-linecap="round">'
        '<path d="M34 50 L44 60"/><path d="M28 78 L41 80"/><path d="M166 50 L156 60"/><path d="M172 78 L159 80"/></g>')
DOTS = f'<g class="dots" fill="{CORAL}"><circle cx="150" cy="30" r="4"/><circle cx="164" cy="30" r="4"/><circle cx="178" cy="30" r="4"/></g>'


def bado(state="accueil", cls="", slot=WHITE, sticker=False, gauge=False, pupil_attr="", shadow=True,
         label="Bado, mascotte de VibeBoarding", style="", viewbox="0 0 200 200", size=None):
    """SVG complet de Bado dans un état. `cls` = classes CSS d'animation (ex. "s-bravo")."""
    extra = RAYS if state == "bravo" else DOTS if state == "reflexion" else ""
    sh = f'<ellipse class="shadow" cx="100" cy="186" rx="46" ry="5" fill="{INK}" opacity=".08"/>' if shadow else ""
    tilt = STATIC_TILT.get(state, "")
    dims = f'width="{size}" height="{size}"' if size else 'width="100%" height="100%"'
    style_tag = f"<style>{style}</style>" if style else ""
    return (f'<svg class="bado {cls}" viewBox="{viewbox}" {dims} role="img" aria-label="{label}" '
            f'xmlns="http://www.w3.org/2000/svg">{style_tag}{sh}{extra}'
            f'<g class="root"><g transform="{tilt}">{body(state, slot, sticker, gauge)}{face(state, pupil_attr)}</g></g></svg>')


TIGHT_VIEWBOX = "48 36 104 146"  # recadrage serré pour avatars / favicons


def silhouette(fill=INK, slot=WHITE, size=None):
    dims = f'width="{size}" height="{size}"' if size else 'width="100%" height="100%"'
    s = SLOT
    return (f'<svg viewBox="{TIGHT_VIEWBOX}" {dims} role="img" aria-label="Silhouette de Bado" xmlns="http://www.w3.org/2000/svg">'
            f'<path d="{BODY_PATH}" fill="{fill}"/><rect x="{s["x"]}" y="{s["y"]}" width="{s["width"]}" '
            f'height="{s["height"]}" rx="{s["rx"]}" fill="{slot}"/></svg>')


# --------------------------------------------------------------------------
# Icônes (favicon, icône iOS) et logo d'interface
# --------------------------------------------------------------------------
# La fente est ici un vrai trou (fill-rule evenodd) : elle prend la couleur de ce qui est
# derrière (onglet clair ou sombre), sans rectangle blanc ajouté.
SLOT_HOLE = (f'M{SLOT["x"] + 4} {SLOT["y"]} H{SLOT["x"] + SLOT["width"] - 4} '
             f'A4 4 0 0 1 {SLOT["x"] + SLOT["width"] - 4} {SLOT["y"] + 8} H{SLOT["x"] + 4} '
             f'A4 4 0 0 1 {SLOT["x"] + 4} {SLOT["y"]} Z')
# Le corps occupe x 53,5 → 146,5 et y 42 → 179. Carré centré, ~1 px de marge à 32 px.
ICON_VIEWBOX = "27.5 38 145 145"
# Icône iOS : plus de marge, iOS arrondit les coins.
APPLE_VIEWBOX = "10 20.5 180 180"


def icon(state="accueil", background=None, viewbox=ICON_VIEWBOX, size=None):
    """Favicon : Bado entier, statique, sans ombre, fente percée. `background` = fond plein (icône iOS)."""
    dims = f'width="{size}" height="{size}"' if size else 'width="100%" height="100%"'
    bg = f'<rect x="-100" y="-100" width="400" height="400" fill="{background}"/>' if background else ""
    return (f'<svg viewBox="{viewbox}" {dims} role="img" aria-label="VibeBoarding" xmlns="http://www.w3.org/2000/svg">{bg}'
            f'<path d="{BODY_PATH} {SLOT_HOLE}" fill="{CORAL}" fill-rule="evenodd"/>{face(state)}</svg>')


def logo(fill=CORAL, size=None):
    """Logo d'interface : silhouette sans visage, fente percée. Bado n'est jamais un avatar permanent."""
    dims = f'width="{size * 104 / 146:.0f}" height="{size}"' if size else 'width="100%" height="100%"'
    return (f'<svg viewBox="{TIGHT_VIEWBOX}" {dims} role="img" aria-label="VibeBoarding" xmlns="http://www.w3.org/2000/svg">'
            f'<path d="{BODY_PATH} {SLOT_HOLE}" fill="{fill}" fill-rule="evenodd"/></svg>')


# --------------------------------------------------------------------------
# Compositions (site et com)
# --------------------------------------------------------------------------
def mini(x, y, s, fill=PALE, slot=WHITE, pupil_cls="", look=0):
    """Badge simplifié (corps + yeux) pour les compositions de foule."""
    (x1, y1), (x2, y2) = EYES
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="{BODY_PATH}" fill="{fill}"/>'
            f'<rect x="86" y="54" width="28" height="8" rx="4" fill="{slot}"/>'
            f'<circle cx="{x1}" cy="{y1}" r="12" fill="{WHITE}"/><circle cx="{x2}" cy="{y2}" r="12" fill="{WHITE}"/>'
            f'<g class="{pupil_cls}"><circle cx="{x1+look}" cy="{y1+1}" r="6.5" fill="{INK}"/>'
            f'<circle cx="{x2+look}" cy="{y2+1}" r="6.5" fill="{INK}"/></g></g>')


def lanyard(style="", size=None):
    """Bado suspendu à son cordon (hero de landing page). Animation : classe .swing."""
    dims = f'width="{size}" height="{size*230/200:.0f}"' if size else 'width="100%" height="100%"'
    style_tag = f"<style>{style}</style>" if style else ""
    return (f'<svg viewBox="0 0 200 230" {dims} role="img" aria-label="Bado suspendu à son cordon" xmlns="http://www.w3.org/2000/svg">{style_tag}'
            f'<g class="swing"><path d="M58 -4 L100 36 L142 -4" stroke="{NIGHT}" stroke-width="7" fill="none" stroke-linejoin="round"/>'
            f'<rect x="94" y="30" width="12" height="18" rx="3" fill="#A2A6B8"/>'
            f'<g transform="translate(0 -8)">{body()}{face("accueil")}</g></g></svg>')


def crowd(style="", width=None):
    """Le nouvel arrivant : 5 badges pâles + Bado qui arrive. Animations : .newcomer et .look."""
    dims = f'width="{width}" height="{width*200/660:.0f}"' if width else 'width="100%" height="100%"'
    style_tag = f"<style>{style}</style>" if style else ""
    minis = "".join(mini(10 + i * 100, 66, .6, pupil_cls="look") for i in range(5))
    return (f'<svg viewBox="0 0 660 200" {dims} role="img" aria-label="Bado arrive parmi les autres badges" xmlns="http://www.w3.org/2000/svg">{style_tag}'
            f'<rect x="0" y="186" width="660" height="2" fill="#EDE5DC"/>{minis}'
            f'<g class="newcomer"><g transform="translate(520 50) scale(.68)">{body()}{face("accueil")}</g></g></svg>')
