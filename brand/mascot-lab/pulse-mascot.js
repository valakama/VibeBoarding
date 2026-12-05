/* PulseBrain — <pulse-mascot> (exploration « Mascot Lab », à valider)
 *
 * Usage :
 *   <script src="pulse-mascot.js"></script>
 *   <pulse-mascot variant="buddy" mood="idle" size="md"></pulse-mascot>
 *
 *   variant : buddy | archiviste | poche | main
 *   mood    : idle | thinking | celebrating | empty
 *   size    : sm (48px) | md (96px) | lg (192px) | un nombre de pixels
 *   Couleur d'accent : variable CSS --accent-color (héritée), défaut #D63B0A.
 *
 * Règle de dessin : la base (tête, coiffure, vêtement, manche) est identique d'un état
 * à l'autre ; seuls le visage, les bras et l'objet changent. Trait encre 1.75px
 * non proportionnel, un seul détail à la couleur d'accent.
 *
 * Ce fichier est aussi la source du générateur des artboards du canvas (build-canvas.js).
 */
(function (root) {
  'use strict';

  var INK = '#1C1917';
  var PAPER = '#FFFFFF';
  var FRAME = '#D6D1CA';
  var DEFAULT_ACCENT = '#D63B0A';

  var SIZES = { sm: 48, md: 96, lg: 192 };
  var VARIANTS = ['buddy', 'archiviste', 'poche', 'main'];
  var MOODS = ['idle', 'thinking', 'celebrating', 'empty'];

  /* Points de réflexion communs (état thinking), placés par chaque variante */
  function dots(x1, y1, x2, y2, x3, y3) {
    return '<circle class="pm-d1" cx="' + x1 + '" cy="' + y1 + '" r="1.9" fill="INK" stroke="none"/>' +
      '<circle class="pm-d2" cx="' + x2 + '" cy="' + y2 + '" r="2.4" fill="INK" stroke="none"/>' +
      '<circle class="pm-d3" cx="' + x3 + '" cy="' + y3 + '" r="2.9" fill="INK" stroke="none"/>';
  }

  /* Main de la variante « main » : repère local, poignet en (0,0), doigts vers le haut */
  var HAND_T = 'translate(112 124) rotate(-48)';
  var FIST =
    '<path d="M-12 1 C-14.5 -9 -14.5 -21 -10.5 -28 C-7 -33 5 -34 10.5 -30.5 C14.5 -28 16.5 -24 16.5 -19.5 C17 -11 15 -4 13 1 Z" fill="PAPER"/>' +
    '<path d="M-9.5 -23 C-3 -21 5 -21 15.5 -22.5"/>' +
    '<path d="M-10.5 -15 C-3 -13 6 -13 16 -14.5"/>' +
    '<path d="M-11 -27 C-6 -30.5 -1.5 -31 2.5 -29.5"/>';

  var ART = {
    /* ------------------------------------------------------------------ */
    buddy: {
      name: 'Le Buddy',
      role: 'Collègue bienveillant · lunettes et tasse',
      alt: 'Buddy, collègue PulseBrain',
      base:
        // buste (gilet ouvert)
        '<path d="M40 152 C40 121 54 105 74 100"/>' +
        '<path d="M86 100 C106 105 120 121 120 152"/>' +
        '<path d="M74 100 C72 118 74 136 76 152"/>' +
        '<path d="M86 100 C88 118 86 136 84 152"/>' +
        '<path d="M74 100 L80 109 L86 100"/>' +
        // cou, oreilles, tête
        '<path d="M73.5 83 L74 100 M86.5 83 L86 100"/>' +
        '<path d="M59 53.5 C52.5 51.5 51.5 64.5 59 65.5"/>' +
        '<path d="M101 53.5 C107.5 51.5 108.5 64.5 101 65.5"/>' +
        '<path d="M58 57 C58 40 68 32 80 32 C92 32 102 40 102 57 C102 74 92 86 80 86 C68 86 58 74 58 57 Z" fill="PAPER"/>' +
        // coiffure (raie sur le côté)
        '<path d="M58 56 C55 38 66 27 81 27 C96 27 106 38 102 55 C99 46 92 41 84 42 C76 43 68 41 64 36 C61 42 59 48 58 56 Z" fill="INK"/>' +
        // lunettes, nez
        '<circle cx="71" cy="59" r="7.5"/><circle cx="89" cy="59" r="7.5"/>' +
        '<path d="M78.5 58.5 Q80 57 81.5 58.5"/><path d="M63.5 58 L59.5 56.5"/><path d="M96.5 58 L100.5 56.5"/>' +
        '<path d="M80 61.5 Q77.5 68 81 69"/>',
      moods: {
        idle:
          '<circle cx="71" cy="60" r="1.6" fill="INK" stroke="none"/><circle cx="89" cy="60" r="1.6" fill="INK" stroke="none"/>' +
          '<path d="M65 47.5 Q70 45.5 75 47.5"/><path d="M85 47.5 Q90 45.5 95 47.5"/>' +
          '<path d="M74 75 Q80 79 86 75"/>' +
          MUG(88, 116) +
          '<path class="pm-steam" d="M93 111 C91 107 95 105 93 101 M99 111 C97 107 101 105 99 101"/>' +
          MUG_HAND(88, 116),
        thinking:
          '<circle cx="73" cy="57" r="1.6" fill="INK" stroke="none"/><circle cx="91" cy="57" r="1.6" fill="INK" stroke="none"/>' +
          '<path d="M65 47.5 Q70 45.5 75 47.5"/><path d="M85 45.5 Q90 42 95 45"/>' +
          '<path d="M75 76.5 Q79.5 75.5 84.5 77"/>' +
          MUG(74, 122) + MUG_HAND(74, 122) +
          // main au menton
          '<path d="M122 152 C119 128 108 106 95 95"/>' +
          '<path d="M111 152 C108 132 100 114 87 99"/>' +
          '<path d="M82 94 C79.5 88 83 83.5 88.5 84 C94 84.5 97 89 95 93.5 C93 98 85.5 99 82 94 Z" fill="PAPER"/>' +
          '<path d="M85 88.5 C87.5 87.5 90.5 88 92 89.5"/>' +
          dots(110, 40, 119, 32, 130, 24),
        celebrating:
          '<path d="M67.5 61 Q71 57 74.5 61"/><path d="M85.5 61 Q89 57 92.5 61"/>' +
          '<path d="M65 46 Q70 43.5 75 46"/><path d="M85 46 Q90 43.5 95 46"/>' +
          '<path d="M73.5 74 Q80 82 86.5 74 Q80 76 73.5 74 Z" fill="INK"/>' +
          '<g class="pm-lift">' +
          '<path d="M108 108 C114 96 116 82 114 68"/>' +
          '<path d="M119 113 C126 99 128 84 126 68"/>' +
          MUG(110, 42) +
          '<path d="M111 64 C110 59 114 57.5 118 58 L123.5 59 C127 60 128 65 124.5 67.5 C120.5 70.5 114 70 111 64 Z" fill="PAPER"/>' +
          '<path d="M104 37 L100.5 33.5 M118 34 L118 29 M132 37 L135.5 33.5"/>' +
          '</g>',
        empty:
          '<path d="M67 61 Q71 63.5 75 61"/><path d="M85 61 Q89 63.5 93 61"/>' +
          '<path d="M65 48.5 Q70 47 75 48.5"/><path d="M85 48.5 Q90 47 95 48.5"/>' +
          '<path d="M75 75.5 Q80 78 85 75.5"/>' +
          MUG(88, 116) +
          '<path class="pm-steam" d="M93 111 C91 107 95 105 93 101 M99 111 C97 107 101 105 99 101"/>' +
          '<path class="pm-steam pm-steam2" d="M96 99 C94 95 98 93 96 89"/>' +
          MUG_HAND(88, 116)
      }
    },

    /* ------------------------------------------------------------------ */
    archiviste: {
      name: 'L’Archiviste',
      role: 'Gardienne de la connaissance · carnet et marque-page',
      alt: 'L’Archiviste, référente PulseBrain',
      base:
        '<path d="M40 152 C40 123 54 107 70 102"/>' +
        '<path d="M90 102 C106 107 120 123 120 152"/>' +
        // col roulé
        '<path d="M70 102 L70 91.5 M90 102 L90 91.5"/>' +
        '<path d="M70 91.5 C76 94.5 84 94.5 90 91.5"/><path d="M70 96.5 C76 99.5 84 99.5 90 96.5"/>' +
        '<path d="M70 102 C76 105 84 105 90 102"/>' +
        // tête
        '<path d="M61 56 C61 40 70 32 80 32 C90 32 99 40 99 56 C99 72 91 84 80 84 C69 84 61 72 61 56 Z" fill="PAPER"/>' +
        // carré plongeant avec frange droite
        '<path d="M56 75 C50.5 46 60 27 80 27 C100 27 109.5 46 104 75 C103 80 97 80 97 75 L97 46.5 C88 46.5 74 45.5 65.5 42.5 C63.5 46 63 50 63 54 L63 75 C63 80 57 80 56 75 Z" fill="INK"/>' +
        '<path d="M80 58 L78 65 L81.5 65"/>',
      moods: {
        idle:
          '<circle cx="72" cy="57" r="1.6" fill="INK" stroke="none"/><circle cx="88" cy="57" r="1.6" fill="INK" stroke="none"/>' +
          '<path d="M68 50.5 L76 50.5"/><path d="M84 50.5 L92 50.5"/>' +
          '<path d="M76 72 Q80 74.5 84 72"/>' +
          '<path d="M60 112 L98 108 L101 140 L63 144 Z" fill="PAPER"/>' +
          '<path d="M70.5 118.5 L87.5 116.8 L88.3 123.2 L71.3 124.9 Z"/>' +
          '<path d="M88 142.2 L88.6 154 L91.4 151.2 L94.3 153.6 L93.8 141.6 Z" fill="ACCENT"/>' +
          '<path d="M57 129 C57.5 123 63.5 121.5 66 125.5 C67.5 129.5 63.5 133.5 59.5 132.5" fill="PAPER"/>' +
          '<path d="M103.5 125 C103 119 97 118.5 95.5 122.5 C94.5 126.5 98 130 102.5 129.5" fill="PAPER"/>',
        thinking:
          '<circle cx="72" cy="60" r="1.6" fill="INK" stroke="none"/><circle cx="88" cy="60" r="1.6" fill="INK" stroke="none"/>' +
          '<path d="M68 49.5 L76 51"/><path d="M84 51 L92 49.5"/>' +
          '<path d="M77 73 L83 73"/>' +
          '<path d="M46 124 C57 119 70 119 80 126 L80 149 C70 143 57 143 46 147 Z" fill="PAPER"/>' +
          '<path d="M80 126 C90 119 103 119 114 124 L114 147 C103 143 90 143 80 149 Z" fill="PAPER"/>' +
          '<path d="M52 130 C59 128 66 128 74 131 M52 136 C59 134 66 134 74 137 M52 142 C57 140.5 61 140.5 66 141.5"/>' +
          '<path d="M100 122.5 L100.4 154 L103.2 151.2 L106 153.6 L105.6 123 Z" fill="ACCENT"/>' +
          '<path class="pm-page" d="M80 126 C87 117 96 115 104 116.5 L104 139 C96 137.5 87 140 80 149 Z" fill="PAPER"/>' +
          '<path d="M43 138 C42 132 47 129.5 50 132.5 C52 135.5 49.5 140 45.5 140" fill="PAPER"/>' +
          '<path d="M117 138 C118 132 113 129.5 110 132.5 C108 135.5 110.5 140 114.5 140" fill="PAPER"/>' +
          dots(108, 38, 117, 30, 128, 22),
        celebrating:
          '<path d="M68.5 58 Q72 54 75.5 58"/><path d="M84.5 58 Q88 54 91.5 58"/>' +
          '<path d="M68 48.5 L76 48"/><path d="M84 48 L92 48.5"/>' +
          '<path d="M75 70 Q80 77 85 70 Q80 72 75 70 Z" fill="INK"/>' +
          '<g class="pm-lift">' +
          '<path d="M108 108 C113 99 112 91 108 84"/>' +
          '<path d="M119 113 C125 102 124 92 118 83"/>' +
          '<path d="M100 54 L128 50 L131.5 79 L103.5 83 Z" fill="PAPER"/>' +
          '<path d="M108.5 67.5 L113.5 72.5 L123.5 60.5"/>' +
          '<path d="M120.3 80.2 L121 91 L123.7 88.4 L126.6 90.6 L125.9 79.4 Z" fill="ACCENT"/>' +
          '<path d="M105 87.5 C103.5 81.5 109.5 79.5 113.5 81 L118 83 C120.5 86.5 116.5 91 112 91 C108 91 106 89.5 105 87.5 Z" fill="PAPER"/>' +
          '</g>',
        empty:
          '<path d="M68 58.5 Q72 61 76 58.5"/><path d="M84 58.5 Q88 61 92 58.5"/>' +
          '<path d="M68 51 L76 51"/><path d="M84 51 L92 51"/>' +
          '<path d="M76 72 Q80 75 84 72"/>' +
          '<path d="M52 139 L110 137 L110.5 151 L52.5 152.5 Z" fill="PAPER"/>' +
          '<path d="M56 126 L106 124 L106.5 137.2 L56.5 139 Z" fill="PAPER"/>' +
          '<path d="M101 124.2 L101.4 137.4 M104.6 145 L104.9 151.2"/>' +
          '<path d="M90 137.6 L90.4 147 L93.2 144.4 L96 146.6 L95.7 137.4 Z" fill="ACCENT"/>' +
          '<path d="M62 125.5 C60.5 119.5 67 116.5 73 119 L83 122 C87 124 85.5 128 81 128 Z" fill="PAPER"/>' +
          '<path d="M98 125 C99.5 119 93 116 87 118.5 L78 121.5 C74 123.5 75.5 127.5 80 127.5 Z" fill="PAPER"/>'
      }
    },

    /* ------------------------------------------------------------------ */
    poche: {
      name: 'Le Guide de poche',
      role: 'Visage expressif dans un cadre · pour les petits formats',
      alt: 'Guide de poche PulseBrain',
      base:
        '<rect x="14" y="14" width="132" height="132" rx="8" stroke="FRAME" stroke-width="1"/>' +
        '<path d="M30 146 C32 132 48 124 70.5 121"/><path d="M89.5 121 C112 124 128 132 130 146"/>' +
        '<path d="M70.5 121 L80 132 L89.5 121"/>' +
        '<path d="M71.5 105 L71 121 M88.5 105 L89 121"/>' +
        '<path d="M51 79 C44.5 77 43.5 92 51 93"/><path d="M109 79 C115.5 77 116.5 92 109 93"/>' +
        '<path d="M50 82 C50 60 63 48 80 48 C97 48 110 60 110 82 C110 102 97 116 80 116 C63 116 50 102 50 82 Z" fill="PAPER"/>' +
        '<path d="M50 80 C44 72 46 58 56 54 C56 44 66 38 74 42 C78 34 92 34 96 42 C104 38 114 46 112 56 C118 62 116 74 110 80 C108 70 102 64 94 63 C86 67 72 67 64 63 C57 66 52 72 50 80 Z" fill="INK"/>' +
        '<path d="M80 86.5 Q77 94 81.5 95"/>',
      moods: {
        idle:
          '<circle cx="68" cy="84" r="2.2" fill="INK" stroke="none"/><circle cx="92" cy="84" r="2.2" fill="INK" stroke="none"/>' +
          '<path d="M61 74.5 Q67 71.5 73 74.5"/><path d="M87 74.5 Q93 71.5 99 74.5"/>' +
          '<path d="M70 101 Q80 108 90 101"/>' +
          '<rect x="128" y="24" width="8" height="8" rx="1" fill="ACCENT" stroke="none"/>',
        thinking:
          '<circle cx="65" cy="81" r="2.2" fill="INK" stroke="none"/><circle cx="89" cy="81" r="2.2" fill="INK" stroke="none"/>' +
          '<path d="M61 71 Q67 67 73 71"/><path d="M87 75 Q93 73 99 75"/>' +
          '<path d="M74 103.5 Q80 101.5 86 103"/>' +
          '<rect class="pm-blink" x="128" y="24" width="8" height="8" rx="1" fill="ACCENT" stroke="none"/>' +
          dots(47, 44, 39, 37, 31, 31),
        celebrating:
          '<path d="M63.5 85 Q68 79.5 72.5 85"/><path d="M87.5 85 Q92 79.5 96.5 85"/>' +
          '<path d="M61 72 Q67 68 73 72"/><path d="M87 72 Q93 68 99 72"/>' +
          '<path d="M69 99 L91 99 Q90 111 80 111 Q70 111 69 99 Z" fill="PAPER"/>' +
          '<g class="pm-lift"><rect x="124" y="21" width="13" height="13" rx="1.5" fill="ACCENT" stroke="none"/>' +
          '<path d="M127.2 27.6 L129.8 30.2 L134 25" stroke="#FFFFFF" stroke-width="1.5"/></g>',
        empty:
          '<path d="M63 86 Q68 89 73 86"/><path d="M87 86 Q92 89 97 86"/>' +
          '<path d="M61 76 Q67 74 73 76"/><path d="M87 76 Q93 74 99 76"/>' +
          '<path d="M75 102 Q80 105 85 102"/>' +
          '<rect x="128.5" y="24.5" width="7" height="7" rx="1" stroke="ACCENT" stroke-width="1.5" fill="none"/>'
      }
    },

    /* ------------------------------------------------------------------ */
    main: {
      name: 'La Main',
      role: 'Métonymie · une main qui agit dans l’interface',
      alt: 'Main PulseBrain',
      base:
        // manche et poignet (identiques dans tous les états)
        '<g transform="' + HAND_T + '">' +
        '<path d="M-15.5 4 L-17.5 64 M16.5 4 L19 64"/>' +
        '<path d="M-15.5 4 L16.5 4 M-16 10.5 L17 10.5"/>' +
        '</g>',
      moods: {
        idle:
          DOC(30, 52) +
          '<g transform="' + HAND_T + '">' +
          '<path d="M-12 1 C-14.5 -9 -14.5 -20 -11.5 -27 L-10.5 -53 C-10.3 -58.5 -3.7 -58.5 -3.5 -53 L-3 -31 C0 -35 6 -34.5 6.5 -29.5 C8.5 -32.5 13.5 -31.5 13.5 -26.5 C15.5 -28.5 19 -26.5 18 -21 C17.5 -12 16 -4 13 1 Z" fill="PAPER"/>' +
          '<path d="M-11 -17 C-6 -21 -1 -21.5 2.5 -19"/>' +
          '<path d="M6.5 -29.5 C6.5 -26 6.3 -23.5 6 -21.5 M13.5 -26.5 C13.6 -24 13.4 -22 13 -20.5"/>' +
          '</g>',
        thinking:
          DOC(30, 52) +
          '<g class="pm-scan"><g transform="' + HAND_T + '">' +
          '<path d="M-4 -31 L-4 -47 L2 -47 L2 -31 Z" fill="PAPER"/>' +
          '<circle cx="-1" cy="-59" r="12.5"/><circle cx="-1" cy="-59" r="9.5" stroke-width="1"/>' +
          FIST +
          '</g></g>' +
          dots(112, 52, 121, 44, 132, 36),
        celebrating:
          '<path d="M31 72 L69 72 L69 110 L31 110 Z" fill="PAPER"/>' +
          '<path class="pm-lift" d="M39.5 91 L47.5 99.5 L61.5 81" stroke="ACCENT" stroke-width="3.5"/>' +
          '<path d="M31 56 L58 56 M31 63 L50 63"/>' +
          '<g transform="' + HAND_T + '">' +
          '<path d="M-5 -30 L-5 -57 L1 -57 L1 -30 Z" fill="PAPER"/>' +
          '<path d="M-5 -57 L-2 -65.5 L1 -57"/><path d="M-3 -61.5 L-2 -65.5 L-1 -61.5 Z" fill="INK"/>' +
          FIST +
          '</g>',
        empty:
          '<path d="M72 92 L98 92 L96 121 Q95.6 125 92 125 L78 125 Q74.4 125 74 121 Z" fill="ACCENT"/>' +
          '<path d="M97.5 98 C107 97 107 114 96.4 114"/>' +
          '<path class="pm-steam" d="M80 86 C78 82 82 80 80 76 M89 86 C87 82 91 80 89 76"/>' +
          '<g transform="' + HAND_T + '">' + FIST + '</g>'
      }
    }
  };

  /* Tasse (Buddy) : coin supérieur gauche (x, y) */
  function MUG(x, y) {
    return '<path d="M' + x + ' ' + y + ' L' + (x + 16) + ' ' + y + ' L' + (x + 14.5) + ' ' + (y + 18) +
      ' Q' + (x + 14) + ' ' + (y + 21) + ' ' + (x + 11) + ' ' + (y + 21) + ' L' + (x + 5) + ' ' + (y + 21) +
      ' Q' + (x + 2) + ' ' + (y + 21) + ' ' + (x + 1.5) + ' ' + (y + 18) + ' Z" fill="ACCENT"/>' +
      '<path d="M' + (x + 15.5) + ' ' + (y + 4) + ' C' + (x + 22) + ' ' + (y + 3) + ' ' + (x + 22) + ' ' + (y + 14) + ' ' + (x + 14.8) + ' ' + (y + 14) + '"/>';
  }
  /* Main gauche qui tient la tasse par en dessous */
  function MUG_HAND(x, y) {
    var X = function (d) { return x + d; }, Y = function (d) { return y + d; };
    return '<path d="M' + X(-34) + ' 152 C' + X(-28) + ' ' + Y(26) + ' ' + X(-18) + ' ' + Y(19) + ' ' + X(-6) + ' ' + Y(17) + '"/>' +
      '<path d="M' + X(-24) + ' 152 C' + X(-19) + ' ' + Y(31) + ' ' + X(-12) + ' ' + Y(27) + ' ' + X(-4) + ' ' + Y(25) + '"/>' +
      '<path d="M' + X(-7) + ' ' + Y(16) + ' C' + X(-3) + ' ' + Y(10) + ' ' + X(3) + ' ' + Y(9) + ' ' + X(7) + ' ' + Y(11) +
      ' C' + X(9.5) + ' ' + Y(12.5) + ' ' + X(8.5) + ' ' + Y(16) + ' ' + X(5.5) + ' ' + Y(16) +
      ' C' + X(9) + ' ' + Y(17) + ' ' + X(8.5) + ' ' + Y(21) + ' ' + X(5) + ' ' + Y(21) +
      ' C' + X(7) + ' ' + Y(23) + ' ' + X(5.5) + ' ' + Y(26) + ' ' + X(2) + ' ' + Y(26) +
      ' L' + X(-4) + ' ' + Y(26) + ' C' + X(-8) + ' ' + Y(25) + ' ' + X(-9) + ' ' + Y(19) + ' ' + X(-7) + ' ' + Y(16) + ' Z" fill="PAPER"/>';
  }
  /* Document avec un passage surligné (variante « main ») */
  function DOC(x, y) {
    return '<path d="M' + x + ' ' + y + ' L' + (x + 36) + ' ' + y + ' L' + (x + 46) + ' ' + (y + 10) + ' L' + (x + 46) + ' ' + (y + 58) +
      ' L' + x + ' ' + (y + 58) + ' Z" fill="PAPER"/>' +
      '<path d="M' + (x + 36) + ' ' + y + ' L' + (x + 36) + ' ' + (y + 10) + ' L' + (x + 46) + ' ' + (y + 10) + '"/>' +
      '<path d="M' + (x + 8) + ' ' + (y + 18) + ' L' + (x + 30) + ' ' + (y + 18) + ' M' + (x + 8) + ' ' + (y + 26) + ' L' + (x + 38) + ' ' + (y + 26) +
      ' M' + (x + 8) + ' ' + (y + 42) + ' L' + (x + 32) + ' ' + (y + 42) + '"/>' +
      '<rect x="' + (x + 7) + '" y="' + (y + 31.5) + '" width="30" height="5" rx="1" fill="ACCENT" stroke="none"/>';
  }

  var MOOD_LABELS = {
    idle: 'Disponible',
    thinking: 'Recherche dans le Company Brain',
    celebrating: 'Étape validée',
    empty: 'Pause café'
  };

  var CSS =
    '.pm-d1,.pm-d2,.pm-d3{animation:pm-dot 1.2s cubic-bezier(.2,0,0,1) infinite}' +
    '.pm-d2{animation-delay:.2s}.pm-d3{animation-delay:.4s}' +
    '@keyframes pm-dot{0%,100%{opacity:.2}40%{opacity:1}}' +
    '.pm-blink{animation:pm-blink 1.2s steps(2,jump-none) infinite}' +
    '@keyframes pm-blink{0%,100%{opacity:1}50%{opacity:.25}}' +
    '.pm-steam{animation:pm-steam 2.8s ease-in-out infinite}.pm-steam2{animation-delay:1.4s}' +
    '@keyframes pm-steam{0%,100%{opacity:.25;transform:translateY(1.5px)}50%{opacity:1;transform:translateY(-1.5px)}}' +
    '.pm-lift{animation:pm-lift .48s cubic-bezier(.2,0,0,1) both}' +
    '@keyframes pm-lift{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}' +
    '.pm-page{transform-box:fill-box;transform-origin:0 100%;animation:pm-page 2.4s cubic-bezier(.2,0,0,1) infinite}' +
    '@keyframes pm-page{0%,30%{transform:none}60%,100%{transform:scaleX(.15)}}' +
    '.pm-scan{animation:pm-scan 2.4s ease-in-out infinite}' +
    '@keyframes pm-scan{0%,100%{transform:translate(-3px,-2px)}50%{transform:translate(4px,3px)}}' +
    '@media (prefers-reduced-motion:reduce){.pm-d1,.pm-d2,.pm-d3,.pm-blink,.pm-steam,.pm-lift,.pm-page,.pm-scan{animation:none}}';

  var SHAPES = /<(path|circle|ellipse|rect|line|polyline|polygon)\b(?![^>]*vector-effect)/g;

  /* Contenu intérieur (sans balise <svg>) d'une mascotte */
  function inner(variant, mood, accent) {
    var a = ART[variant] || ART.buddy;
    var m = a.moods[mood] || a.moods.idle;
    return ('<g fill="none" stroke="INK" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + a.base + m + '</g>')
      .replace(SHAPES, '<$1 vector-effect="non-scaling-stroke"')
      .replace(/(fill|stroke)="ACCENT"/g, 'style="$1:ACCENT"')
      .replace(/ACCENT/g, accent)
      .replace(/PAPER/g, PAPER)
      .replace(/FRAME/g, FRAME)
      .replace(/INK/g, INK);
  }

  /* SVG complet. opts : { size, accent, standalone (ajoute les keyframes dans le SVG) } */
  function svg(variant, mood, opts) {
    opts = opts || {};
    var a = ART[variant] || ART.buddy;
    var px = typeof opts.size === 'number' ? opts.size : SIZES[opts.size] || null;
    var accent = opts.accent || 'var(--accent-color, ' + DEFAULT_ACCENT + ')';
    var label = a.alt + ' · ' + (MOOD_LABELS[mood] || MOOD_LABELS.idle);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"' +
      (px ? ' width="' + px + '" height="' + px + '"' : '') +
      ' role="img" aria-label="' + label + '">' +
      (opts.standalone ? '<style>' + CSS + '</style>' : '') +
      inner(variant, mood, accent) + '</svg>';
  }

  var api = {
    ART: ART, SIZES: SIZES, VARIANTS: VARIANTS, MOODS: MOODS, MOOD_LABELS: MOOD_LABELS,
    CSS: CSS, INK: INK, DEFAULT_ACCENT: DEFAULT_ACCENT, inner: inner, svg: svg
  };

  if (typeof HTMLElement !== 'undefined' && typeof customElements !== 'undefined' && !customElements.get('pulse-mascot')) {
    var PulseMascot = function () { return Reflect.construct(HTMLElement, [], PulseMascot); };
    PulseMascot.prototype = Object.create(HTMLElement.prototype);
    PulseMascot.prototype.constructor = PulseMascot;
    Object.defineProperty(PulseMascot, 'observedAttributes', { get: function () { return ['variant', 'mood', 'size', 'label']; } });
    PulseMascot.prototype.connectedCallback = function () { this._render(); };
    PulseMascot.prototype.attributeChangedCallback = function () { if (this.isConnected) this._render(); };
    PulseMascot.prototype._render = function () {
      var sh = this.shadowRoot || this.attachShadow({ mode: 'open' });
      var size = this.getAttribute('size') || 'md';
      var px = SIZES[size] || parseInt(size, 10) || SIZES.md;
      var markup = svg(this.getAttribute('variant') || 'buddy', this.getAttribute('mood') || 'idle', { size: px });
      if (this.getAttribute('label')) markup = markup.replace(/aria-label="[^"]*"/, 'aria-label="' + this.getAttribute('label').replace(/"/g, '&quot;') + '"');
      sh.innerHTML = '<style>:host{display:inline-block;line-height:0;width:' + px + 'px;height:' + px + 'px;flex:none}svg{display:block;overflow:visible}' + CSS + '</style>' + markup;
    };
    customElements.define('pulse-mascot', PulseMascot);
  }

  root.PulseMascot = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
