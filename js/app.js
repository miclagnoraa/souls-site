import { DCLogic } from './dc-lite.js?v=2026-12-23';
import { loadLegends, paginate, placeholderLegend } from './legends.js?v=2026-12-23';


const TRACKS = [
  { name: 'I · Vastness', src: 'assets/music/vastness.mp4' },
  { name: 'II · Horizon', src: 'assets/music/horizon.mp4' },
  { name: 'III · Nocturne', src: 'assets/music/nocturne.mp4' },
  { name: 'IV · Elegy', src: 'assets/music/elegy.mp4' },
  { name: 'V · Lament', src: 'assets/music/lament.mp4' },
];
const PHASE = (() => { const p = ((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1; return p < 0 ? p + 1 : p; })();
const MOON_SHADOW = (() => { const p = PHASE, rx = (150 * Math.abs(Math.cos(2 * Math.PI * p))).toFixed(1); if (p > 0.47 && p < 0.53) return ''; if (p < 0.5) return `M150 0 A150 150 0 0 0 150 300 A${rx} 150 0 0 ${p < 0.25 ? 0 : 1} 150 0 Z`; return `M150 0 A150 150 0 0 1 150 300 A${rx} 150 0 0 ${p < 0.75 ? 0 : 1} 150 0 Z`; })();
const SOULS = {hole: { name: 'Cygnus X-1', pron: 'her', num: 'VII', layout: 'R', at: 5.05, line: 'The light that was taken', cons: 'CYGNUS X-1', halo: 'radial-gradient(closest-side, #00000088, #FFB07822 60%, transparent)' },sun: { name: 'Sun', num: 'VI', layout: 'L', at: 5.05, line: 'The light that never sleeps', cons: 'SOL', halo: 'radial-gradient(closest-side, #FFD98A66, #F5B54422 60%, transparent)' },moon: { name: 'Moon', num: 'V', layout: 'R', at: 5.05, line: 'The stories she carved in darkness', cons: 'LUNA', plainHead: true, pron: 'her', halo: 'radial-gradient(closest-side, #E9ECFF66, #F4D58A22 60%, transparent)' },albireo: { name: 'Albireo', num: 'I', layout: 'L', at: 5.05, line: 'Two hearts, one gold, one blue', cons: 'CYGNUS', halo: 'radial-gradient(closest-side, #F4C66A55, #8FB4FF22 60%, transparent)' },algol: { name: 'Algol', num: 'II', layout: 'R', at: 5.05, line: 'The demon star that blinks', cons: 'PERSEUS', halo: 'radial-gradient(closest-side, #E9EEFF55, #E9EEFF22 60%, transparent)' },mira: { name: 'Mira', num: 'III', layout: 'L', at: 5.05, line: 'She who fades and returns', cons: 'CETUS', halo: 'radial-gradient(closest-side, #FF9A7A55, #FF9A7A22 60%, transparent)' },vega: { name: 'Vega', num: 'IV', layout: 'R', at: 5.05, line: 'The harp that opened a door', cons: 'LYRA', halo: 'radial-gradient(closest-side, #DDE6FF55, #DDE6FF22 60%, transparent)' }};
// Descend tous les astres du ciel en profondeur (en pixels). Plus grand = plus bas. 0 = position d'origine.
const ATLAS_DOWN = 60;
// Flou maximal des astres lointains (en px). Avant : 4. Plus petit = plus net et plus léger pour l'ordinateur.
// Entrée / sortie par la fenêtre :
//   vrai flou progressif (la fenêtre se brouille en grossissant, le ciel passe du flou au net) dans Chrome, Firefox, Edge ;
//   « copies floues » en fondu dans Safari, qui gère mal le flou animé (texte pixelisé, saccades).
// Pour forcer un mode partout : remplacer la ligne par  const VRAI_FLOU = true;  (ou false).
const IS_SAFARI = /^((?!chrome|chromium|crios|fxios|edg|android).)*safari/i.test(navigator.userAgent);
const VRAI_FLOU = !IS_SAFARI && !new URLSearchParams(location.search).has('safari');
// Safari sur ordinateur (mesuré dans Safari) : faire apparaître/disparaître le ciel ENTIER en fondu le fige (gels de ~1 s).
// On garde le même effet à l'œil, mais en fondant ce qui est PAR-DESSUS (la fenêtre, un voile sombre) ; voir aussi html.safari dans index.html.
// (même test que window.LITE dans index.html, recopié ici car ce fichier est lu avant ce script-là)
const SAFARI_ALLEGE = !VRAI_FLOU && !(matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('lite'));
if (SAFARI_ALLEGE) document.documentElement.classList.add('safari');
const BLUR_MAX = 3; // 3 niveaux de flou seulement : net, BLUR_MAX/2, BLUR_MAX
// Vitesse du voyage à la molette dans le ciel en profondeur. Plus grand = plus rapide. Mettre un nombre négatif pour inverser le sens.
const WHEEL_SPEED = 0.0025;
const PMAP = { vega: [[-330, -150, 1.0]], algol: [[150, -250, 1.9]], albireo: [[-200, 170, 2.8]], mira: [[380, 270, 3.9]], moon: [[380, -170, 1.45]], sun: [[-1500, 140, 6.5]], hole: [[1700, 980, 6.2], 1.35, 3.6] };
const ORDER = ['albireo', 'algol', 'mira', 'vega', 'moon', 'sun', 'hole'];
const TITLE_FONTS = {
  'Glimmer of Light': "font-family:'Glimmer of Light',serif;font-size:44px;font-weight:400;letter-spacing:.01em",
  'Cormorant Garamond': "font-family:'Cormorant Garamond',serif;font-size:58px;font-weight:300;font-style:italic;letter-spacing:.01em",
  'Italiana': "font-family:'Italiana',serif;font-size:50px;letter-spacing:.08em",
  'Cormorant Unicase': "font-family:'Cormorant Unicase',serif;font-size:52px;font-weight:300;letter-spacing:.05em",
  'Pinyon Script': "font-family:'Pinyon Script',cursive;font-size:64px",
  'IM Fell English': "font-family:'IM Fell English',serif;font-style:italic;font-size:52px",
  'Cinzel Decorative': "font-family:'Cinzel Decorative',serif;font-size:40px;letter-spacing:.03em",
};
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
const HEADER_FONTS = {
  'Cinzel Decorative': "font-family:'Cinzel Decorative',serif;font-size:30px;letter-spacing:.03em",
  'IM Fell English': "font-family:'IM Fell English',serif;font-style:italic;font-size:36px",
  'Pinyon Script': "font-family:'Pinyon Script',cursive;font-size:46px",
  'Cormorant Garamond': "font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:300;font-size:38px",
};
const NAME_FONTS = {
  'Cormorant Unicase': "font-family:'Cormorant Unicase',serif;font-weight:300;font-size:60px;letter-spacing:.06em;line-height:1.05",
  'Italiana': "font-family:'Italiana',serif;font-size:58px;letter-spacing:.12em",
  'Great Vibes': "font-family:'Great Vibes',cursive;font-size:70px;line-height:1.1",
  'Pinyon Script': "font-family:'Pinyon Script',cursive;font-size:68px;line-height:1.1",
  'Cinzel Decorative': "font-family:'Cinzel Decorative',serif;font-size:42px",
  'IM Fell English': "font-family:'IM Fell English',serif;font-style:italic;font-size:52px",
  'MedievalSharp': "font-family:'MedievalSharp',serif;font-size:48px",
};
const ILLUM = (1 - Math.cos(2 * Math.PI * PHASE)) / 2;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const W_STARS = Array.from({ length: 90 }, (_, i) => {
  const x = 210 + hash(i + 40) * 1020, y = 60 + hash(i + 41) * 760, r = 0.6 + hash(i + 42) * 1.3, o = 0.3 + 0.6 * hash(i + 43);
  return { x: x.toFixed(1), y: y.toFixed(1), r: r.toFixed(2), o: o.toFixed(2), cls: hash(i + 44) > 0.7 ? 'tw' : '' };
}).filter((s) => !(Math.abs(s.x - 720) < 140 && Math.abs(s.y - 300) < 140));

// Filaments de lune (transition vers un astre) : l'ondulation le long de chaque fil.
// Avant, elle était faite en CSS (propriété « d »), que Safari ne sait pas animer → fils raides dans Safari.
// Ici, on calcule les formes et on les anime en SVG (<animate>), compris par tous les navigateurs.
// Réglages par fil : longueur d'onde (px), amplitude (px), durée d'une vague (s), décalage, contre-vague.
const ONDES = [
  { lambda: 300, amp: 24, duree: 2.6, phase: 0.0, contre: 8 },
  { lambda: 240, amp: 21, duree: 2.2, phase: 2.1, contre: 9 },
  { lambda: 350, amp: 27, duree: 3.0, phase: 4.2, contre: 7 },
];
function formeFil(o, t) {
  // t de 0 à 1 = une vague complète ; la tête du fil (à droite, x = 730) reste accrochée à l'astre
  let d = '';
  const pts = [];
  for (let x = 0; x <= 730; x += 15) {
    const env = Math.pow((730 - x) / 730, 0.75);
    const a = 2 * Math.PI * (x / o.lambda - t) + o.phase;
    const b = 2 * Math.PI * (x / (o.lambda * 0.55) + t) + o.phase * 1.7;
    pts.push([x, 40 + env * (o.amp * Math.sin(a) + o.contre * Math.sin(b))]);
  }
  d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [x2, y2] = pts[i + 1];
    d += ` Q${x} ${y.toFixed(1)} ${(x + x2) / 2} ${((y + y2) / 2).toFixed(1)}`;
  }
  const [xl, yl] = pts[pts.length - 1];
  return d + ` L${xl} ${yl.toFixed(1)}`;
}
const FORMES = ONDES.map((o) => { const f = []; for (let k = 0; k < 12; k++) f.push(formeFil(o, k / 12)); f.push(f[0]); return f.join(';'); });
// Étoiles filantes (au lieu des filaments) : trois traînées droites et parallèles, qui ne se croisent pas,
// chacune avec une tête claire, comme celles de l'accueil. Pour revenir aux filaments qui ondulent : MOTIF = 'fil'
// (et enlever le bloc « étoiles filantes » dans index.html).
// médaillons : ligne « medal: <nom> » dans le .md (sans ligne = celui de la Lune). Dessins dans index.html (p.md.<nom>).
// true = se balance avec la relique (classe .hang) ; false = le médaillon a son propre balancement (Odile : composant validé)
const MEDALS = { moon: true, odile: false };
const MOTIF = 'filantes';
function ondulerFilaments(root) {
  if (MOTIF === 'filantes') {
    root.querySelectorAll('.comet').forEach((c) => {
      if (c.dataset.ondule) return; c.dataset.ondule = '1';
      c.querySelectorAll('.strandW path').forEach((p) => { p.style.animation = 'none'; p.setAttribute('d', 'M0 40 Q365 43 730 40'); });
      const h = document.createElement('span'); h.className = 'fHead'; c.querySelector('.weave').appendChild(h);
      if (c.style.marginTop === '0px') { const b = document.createElement('span'); b.className = 'fBloom'; c.querySelector('.weave').appendChild(b); } // celle du milieu s'illumine jusqu'au blanc
    });
    return;
  }
  if (window.LITE) return; // téléphone : on garde l'ancienne version légère
  root.querySelectorAll('.comet').forEach((c, i) => {
    if (c.dataset.ondule) return; c.dataset.ondule = '1';
    const o = ONDES[i % ONDES.length];
    c.querySelectorAll('.strandW path').forEach((p) => {
      p.style.animation = 'none';
      const an = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
      an.setAttribute('attributeName', 'd'); an.setAttribute('values', FORMES[i % ONDES.length]);
      an.setAttribute('dur', o.duree + 's'); an.setAttribute('repeatCount', 'indefinite'); an.setAttribute('begin', '0s');
      p.setAttribute('d', FORMES[i % ONDES.length].split(';')[0]);
      p.appendChild(an);
      try { an.beginElement(); } catch (e) { /* rien */ }
      setTimeout(() => { try { an.endElement(); } catch (e) { /* rien */ } }, 8500); // les fils ont disparu : on arrête de calculer
    });
  });
}

// ---- marque-page : la page où l'on s'est arrêtée, retenue par le navigateur (localStorage), pour les légendes qui ont une ligne « bookmark: »
const MARKS_KEY = 'souls-bookmarks';
function readMarks() { try { return JSON.parse(localStorage.getItem(MARKS_KEY)) || {}; } catch (e) { return {}; } }
function writeMarks(m) { try { localStorage.setItem(MARKS_KEY, JSON.stringify(m)); } catch (e) { /* navigation privée : on oublie simplement */ } }
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const inWords = (n) => (n < 20 ? WORDS[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + WORDS[n % 10] : '') : String(n));

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { camX: 0, camY: 0, camZ: -2.2, intro: false, ox: 0, oy: 0, z: 1, sel: null, closing: false, dx: 720, dy: 500, n: 0, sealed: false, playing: false, trk: 0, stage: 'window', pg: 0, dir: 1, ask: null, askOut: false }; this.marks = readMarks(); this.lastMove = 0; this.moved = 0; this.fissRef = (el) => { if (!el || el.dataset.svg) return; el.dataset.svg = '1'; fetch('assets/illustrations/fissures-odile.svg?v=2026-12-23').then((r) => r.text()).then((t) => { el.innerHTML = t; }).catch(() => {}); }; // fissures d'Odile : le fichier SVG validé est inséré tel quel (une image <img> couperait ce qui dépasse)
    this.audioRef = (el) => { this.audio = el; };
    // --- Souris : gérée sans setState (voir paintMouse). Position en coordonnées de scène, -100 = pas de souris.
    this.mouse = { x: -100, y: -100, trail: [], dirty: false, lastDecay: 0 }; this.raf = 0;
    this.cursorRef = (el) => { this.cursorEl = el; };
    this.skyRef = (el) => { this.skyEl = el; }; this.winRef = (el) => { this.winEl = el; };
    this.trailRef = (el) => { this.trailEl = el; this.trailSpans = []; for (let i = 0; i < 18; i++) { const sp = document.createElement('span'); sp.style.cssText = 'position: absolute; border-radius: 50%; display: none'; el.appendChild(sp); this.trailSpans.push(sp); } };
  }
  // Copie FIGÉE et FLOUE d'un élément (la fenêtre ou le ciel), placée juste au-dessus de lui.
  // Le flou est calculé une seule fois ; ensuite on n'anime que transform et opacity (fluide, même dans Safari).
  // clic sur la Lune de l'accueil : trois ricochets dorés et une couronne de petites étoiles, accrochés à la Lune (ils suivent son flottement et le zoom de la fenêtre)
  moonBurst() {
    const moon = this.winEl && this.winEl.querySelector('.winMoon'); if (!moon) return;
    const fx = document.createElement('div'); fx.className = 'moonFx'; fx.style.left = '110px'; fx.style.top = '110px';
    let h = '';
    for (let i = 0; i < 3; i++) h += `<span class="mr" style="--d: ${(i * 0.32).toFixed(2)}s"></span>`;
    const star = '<svg width="12" height="12" viewBox="0 0 18 18"><path d="M9 0 L10.4 7.6 L18 9 L10.4 10.4 L9 18 L7.6 10.4 L0 9 L7.6 7.6 Z" fill="#FFF1CF"></path></svg>';
    for (let i = 0; i < 12; i++) { const a = i * 30 + (i % 2 ? 9 : -6), r = 46 + ((i * 37) % 5) * 12, sc = (0.55 + ((i * 53) % 4) * 0.15).toFixed(2); h += `<i style="--a: ${a}deg; --r: ${r}px; --s: ${sc}; --d: ${(0.05 + (i % 4) * 0.05).toFixed(2)}s">${star}</i>`; }
    fx.innerHTML = h; moon.appendChild(fx);
    setTimeout(() => fx.remove(), 3400);
  }
  ghostOf(el, blurPx) {
    if (VRAI_FLOU || window.LITE || !el || !el.parentNode) return null;
    const g = el.cloneNode(true);
    g.classList.add('ghost');
    // sans les ~560 petites étoiles de fond ni la brume : une fois floutées elles ne se voient presque pas dans la copie
    // (le vrai ciel est déjà derrière), mais Safari mettait ~0,5 s à les préparer → arrêt vers 2 s en entrant dans le ciel
    g.querySelectorAll('.starfield, .mist').forEach((n) => n.remove());
    g.style.animation = 'none'; g.style.transition = 'none'; g.style.filter = `blur(${blurPx}px)`;
    g.style.pointerEvents = 'none'; g.style.willChange = 'transform, opacity';
    el.parentNode.insertBefore(g, el.nextSibling);
    // chaque animation de la copie est arrêtée exactement à l'image où en est l'original
    // (rapide : on lit TOUTES les animations d'un coup, puis on les règle ; avant, ça figeait l'écran ~0,3 s)
    if (document.getAnimations) {
      const src = [...el.querySelectorAll('*')], pos = new Map([...g.querySelectorAll('*')].map((c, i) => [c, i]));
      // document.getAnimations() marche aussi dans Safari (l'option « subtree » n'y est pas sûre)
      const all = document.getAnimations();
      const group = (root) => { const m = new Map(); for (const a of all) { if (a.animationName === undefined || !a.effect || a.effect.pseudoElement) continue; const k = a.effect.target; if (!k || k === root || !root.contains(k)) continue; if (!m.has(k)) m.set(k, []); m.get(k).push(a); } return m; };
      const sa = group(el), da = group(g), jobs = [];
      for (const [c, list] of da) { const ol = sa.get(src[pos.get(c)]) || []; list.forEach((a, j) => jobs.push([a, ol[j] ? ol[j].currentTime : null])); }
      for (const [a, tm] of jobs) { if (tm != null) a.currentTime = tm; a.pause(); }
    }
    g.getBoundingClientRect(); // fixe l'état de départ avant de lancer les transitions
    g.addEventListener('animationend', (e) => { if (e.target === g) g.remove(); });
    return g;
  }
  // Parallaxe souris : les valeurs --mx --my --dux --duy sont posées SEULEMENT sur la trentaine d'éléments qui s'en servent
  // (avant : sur toute la page, et les 1 200 éléments étaient recalculés à chaque mouvement de souris → curseur qui rame).
  applyParallax() {
    const v = this.parVals, page = this.pageEl; if (!v || !page) return;
    for (const el of page.querySelectorAll('[style*="var(--mx"],[style*="var(--dux"]')) { const s = el.style; s.setProperty('--mx', v[0]); s.setProperty('--my', v[1]); s.setProperty('--dux', v[2]); s.setProperty('--duy', v[3]); }
  }
  // après chaque redessin, on remet la parallaxe sur les éléments dont le style vient d'être réécrit
  setState(patch, cb) { super.setState(patch, () => { this.applyParallax(); if (this.state.sel) ondulerFilaments(document); if (cb) cb(); }); }
  // Demande un dessin de la souris à la prochaine image (une seule fois par image, même si la souris bouge 10 fois)
  askPaint() { if (!this.raf) this.raf = requestAnimationFrame((t) => this.paintMouse(t)); }
  // Met à jour le curseur, la traînée et les variables CSS de parallaxe, sans redessiner la page
  paintMouse(now) {
    this.raf = 0; const m = this.mouse;
    // la traînée s'efface de 2 points toutes les 40 ms quand la souris est immobile (comme avant)
    if (m.trail.length && Date.now() - this.lastMove > 40 && now - m.lastDecay >= 40) { m.trail = m.trail.slice(2); m.lastDecay = now; m.dirty = true; }
    if (m.dirty) {
      m.dirty = false;
      if (this.pageEl) {
        const mx = m.x < 0 ? 0 : (m.x - 720) / 720, my = m.y < 0 ? 0 : (m.y - 500) / 500;
        const vals = [mx.toFixed(4), my.toFixed(4), ((720 - m.x) * 0.035).toFixed(1) + 'px', ((500 - m.y) * 0.035).toFixed(1) + 'px'];
        if (vals.join() !== (this.parVals || []).join()) { this.parVals = vals; this.applyParallax(); }
      }
      // le curseur glisse avec transform (pas de recalcul de mise en page)
      if (this.cursorEl) this.cursorEl.style.transform = `translate(${(m.x + 100).toFixed(1)}px, ${(m.y + 100).toFixed(1)}px)`;
      if (this.trailSpans) { const all = m.trail; this.trailSpans.forEach((sp, i) => { const p = all[i]; if (!p) { sp.style.display = 'none'; return; } const k = (i + 1) / all.length; const sz = (1.5 + 5.5 * k * k).toFixed(1), h = (sz / 2).toFixed(1); sp.style.cssText = `position: absolute; left: ${p.x.toFixed(1)}px; top: ${p.y.toFixed(1)}px; width: ${sz}px; height: ${sz}px; margin: -${h}px 0 0 -${h}px; border-radius: 50%; background: rgba(255,240,205,${(0.85 * k).toFixed(2)}); box-shadow: 0 0 10px 3px rgba(241,215,154,${(0.6 * k).toFixed(2)})`; }); }
    }
    if (m.trail.length) this.askPaint();
  }
  componentDidMount() { loadLegends(Object.keys(SOULS)).then((L) => { this.legends = L; this.setState({}); });  this.onKey = (e) => { if (!this.state.sel) return; if (e.key === 'ArrowRight' && this.state.pg < this.nPages() - 1) this.goPage(this.state.pg + 1, 2); if (e.key === 'ArrowLeft' && this.state.pg > 0) this.goPage(this.state.pg - 1, -1); }; window.addEventListener('keydown', this.onKey); this.lastMove = 0; }
  componentWillUnmount() { cancelAnimationFrame(this.raf); clearTimeout(this.t1); clearTimeout(this.tl); clearTimeout(this.tf); clearTimeout(this.tp); clearTimeout(this.tc); clearTimeout(this.tc2); clearTimeout(this.t3); window.removeEventListener('keydown', this.onKey); clearTimeout(this.t2); clearTimeout(this.st); if (this.audio) this.audio.pause(); }
  clampO(ox, oy, z) { const w = 3770 * z, h = 2320 * z; return { ox: w <= 1440 ? (1440 - w) / 2 : Math.min(0, Math.max(1440 - w, ox)), oy: h <= 1000 ? (1000 - h) / 2 : Math.min(0, Math.max(1000 - h, oy)) }; }
  zoomAt(mx, my, z2) { const z = Math.min(2.2, Math.max(0.5, z2)); const wx = (mx - this.state.ox) / this.state.z, wy = (my - this.state.oy) / this.state.z; this.setState({ z, ...this.clampO(mx - wx * z, my - wy * z, z) }); }
  diveTo(k, P, stop, dur = 2.6) { if (stop === undefined) stop = Math.max(0.42, P[2] * 0.2); this.flightDur = dur; if (!this.chain) this.saved = { camX: this.state.camX, camY: this.state.camY, camZ: this.state.camZ }; this.chain = false; clearTimeout(this.tc2); clearTimeout(this.tf); const lag = Math.max(0, dur - 2.6) * 1000; this.setState({ intro: false, flight: true, camX: P[0], camY: P[1], camZ: P[2] - stop }); clearTimeout(this.tl); clearTimeout(this.ta); /* la légende est préparée tout de suite (sinon, pour un vol plus long, en plein vol → arrêt visible) ; ses animations attendent « lag » en pause */ clearTimeout(this.tk); this.setState({ sel: k, dx: 720, dy: 500, n: this.state.n + 1, pg: 0, dir: 1, attente: lag > 0, ask: this.markToAsk(k), askOut: false }); if (lag > 0) this.ta = setTimeout(() => this.setState({ attente: false }), lag); this.tp = setTimeout(() => this.setState({ follow: true, camX: P[0] + 760, camY: P[1] + 300 }), dur * 1000 + 100); this.tf = setTimeout(() => this.setState({ flight: false, creep: false, follow: false }), 6200); }
  // ---- legends read from legendes/<id>.md (see legends.js)
  soul(k) { const L = this.legends && this.legends[k]; const image = (L && L.image) || ''; const medal = L && L.medal in MEDALS ? L.medal : 'moon'; const S = SOULS[k], name = (L && L.name) || S.name; return { ...S, name, ...(L && L.line ? { line: L.line } : {}), headFirst: S.plainHead ? '' : S.cons, starHead: !!S.plainHead, headLater: name, image, credit: (L && L.credit) || '', noCredit: !(L && L.credit), relicCls: image ? 'withMedal md-' + medal : '', hangCls: image && MEDALS[medal] ? 'hang' : '', md: { [medal]: true }, medalCls: 'md-' + medal }; }
  pagesOf(k) { return paginate((this.legends && this.legends[k]) || placeholderLegend()); }
  nPages() { return this.state.sel ? this.pagesOf(this.state.sel).length : 1; }
  // marque-page
  bmOf(k) { const L = this.legends && this.legends[k]; return (L && L.bookmark) || ''; }
  // marks[k] = { pg: page, s: 'paragraphe:phrase' ou null } (ancien format : juste le numéro de page)
  getMark(k) { const v = this.marks[k]; return v == null ? null : typeof v === 'number' ? { pg: v, s: null } : v; }
  setMark(k, pg, s = null) { const m = this.marks; if (pg == null) delete m[k]; else m[k] = { pg, s }; writeMarks(m); }
  markToAsk(k) { const v = this.getMark(k); if (!this.bmOf(k) || !v) return null; const last = this.pagesOf(k).length - 1; if (v.pg <= last && (v.s != null || (v.pg > 0 && v.pg < last))) return v.pg; this.setMark(k, null); return null; }
  hideAsk() { if (this.state.ask == null) return; this.setState({ askOut: true }); clearTimeout(this.tk); this.tk = setTimeout(() => this.setState({ ask: null, askOut: false }), 450); }
  goPage(n, dir, show = false) { const k = this.state.sel, last = this.nPages() - 1; n = Math.max(0, Math.min(last, n)); if (k && this.bmOf(k) && !show) this.setMark(k, n > 0 && n < last ? n : null); this.hideAsk(); this.setState({ pg: n, dir, showMark: show }); }
  pageBox() {
    const k = this.state.sel || 'albireo', all = this.pagesOf(k), i = Math.min(this.state.pg, all.length - 1);
    const b = this.bmOf(k), v = this.getMark(k), mark = b && this.state.showMark && this.state.ask == null && v && v.pg === i ? { [b]: true } : {};
    return { __key: k + ':' + i, first: i === 0, later: i > 0, last: i === all.length - 1, mark,
      paras: all[i].map((q, j) => ({ text: q.text, cls: [q.dlg ? 'dlg' : '', i === 0 && j === 0 && !q.dlg ? 'dc' : ''].join(' ').trim() })) };
  }
  renderVals() {
    return {
      cursorRef: this.cursorRef, trailRef: this.trailRef, skyRef: this.skyRef, winRef: this.winRef,
      track: (e) => { if (this.drag) { const dx = (e.clientX - this.drag.x) / (window.STAGE_SCALE || 1), dy = (e.clientY - this.drag.y) / (window.STAGE_SCALE || 1); this.moved = Math.max(this.moved, Math.abs(dx) + Math.abs(dy)); this.setState({ camX: Math.max(-900, Math.min(900, this.drag.cx - dx / 1.05)), camY: Math.max(-600, Math.min(600, this.drag.cy - dy / 1.05)) }); } if (window.LITE) return; this.pageEl = e.currentTarget; const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) * 1440 / r.width, y = (e.clientY - r.top) * 1000 / r.height; this.lastMove = Date.now(); const m = this.mouse; m.x = x; m.y = y; m.trail.push({ x, y }); if (m.trail.length > 18) m.trail.shift(); m.dirty = true; this.askPaint(); },
      hideCursor: (e) => { this.drag = null; this.pageEl = e.currentTarget; const m = this.mouse; m.x = -100; m.y = -100; m.trail = []; m.dirty = true; this.askPaint(); },

      winBg: this.state.stage === 'fly' || this.state.stage === 'arrive' ? 'opacity: 0; transition: opacity 2s cubic-bezier(.4,0,.2,1) .4s' : '',
      showWindow: this.state.stage === 'window' || this.state.stage === 'fly' || this.state.stage === 'arrive' || this.state.stage === 'back',
      windowStyle: VRAI_FLOU && !window.LITE ? (this.state.stage === 'fly' || this.state.stage === 'arrive' ? 'transform: scale(3.4); opacity: 0; filter: blur(6px); pointer-events: none; will-change: transform, opacity, filter; transition: transform 3.6s cubic-bezier(.45,0,.15,1), filter 2.2s ease .4s, opacity 2.2s cubic-bezier(.4,0,.2,1) .9s' : this.state.stage === 'back' ? 'transform: scale(1.9); opacity: 0; filter: blur(14px)' : this.state.ret ? 'will-change: transform, opacity, filter; transition: transform 3.2s cubic-bezier(.3,0,.2,1), filter 2.6s ease .4s, opacity 1.8s ease' : '') : this.state.stage === 'fly' || this.state.stage === 'arrive' ? (window.LITE ? 'opacity: 0; pointer-events: none; transition: opacity 1.8s cubic-bezier(.4,0,.2,1) .3s' /* téléphone : la fenêtre s'efface sans zoom (le zoom ×3,4 d'une scène entière faisait sans doute déborder la mémoire de l'iPhone) */ : `transform: scale(3.4); opacity: 0; pointer-events: none; will-change: transform, opacity; transition: transform 3.6s cubic-bezier(.45,0,.15,1), opacity 1.2s ease .4s`) : this.state.stage === 'back' ? (window.LITE ? 'opacity: 0' : 'transform: scale(1.9); opacity: 0') : this.state.ret ? `will-change: transform, opacity; transition: transform 3.2s cubic-bezier(.3,0,.2,1), opacity ${window.LITE ? '1.8s ease' : '1.8s ease .6s'}` : '',
      moonStyle: 'animation: moonFloat 11s ease-in-out infinite', // la Lune ne grossit plus seule au clic : la fenêtre entière zoome déjà (avant : elle grossissait puis reprenait sa taille d'un coup)
      titleFade: this.state.stage === 'fly' ? 'opacity: 0; transition: opacity 0.6s ease' : '',
      titleStyle: TITLE_FONTS[this.props.titleFont] || TITLE_FONTS['Glimmer of Light'],
      glowing: false, wStars: W_STARS, moonLightR: Math.round(120 + 160 * ILLUM),
      enter: () => { if (this.state.stage !== 'window') return; const gw = this.ghostOf(this.winEl, 6); if (gw) gw.style.opacity = '0'; this.moonBurst(); this.setState({ stage: 'fly' }, () => { if (!gw) return; gw.style.transition = 'transform 3.6s cubic-bezier(.45,0,.15,1)'; gw.style.transform = 'scale(3.4)'; gw.style.animation = 'winGhostIn 3.1s linear both'; }); this.t1 = setTimeout(() => { this.setState({ stage: 'arrive', intro: true, camZ: 0 }, () => { const gs = this.ghostOf(this.skyEl, 8); if (gs) gs.style.animation = 'skyGhostIn 4.2s cubic-bezier(.25,.1,.2,1) both'; }); this.t3 = setTimeout(() => this.setState({ intro: false }), 5200); }, 120); this.t2 = setTimeout(() => this.setState({ stage: 'inside' }), 4500); },
      ...(() => { const t = (a, b) => `transform: translate(calc(var(--mx, 0) * ${a}px), calc(var(--my, 0) * ${b}px)); transition: transform 1.1s cubic-bezier(.2,.7,.2,1);`; return { pxL1: t(-30, -18), pxL2: t(-18, -11), pxL3: t(-8, -5), pxFg: t(40, 24), pxMoon: t(-16, -10), pxVeil: t(22, 12), pxTitle: t(8, 5), pxCurt: t(26, 14), pxRelic: t(14, 9), pxMs: t(6, 4), pxBg: t(-12, -8) }; })(),
      backToWindow: () => { clearTimeout(this.t1); clearTimeout(this.t2); clearTimeout(this.t3); this.setState({ stage: 'leave', sel: null, intro: true, camZ: -2.2, camX: 0, camY: 0 }); { const gs = this.ghostOf(this.skyEl, 12); if (gs) gs.style.animation = 'skyGhostOut 2s ease both'; } this.t1 = setTimeout(() => { this.setState({ stage: 'back', intro: false }); this.t2 = setTimeout(() => { const gw = this.ghostOf(this.winEl, 14); if (gw) gw.style.opacity = '0'; this.setState({ stage: 'window', ret: true }, () => { if (!gw) return; gw.style.transition = 'transform 3.2s cubic-bezier(.3,0,.2,1)'; gw.style.transform = 'none'; gw.style.animation = 'winGhostOut 3s linear both'; }); this.t3 = setTimeout(() => this.setState({ ret: false }), 3600); }, 60); }, 1900); },
      tripFx: this.state.stage === 'fly' || this.state.stage === 'arrive',
      veilPart: this.state.stage === 'fly' ? 'opacity: 0; transition: opacity 1.4s ease .6s' : '',
      atlasIn: SAFARI_ALLEGE ? '' : this.state.stage === 'arrive' ? 'animation: depthIn 2.6s cubic-bezier(.4,0,.2,1) both' : this.state.stage === 'leave' ? (VRAI_FLOU && !window.LITE ? 'animation: depthOutBlur 2s ease both' : 'animation: depthOut 2s ease both') : '',
      worldStyle: `transform-origin: 0 0; transform: translate(${this.state.ox}px, ${this.state.oy}px) scale(${this.state.z}); transition: ${this.drag ? 'none' : 'transform .45s cubic-bezier(.2,.7,.2,1)'}`,
      wheel: (e) => { if (this.state.sel || this.state.stage === 'window' || this.state.stage === 'fly' || this.state.stage === 'leave' || this.state.stage === 'back') return; let d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1); d = Math.max(-120, Math.min(120, d)); clearTimeout(this.tw); this.tw = setTimeout(() => this.setState({ wheeling: false }), 300); this.setState({ intro: false, wheeling: true, camZ: Math.max(-0.9, Math.min(3.55, this.state.camZ + d * WHEEL_SPEED)) }); },
      zoomIn: () => this.setState({ camZ: Math.min(3.55, this.state.camZ + 0.35) }), zoomOut: () => this.setState({ camZ: Math.max(-0.9, this.state.camZ - 0.35) }), zoomReset: () => this.setState({ camX: 0, camY: 0, camZ: 0 }),
      zoomLabel: `${Math.round(100 + this.state.camZ * 100)}%`,
      // z-index calculé sur la profondeur FIXE de l'astre (d), pas sur la distance à la caméra (n) : même ordre de superposition,
      // mais il ne change plus pendant le zoom (avant, Safari réorganisait toutes ses couches à chaque cran → 2 images/s)
      lay: (() => { const o = {}, f = {}; const L = { vega: [-330, -150, 1.0], algol: [150, -250, 1.9], albireo: [-200, 170, 2.8], mira: [380, 270, 3.9], moon: [380, -170, 1.45], heart: [-900, 520, 4.4], sun: [-1500, 140, 6.5], hole: [1700, 980, 6.2], mist1: [0, 0, 1.6], mist2: [0, 0, 3.2], f1: [0, 0, 2.2], f2: [0, 0, 5.5], f3: [0, 0, 13], fg: [0, 0, 0.75] }; const drag = !!this.drag; for (const k in L) { const [wx, wy, d] = L[k]; const n = d - this.state.camZ; const s = 1.6 / n; const kx = this.state.sel ? 0 : -120 * s, ky = this.state.sel ? 0 : -70 * s; const x = 720 + (wx - this.state.camX) * s, y = 500 + (this.state.flight || this.state.sel ? 0 : ATLAS_DOWN) + (wy - this.state.camY) * s; const op = n < 0.2 ? 0 : n < 0.42 ? (n - 0.2) / 0.22 : 1; const bl0 = k === 'fg' || k === 'sun' || k === 'hole' ? 0 : n > 2 && !k.startsWith('f') && !k.startsWith('mist') ? Math.min(BLUR_MAX, (n - 2) * 1.6) : 0; const step = BLUR_MAX / 2; const bl = Math.round(bl0 / step) * step; const dim = Math.round((k === 'hole' ? 0.75 : k.startsWith('f') || k === 'sun' || k === 'moon' || k.startsWith('mist') ? 1 : Math.max(0.42, 1 - Math.max(0, n - 1.8) * 0.2)) * 20) / 20; o[k] = `z-index: ${Math.max(1, Math.round(2000 - d * 100))}; transform: translate(calc(${x.toFixed(1)}px + var(--mx, 0) * ${kx.toFixed(2)}px), calc(${y.toFixed(1)}px + var(--my, 0) * ${ky.toFixed(2)}px)) scale(${s.toFixed(3)}); opacity: ${(op * dim).toFixed(2)}; pointer-events: ${op < 0.3 ? 'none' : 'auto'}; transition: ${this.state.follow ? 'transform 3s cubic-bezier(.4,0,.6,1)' : this.state.creep ? 'transform 3s cubic-bezier(.3,0,.4,1)' : this.state.push ? 'transform 1.7s cubic-bezier(.5,0,.85,.55), opacity 1.1s ease .3s' : this.state.flight ? `transform ${this.flightDur || 2.6}s cubic-bezier(.3,.05,.35,1), opacity 1.6s ease .8s` : this.state.wheeling ? 'transform .5s cubic-bezier(.2,.7,.2,1), opacity .5s' : this.state.intro ? 'transform 5s cubic-bezier(.15,.55,.1,1), opacity 4s ease' : drag ? 'none' : 'transform .9s cubic-bezier(.2,.7,.2,1), opacity .9s'}`;  f[k] = bl ? `filter: blur(${bl.toFixed(1)}px)` : '';} this._layF = f; return o; })(),
      layF: this._layF,
      moonShadow: MOON_SHADOW,
      sealedStyle: this.state.sealed ? 'opacity: 1' : 'opacity: 0; transition: opacity .6s',
      pickMoon: () => { if (this.moved > 6) return; this.diveTo('moon', [380, -170, 1.45]); },
      pickHole: () => { if (this.moved > 6) return; this.diveTo('hole', [1700, 980, 6.2], 1.35, 3.6); },
      pickSun: () => { if (this.moved > 6) return; this.diveTo('sun', [-1500, 140, 6.5]); },
      ...Object.fromEntries(ORDER.map((k) => ['pick_' + k, (e) => { if (this.moved > 6) return; const r = e.currentTarget.closest('.page').getBoundingClientRect(); const P = { vega: [-330, -150, 1.0], algol: [150, -250, 1.9], albireo: [-200, 170, 2.8], mira: [380, 270, 3.9] }[k]; this.diveTo(k, P); }])),
      dustStyle: 'transform: translate(var(--dux, 28.7px), var(--duy, 21px)); transition: transform 1.2s ease-out',
      skyFx: SAFARI_ALLEGE ? '' : VRAI_FLOU && !window.LITE ? (this.state.stage === 'arrive' ? 'animation: skyFocusBlur 4.2s cubic-bezier(.25,.1,.2,1) both; will-change: filter, transform' : '') : this.state.stage === 'arrive' ?'animation: skyFocus 4.2s cubic-bezier(.25,.1,.2,1) both; will-change: opacity, transform' : this.state.stage === 'leave' && !window.LITE ? 'animation: skyFade 1s ease both' : '',
      skyCls: (this.state.sel && !this.state.closing ? 'sky diving lit-' + this.state.sel : 'sky') + (this.state.attente ? ' attente' : '') + (this.state.stage === 'window' ? ' atWindow' : '') + (this.state.stage === 'window' && !this.state.ret ? ' asleep' : '') + (SAFARI_ALLEGE && (this.state.stage === 'leave' || this.state.stage === 'back') ? ' leaving' : ''),
      diveOn: !!this.state.sel,
      bx: this.state.dx, by: this.state.dy,
      motes0: Array.from({ length: 1 }, (_, i) => {
        const x = this.state.dx, y = this.state.dy, a = i * 2.39996, r = 320 + ((i * 97) % 700);
        const x0 = x + Math.cos(a) * r * 1.2, y0 = y + Math.sin(a) * r * 0.8;
        const ea = i * 1.7, er = 6 + (i * 13) % 46, ex = x + Math.cos(ea) * er, ey = y + Math.sin(ea) * er * 0.8;
        const cx = (x0 + ex) / 2 - Math.sin(a) * r * 0.45, cy = (y0 + ey) / 2 + Math.cos(a) * r * 0.45;
        const big = i % 7 === 0, sz = big ? 12 : 1.5 + (i % 4);
        return { c: big ? 'gst star' : 'gst', s: `offset-path: path('M${x0.toFixed(0)} ${y0.toFixed(0)} Q${cx.toFixed(0)} ${cy.toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}'); width: ${sz}px; height: ${sz}px; animation: gather ${(2.4 + (i % 5) * 0.18).toFixed(2)}s cubic-bezier(.45,0,.25,1) ${(0.9 + (i % 11) * 0.08).toFixed(2)}s both, twinkleG ${(1.2 + (i % 4) * 0.3).toFixed(1)}s ease-in-out ${(2.6 + (i % 6) * 0.1).toFixed(1)}s infinite` };
      }),
      headerFontStyle: HEADER_FONTS[this.props.headerFont] || HEADER_FONTS['Cinzel Decorative'],
      nameFontStyle: NAME_FONTS[this.props.nameFont] || NAME_FONTS['Cormorant Unicase'],
      pageBox: [this.pageBox()],
      pageAnim: this.state.pg === 0 && this.state.dir === 1 ? '--b: 6.8s; --s: .24s' : '--b: .05s; --s: .06s',
      pageLabel: `${ROMAN[this.state.pg] || this.state.pg + 1} / ${ROMAN[this.nPages() - 1] || this.nPages()}`,
      atFirst: this.state.pg === 0, atLast: this.state.pg === this.nPages() - 1,
      cornerStyle: this.state.pg === this.nPages() - 1 ? 'display: none' : '',
      prevPage: () => { if (this.state.pg > 0) this.goPage(this.state.pg - 1, -1); },
      nextPage: () => { if (this.state.pg < this.nPages() - 1) this.goPage(this.state.pg + 1, 2); },
      askOn: this.state.ask != null && !!this.state.sel, askCls: this.state.askOut ? 'out' : '',
      askDelay: this.state.sel ? `--d: ${(6.8 + 0.24 * (2 + this.pagesOf(this.state.sel)[0].length) + 1.1).toFixed(2)}s` : '',
      askTitle: this.state.sel ? `${this.soul(this.state.sel).name.toUpperCase()} KEPT YOUR PLACE` : '',
      askLine: this.state.ask != null ? `You left ${(this.state.sel && SOULS[this.state.sel].pron) || 'this'} legend on page ${inWords(this.state.ask + 1)}.` : '',
      resume: () => { if (this.state.ask != null) this.goPage(this.state.ask, 2, true); },
      fromStart: () => { if (this.state.sel) this.setMark(this.state.sel, null); this.hideAsk(); },
      diveStyle: `--x:${this.state.dx}px;--y:${this.state.dy}px;animation-delay:${(this.state.sel && SOULS[this.state.sel].at) || 3.5}s;`,
      p: this.soul(this.state.sel || 'albireo'),
      is: { hole: this.state.sel === 'hole', sun: this.state.sel === 'sun', moon: this.state.sel === 'moon', albireo: this.state.sel === 'albireo', algol: this.state.sel === 'algol', mira: this.state.sel === 'mira', vega: this.state.sel === 'vega' },
      closeDive: () => { if (this.state.closing) return; clearTimeout(this.tp); clearTimeout(this.ta); this.setState({ attente: false, follow: false, creep: false, push: false, flight: false, closing: true, intro: true, ...(this.saved || { camX: 0, camY: 0, camZ: 0 }) }); clearTimeout(this.tc); this.tc = setTimeout(() => { this.setState({ sel: null, closing: false }); this.tc2 = setTimeout(() => this.setState({ intro: false }), 3000); }, 1900); },
      hushStyle: this.state.closing ? 'animation: hushOut 1.9s ease both' : '',
      attenteCls: this.state.attente ? 'attente' : '', closeWrap: this.state.closing ? 'position: absolute; inset: 0; z-index: 30; opacity: 0; transform: scale(1.03); will-change: opacity, transform; transition: opacity 1.7s ease, transform 1.7s ease' : 'position: absolute; inset: 0; z-index: 30; opacity: 1',
      dvClose: this.state.closing ? 'animation: softOut 1.6s cubic-bezier(.4,0,.6,1) both' : '',
      nextSoul: () => { if (this.state.closing) return; const i = ORDER.indexOf(this.state.sel), k = ORDER[(i + 1) % ORDER.length]; clearTimeout(this.tp); this.setState({ closing: true, follow: false }); clearTimeout(this.tc); this.tc = setTimeout(() => { this.setState({ sel: null, closing: false }); this.chain = true; const p = PMAP[k]; this.diveTo(k, p[0], p[1], p[2]); }, 1500); },
      down: (e) => { if (this.state.sel || this.state.stage === 'window' || this.state.stage === 'fly' || this.state.stage === 'leave' || this.state.stage === 'back') return; this.drag = { x: e.clientX, y: e.clientY, cx: this.state.camX, cy: this.state.camY }; this.moved = 0; },
      up: () => { this.drag = null; },
      playing: this.state.playing ? 'true' : 'false', noteColor: this.state.playing ? '#F1D79A' : '#8E8AA8',
      trackName: TRACKS[this.state.trk].name, trackSrc: TRACKS[this.state.trk].src,
      toggleMusic: () => { if (!this.audio) return; if (this.state.playing) { this.audio.pause(); this.setState({ playing: false }); } else { this.audio.volume = 0.6; const pr = this.audio.play(); if (pr && pr.catch) pr.catch(() => {}); this.setState({ playing: true }); } },
      nextTrack: () => { const t = (this.state.trk + 1) % TRACKS.length; this.setState({ trk: t }, () => { if (this.audio && this.state.playing) { this.audio.load(); const pr = this.audio.play(); if (pr && pr.catch) pr.catch(() => {}); } }); },
      audioRef: this.audioRef, fissRef: this.fissRef,
    };
  }
}

export default Component;
