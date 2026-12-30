// Interface du prototype : village, atelier, combat, bilan.
import * as M from './moteur.js';
import * as W from './monde.js';
import { creerScene } from './vue.js';

const $ = (q) => document.querySelector(q);
const copie = (x) => JSON.parse(JSON.stringify(x));
const { MEMBRES, ORGANES, CHASSIS, COEURS, ENNEMIS } = M;
const signe = (x) => (x > 0 ? '+' : '') + x;
const CLE = 'krazyrpg.golems';
let etat = W.neuf();
let scene = null,
  e = null,
  lu = 0,
  acc = 0,
  pause = false,
  vitesse = 1,
  ralenti = 0,
  prets = {},
  finT = 0,
  repere = null,
  avant = 0;
const bld = () => etat.builds[etat.slot];
// Un build tel qu'il combat : avec la forge et le niveau du joueur
const equipe = (b) => ({ ...b, forge: etat.forge, niv: etat.niv });
const calcul = (b) => M.calcul(equipe(b));
const banc = (b) => M.banc(equipe(b));
const sauver = () => {
  try {
    localStorage.setItem(CLE, JSON.stringify(etat));
  } catch {
    // Stockage refusé (navigation privée, page intégrée) : la partie reste en mémoire.
  }
};
const relire = () => {
  try {
    return JSON.parse(localStorage.getItem(CLE));
  } catch {
    return null;
  }
};
const plus = (id) => (etat.forge[id] ? ` +${etat.forge[id]}` : '');
const FEM = ['pince', 'colossale', 'carapace', 'helice', 'scie', 'soupape', 'cloche'];
const accord = (id, mot) => mot + (id === 'epines' ? 'es' : FEM.includes(id) ? 'e' : '');
const nomSlot = (b, s) => CHASSIS[b.chassis].att.find((a) => a.id === s)?.n || s;
const dispo = (id) => W.possede(etat, id);

const feuille = (h, ferme = true) => {
  $('#sheet').innerHTML =
    `<div role="dialog" aria-modal="true">${h}${ferme ? '<button data-a="ferme" style="width:100%;text-align:center;margin-top:10px">Fermer</button>' : ''}</div>`;
  $('#sheet').hidden = false;
};
// Rouvre un lieu après un achat sans perdre sa place dans la liste
const rouvrir = (l, mot) => {
  const y = $('#sheet > div').scrollTop;
  vueVillage();
  feuilleLieu(l, mot);
  $('#sheet > div').scrollTop = y;
};
const ferme = () => {
  $('#sheet').hidden = true;
};
const jauge = (p, c = '') => `<div class="jauge ${c}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const fiche = (id) => {
  const m = MEMBRES[id];
  return `${m.txt}<br>${m.masse} de poids, ${m.pv} de solidité${m.deg ? `, ${String(m.deg).replace('.', ',')} de dégâts toutes les ${String(m.cad).replace('.', ',')} s, +${String(m.chal).replace('.', ',')} de chaleur` : ''}`;
};

// ── Atelier ──
function vueAtelier() {
  ecran = 'atelier';
  sauver();
  document.body.className = '';
  $('#noms').innerHTML = '';
  $('#hud').innerHTML = $('#annonce').innerHTML = $('#flots').innerHTML = '';
  const b = bld(),
    s = calcul(b),
    t = banc(b),
    base = calcul({ ...b, m: {}, o: [] }),
    trop = s.masse > s.charge,
    sans = !Object.values(b.m).some((id) => id && MEMBRES[id].cad);
  if (!repere || repere.slot !== etat.slot) repere = { slot: etat.slot, deg: t.deg };
  const d = t.deg - repere.deg,
    bloque = trop ? 'Trop lourd' : sans ? 'Ajoute une arme' : '';
  $('#vue').innerHTML = `<div class="tete"><h1>Ton atelier</h1><button data-a="village">Village</button></div>
  <div class="g3">${etat.builds.map((x, i) => `<button data-a="slot" data-v="${i}" class="${i === etat.slot ? 'on' : ''}" aria-pressed="${i === etat.slot}">Golem ${i + 1}</button>`).join('')}</div>
  <div class="mes"><span>Poids</span>${jauge((s.masse / s.charge) * 100, trop ? 'r' : '')}<b class="${trop ? 'moins' : ''}">${s.masse} / ${s.charge}</b>
  <span>Stabilité</span>${jauge(s.stab, s.stab < 30 ? 'r' : '')}<b class="${s.stab < 30 ? 'moins' : ''}">${s.stab}</b><span>Vitesse</span>${jauge(s.vit * 25)}<b>${s.vit.toFixed(1).replace('.', ',')}</b></div>
  <small>${s.pench ? `Il penche de ${s.pench} à ${s.cote < 0 ? 'gauche' : 'droite'} : -${Math.round(s.pench * 1.1)} de stabilité, et chaque coup donné le fait vaciller.` : 'Parfaitement équilibré.'}${base.stab - s.stab > s.pench * 1.1 + 1 ? ' Le poids en hauteur le fragilise aussi.' : ''}</small>
  <div class="banc"><b>${t.deg}</b><span>dégâts en 20 s sur mannequin ${d ? `<span class="${d > 0 ? 'plus' : 'moins'}">(${signe(d)})</span>` : ''}<small>${t.surch ? `${t.surch} surchauffe${t.surch > 1 ? 's' : ''} !` : `Chaleur au plus haut : ${t.chalMax} sur 100.`}</small></span><button data-a="repere" style="color:var(--ink);margin-left:auto">Repère</button></div>
  <h2>Attaches</h2><div class="list">${CHASSIS[b.chassis].att
    .map((a) => {
      const id = b.m[a.id],
        li = b.o.filter((x) => x && x.vers === a.id).map((x) => ORGANES[x.id].n);
      return `<button data-a="attache" data-v="${a.id}"><small>${a.n}${li.length ? `, relié à : ${li.join(', ')}` : ''}</small><b>${id ? MEMBRES[id].n + plus(id) : 'Vide'}</b>${id ? `<small>${MEMBRES[id].txt}</small>` : ''}</button>`;
    })
    .join('')}</div>
  <h2>Organes</h2><div class="list">${[0, 1, 2]
    .map((i) => {
      const x = b.o[i];
      return `<button data-a="organe" data-v="${i}"><b>${x ? `${ORGANES[x.id].n}${x.vers ? ` → ${nomSlot(b, x.vers)}` : ''}` : 'Vide'}</b>${x ? `<small>${ORGANES[x.id].txt}</small>` : ''}</button>`;
    })
    .join('')}</div>
  <h2>Châssis</h2><div class="g2">${Object.entries(CHASSIS)
    .map(
      ([k, c]) =>
        `<button data-a="chassis" data-v="${k}" class="${b.chassis === k ? 'on' : ''}" aria-pressed="${b.chassis === k}" ${dispo(k) ? '' : 'disabled'}><b>${c.n}</b><small>${c.txt}${ou(k)}</small></button>`,
    )
    .join('')}</div>
  <h2>Cœur</h2><div class="list">${Object.entries(COEURS)
    .map(
      ([k, c]) =>
        `<button data-a="coeur" data-v="${k}" class="${b.coeur === k ? 'on' : ''}" aria-pressed="${b.coeur === k}" ${dispo(k) ? '' : 'disabled'}><b>${c.n}</b><small>${c.txt}${ou(k)}</small></button>`,
    )
    .join('')}</div>
  <h2>Instinct</h2><small style="margin-bottom:8px">La première règle vraie s'applique. Sinon, il va au contact.</small>
  ${b.si.map(([si, al], i) => `<div class="regle"><select data-r="${i}" data-w="0" id="si${i}" aria-label="Condition ${i + 1}">${opts(M.SI, si)}</select><select data-r="${i}" data-w="1" id="al${i}" aria-label="Action ${i + 1}">${opts(M.ALORS, al)}</select><button data-a="oteregle" data-v="${i}" aria-label="Retirer la règle ${i + 1}">✕</button></div>`).join('')}
  ${b.si.length < 3 ? '<button data-a="regle" style="width:100%;text-align:center">+ Ajouter une règle</button>' : ''}
  <p style="margin-top:10px"><label for="vise">Il vise en priorité</label><select id="vise">${opts(M.VISEES, b.vise)}</select></p>
  <div class="barre"><div class="row">${
    bloque
      ? `<button class="go" disabled>${bloque}</button>`
      : '<button data-a="combat" data-v="mannequin">Mannequin</button><button class="go" data-a="carte">Partir au combat</button>'
  }</div></div>`;
  scene?.atelier(equipe(b));
}
const ou = (id) => (dispo(id) ? '' : `<br><b>Pour l’obtenir : ${W.source(id)}</b>`);
const opts = (o, v) =>
  Object.entries(o)
    .map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`)
    .join('');
const manque = (b) =>
  [...new Set([b.chassis, b.coeur, ...Object.values(b.m), ...b.o.filter(Boolean).map((o) => o.id)])].filter(
    (id) => !dispo(id),
  );
const aide =
  () => `<h2>Comment jouer</h2><p><b>Le village.</b> Touche un lieu ou un habitant. Un « ! » annonce une quête, un « ? » une récompense à réclamer.</p><p><b>Tu construis, il se bat.</b> Chaque pièce a un poids. Trop d'un côté, il penche et tombe. Trop de coups, il chauffe et se fige à 100.</p><p><b>Arrache les pièces adverses.</b> Si tu gagnes, une pièce arrachée est à toi. Si tu l'as déjà, elle devient de la ferraille pour la forge. Chaque membre en place protège aussi le buste de 10 %.</p><p><b>En combat</b>, touche une pièce adverse pour la viser. Surchauffe donne +50 % de dégâts pendant 4 s mais ajoute de la chaleur. Repli fait reculer et refroidir.</p><p><b>Niveaux.</b> Chacun donne +12 de buste et +4 de charge. Une défaite rapporte aussi un peu d'expérience.</p><p>Il n'y a aucun hasard : même golem, mêmes ordres, même combat.</p>
<h2>Exemples de golems</h2><p>Remplacent le golem affiché. Aucun n'est optimisé.</p><div class="list">${Object.entries(
    M.EXEMPLES,
  )
    .map(([k, x]) => {
      const q = manque(x.b);
      return `<button data-a="exemple" data-v="${k}" ${q.length ? 'disabled' : ''}><b>${x.n}</b><small>${x.d}${q.length ? `<br>Il te manque : ${q.map(W.nomDe).join(', ')}` : ''}</small></button>`;
    })
    .join('')}</div>
<h2>Pour tester</h2><div class="g2"><button data-a="tout">Tout débloquer<small>Pièces, régions et 2 000 or</small></button><button data-a="recommencer">Nouvelle partie<small>Efface ta progression</small></button></div>`;
// Écart de dégâts, poids et stabilité si on applique un changement
function ecart(f) {
  const b = bld(),
    n = copie(b);
  f(n);
  const a = calcul(b),
    z = calcul(n),
    d = banc(n).deg - banc(b).deg,
    l = (v, t, inv) => (v ? `<span class="${v > 0 !== !!inv ? 'plus' : 'moins'}">${signe(v)} ${t}</span>` : '');
  return (
    [l(d, 'dégâts en 20 s'), l(z.masse - a.masse, 'poids', 1), l(z.stab - a.stab, 'stabilité')]
      .filter(Boolean)
      .join(', ') + (z.masse > z.charge ? ' <b class="moins">Trop lourd</b>' : '')
  );
}
function change(f) {
  f(bld());
  const b = bld(),
    ok = CHASSIS[b.chassis].att.map((a) => a.id);
  for (const k in b.m) if (!ok.includes(k) || !b.m[k]) delete b.m[k];
  b.o = [0, 1, 2].map((i) => (b.o[i] && (ORGANES[b.o[i].id].global || b.m[b.o[i].vers]) ? b.o[i] : null));
  ferme();
  vueAtelier();
}

// ── Village ──
const NOMS = {
  atelier: ['Ton atelier', 'Monter ton golem'],
  forge: ['La forge', 'Basile : améliorer tes pièces'],
  place: ['La grand-place', 'Maud : les affaires du village'],
  echoppe: ['L’échoppe', 'Ninon : acheter des pièces'],
  porte: ['La porte', 'Aristide : défis et départs au combat'],
};
let ecran = 'village';
const pnjDe = (lieu) => Object.keys(W.PNJ).find((p) => W.PNJ[p].lieu === lieu);
const signal = (lieu) => {
  const l = pnjDe(lieu) ? W.quetesDe(etat, pnjDe(lieu)).map((q) => W.etatQuete(etat, q)) : [];
  return l.includes('faite') ? '?' : l.includes('offerte') ? '!' : '';
};
const badge = (s) =>
  s
    ? `<i class="badge ${s === '?' ? 'fini' : ''}" aria-label="${s === '?' ? 'récompense à réclamer' : 'quête à prendre'}">${s}</i>`
    : '';
const bourse = () =>
  `<div class="bourse"><span>Niveau <b>${etat.niv}</b></span><span><b>${etat.or}</b> or</span><span><b>${etat.fer}</b> ferraille</span></div>`;
function vueVillage() {
  ecran = 'village';
  e = null;
  ferme();
  sauver();
  document.body.className = 'village';
  $('#hud').innerHTML = $('#annonce').innerHTML = $('#flots').innerHTML = '';
  $('#noms').innerHTML = Object.keys(NOMS)
    .map((l) => `<span data-l="${l}">${l === 'atelier' ? 'Atelier' : W.PNJ[pnjDe(l)].n}${badge(signal(l))}</span>`)
    .join('');
  const q = Object.keys(W.QUETES).filter((id) => ['cours', 'faite'].includes(etat.quetes[id])),
    finies = Object.values(etat.quetes).filter((x) => x === 'rendue').length;
  $('#vue').innerHTML = `<div class="tete"><h1>Terrecuite</h1><button data-a="aide">Aide</button></div>${bourse()}
  <small>Expérience ${etat.xp} / ${W.xpNiveau(etat.niv)}</small>${jauge((etat.xp / W.xpNiveau(etat.niv)) * 100)}
  <h2>Tes quêtes <small style="display:inline">${finies} sur ${Object.keys(W.QUETES).length} terminées</small></h2>
  ${
    q.length
      ? `<div class="list">${q
          .map((id) => {
            const x = W.QUETES[id],
              f = etat.quetes[id] === 'faite';
            return `<button data-a="${f ? 'lieu' : 'carte'}" data-v="${f ? W.PNJ[x.de].lieu : ''}" class="${f ? 'pret' : ''}"><b>${x.n}</b><small>${f ? `Accomplie ! Va voir ${W.PNJ[x.de].n}.` : `${x.but}.`}</small></button>`;
          })
          .join('')}</div>`
      : `<p>${finies === Object.keys(W.QUETES).length ? 'Terrecuite est en paix. Il reste les rangs 2 à 5 de chaque adversaire.' : 'Aucune en cours. Les habitants marqués « ! » ont besoin de toi.'}</p>`
  }
  <h2>Où aller</h2><div class="list">${Object.entries(NOMS)
    .map(
      ([l, [n, d]]) => `<button data-a="lieu" data-v="${l}"><b>${n}${badge(signal(l))}</b><small>${d}</small></button>`,
    )
    .join('')}</div>
  <div class="barre"><div class="row"><button data-a="lieu" data-v="atelier">Atelier</button><button class="go" data-a="carte">Partir au combat</button></div></div>`;
  scene.village(equipe(bld()));
}
const don = (d) =>
  [
    d.or && `${d.or} or`,
    d.fer && `${d.fer} ferraille`,
    ...[d.chassis, d.coeur, d.organe].filter(Boolean).map((x) => `<b>${W.nomDe(x)}</b>`),
    '40 d’expérience',
  ]
    .filter(Boolean)
    .join(', ');
function feuilleLieu(l, mot = '') {
  if (l === 'atelier') return (ferme(), vueAtelier(), scrollTo(0, 0));
  const p = pnjDe(l),
    P = W.PNJ[p],
    qs = W.quetesDe(etat, p).filter((id) => W.etatQuete(etat, id) !== 'rendue');
  feuille(`<h2>${P.n}, ${P.r}</h2>${bourse()}<p class="dit">« ${mot || P.bonjour} »</p>
  ${qs
    .map((id) => {
      const q = W.QUETES[id],
        s = W.etatQuete(etat, id);
      return `<div class="quete"><b>${q.n}</b><p>« ${q.dit} »</p><small>But : ${q.but}.</small><small>Récompense : ${don(q.don)}.</small>${
        s === 'offerte'
          ? `<button class="go" data-a="accepter" data-v="${id}">Accepter</button>`
          : s === 'faite'
            ? `<button class="go" data-a="rendre" data-v="${id}">Réclamer la récompense</button>`
            : '<small class="plus"><b>En cours</b></small>'
      }</div>`;
    })
    .join('')}${qs.length ? '' : '<p>Pas de quête pour toi ici en ce moment.</p>'}
  ${l === 'echoppe' ? etal() : l === 'forge' ? enclume() : l === 'porte' ? '<button class="go" data-a="carte" style="width:100%">Partir au combat</button>' : ''}`);
}
const etal = () =>
  `<h2>À vendre</h2><div class="list">${Object.entries(W.PRIX)
    .map(([id, prix]) => {
      const a = dispo(id),
        o = ORGANES[id];
      return `<button data-a="acheter" data-v="${id}" ${a || etat.or < prix ? 'disabled' : ''}><b>${W.nomDe(id)} : ${a ? 'déjà à toi' : `${prix} or`}</b><small>${o ? `Organe. ${o.txt}` : fiche(id)}</small></button>`;
    })
    .join('')}</div>`;
const enclume = () =>
  `<h2>Améliorer</h2><small style="margin-bottom:8px">Chaque niveau : +8 % de dégâts et de solidité, sur tous tes golems. Arracher une pièce que tu as déjà donne de la ferraille.</small><div class="list">${etat.acquis
    .filter((id) => MEMBRES[id])
    .map((id) => {
      const c = W.coutForge(etat, id),
        ok = c && etat.or >= c.or && etat.fer >= c.fer;
      return `<button data-a="forger" data-v="${id}" ${ok ? '' : 'disabled'}><b>${MEMBRES[id].n}${plus(id)}</b><small>${c ? `${c.or} or et ${c.fer} ferraille` : 'Au maximum'}</small></button>`;
    })
    .join('')}</div>`;
function carte() {
  const b = bld(),
    s = calcul(b),
    non =
      s.masse > s.charge
        ? 'Ton golem est trop lourd'
        : !Object.values(b.m).some((id) => MEMBRES[id]?.cad)
          ? 'Ton golem n’a pas d’arme'
          : '';
  feuille(
    `<h2>Où aller combattre ?</h2>${non ? `<p class="moins"><b>${non} : passe par l’atelier.</b></p>` : ''}<div class="list">${Object.entries(
      W.REGIONS,
    )
      .map(([k, R]) => {
        const E = ENNEMIS[k],
          max = W.rangMax(etat, k);
        if (!W.ouverte(etat, k))
          return `<div class="quete"><b>${R.n}</b><small>Fermé. Termine d’abord « ${W.QUETES[R.apres].n} » pour ${W.PNJ[W.QUETES[R.apres].de].n}.</small></div>`;
        const q = Object.keys(W.QUETES).filter(
          (id) => etat.quetes[id] === 'cours' && (W.QUETES[id].ou === k || !W.QUETES[id].ou),
        );
        return `<div class="quete"><b>${R.n} : ${E.n}</b><small>${E.q}</small><small>Pièces : ${[...new Set(Object.values(E.m))].map((id) => (dispo(id) ? MEMBRES[id].n : `<b class="plus">${MEMBRES[id].n} (nouveau)</b>`)).join(', ')}</small>
      ${q.map((id) => `<small><b>Quête : ${W.QUETES[id].but}</b></small>`).join('')}
      <div class="row rangs">${Array.from({ length: max }, (_, i) => i + 1)
        .map(
          (n) =>
            `<button class="${n === max ? 'go' : ''}" data-a="combat" data-v="${k}" data-w="${n}" ${non ? 'disabled' : ''}>Rang ${n}<small>${W.gainRang(R.or, n)} or</small></button>`,
        )
        .join('')}</div></div>`;
      })
      .join('')}</div>`,
  );
}

// ── Combat ──
let rang = 1;
function lancer(k, d) {
  ferme();
  ecran = 'combat';
  rang = +d.w || 1;
  $('#noms').innerHTML = '';
  e = M.creer(equipe(bld()), k, rang);
  lu = 0;
  acc = 0;
  pause = false;
  ralenti = 0;
  prets = { force: 0, repli: 0 };
  finT = 0;
  document.body.className = 'lutte';
  scene.combat(equipe(bld()), k);
  scene.viser(null);
  $('#flots').innerHTML = '';
  dire(ENNEMIS[k].n + (rang > 1 ? `, rang ${rang}` : ''), 1.5);
  $('#vue').innerHTML =
    `<p><small>${ENNEMIS[k].q}</small> <b id="temps"></b></p><div class="row"><button data-a="ordre" data-v="force" id="o-force"></button><button data-a="ordre" data-v="repli" id="o-repli"></button></div><div class="row" style="margin-top:7px"><button data-a="pause" id="o-pause"></button><button data-a="vitesse" id="o-vitesse"></button><button data-a="quitter">Quitter</button></div><h2 id="titreP">Touche une pièce à viser</h2><div class="pieces" id="lui"></div><h2>Ton golem</h2><div class="pieces" id="moi"></div>`;
  scrollTo(0, 0);
  majCombat(true);
}
let diT = 0;
function dire(t, d = 1.1) {
  $('#annonce').innerHTML = `<span>${t}</span>`;
  diT = d;
}
let cleP = '';
function majCombat(force) {
  const [a, b] = e.f,
    k = e.ennemi,
    inf = ENNEMIS[k].inerte;
  $('#hud').innerHTML =
    `<div>Ton golem ${Math.ceil(a.buste.pv)}${jauge((a.buste.pv / a.buste.max) * 100)}</div><div>${ENNEMIS[k].n} ${inf ? `${Math.round(a.st.inflige)} dégâts` : Math.ceil(b.buste.pv)}${jauge((b.buste.pv / b.buste.max) * 100, 'r')}</div><div>Chaleur ${Math.round(a.chal)}${jauge(a.chal, 'c')}</div><div>Déséquilibre${jauge((a.vac / a.stab) * 100, 'v')}</div>`;
  const oc = (id) => Math.ceil(prets[id] - e.t),
    cle = [
      pause,
      vitesse,
      a.cible,
      a.ordre,
      oc('force') > 0 ? oc('force') : 0,
      oc('repli') > 0 ? oc('repli') : 0,
      e.f.map((f) => f.m.map((p) => Math.round(p.pv))).join(),
    ].join('|');
  if (cle === cleP && !force) return;
  cleP = cle;
  $('#temps').textContent = `${Math.floor(e.t)} s`;
  // Mise à jour en place : recréer les boutons ferait perdre les appuis.
  for (const [id, n] of [
    ['force', 'Surchauffe'],
    ['repli', 'Repli'],
  ]) {
    const el = $(`#o-${id}`);
    el.textContent = n + (oc(id) > 0 ? ` (${oc(id)} s)` : '');
    el.className = a.ordre === id ? 'on' : 'go';
    el.disabled = oc(id) > 0 || !!e.fin;
  }
  $('#o-pause').textContent = pause ? 'Reprendre' : 'Pause';
  $('#o-vitesse').textContent = `Vitesse ×${vitesse}`;
  const P = (p, n) => `${n}${jauge((p.pv / p.max) * 100, p.pv / p.max < 0.35 ? 'r' : '')}`;
  const cible = [{ slot: 'buste', id: 'buste', pv: b.buste.pv, max: b.buste.max }, ...b.m];
  const boite = $('#lui');
  if (boite.children.length !== cible.length)
    boite.innerHTML = cible
      .map(
        (p) => `<button data-a="cible" data-v="${p.slot}" ${p.slot === 'buste' ? '' : `data-tip="${p.id}"`}></button>`,
      )
      .join('');
  cible.forEach((p, i) => {
    const el = boite.children[i];
    el.innerHTML = P(
      p,
      p.slot === 'buste'
        ? `Buste${b.m.length ? `, protégé à ${b.m.filter((x) => x.pv > 0).length * 10} %` : ''}`
        : MEMBRES[p.id].n,
    );
    el.className = p.pv <= 0 ? 'ko' : a.cible === p.slot ? 'on' : '';
    el.disabled = p.pv <= 0;
  });
  $('#moi').innerHTML = a.m
    .map((p) => `<div class="${p.pv <= 0 ? 'ko' : ''}" data-tip="${p.id}">${P(p, MEMBRES[p.id].n)}</div>`)
    .join('');
  scene.viser(a.cible ? { i: 1, slot: a.cible } : null);
}
function lire() {
  for (; lu < e.ev.length; lu++) {
    const x = e.ev[lu];
    scene.evenement(x);
    if (x.k === 'touche' && x.n > 0 && $('#flots').children.length < 14) {
      const p = scene.ecran(x.qui, x.slot),
        s = document.createElement('span');
      s.className = 'flot' + (x.qui < 0 ? ' moi' : '');
      s.textContent = x.n;
      s.style.cssText = `left:${p.x * 100}%;top:${p.y * 100}%`;
      s.onanimationend = () => s.remove();
      $('#flots').append(s);
    }
    if (x.k === 'casse') {
      ralenti = 0.8;
      dire(
        `${MEMBRES[x.id].n} ${x.qui > 0 ? `${accord(x.id, 'arraché')} à l’ennemi !` : `${accord(x.id, 'perdu')} !`}`,
      );
    }
    if (x.k === 'chute') dire(x.qui < 0 ? 'Ton golem tombe !' : 'L’ennemi est à terre !');
    if (x.k === 'surchauffe') dire(x.qui < 0 ? 'Surchauffe : il est figé !' : 'L’ennemi surchauffe !');
    if (x.k === 'fin') {
      ralenti = 1.3;
      finT = 2;
      dire(e.fin === 'victoire' ? 'Victoire !' : e.fin === 'défaite' ? 'Ton golem est détruit' : 'Temps écoulé', 9);
    }
  }
}
function bilan() {
  const [a, b] = e.f,
    k = e.ennemi,
    inerte = ENNEMIS[k].inerte,
    gagne = e.fin === 'victoire',
    rate = gagne ? b.m.filter((p) => p.pv > 0 && !dispo(p.id)) : [],
    g = W.finCombat(etat, W.resume(e)),
    armes = a.m.filter((p) => MEMBRES[p.id].cad);
  sauver();
  const w = [];
  if (a.st.surch)
    w.push(
      `${a.st.surch} surchauffe${a.st.surch > 1 ? 's' : ''} : ${String((a.st.surch * 2.4).toFixed(1)).replace('.', ',')} s figé. Une Éponge ou la règle « Si je dépasse 65 » aiderait.`,
    );
  if (a.st.chutes)
    w.push(
      `${a.st.chutes} chute${a.st.chutes > 1 ? 's' : ''} : à terre, il subit 50 % de dégâts en plus. ${a.pench > 8 ? 'Il penche trop : équilibre ses bras.' : 'Un Lest aiderait.'}`,
    );
  if (armes.length && armes.every((p) => p.pv <= 0))
    w.push('Toutes tes armes ont été arrachées : un Bouclier ou un Renfort les aurait fait durer.');
  if (!gagne && !inerte && b.m.length && b.m.every((p) => p.pv > 0))
    w.push('Tu n’as rien arraché : son buste est resté protégé tout le combat.');
  const nomme = (x) =>
    x.k === 'casse'
      ? `${x.qui > 0 ? 'Tu arraches' : 'Tu perds'} : ${MEMBRES[x.id].n}${x.par === 'epines' ? ' (dégâts renvoyés)' : ` (${MEMBRES[x.par].n})`}`
      : x.k === 'chute'
        ? x.qui < 0
          ? 'Ton golem tombe'
          : 'L’ennemi tombe'
        : x.k === 'surchauffe'
          ? x.qui < 0
            ? 'Tu surchauffes'
            : 'L’ennemi surchauffe'
          : x.k === 'ordre' && x.ordre !== 'cible'
            ? `Ordre : ${x.ordre === 'force' ? 'Surchauffe' : 'Repli'}`
            : '';
  const tl = e.ev.map((x) => [x.t, nomme(x)]).filter((x) => x[1]),
    tot = a.st.inflige || 1;
  feuille(
    `<h1>${gagne ? `Victoire en ${Math.round(e.t)} s` : inerte ? 'Bilan du mannequin' : e.fin === 'défaite' ? `Détruit après ${Math.round(e.t)} s` : 'Combat interrompu'}</h1><p>${gagne || inerte ? '' : `Il lui restait ${Math.ceil(b.buste.pv)} de buste. `}${Math.round(a.st.inflige)} dégâts infligés, ${Math.round(a.st.subi)} subis.</p>
  ${inerte ? '' : `<p><b>Gains : ${[g.or && `${g.or} or`, g.fer && `${g.fer} ferraille`, `${g.xp} d’expérience`].filter(Boolean).join(', ')}.</b></p>`}
  ${g.niveaux ? `<p class="plus"><b>Niveau ${etat.niv} ! +${12 * g.niveaux} de buste, +${4 * g.niveaux} de charge.</b></p>` : ''}
  ${g.pieces.length ? `<p class="plus"><b>Nouvelle pièce : ${g.pieces.map(W.nomDe).join(' et ')}.</b></p>` : ''}
  ${g.quetes.map((id) => `<p class="plus"><b>Quête accomplie : ${W.QUETES[id].n}. Va voir ${W.PNJ[W.QUETES[id].de].n}.</b></p>`).join('')}
  ${rate.length ? `<p><b>Encore à prendre :</b> ${rate.map((p) => MEMBRES[p.id].n).join(', ')}. Arrache-les avant de détruire le buste.</p>` : ''}
  <div class="row"><button class="${g.quetes.length ? 'go' : ''}" data-a="village">Village</button><button class="${g.quetes.length || gagne ? '' : 'go'}" data-a="atelier">Atelier</button><button data-a="combat" data-v="${k}" data-w="${rang}">Rejouer</button></div>
  ${w.length ? `<h2>Ce qui t’a coûté cher</h2>${w.map((x) => `<p>${x}</p>`).join('')}` : ''}
  <h2>Tes pièces</h2><table class="bilan"><tr><th>Pièce</th><th>Dégâts</th><th>Solidité</th></tr>${a.m.map((p) => `<tr><td>${MEMBRES[p.id].n}</td><td>${Math.round(p.inflige)} (${Math.round((p.inflige / tot) * 100)} %)</td><td class="${p.pv > 0 ? '' : 'moins'}">${p.pv > 0 ? `${Math.ceil(p.pv)} / ${p.max}` : accord(p.id, 'arraché')}</td></tr>`).join('')}${a.buste.inflige ? `<tr><td>Coups de tête</td><td>${Math.round(a.buste.inflige)} (${Math.round((a.buste.inflige / tot) * 100)} %)</td><td></td></tr>` : ''}${a.st.renvoi ? `<tr><td>Dégâts renvoyés</td><td>${Math.round(a.st.renvoi)}</td><td></td></tr>` : ''}</table>
  ${
    tl.length
      ? `<h2>Déroulé</h2><ol>${tl
          .slice(0, 24)
          .map(([t, n]) => `<li><b>${Math.round(t)} s</b><span>${n}</span></li>`)
          .join('')}</ol>`
      : ''
  }`,
    false,
  );
}

// ── Boucle ──
function image(t) {
  const reel = Math.min(0.1, (t - avant) / 1000 || 0);
  avant = t;
  let dt = reel;
  if (e) {
    ralenti = Math.max(0, ralenti - reel);
    dt = pause ? 0 : reel * vitesse * (ralenti ? 0.25 : 1);
    if (!e.fin) {
      acc += dt;
      while (acc >= M.DT && !e.fin) {
        acc -= M.DT;
        M.pas(e);
      }
      lire();
      majCombat();
    } else if (finT > 0 && (finT -= reel) <= 0) bilan();
    if (diT > 0 && (diT -= reel) <= 0) $('#annonce').innerHTML = '';
  }
  scene.maj(e, dt, reel);
  if (ecran === 'village')
    for (const s of $('#noms').children) {
      const p = scene.ecranLieu(s.dataset.l);
      s.style.transform = `translate(-50%, -50%) translate(${p.x * c.clientWidth}px, ${p.y * c.clientHeight}px)`;
    }
  requestAnimationFrame(image);
}

const ACT = {
  ferme,
  aide: () => feuille(aide()),
  village: () => {
    vueVillage();
    scrollTo(0, 0);
  },
  lieu: (v) => {
    ferme();
    scene.aller(v);
    feuilleLieu(v);
  },
  carte,
  accepter: (v) => {
    W.accepter(etat, v);
    vueVillage();
    feuilleLieu(W.PNJ[W.QUETES[v].de].lieu, 'Je compte sur toi.');
  },
  rendre: (v) => {
    const n = W.rendre(etat, v);
    if (!n) return;
    vueVillage();
    feuilleLieu(
      W.PNJ[W.QUETES[v].de].lieu,
      `Beau travail ! Voici pour toi : ${don(W.QUETES[v].don)}.${n.niveaux ? ` Et te voilà niveau ${etat.niv}.` : ''}`,
    );
  },
  acheter: (v) => {
    if (!W.acheter(etat, v)) return;
    rouvrir('echoppe', `${W.nomDe(v)} : c’est à toi. Pas de remboursement.`);
  },
  forger: (v) => {
    if (!W.forger(etat, v)) return;
    rouvrir('forge', `${W.nomDe(v)}${plus(v)}. Écoute-moi ce son.`);
  },
  recommencer: () =>
    feuille(
      '<h2>Effacer ta partie ?</h2><p>Golems, pièces, quêtes et niveaux seront perdus.</p><button class="go" data-a="effacer" style="width:100%">Oui, recommencer</button>',
    ),
  effacer: () => {
    etat = W.neuf();
    repere = null;
    vueVillage();
  },
  slot: (v) => {
    etat.slot = +v;
    repere = null;
    vueAtelier();
  },
  exemple: (v) => {
    if (manque(M.EXEMPLES[v].b).length) return;
    etat.builds[etat.slot] = copie(M.EXEMPLES[v].b);
    repere = null;
    ferme();
    vueAtelier();
  },
  repere: () => {
    repere = null;
    vueAtelier();
  },
  chassis: (v) =>
    change((b) => {
      b.chassis = v;
    }),
  coeur: (v) =>
    change((b) => {
      b.coeur = v;
    }),
  attache: (v) => {
    const b = bld();
    feuille(
      `<h2>${nomSlot(b, v)}</h2><div class="list">${Object.keys(MEMBRES)
        .filter((k) => !MEMBRES[k].cache)
        .map(
          (k) =>
            `<button data-a="poser" data-v="${k}" data-w="${v}" class="${b.m[v] === k ? 'on' : ''}" ${dispo(k) ? '' : 'disabled'}><b>${MEMBRES[k].n}${dispo(k) ? '' : ' (pas encore à toi)'}${plus(k)}</b><small>${fiche(k)}${ou(k)}</small>${
              dispo(k) && b.m[v] !== k
                ? `<small>${ecart((n) => {
                    n.m[v] = k;
                  })}</small>`
                : ''
            }</button>`,
        )
        .join('')}${b.m[v] ? `<button data-a="poser" data-v="" data-w="${v}">Laisser vide</button>` : ''}</div>`,
    );
  },
  poser: (v, d) =>
    change((b) => {
      b.m[d.w] = v;
    }),
  organe: (v) => {
    const b = bld(),
      at = CHASSIS[b.chassis].att.filter((a) => b.m[a.id]);
    feuille(
      `<h2>Organe ${+v + 1}</h2>${Object.entries(ORGANES)
        .map(
          ([k, o]) =>
            `<p style="margin-top:14px"><b>${o.n}</b>, ${o.masse} de poids<small>${o.txt}${ou(k)}</small></p><div class="g2">${(!dispo(
              k,
            )
              ? []
              : o.global
                ? [{ id: '', n: 'Tout le golem' }]
                : at
            )
              .map(
                (a) =>
                  `<button data-a="brancher" data-v="${v}" data-w="${k}" data-s="${a.id}" class="${b.o[v]?.id === k && (b.o[v].vers || '') === a.id ? 'on' : ''}">${a.n}${a.id ? ` : ${MEMBRES[b.m[a.id]].n}` : ''}<small>${ecart(
                    (n) => {
                      n.o[v] = { id: k, vers: a.id || undefined };
                    },
                  )}</small></button>`,
              )
              .join('')}</div>`,
        )
        .join(
          '',
        )}<button data-a="brancher" data-v="${v}" data-w="" style="width:100%;margin-top:12px">Laisser vide</button>`,
    );
  },
  brancher: (v, d) =>
    change((b) => {
      b.o[v] = d.w ? { id: d.w, ...(d.s ? { vers: d.s } : {}) } : null;
    }),
  regle: () =>
    change((b) => {
      b.si.unshift(['chaud', 'souffler']);
    }),
  oteregle: (v) =>
    change((b) => {
      b.si.splice(+v, 1);
    }),
  tout: () => {
    etat.acquis = [MEMBRES, ORGANES, CHASSIS, COEURS].flatMap(Object.keys).filter((k) => k !== 'buste');
    for (const id of ['accueil', 'greve', 'tour']) etat.quetes[id] = 'rendue';
    etat.or += 2000;
    etat.fer += 100;
    vueVillage();
  },
  combat: lancer,
  atelier: () => {
    ferme();
    e = null;
    vueAtelier();
    scrollTo(0, 0);
  },
  pause: () => {
    pause = !pause;
    majCombat(true);
  },
  vitesse: () => {
    vitesse = vitesse === 1 ? 2 : 1;
    majCombat(true);
  },
  quitter: () => {
    if (!e.fin) {
      e.fin = 'arrêt';
      bilan();
    }
  },
  ordre: (v) => {
    if (e.fin || prets[v] > e.t) return;
    M.ordonner(e, v);
    prets[v] = e.t + 12;
    majCombat(true);
  },
  cible: (v) => {
    if (!e.fin) {
      M.ordonner(e, 'cible', v);
      majCombat(true);
    }
  },
};
document.addEventListener('click', (ev) => {
  $('#bulle').hidden = true;
  const b = ev.target.closest('[data-a]');
  if (b && !b.disabled) ACT[b.dataset.a](b.dataset.v, b.dataset);
  else if (ev.target.id === 'sheet' && $('#sheet [data-a=ferme]')) ferme();
});
document.addEventListener('change', (ev) => {
  const s = ev.target;
  if (s.id === 'vise')
    change((b) => {
      b.vise = s.value;
    });
  else if (s.dataset.r)
    change((b) => {
      b.si[s.dataset.r][s.dataset.w] = s.value;
    });
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && $('#sheet [data-a=ferme]')) ferme();
});
document.addEventListener('pointermove', (ev) => {
  if (ev.pointerType !== 'mouse') return;
  const el = ev.target.closest?.('[data-tip]'),
    b = $('#bulle');
  b.hidden = !el;
  if (!el) return;
  b.innerHTML = `<b>${MEMBRES[el.dataset.tip].n}</b><br>${fiche(el.dataset.tip)}`;
  b.style.left = Math.min(innerWidth - 268, ev.clientX + 14) + 'px';
  b.style.top = Math.min(innerHeight - b.offsetHeight - 8, ev.clientY + 16) + 'px';
});
// Toucher la scène : glisser tourne la caméra, un appui bref choisit une pièce.
const c = $('#c');
let doigt = null;
c.addEventListener('pointerdown', (ev) => {
  doigt = { x: ev.clientX, y: ev.clientY, d: 0 };
});
addEventListener('pointermove', (ev) => {
  if (!doigt) return;
  const dx = ev.clientX - doigt.x;
  doigt.d += Math.abs(dx) + Math.abs(ev.clientY - doigt.y);
  doigt.x = ev.clientX;
  doigt.y = ev.clientY;
  if (doigt.d > 8) scene.tourner(-dx * 0.008);
});
addEventListener('pointercancel', () => {
  doigt = null;
});
addEventListener('pointerup', (ev) => {
  const p = doigt;
  doigt = null;
  if (!p || p.d > 8 || ev.target !== c) return;
  if (ecran === 'village') {
    const l = scene.toucherVillage(ev.clientX, ev.clientY);
    if (l) scene.aller(l, () => ecran === 'village' && $('#sheet').hidden && feuilleLieu(l));
    return;
  }
  const q = scene.pointe(ev.clientX, ev.clientY);
  if (!q) return;
  if (!e) {
    if (q.slot !== 'buste') setTimeout(() => ACT.attache(q.slot));
  } else if (q.i === 1) ACT.cible(q.slot);
});

const depart = (d) => {
  const s = d?.v === 1 ? d : relire();
  if (s?.v === 1) etat = s;
  try {
    scene = creerScene(c);
  } catch (err) {
    console.error(err);
    $('#vue').innerHTML =
      '<h1>3D indisponible</h1><p>Ton navigateur n’a pas pu démarrer WebGL. Essaie avec un autre navigateur, ou active l’accélération graphique.</p>';
    return;
  }
  vueVillage();
  requestAnimationFrame(image);
};
window.claude?.hot?.snapshot(() => etat);
if (window.claude?.hot?.ready) window.claude.hot.ready(depart);
else depart(window.claude?.hot?.data);
