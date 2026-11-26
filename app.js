/* Nos restos
 * Les restos de Montpellier testés et notés par Aurélien et Enola.
 * JavaScript sans outil de compilation : se sert tel quel.
 * Données : Supabase (en ligne) ou navigateur (mode démo, si config.js est vide).
 * Adresses : service public de l'IGN (data.geopf.fr), sans compte.
 * Carte : Leaflet + fonds OpenStreetMap (mention obligatoire en bas de la carte).
 * La note Google et la photo du resto sont saisies à la main.
 */
(function () {
  'use strict';

  /* ================================================================
   * Constantes
   * ================================================================ */

  const CFG = window.RESTOS_CONFIG || {};
  const CLOUD = Boolean(CFG.supabaseUrl && CFG.supabaseKey);
  const VERSION = '5';
  const CENTRE = [43.6108, 3.8767];

  const CRITERES = [
    { k: 'accueil', t: 'Accueil et service', c: 1.5 },
    { k: 'entree', t: 'Entrée', c: 1.5 },
    { k: 'plat', t: 'Plat', c: 3 },
    { k: 'dessert', t: 'Dessert', c: 1.5 },
    { k: 'boisson', t: 'Boisson', c: 1 },
    { k: 'environnement', t: 'Environnement', c: 1 },
    { k: 'qualite_prix', t: 'Rapport qualité-prix', c: 2 },
    { k: 'proprete', t: 'Propreté', c: 1 }
  ];
  const COEFS_DEFAUT = Object.fromEntries(CRITERES.map((c) => [c.k, c.c]));
  const ETAPES = [
    { k: 'entree', t: 'Entrée', ex: 'Burrata, tomates anciennes' },
    { k: 'plat', t: 'Plat', ex: 'Magret, frites maison' },
    { k: 'dessert', t: 'Dessert', ex: 'Fondant au chocolat' }
  ];
  const PERS = ['aurelien', 'enola'];
  const NOMS = { aurelien: 'Aurélien', enola: 'Enola' };
  const QUARTIERS = ['Écusson', 'Comédie', 'Antigone', 'Beaux-Arts', 'Boutonnet', 'Gambetta', 'Figuerolles', 'Arceaux', 'Saint-Roch', 'Gares', 'Port Marianne', 'Odysseum', 'Les Aubes', 'Prés d\'Arènes', 'Croix d\'Argent', 'Estanove', 'Celleneuve', 'Hôpitaux-Facultés', 'Mosson', 'Lattes', 'Castelnau-le-Lez', 'Pérols', 'Palavas', 'Carnon'];
  const CUISINES = ['Français', 'Bistrot', 'Gastronomique', 'Italien', 'Pizza', 'Burger', 'Japonais', 'Chinois', 'Vietnamien', 'Thaï', 'Coréen', 'Indien', 'Libanais', 'Grec', 'Espagnol', 'Tapas', 'Mexicain', 'Africain', 'Fruits de mer', 'Végétarien', 'Brunch', 'Crêperie', 'Kebab', 'Brasserie', 'Géorgien', 'Glacier', 'Bar à vin'];

  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    reglages: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    retour: '<path d="m15 18-6-6 6-6"/>',
    carte: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    trophee: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    photo: '<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/>',
    etoile: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    lien: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    poubelle: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    croix: '<path d="M6 6l12 12M18 6 6 18"/>',
    crayon: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    couverts: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10"/>',
    signet: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    telecharger: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    sortie: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    epingle: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };

  /* ================================================================
   * Outils
   * ================================================================ */

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (k, s) => `<svg width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
  const etoilePleine = (s) => `<svg width="${s || 14}" height="${s || 14}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#F5B400" d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>`;
  const estNb = (v) => typeof v === 'number' && isFinite(v);
  const moy = (arr) => { const v = arr.filter(estNb); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const f1 = (n) => (estNb(n) ? (Math.round(n * 10) / 10).toFixed(1).replace('.', ',') : '–');
  const nbAvis = (n) => (estNb(n) ? n.toLocaleString('fr-FR') + ' avis' : '');
  const fn = (n) => (estNb(n) ? String(n).replace('.', ',') : '–');
  const euros = (n) => (estNb(n) ? (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €' : '–');
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));
  const pad = (n) => String(n).padStart(2, '0');
  const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const dateFr = (iso) => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return `${d} ${MOIS[m - 1]} ${y}`; };
  const initiale = (s) => (String(s || '?').replace(/^(le|la|les|l')\s*/i, '').trim().charAt(0) || '?').toUpperCase();
  const sansAccent = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const lireNombre = (s) => { const n = Number(String(s || '').replace(',', '.').replace(/[^\d.]/g, '')); return String(s || '').trim() && estNb(n) ? n : null; };

  function reduirePhoto(fichier, max, qualite) {
    return new Promise((ok, ko) => {
      const url = URL.createObjectURL(fichier);
      const img = new Image();
      img.onload = () => {
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * r);
        c.height = Math.round(img.height * r);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => (b ? ok(b) : ko(new Error('Photo illisible'))), 'image/jpeg', qualite);
      };
      img.onerror = () => { URL.revokeObjectURL(url); ko(new Error('Photo illisible')); };
      img.src = url;
    });
  }
  const blobVersTexte = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });

  /* ================================================================
   * Adresses (service public IGN, sans compte)
   * ================================================================ */

  async function chercherAdresses(texte) {
    const u = `https://data.geopf.fr/geocodage/search?q=${encodeURIComponent(texte)}&limit=5&autocomplete=1&lat=${CENTRE[0]}&lon=${CENTRE[1]}`;
    const r = await fetch(u);
    if (!r.ok) throw new Error('Adresse indisponible');
    const j = await r.json();
    return (j.features || []).map((f) => ({ label: f.properties.label, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] }));
  }

  /* ================================================================
   * Stockage : mode démo (navigateur)
   * ================================================================ */

  const Demo = {
    cle: 'restos.demo.v5',
    db: null,
    async init() {
      localStorage.removeItem('restos.demo.v1'); localStorage.removeItem('restos.demo.v2'); localStorage.removeItem('restos.demo.v3');
      try { this.db = JSON.parse(localStorage.getItem(this.cle)); } catch (e) { this.db = null; }
      if (!this.db) { this.db = exemple(); this.sauver(); }
    },
    sauver() { try { localStorage.setItem(this.cle, JSON.stringify(this.db)); } catch (e) { toast('Stockage du navigateur plein : la démo ne garde plus les photos.'); } },
    connecte() { return true; },
    moi() { return localStorage.getItem('restos.demo.moi') || 'aurelien'; },
    choisirMoi(p) { localStorage.setItem('restos.demo.moi', p); },
    async charger() { return JSON.parse(JSON.stringify(this.db)); },
    async enregistrer(table, ligne) {
      const t = this.db[table];
      const i = t.findIndex((x) => x.id === ligne.id);
      if (i >= 0) t[i] = Object.assign({}, t[i], ligne); else t.push(ligne);
      this.sauver();
    },
    async supprimer(table, id) {
      const d = this.db;
      if (table === 'restos') {
        d.visites.filter((v) => v.resto_id === id).forEach((v) => this.supprimerVisite(v.id));
        d.restos = d.restos.filter((r) => r.id !== id);
      } else if (table === 'visites') {
        this.supprimerVisite(id);
      } else {
        d[table] = d[table].filter((x) => x.id !== id);
      }
      this.sauver();
    },
    supprimerVisite(id) {
      const d = this.db;
      d.avis = d.avis.filter((a) => a.visite_id !== id);
      d.photos = d.photos.filter((p) => p.visite_id !== id);
      d.visites = d.visites.filter((v) => v.id !== id);
    },
    async envoyerPhoto(chemin, blob) { return blobVersTexte(await reduirePhoto(blob, 900, 0.7)); },
    async retirerPhotos() {},
    async adresses(chemins) { const o = {}; chemins.forEach((c) => { o[c] = c; }); return o; }
  };

  /* ================================================================
   * Stockage : Supabase (en ligne, partagé)
   * ================================================================ */

  const Cloud = {
    sb: null, session: null, personne: null,
    async init() {
      if (!window.supabase || !window.supabase.createClient) throw new Error('Supabase non chargé');
      this.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } });
      const { data } = await this.sb.auth.getSession();
      this.session = data.session;
      if (this.session) await this.lirePersonne();
    },
    async lirePersonne() {
      const { data, error } = await this.sb.rpc('ma_personne');
      if (error) throw error;
      this.personne = data || null;
    },
    connecte() { return Boolean(this.session); },
    moi() { return this.personne; },
    async connexion(email, mdp) {
      const { data, error } = await this.sb.auth.signInWithPassword({ email, password: mdp });
      if (error) throw new Error('E-mail ou mot de passe incorrect.');
      this.session = data.session;
      await this.lirePersonne();
    },
    async deconnexion() { await this.sb.auth.signOut(); this.session = null; this.personne = null; },
    async charger() {
      const tables = ['restos', 'visites', 'avis', 'photos', 'reglages'];
      const res = await Promise.all(tables.map((t) => this.sb.from(t).select('*')));
      const db = {};
      res.forEach((r, i) => { if (r.error) throw r.error; db[tables[i]] = r.data || []; });
      db.avis.forEach((a) => { a.notes = a.notes || {}; a.plats = a.plats || {}; if (a.prix != null) a.prix = Number(a.prix); });
      db.restos.forEach((r) => { if (r.note_google != null) r.note_google = Number(r.note_google); if (r.nb_avis_google != null) r.nb_avis_google = Number(r.nb_avis_google); });
      return db;
    },
    async enregistrer(table, ligne) {
      const { error } = await this.sb.from(table).upsert(ligne);
      if (error) throw error;
    },
    async supprimer(table, id) {
      const { error } = await this.sb.from(table).delete().eq('id', id);
      if (error) throw error;
    },
    async envoyerPhoto(chemin, blob) {
      const petit = await reduirePhoto(blob, 1600, 0.82);
      const { error } = await this.sb.storage.from('photos').upload(chemin, petit, { contentType: 'image/jpeg', upsert: false });
      if (error) throw error;
      return chemin;
    },
    async retirerPhotos(chemins) {
      const c = chemins.filter(Boolean);
      if (c.length) await this.sb.storage.from('photos').remove(c);
    },
    async adresses(chemins) {
      const o = {};
      if (!chemins.length) return o;
      const { data, error } = await this.sb.storage.from('photos').createSignedUrls(chemins, 60 * 60 * 24);
      if (error) throw error;
      (data || []).forEach((d) => { if (d.signedUrl) o[d.path] = d.signedUrl; });
      return o;
    }
  };

  const Store = CLOUD ? Cloud : Demo;

  /* ================================================================
   * État et calculs
   * ================================================================ */

  const S = {
    db: { restos: [], visites: [], avis: [], photos: [], reglages: [] },
    urls: {},
    ui: { tri: 'general', cuisine: '', recherche: '', qui: 'nous', critere: 'general' },
    form: null,
    erreur: null
  };

  const moi = () => Store.moi();
  const coefs = () => { const r = S.db.reglages.find((x) => x.id === 'coefs'); return Object.assign({}, COEFS_DEFAUT, (r && r.valeur) || {}); };
  const resto = (id) => S.db.restos.find((r) => r.id === id);
  const visitesDe = (rid) => S.db.visites.filter((v) => v.resto_id === rid).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const avisDe = (vid) => S.db.avis.filter((a) => a.visite_id === vid);
  const avisPers = (vid, p) => S.db.avis.find((a) => a.visite_id === vid && a.personne === p);
  const photosDe = (vid) => S.db.photos.filter((p) => p.visite_id === vid).sort((a, b) => String(a.cree_le).localeCompare(String(b.cree_le)));

  // Note d'un avis : un critère, ou la moyenne pondérée des critères notés (« general »)
  function noteAvis(a, k) {
    if (!a) return null;
    const notes = a.notes || {};
    if (k && k !== 'general') return estNb(notes[k]) ? notes[k] : null;
    const c = coefs();
    let s = 0, w = 0;
    CRITERES.forEach((cr) => { const v = notes[cr.k]; if (estNb(v) && c[cr.k] > 0) { s += v * c[cr.k]; w += c[cr.k]; } });
    return w ? s / w : null;
  }
  const notePers = (rid, p, k) => moy(visitesDe(rid).map((v) => noteAvis(avisPers(v.id, p), k)));
  const noteNous = (rid, k) => moy(PERS.map((p) => notePers(rid, p, k)));
  const noteQui = (rid, qui, k) => (qui === 'nous' ? noteNous(rid, k) : notePers(rid, qui, k));
  const prixMoyen = (rid) => moy(visitesDe(rid).flatMap((v) => avisDe(v.id).map((a) => a.prix)));
  const testes = () => S.db.restos.filter((r) => visitesDe(r.id).length > 0);
  const aTester = () => S.db.restos.filter((r) => visitesDe(r.id).length === 0);

  // Photo à afficher pour un resto : la nôtre, sinon celle d'un plat
  function photoResto(r) {
    if (r.photo && S.urls[r.photo]) return S.urls[r.photo];
    for (const v of visitesDe(r.id)) {
      const ph = photosDe(v.id).find((p) => p.etape === 'plat') || photosDe(v.id)[0];
      if (ph && S.urls[ph.chemin]) return S.urls[ph.chemin];
    }
    return null;
  }

  async function recharger() {
    S.db = await Store.charger();
    const chemins = [];
    S.db.restos.forEach((r) => { if (r.photo) chemins.push(r.photo); });
    S.db.photos.forEach((p) => chemins.push(p.chemin));
    const manquants = chemins.filter((c) => !S.urls[c]);
    if (manquants.length) Object.assign(S.urls, await Store.adresses(manquants));
  }

  /* ================================================================
   * Morceaux d'interface
   * ================================================================ */

  function enteteAccueil(titre) {
    return `<header class="haut">
      <div><p class="sur-titre">Montpellier</p><h1>${esc(titre)}</h1></div>
      <a class="rond" href="#/reglages" aria-label="Réglages">${ic('reglages', 20)}</a>
    </header>`;
  }

  function enteteRetour(titre, retour, droite) {
    return `<header class="barre"><a class="rond" href="${retour}" aria-label="Retour">${ic('retour', 20)}</a><h1>${esc(titre)}</h1><div class="barre-droite">${droite || ''}</div></header>`;
  }

  function barreOnglets(actif) {
    const o = [['testes', '#/', 'Restos', 'couverts'], ['a-tester', '#/a-tester', 'À tester', 'signet'], ['plus'], ['carte', '#/carte', 'Carte', 'carte'], ['classement', '#/classement', 'Top', 'trophee']];
    return `<nav class="onglets-bas">${o.map(([k, h, t, i]) => (k === 'plus'
      ? `<a class="onglet-plus" href="#/nouveau${actif === 'a-tester' ? '?tester=1' : ''}" aria-label="Ajouter un resto">${ic('plus', 24)}</a>`
      : `<a class="onglet ${k === actif ? 'actif' : ''}" href="${h}">${ic(i, 22)}<span>${t}</span></a>`)).join('')}</nav>`;
  }

  function imageResto(r, classe) {
    const src = photoResto(r);
    return src
      ? `<div class="${classe}"><img src="${esc(src)}" alt="" loading="lazy"></div>`
      : `<div class="${classe} sans-photo teinte${teinte(r.id)}"><span>${esc(initiale(r.nom))}</span></div>`;
  }
  // Couleur douce, toujours la même pour un resto donné
  const teinte = (id) => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 6; };

  function puceNote(p, n) {
    return `<span class="puce-note ${p}"><i></i>${esc(NOMS[p])}<b>${f1(n)}</b></span>`;
  }
  function puceGoogle(r) {
    return `<span class="puce-note google">${etoilePleine(13)}Google<b>${estNb(r.note_google) ? f1(r.note_google) : '–'}</b></span>`;
  }

  function metaResto(r, avecVisites) {
    const nv = visitesDe(r.id).length;
    const m = [r.cuisine, r.quartier].filter(Boolean);
    if (avecVisites) m.push(nv > 1 ? `${nv} visites` : '1 visite');
    return m.map(esc).join(' · ');
  }

  function carteResto(r) {
    const n = noteNous(r.id);
    return `<a class="resto" href="#/resto/${r.id}">
      ${imageResto(r, 'resto-photo')}
      ${estNb(n) ? `<span class="resto-score">${f1(n)}</span>` : ''}
      <div class="resto-infos">
        <div class="nom">${esc(r.nom)}</div>
        <div class="meta">${metaResto(r, true)}</div>
        <div class="puces">${puceNote('aurelien', notePers(r.id, 'aurelien'))}${puceNote('enola', notePers(r.id, 'enola'))}${puceGoogle(r)}</div>
      </div>
    </a>`;
  }

  /* ================================================================
   * Écrans principaux
   * ================================================================ */

  function vueTestes() {
    const ui = S.ui;
    const tous = testes();
    let liste = tous.slice();
    if (ui.cuisine) liste = liste.filter((r) => r.cuisine === ui.cuisine);
    if (ui.recherche) { const q = sansAccent(ui.recherche); liste = liste.filter((r) => sansAccent([r.nom, r.cuisine, r.quartier].join(' ')).includes(q)); }
    const derniere = (r) => (visitesDe(r.id)[0] || {}).date || '';
    const cmp = {
      recent: (a, b) => (derniere(a) < derniere(b) ? 1 : -1),
      prix: (a, b) => (prixMoyen(a.id) ?? 1e9) - (prixMoyen(b.id) ?? 1e9),
      google: (a, b) => (b.note_google ?? -1) - (a.note_google ?? -1)
    }[ui.tri] || ((a, b) => (noteNous(b.id, ui.tri) ?? -1) - (noteNous(a.id, ui.tri) ?? -1));
    liste.sort(cmp);
    const cuisines = [...new Set(tous.map((r) => r.cuisine).filter(Boolean))].sort();
    const options = [['general', 'Note générale'], ...CRITERES.map((c) => [c.k, c.t]), ['google', 'Note Google'], ['recent', 'Dernière visite'], ['prix', 'Le moins cher']];
    let html = enteteAccueil('Nos restos');
    if (tous.length) {
      html += `<div class="recherche">${ic('loupe', 18)}<input type="search" data-ui-texte="recherche" value="${esc(ui.recherche)}" placeholder="Chercher un resto, une cuisine…"></div>
      ${cuisines.length > 1 ? `<div class="filtres">${[['', 'Tout'], ...cuisines.map((c) => [c, c])].map(([v, t]) => `<button class="filtre ${ui.cuisine === v ? 'actif' : ''}" data-act="cuisine" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>` : ''}
      <div class="ligne-tri"><span>${liste.length} resto${liste.length > 1 ? 's' : ''}</span>
        <label class="tri">Trier : <select data-ui="tri">${options.map(([k, t]) => `<option value="${k}" ${ui.tri === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>
      <div class="liste">${liste.map(carteResto).join('') || '<p class="vide-texte">Aucun resto ne correspond.</p>'}</div>`;
    } else {
      html += `<div class="vide-ecran"><div class="vide-icone">${ic('couverts', 28)}</div><h2>Premier resto ?</h2><p>Ajoutez le premier resto testé pour commencer le classement.</p><a class="btn noir" href="#/nouveau">Ajouter un resto</a></div>`;
    }
    return html + barreOnglets('testes');
  }

  function vueATester() {
    const liste = aTester().sort((a, b) => String(b.cree_le).localeCompare(String(a.cree_le)));
    let html = enteteAccueil('À tester');
    html += liste.length ? `<div class="liste compacte">${liste.map((r) => `
      <div class="ligne-tester">
        <a class="ligne-lien" href="#/resto/${r.id}">
          ${imageResto(r, 'mini-photo')}
          <div class="ligne-corps">
            <div class="nom">${esc(r.nom)}</div>
            <div class="meta">${metaResto(r, false)}</div>
            ${r.a_tester_note ? `<div class="pourquoi">${esc(r.a_tester_note)}</div>` : ''}
          </div>
          ${estNb(r.note_google) ? `<span class="g-mini"><span>${etoilePleine(13)}${f1(r.note_google)}</span>${estNb(r.nb_avis_google) ? `<small>${nbAvis(r.nb_avis_google)}</small>` : ''}</span>` : ''}
        </a>
        <a class="btn contour petit" href="#/avis/nouveau/${r.id}">${ic('check', 16)} On l'a testé</a>
      </div>`).join('')}</div>`
      : `<div class="vide-ecran"><div class="vide-icone">${ic('signet', 28)}</div><h2>Rien à tester</h2><p>Notez ici les restos repérés ou conseillés.</p><a class="btn noir" href="#/nouveau?tester=1">Ajouter un resto à tester</a></div>`;
    return html + barreOnglets('a-tester');
  }

  function vueClassement() {
    const ui = S.ui;
    const liste = testes().map((r) => ({ r, n: noteQui(r.id, ui.qui, ui.critere) })).filter((x) => estNb(x.n)).sort((a, b) => b.n - a.n);
    const qui = [['nous', 'Nous deux'], ['aurelien', 'Aurélien'], ['enola', 'Enola']];
    const crit = [['general', 'Note générale'], ...CRITERES.map((c) => [c.k, c.t])];
    let html = enteteAccueil('Classement');
    html += `<div class="segments">${qui.map(([k, t]) => `<button class="seg ${ui.qui === k ? 'actif' : ''}" data-act="qui" data-v="${k}">${t}</button>`).join('')}</div>
      <div class="filtres">${crit.map(([k, t]) => `<button class="filtre ${ui.critere === k ? 'actif' : ''}" data-act="critere" data-v="${k}">${esc(t)}</button>`).join('')}</div>
      <div class="liste classement">${liste.length ? liste.map((x, i) => `
        <a class="ligne-top ${i < 3 ? 'podium p' + (i + 1) : ''}" href="#/resto/${x.r.id}">
          <span class="rang">${i + 1}</span>
          ${imageResto(x.r, 'mini-photo')}
          <span class="ligne-corps"><span class="nom">${esc(x.r.nom)}</span><span class="meta">${metaResto(x.r, false)}</span></span>
          <span class="score ${ui.qui}">${f1(x.n)}</span>
        </a>`).join('') : '<p class="vide-texte">Pas encore de note pour ce choix.</p>'}</div>`;
    return html + barreOnglets('classement');
  }

  function vueCarte() {
    return enteteAccueil('Carte') + `<div id="carte" class="carte-zone"></div>
      <p class="legende"><span class="pastille noir"></span>Testés, avec notre note <span class="pastille gris"></span>À tester</p>` + barreOnglets('carte');
  }

  // Leaflet est chargé seulement quand on ouvre la carte
  let leafletPret = null;
  function chargerLeaflet() {
    if (window.L) return Promise.resolve();
    if (!leafletPret) {
      leafletPret = new Promise((ok, ko) => {
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(css);
        const s = document.createElement('script');
        s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        s.onload = ok;
        s.onerror = () => { leafletPret = null; ko(new Error('Carte indisponible')); };
        document.head.appendChild(s);
      });
    }
    return leafletPret;
  }

  async function dessinerCarte() {
    const el = $('#carte');
    if (!el) return;
    try {
      await chargerLeaflet();
      if (!document.body.contains(el)) return;
      const map = L.map(el, { zoomControl: false, attributionControl: true }).setView(CENTRE, 13);
      L.control.zoom({ position: 'topright' }).addTo(map);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
      const points = [];
      S.db.restos.filter((r) => estNb(r.lat) && estNb(r.lng)).forEach((r) => {
        const teste = visitesDe(r.id).length > 0;
        const n = noteNous(r.id);
        const icone = L.divIcon({ className: '', html: `<div class="marqueur ${teste ? 'teste' : 'a-tester'}">${teste && estNb(n) ? f1(n) : ''}</div>`, iconSize: null });
        const m = L.marker([r.lat, r.lng], { icon: icone }).addTo(map);
        m.bindPopup(`<div class="info-carte"><b>${esc(r.nom)}</b><span>${teste ? `Aurélien ${f1(notePers(r.id, 'aurelien'))} · Enola ${f1(notePers(r.id, 'enola'))}` : 'À tester'}</span><a href="#/resto/${r.id}">Voir la fiche</a></div>`);
        points.push([r.lat, r.lng]);
      });
      if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
      else if (points.length === 1) map.setView(points[0], 15);
      const sansPos = S.db.restos.filter((r) => !estNb(r.lat)).length;
      if (sansPos) $('.legende').insertAdjacentHTML('beforeend', `<span class="sans-pos">${sansPos} sans adresse précise</span>`);
    } catch (e) {
      el.innerHTML = '<div class="vide-ecran"><p>La carte n\'a pas pu se charger. Vérifie la connexion.</p></div>';
    }
  }

  /* ================================================================
   * Fiche d'un resto
   * ================================================================ */

  function vueResto(id, vid) {
    const r = resto(id);
    if (!r) return enteteRetour('Introuvable', '#/') + '<div class="vide-ecran"><p>Ce resto n\'existe plus.</p></div>';
    const vs = visitesDe(id);
    const v = vs.find((x) => x.id === vid) || vs[0];
    const src = photoResto(r);
    const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.nom + ' ' + (r.adresse || 'Montpellier'))}`;
    const pm = prixMoyen(id);
    let html = `<div class="hero ${src ? '' : 'vide'}">
      ${src ? `<img src="${esc(src)}" alt="">` : `<label class="ajout-hero">${ic('photo', 26)}<span>Ajouter une photo du resto</span><input type="file" accept="image/*" data-photo-rapide="${r.id}" hidden></label>`}
      <a class="rond flottant gauche" href="${vs.length ? '#/' : '#/a-tester'}" aria-label="Retour">${ic('retour', 20)}</a>
      <a class="rond flottant droite" href="#/modifier/${r.id}" aria-label="Modifier le resto">${ic('crayon', 18)}</a>
      ${src ? `<label class="rond flottant droite2" aria-label="Changer la photo">${ic('photo', 18)}<input type="file" accept="image/*" data-photo-rapide="${r.id}" hidden></label>` : ''}
    </div>
    <div class="fiche">
      <h1 class="fiche-nom">${esc(r.nom)}</h1>
      <div class="meta">${metaResto(r, false)}</div>
      <div class="ligne-adresse">
        ${r.adresse ? `<span class="adresse">${ic('epingle', 16)}<span>${esc(r.adresse)}</span></span>` : '<span></span>'}
        <a class="btn contour petit" href="${maps}" target="_blank" rel="noopener">${ic('lien', 15)} Google Maps</a>
      </div>
      <div class="stats">
        <div class="stat aurelien"><span class="stat-nom"><i></i>Aurélien</span><b>${f1(notePers(id, 'aurelien'))}</b></div>
        <div class="stat enola"><span class="stat-nom"><i></i>Enola</span><b>${f1(notePers(id, 'enola'))}</b></div>
        <div class="stat google"><span class="stat-nom">${etoilePleine(12)}Google</span><b>${estNb(r.note_google) ? f1(r.note_google) : '–'}</b>${estNb(r.nb_avis_google) ? `<small class="stat-sous">${nbAvis(r.nb_avis_google)}</small>` : ''}</div>
      </div>
      ${estNb(pm) || r.a_tester_note ? `<div class="infos-sup">
        ${estNb(pm) ? `<div><span>Prix moyen / personne</span><b>${euros(pm)}</b></div>` : ''}
        ${r.a_tester_note ? `<div><span>Pourquoi on y est allés</span><b>${esc(r.a_tester_note)}</b></div>` : ''}
      </div>` : ''}`;
    if (!v) {
      html += `<div class="section"><p class="aide">Pas encore testé.</p><a class="btn noir large" href="#/avis/nouveau/${r.id}">On l'a testé : noter la visite</a></div></div>`;
      return html;
    }
    html += `<div class="section">
      <div class="section-tete"><h2>Visites</h2><a class="btn contour petit" href="#/avis/nouveau/${r.id}">${ic('plus', 16)} Nouvelle</a></div>
      <div class="filtres">${vs.map((x) => `<a class="filtre ${x.id === v.id ? 'actif' : ''}" href="#/resto/${r.id}/${x.id}">${dateFr(x.date)}</a>`).join('')}</div>
    </div>`;
    html += vueVisite(r, v) + '</div>';
    return html;
  }

  function vueVisite(r, v) {
    const av = {};
    PERS.forEach((p) => { av[p] = avisPers(v.id, p); });
    const c = coefs();
    const valeur = (a, k) => {
      if (!a) return '<span class="v vide">–</span>';
      const n = a.notes ? a.notes[k] : null;
      return estNb(n) ? `<span class="v">${fn(n)}</span>` : '<span class="v vide">pas pris</span>';
    };
    const tete = PERS.map((p) => {
      if (av[p]) return `<span class="col ${p}">${NOMS[p]}</span>`;
      return p === moi() ? `<a class="col ${p} lien" href="#/avis/${v.id}">+ Ma note</a>` : `<span class="col ${p} attente">${NOMS[p]}<small>à noter</small></span>`;
    }).join('');
    // Ce qu'on a pris : une ligne par étape du repas, une carte par personne
    const pris = ETAPES.map((e) => {
      const cartes = PERS.map((p) => {
        const a = av[p];
        const nom = a && a.plats ? a.plats[e.k] : '';
        const ph = S.db.photos.find((x) => x.visite_id === v.id && x.personne === p && x.etape === e.k);
        const src = ph && S.urls[ph.chemin];
        if (!nom && !src) return `<div class="pris-carte absent"><div class="pris-img vide"></div><span class="pris-qui ${p}"><i></i>${NOMS[p]}</span><span class="pris-plat">Pas pris</span></div>`;
        return `<div class="pris-carte">${src
          ? `<button class="pris-img" data-act="agrandir" data-src="${esc(src)}" data-legende="${esc(e.t + ' de ' + NOMS[p] + (nom ? ' : ' + nom : ''))}"><img src="${esc(src)}" alt="" loading="lazy"></button>`
          : `<div class="pris-img vide">${ic('couverts', 22)}</div>`}<span class="pris-qui ${p}"><i></i>${NOMS[p]}</span><span class="pris-plat">${esc(nom || 'Sans nom')}</span></div>`;
      });
      if (cartes.every((c) => c.includes('absent'))) return '';
      return `<div class="etape"><h3>${e.t}</h3><div class="pris-grille">${cartes.join('')}</div></div>`;
    }).join('');
    let html = pris ? `<div class="section"><h2>Ce qu'on a pris</h2>${pris}</div>` : '';
    html += `<div class="section carte-notes">
      <div class="notes-tete"><span></span>${tete}</div>
      ${CRITERES.map((cr) => `<div class="notes-ligne"><span class="crit">${esc(cr.t)}${c[cr.k] !== 1 ? `<small>×${fn(c[cr.k])}</small>` : ''}</span>${PERS.map((p) => valeur(av[p], cr.k)).join('')}</div>`).join('')}
      <div class="notes-ligne total"><span class="crit">Moyenne</span>${PERS.map((p) => `<span class="v ${p}">${av[p] ? f1(noteAvis(av[p])) : '–'}</span>`).join('')}</div>
      <div class="notes-ligne prix"><span class="crit">Prix payé</span>${PERS.map((p) => `<span class="v">${av[p] ? euros(av[p].prix) : '–'}</span>`).join('')}</div>
      <a class="btn ${av[moi()] ? 'contour' : 'noir'} large" href="#/avis/${v.id}">${av[moi()] ? 'Modifier ma note' : 'Ajouter ma note'}</a>
    </div>`;
    const phs = photosDe(v.id).filter((p) => !p.etape && S.urls[p.chemin]);
    if (phs.length) {
      html += `<div class="section"><h2>Autres photos</h2><div class="galerie">${phs.map((p) => `<button class="vignette" data-act="agrandir" data-src="${esc(S.urls[p.chemin])}" data-legende="Photo d'${esc(NOMS[p.personne] || '')}"><img src="${esc(S.urls[p.chemin])}" alt="Plat" loading="lazy"></button>`).join('')}</div></div>`;
    }
    const coms = PERS.filter((p) => av[p] && av[p].commentaire);
    if (coms.length) {
      html += `<div class="section"><h2>Commentaires</h2>${coms.map((p) => `<div class="bulle ${p}"><span class="bulle-nom"><i></i>${NOMS[p]}</span><p>${esc(av[p].commentaire)}</p></div>`).join('')}</div>`;
    }
    html += `<div class="section centre"><button class="lien-danger" data-act="suppr-visite" data-id="${v.id}" data-rid="${r.id}">${ic('poubelle', 16)} Supprimer cette visite</button></div>`;
    return html;
  }

  /* ================================================================
   * Formulaire de note
   * ================================================================ */

  // Pour chaque étape : le nom du plat, la photo déjà enregistrée, ou une nouvelle photo
  function etapesDe(vid, p, a) {
    return Object.fromEntries(ETAPES.map((e) => {
      const ph = vid ? S.db.photos.find((x) => x.visite_id === vid && x.personne === p && x.etape === e.k) : null;
      return [e.k, { nom: (a && a.plats && a.plats[e.k]) || '', photoId: ph ? ph.id : null, nouvelle: null }];
    }));
  }

  function ouvrirFormAvis(param, rid) {
    const p = moi();
    if (param === 'nouveau') {
      S.form = { type: 'avis', rid, vid: null, date: aujourdhui(), notes: {}, etapes: etapesDe(null, p, null), prix: '', commentaire: '', nouvelles: [], aRetirer: [] };
    } else {
      const v = S.db.visites.find((x) => x.id === param);
      if (!v) return false;
      const a = avisPers(v.id, p);
      S.form = { type: 'avis', rid: v.resto_id, vid: v.id, date: v.date, avisId: a ? a.id : null, notes: Object.assign({}, a ? a.notes : {}), etapes: etapesDe(v.id, p, a), prix: a && estNb(a.prix) ? fn(a.prix) : '', commentaire: a ? a.commentaire || '' : '', nouvelles: [], aRetirer: [] };
    }
    return true;
  }

  function lireEtapes(form) {
    ETAPES.forEach((e) => { const i = form['pris_' + e.k]; if (i) S.form.etapes[e.k].nom = i.value.trim(); });
  }

  function vueAvis() {
    const f = S.form;
    const r = resto(f.rid);
    const mesPhotos = f.vid ? photosDe(f.vid).filter((ph) => ph.personne === moi() && !ph.etape && !f.aRetirer.includes(ph.id)) : [];
    const ligneEtape = (e) => {
      const s = f.etapes[e.k];
      const ancienne = s.photoId ? S.db.photos.find((x) => x.id === s.photoId) : null;
      const src = s.nouvelle ? s.nouvelle.url : (ancienne ? S.urls[ancienne.chemin] : null);
      return `<div class="pris-ligne">
        ${src ? `<div class="pris-photo"><img src="${esc(src)}" alt=""><button type="button" class="retirer" data-act="retirer-etape" data-k="${e.k}" aria-label="Retirer la photo">${ic('croix', 12)}</button></div>`
          : `<label class="pris-photo vide">${ic('photo', 20)}<span>Photo</span><input type="file" accept="image/*" data-photo-etape="${e.k}" hidden></label>`}
        <label class="champ pris-nom">${e.t}<input type="text" name="pris_${e.k}" value="${esc(s.nom)}" placeholder="${esc(e.ex)}"></label>
      </div>`;
    };
    const ligne = (cr) => {
      const v = f.notes[cr.k];
      const a = estNb(v);
      return `<div class="critere ${a ? '' : 'non-note'}" data-k="${cr.k}">
        <div class="critere-tete"><span>${esc(cr.t)}</span><span class="valeur" data-valeur>${a ? fn(v) : 'pas noté'}</span></div>
        <div class="critere-ctrl">
          <input type="range" min="0" max="5" step="0.5" value="${a ? v : 2.5}" data-note="${cr.k}" aria-label="${esc(cr.t)}" style="--pc:${(a ? v : 2.5) * 20}%">
          <button type="button" class="pas-pris ${a ? '' : 'actif'}" data-act="pas-pris" data-k="${cr.k}">Pas pris</button>
        </div>
      </div>`;
    };
    return `<div class="page-form ${moi()}">` + enteteRetour(f.vid ? 'Ma note' : 'Nouvelle visite', f.vid ? `#/resto/${f.rid}/${f.vid}` : `#/resto/${f.rid}`) + `
    <form class="formulaire" data-form="avis" novalidate>
      <div class="qui-note"><span class="pastille-p ${moi()}"></span>${esc(r ? r.nom : '')} · noté par <b>${esc(NOMS[moi()])}</b></div>
      <label class="champ">Date de la visite<input type="date" name="date" value="${esc(f.date)}" ${f.vid ? 'disabled' : ''} required></label>
      <div class="section">
        <h2>Ce que j'ai pris</h2>
        <p class="aide">Le nom du plat et sa photo. Laisse vide ce que tu n'as pas pris.</p>
        ${ETAPES.map(ligneEtape).join('')}
      </div>
      <div class="section">
        <div class="section-tete"><h2>Les notes</h2><span class="ma-moyenne">Moyenne <b data-moyenne>${f1(noteAvis({ notes: f.notes }))}</b></span></div>
        <p class="aide">Sur 5, demi-points possibles. « Pas pris » : le critère ne compte pas.</p>
        ${CRITERES.map(ligne).join('')}
      </div>
      <div class="section">
        <label class="champ">Prix payé (€)<input type="text" inputmode="decimal" name="prix" value="${esc(f.prix)}" placeholder="27,50"></label>
        <label class="champ">Commentaire<textarea name="commentaire" rows="3" placeholder="Magret parfait, un peu bruyant">${esc(f.commentaire)}</textarea></label>
      </div>
      <div class="section">
        <h2>Autres photos</h2>
        <p class="aide">Boissons, ambiance, la carte…</p>
        <div class="galerie edition">
          ${mesPhotos.map((ph) => `<div class="vignette"><img src="${esc(S.urls[ph.chemin] || '')}" alt=""><button type="button" class="retirer" data-act="retirer-photo" data-id="${ph.id}" aria-label="Retirer la photo">${ic('croix', 14)}</button></div>`).join('')}
          ${f.nouvelles.map((n, i) => `<div class="vignette"><img src="${n.url}" alt=""><button type="button" class="retirer" data-act="retirer-nouvelle" data-i="${i}" aria-label="Retirer la photo">${ic('croix', 14)}</button></div>`).join('')}
          <label class="ajout-photo">${ic('photo', 22)}<span>Ajouter</span><input type="file" accept="image/*" multiple data-photos hidden></label>
        </div>
      </div>
      <p class="erreur" data-erreur></p>
      <div class="barre-bas"><button type="submit" class="btn noir large">Enregistrer</button></div>
    </form></div>`;
  }

  async function enregistrerAvis(form) {
    const f = S.form;
    const err = $('[data-erreur]');
    f.prix = form.prix.value.trim();
    f.commentaire = form.commentaire.value.trim();
    if (!f.vid) f.date = form.date.value;
    lireEtapes(form);
    const notees = CRITERES.filter((c) => estNb(f.notes[c.k]));
    if (!notees.length) { err.textContent = 'Note au moins un critère.'; return; }
    if (!f.date) { err.textContent = 'Indique la date de la visite.'; return; }
    const prix = lireNombre(f.prix);
    if (f.prix && prix == null) { err.textContent = 'Prix illisible : écris par exemple 27,50.'; return; }
    const btn = $('button[type=submit]', form);
    btn.disabled = true; btn.textContent = 'Enregistrement…';
    try {
      let vid = f.vid;
      if (!vid) {
        const meme = S.db.visites.find((x) => x.resto_id === f.rid && x.date === f.date);
        if (meme) vid = meme.id;
        else { vid = uid(); await Store.enregistrer('visites', { id: vid, resto_id: f.rid, date: f.date }); }
      }
      const existant = avisPers(vid, moi());
      const notes = {};
      notees.forEach((c) => { notes[c.k] = f.notes[c.k]; });
      const plats = {};
      ETAPES.forEach((e) => { if (f.etapes[e.k].nom) plats[e.k] = f.etapes[e.k].nom; });
      await Store.enregistrer('avis', { id: existant ? existant.id : (f.avisId || uid()), visite_id: vid, personne: moi(), notes, plats, prix, commentaire: f.commentaire || null });
      const aEnvoyer = f.nouvelles.map((n) => ({ blob: n.blob, etape: null }))
        .concat(ETAPES.filter((e) => f.etapes[e.k].nouvelle).map((e) => ({ blob: f.etapes[e.k].nouvelle.blob, etape: e.k })));
      for (const n of aEnvoyer) {
        const id = uid();
        const chemin = await Store.envoyerPhoto(`${vid}/${id}.jpg`, n.blob);
        await Store.enregistrer('photos', { id, visite_id: vid, personne: moi(), etape: n.etape, chemin, cree_le: new Date().toISOString() });
      }
      for (const pid of f.aRetirer) {
        const ph = S.db.photos.find((x) => x.id === pid);
        if (ph) { await Store.retirerPhotos([ph.chemin]); await Store.supprimer('photos', pid); }
      }
      f.nouvelles.forEach((n) => URL.revokeObjectURL(n.url));
      ETAPES.forEach((e) => { if (f.etapes[e.k].nouvelle) URL.revokeObjectURL(f.etapes[e.k].nouvelle.url); });
      S.form = null;
      await recharger();
      toast('Note enregistrée');
      location.hash = `#/resto/${f.rid}/${vid}`;
    } catch (e) {
      console.error(e);
      btn.disabled = false; btn.textContent = 'Enregistrer';
      err.textContent = 'Enregistrement impossible. Vérifie la connexion et réessaie.';
    }
  }

  /* ================================================================
   * Formulaire resto
   * ================================================================ */

  function ouvrirFormResto(id, tester) {
    const r = id ? resto(id) : null;
    S.form = r
      ? { type: 'resto', id: r.id, nom: r.nom, adresse: r.adresse || '', cuisine: r.cuisine || '', quartier: r.quartier || '', lat: r.lat, lng: r.lng, note_google: estNb(r.note_google) ? fn(r.note_google) : '', nb_avis_google: estNb(r.nb_avis_google) ? String(r.nb_avis_google) : '', a_tester_note: r.a_tester_note || '', photo: r.photo || null, nouvellePhoto: null, statut: null }
      : { type: 'resto', id: null, nom: '', adresse: '', cuisine: '', quartier: '', lat: null, lng: null, note_google: '', nb_avis_google: '', a_tester_note: '', photo: null, nouvellePhoto: null, statut: tester ? 'a-tester' : 'teste' };
  }

  function vueRestoForm() {
    const f = S.form;
    const nouveau = !f.id;
    const photo = f.nouvellePhoto ? f.nouvellePhoto.url : (f.photo ? S.urls[f.photo] : null);
    const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((f.nom || '') + ' Montpellier')}`;
    return enteteRetour(nouveau ? 'Nouveau resto' : 'Modifier', nouveau ? '#/' : `#/resto/${f.id}`) + `
    <form class="formulaire" data-form="resto" novalidate>
      <div class="photo-choix ${photo ? 'pleine' : ''}">
        ${photo ? `<img src="${esc(photo)}" alt=""><button type="button" class="retirer" data-act="retirer-photo-resto" aria-label="Retirer la photo">${ic('croix', 16)}</button>`
          : `<label class="photo-vide">${ic('photo', 28)}<b>Photo du resto</b><span>Prends la devanture en photo, ou une capture de Google Maps</span><input type="file" accept="image/*" data-photo-resto hidden></label>`}
      </div>
      ${nouveau ? `<div class="segments">
        <button type="button" class="seg ${f.statut === 'teste' ? 'actif' : ''}" data-act="statut" data-v="teste">On l'a testé</button>
        <button type="button" class="seg ${f.statut === 'a-tester' ? 'actif' : ''}" data-act="statut" data-v="a-tester">À tester</button>
      </div>` : ''}
      <label class="champ">Nom<input type="text" name="nom" value="${esc(f.nom)}" placeholder="Chez Paulette" required></label>
      <label class="champ"><span class="champ-tete">Note Google<a class="lien-maps" href="${maps}" target="_blank" rel="noopener" data-lien-maps>${ic('lien', 14)} Voir sur Maps</a></span>
        <span class="saisie-google">${etoilePleine(18)}<input type="text" inputmode="decimal" name="note_google" value="${esc(f.note_google)}" placeholder="4,5"><small>/ 5</small></span></label>
      <label class="champ">Nombre d'avis Google<input type="text" inputmode="numeric" name="nb_avis_google" value="${esc(f.nb_avis_google)}" placeholder="1 250"></label>
      <label class="champ">Adresse<input type="text" name="adresse" value="${esc(f.adresse)}" placeholder="12 rue de l'Université" autocomplete="off" data-adresse></label>
      <div class="suggestions" data-suggestions></div>
      ${estNb(f.lat) ? `<p class="aide ok">${ic('epingle', 14)} Placé sur la carte</p>` : ''}
      <div class="deux-champs">
        <label class="champ">Cuisine<input type="text" name="cuisine" value="${esc(f.cuisine)}" list="liste-cuisines" placeholder="Italien"></label>
        <label class="champ">Quartier<input type="text" name="quartier" value="${esc(f.quartier)}" list="liste-quartiers" placeholder="Écusson"></label>
      </div>
      <datalist id="liste-cuisines">${CUISINES.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
      <datalist id="liste-quartiers">${QUARTIERS.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
      ${nouveau && f.statut === 'teste' ? '' : `<label class="champ">Pourquoi le tester<input type="text" name="a_tester_note" value="${esc(f.a_tester_note)}" placeholder="Conseillé par Léa, terrasse sympa"></label>`}
      <p class="erreur" data-erreur></p>
      <div class="barre-bas"><button type="submit" class="btn noir large">${nouveau ? (f.statut === 'teste' ? 'Continuer vers la note' : 'Ajouter à « À tester »') : 'Enregistrer'}</button></div>
      ${nouveau ? '' : `<div class="section centre"><button type="button" class="lien-danger" data-act="suppr-resto" data-id="${f.id}">${ic('poubelle', 16)} Supprimer ce resto et ses visites</button></div>`}
    </form>`;
  }

  function lireChampsResto(form) {
    const f = S.form;
    if (!form) return;
    ['nom', 'adresse', 'cuisine', 'quartier', 'note_google', 'nb_avis_google', 'a_tester_note'].forEach((k) => { if (form[k]) f[k] = form[k].value.trim(); });
  }

  function nettoyerResto(r) {
    return { id: r.id, nom: r.nom, adresse: r.adresse || null, cuisine: r.cuisine || null, quartier: r.quartier || null, lat: estNb(r.lat) ? r.lat : null, lng: estNb(r.lng) ? r.lng : null, note_google: estNb(r.note_google) ? r.note_google : null, nb_avis_google: estNb(r.nb_avis_google) ? r.nb_avis_google : null, a_tester_note: r.a_tester_note || null, photo: r.photo || null, cree_par: r.cree_par || moi(), cree_le: r.cree_le || new Date().toISOString() };
  }

  async function enregistrerResto(form) {
    const f = S.form;
    const err = $('[data-erreur]');
    lireChampsResto(form);
    if (!f.nom) { err.textContent = 'Indique le nom du resto.'; return; }
    const ng = lireNombre(f.note_google);
    if (f.note_google && (ng == null || ng < 0 || ng > 5)) { err.textContent = 'La note Google va de 0 à 5 (par exemple 4,5).'; return; }
    const na = lireNombre(f.nb_avis_google);
    if (f.nb_avis_google && (na == null || na < 0 || na % 1)) { err.textContent = "Le nombre d'avis Google est un nombre entier (par exemple 1 250)."; return; }
    const btn = $('button[type=submit]', form);
    btn.disabled = true; btn.textContent = 'Enregistrement…';
    try {
      const id = f.id || uid();
      const ancien = f.id ? resto(f.id) : null;
      // Adresse tapée sans choisir dans la liste : on essaie de la placer quand même
      if (f.adresse && !estNb(f.lat)) {
        const res = await chercherAdresses(f.adresse + (/montpellier|\d{5}/i.test(f.adresse) ? '' : ' Montpellier')).catch(() => []);
        if (res[0]) { f.lat = res[0].lat; f.lng = res[0].lng; }
      }
      let photo = f.photo;
      if (f.nouvellePhoto) {
        photo = await Store.envoyerPhoto(`restos/${id}-${Date.now()}.jpg`, f.nouvellePhoto.blob);
        URL.revokeObjectURL(f.nouvellePhoto.url);
      }
      if (ancien && ancien.photo && ancien.photo !== photo) await Store.retirerPhotos([ancien.photo]);
      const ligne = nettoyerResto(Object.assign({}, ancien || {}, { id, nom: f.nom, adresse: f.adresse, cuisine: f.cuisine, quartier: f.quartier, lat: f.lat, lng: f.lng, note_google: ng, nb_avis_google: na, a_tester_note: f.statut === 'teste' ? null : f.a_tester_note, photo }));
      await Store.enregistrer('restos', ligne);
      const statut = f.statut;
      S.form = null;
      await recharger();
      if (!ancien && statut === 'teste') location.hash = `#/avis/nouveau/${id}`;
      else if (!ancien) { toast('Ajouté à « À tester »'); location.hash = '#/a-tester'; }
      else { toast('Resto enregistré'); location.hash = `#/resto/${id}`; }
    } catch (e) {
      console.error(e);
      btn.disabled = false; btn.textContent = 'Enregistrer';
      err.textContent = 'Enregistrement impossible. Vérifie la connexion et réessaie.';
    }
  }

  // Photo ajoutée directement depuis la fiche
  async function photoRapide(rid, fichier) {
    const r = resto(rid);
    if (!r || !fichier) return;
    toast('Envoi de la photo…');
    try {
      const chemin = await Store.envoyerPhoto(`restos/${rid}-${Date.now()}.jpg`, fichier);
      if (r.photo) await Store.retirerPhotos([r.photo]);
      await Store.enregistrer('restos', nettoyerResto(Object.assign({}, r, { photo: chemin })));
      await recharger();
      toast('Photo ajoutée');
      afficher();
    } catch (e) { toast('Envoi impossible'); }
  }

  /* ================================================================
   * Réglages et connexion
   * ================================================================ */

  function vueReglages() {
    const c = coefs();
    const qui = CLOUD
      ? `<p>Connecté en tant que <b>${esc(NOMS[moi()] || '?')}</b>.</p><button class="btn contour large" data-act="deconnexion">${ic('sortie', 16)} Se déconnecter</button>`
      : `<p class="aide">Mode démo : les données restent sur cet appareil. Qui note ?</p>
         <div class="segments">${PERS.map((p) => `<button class="seg ${moi() === p ? 'actif' : ''}" data-act="moi" data-v="${p}">${NOMS[p]}</button>`).join('')}</div>`;
    return enteteRetour('Réglages', '#/') + `
      <div class="section"><h2>Qui note</h2>${qui}</div>
      <div class="section">
        <h2>Coefficients</h2>
        <p class="aide">Poids de chaque critère dans la moyenne. 0 = le critère ne compte pas. Tout est recalculé aussitôt.</p>
        <form data-form="coefs" class="coefs">
          ${CRITERES.map((cr) => `<label class="coef-ligne"><span>${esc(cr.t)}</span><input type="number" min="0" max="10" step="0.5" name="${cr.k}" value="${c[cr.k]}" inputmode="decimal"></label>`).join('')}
          <div class="deux-boutons"><button type="button" class="btn contour" data-act="coefs-defaut">Par défaut</button><button type="submit" class="btn noir">Enregistrer</button></div>
        </form>
      </div>
      <div class="section">
        <h2>Sauvegarde</h2>
        <button class="btn contour large" data-act="export">${ic('telecharger', 16)} Exporter toutes les notes (Excel)</button>
        ${CLOUD ? '' : '<button class="btn contour large" data-act="demo-reset">Remettre les données de démo</button>'}
      </div>
      <p class="version">Nos restos · version ${VERSION}${CLOUD ? '' : ' · mode démo'}</p>`;
  }

  function exporter() {
    const lignes = [['Resto', 'Cuisine', 'Quartier', 'Note Google', 'Avis Google', 'Date', 'Personne', ...ETAPES.map((e) => e.t + ' pris'), ...CRITERES.map((c) => c.t), 'Moyenne', 'Prix', 'Commentaire']];
    S.db.visites.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((v) => {
      const r = resto(v.resto_id) || {};
      avisDe(v.id).forEach((a) => {
        lignes.push([r.nom, r.cuisine, r.quartier, estNb(r.note_google) ? fn(r.note_google) : '', estNb(r.nb_avis_google) ? r.nb_avis_google : '', v.date, NOMS[a.personne], ...ETAPES.map((e) => (a.plats || {})[e.k] || ''), ...CRITERES.map((c) => fn(a.notes[c.k]).replace('–', '')), f1(noteAvis(a)), estNb(a.prix) ? fn(a.prix) : '', a.commentaire || '']);
      });
    });
    const csv = '﻿' + lignes.map((l) => l.map((x) => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `nos-restos-${aujourdhui()}.csv`;
    a.click();
  }

  function vueConnexion() {
    return `<div class="connexion">
      <div class="logo">${ic('couverts', 34)}</div>
      <h1>Nos restos</h1>
      <p class="aide">Montpellier, testé et noté à deux.</p>
      <form data-form="connexion" class="formulaire">
        <label class="champ">E-mail<input type="email" name="email" autocomplete="username" required></label>
        <label class="champ">Mot de passe<input type="password" name="mdp" autocomplete="current-password" required></label>
        <p class="erreur" data-erreur>${esc(S.erreur || '')}</p>
        <button type="submit" class="btn noir large">Se connecter</button>
      </form>
    </div>`;
  }

  /* ================================================================
   * Navigation
   * ================================================================ */

  function routeActuelle() {
    const h = location.hash.replace(/^#\/?/, '');
    const [chemin, requete] = h.split('?');
    return { morceaux: chemin.split('/').filter(Boolean), params: new URLSearchParams(requete || '') };
  }

  function afficher() {
    const app = $('#app');
    if (CLOUD && !Store.connecte()) { app.innerHTML = vueConnexion(); return; }
    if (CLOUD && !moi()) { app.innerHTML = '<div class="connexion"><h1>Accès refusé</h1><p>Ce compte n\'a pas accès à l\'appli.</p><button class="btn contour" data-act="deconnexion">Se déconnecter</button></div>'; return; }
    const { morceaux: m, params } = routeActuelle();
    let html;
    let apres = null;
    switch (m[0]) {
      case undefined: html = vueTestes(); break;
      case 'a-tester': html = vueATester(); break;
      case 'classement': html = vueClassement(); break;
      case 'carte': html = vueCarte(); apres = dessinerCarte; break;
      case 'resto': html = vueResto(m[1], m[2]); break;
      case 'avis':
        if (!S.form || S.form.type !== 'avis' || S.form.cle !== m.join('/')) {
          if (!ouvrirFormAvis(m[1], m[2])) { location.hash = '#/'; return; }
          S.form.cle = m.join('/');
        }
        html = vueAvis(); break;
      case 'nouveau':
      case 'modifier':
        if (!S.form || S.form.type !== 'resto' || S.form.cle !== location.hash) {
          ouvrirFormResto(m[1], params.get('tester') === '1');
          S.form.cle = location.hash;
        }
        html = vueRestoForm(); break;
      case 'reglages': html = vueReglages(); break;
      default: html = vueTestes();
    }
    app.innerHTML = `<main class="ecran ecran-${m[0] || 'testes'}">${html}</main>`;
    if (!['avis', 'nouveau', 'modifier'].includes(m[0])) S.form = null;
    const auto = $('[autofocus]');
    if (auto) { auto.focus(); auto.select && auto.select(); }
    if (apres) apres();
  }

  function reafficherForm() {
    const form = $('form[data-form]');
    if (form && S.form && S.form.type === 'resto') lireChampsResto(form);
    if (form && S.form && S.form.type === 'avis') {
      S.form.prix = form.prix.value; S.form.commentaire = form.commentaire.value;
      if (!S.form.vid) S.form.date = form.date.value;
      lireEtapes(form);
    }
    const y = window.scrollY;
    afficher();
    window.scrollTo(0, y);
  }

  /* ================================================================
   * Événements
   * ================================================================ */

  function toast(texte) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = texte;
    t.classList.add('visible');
    clearTimeout(toast.minuteur);
    toast.minuteur = setTimeout(() => t.classList.remove('visible'), 2400);
  }

  function agrandir(src, legende) {
    const d = document.createElement('div');
    d.className = 'agrandi';
    d.innerHTML = `<img src="${esc(src)}" alt=""><p>${esc(legende || '')}</p><button class="rond" aria-label="Fermer">${ic('croix', 20)}</button>`;
    d.addEventListener('click', () => d.remove());
    document.body.appendChild(d);
  }

  function majCritere(k) {
    const bloc = $(`.critere[data-k="${k}"]`);
    if (!bloc) return;
    const v = S.form.notes[k];
    const a = estNb(v);
    bloc.classList.toggle('non-note', !a);
    $('[data-valeur]', bloc).textContent = a ? fn(v) : 'pas noté';
    $('[data-act="pas-pris"]', bloc).classList.toggle('actif', !a);
    const curseur = $('input[type=range]', bloc);
    curseur.style.setProperty('--pc', `${Number(curseur.value) * 20}%`);
    const m = $('[data-moyenne]');
    if (m) m.textContent = f1(noteAvis({ notes: S.form.notes }));
  }

  let minuteurAdresse = null;
  let propositions = [];
  async function proposerAdresses(texte) {
    const zone = $('[data-suggestions]');
    if (!zone) return;
    if (texte.length < 4) { zone.innerHTML = ''; return; }
    try {
      propositions = await chercherAdresses(texte);
      zone.innerHTML = propositions.map((p, i) => `<button type="button" class="suggestion" data-act="choisir-adresse" data-i="${i}">${ic('epingle', 16)}<span>${esc(p.label)}</span></button>`).join('');
    } catch (e) { zone.innerHTML = ''; }
  }

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const f = S.form;
    switch (act) {
      case 'qui': S.ui.qui = el.dataset.v; afficher(); break;
      case 'critere': S.ui.critere = el.dataset.v; afficher(); break;
      case 'cuisine': S.ui.cuisine = el.dataset.v; afficher(); break;
      case 'agrandir': agrandir(el.dataset.src, el.dataset.legende); break;
      case 'pas-pris': f.notes[el.dataset.k] = null; majCritere(el.dataset.k); break;
      case 'retirer-photo': f.aRetirer.push(el.dataset.id); reafficherForm(); break;
      case 'retirer-etape': { const s = f.etapes[el.dataset.k]; if (s.nouvelle) { URL.revokeObjectURL(s.nouvelle.url); s.nouvelle = null; } else if (s.photoId) { f.aRetirer.push(s.photoId); s.photoId = null; } reafficherForm(); break; }
      case 'retirer-nouvelle': { const n = f.nouvelles.splice(Number(el.dataset.i), 1)[0]; if (n) URL.revokeObjectURL(n.url); reafficherForm(); break; }
      case 'retirer-photo-resto': if (f.nouvellePhoto) { URL.revokeObjectURL(f.nouvellePhoto.url); f.nouvellePhoto = null; } else f.photo = null; reafficherForm(); break;
      case 'statut': lireChampsResto($('form[data-form]')); f.statut = el.dataset.v; reafficherForm(); break;
      case 'choisir-adresse': {
        const p = propositions[Number(el.dataset.i)];
        if (!p) return;
        $('[name=adresse]').value = p.label;
        Object.assign(f, { adresse: p.label, lat: p.lat, lng: p.lng });
        reafficherForm();
        break;
      }
      case 'suppr-visite': {
        if (!confirm('Supprimer cette visite, les notes et les photos des deux ? C\'est définitif.')) return;
        const ph = photosDe(el.dataset.id).map((p) => p.chemin);
        try { await Store.retirerPhotos(ph); await Store.supprimer('visites', el.dataset.id); await recharger(); toast('Visite supprimée'); location.hash = `#/resto/${el.dataset.rid}`; afficher(); } catch (er) { toast('Suppression impossible'); }
        break;
      }
      case 'suppr-resto': {
        if (!confirm('Supprimer ce resto, toutes ses visites, notes et photos ? C\'est définitif.')) return;
        const r = resto(el.dataset.id);
        const ph = visitesDe(el.dataset.id).flatMap((v) => photosDe(v.id).map((p) => p.chemin)).concat(r && r.photo ? [r.photo] : []);
        try { await Store.retirerPhotos(ph); await Store.supprimer('restos', el.dataset.id); S.form = null; await recharger(); toast('Resto supprimé'); location.hash = '#/'; } catch (er) { toast('Suppression impossible'); }
        break;
      }
      case 'moi': Store.choisirMoi(el.dataset.v); afficher(); break;
      case 'coefs-defaut': await sauverCoefs(Object.assign({}, COEFS_DEFAUT)); break;
      case 'export': exporter(); break;
      case 'demo-reset': if (confirm('Remettre les données de démo ? Ce que tu as saisi en démo sera effacé.')) { localStorage.removeItem(Demo.cle); await Demo.init(); await recharger(); afficher(); } break;
      case 'deconnexion': await Cloud.deconnexion(); location.hash = '#/'; afficher(); break;
    }
  });

  async function sauverCoefs(valeur) {
    try { await Store.enregistrer('reglages', { id: 'coefs', valeur }); await recharger(); toast('Coefficients enregistrés'); afficher(); } catch (e) { toast('Enregistrement impossible'); }
  }

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.note && S.form) { S.form.notes[t.dataset.note] = Number(t.value); majCritere(t.dataset.note); }
    if (t.matches('[data-adresse]') && S.form) {
      S.form.lat = null; S.form.lng = null;
      clearTimeout(minuteurAdresse);
      minuteurAdresse = setTimeout(() => proposerAdresses(t.value.trim()), 300);
    }
    if (t.name === 'nom' && S.form && S.form.type === 'resto') {
      const l = $('[data-lien-maps]');
      if (l) l.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.value + ' Montpellier')}`;
    }
    if (t.dataset.uiTexte) {
      // On ne redessine que la liste, pour garder le clavier ouvert
      S.ui[t.dataset.uiTexte] = t.value;
      const tmp = document.createElement('div');
      tmp.innerHTML = vueTestes();
      [['.liste'], ['.ligne-tri span']].forEach(([sel]) => { const a = $(sel), b = $(sel, tmp); if (a && b) a.replaceWith(b); });
    }
  });

  document.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.dataset.ui) { S.ui[t.dataset.ui] = t.value; afficher(); return; }
    if (t.matches('[data-photos]') && S.form) {
      Array.from(t.files || []).forEach((fi) => S.form.nouvelles.push({ blob: fi, url: URL.createObjectURL(fi) }));
      reafficherForm();
    }
    if (t.dataset.photoEtape && S.form && t.files[0]) {
      S.form.etapes[t.dataset.photoEtape].nouvelle = { blob: t.files[0], url: URL.createObjectURL(t.files[0]) };
      reafficherForm();
    }
    if (t.matches('[data-photo-resto]') && S.form && t.files[0]) {
      S.form.nouvellePhoto = { blob: t.files[0], url: URL.createObjectURL(t.files[0]) };
      reafficherForm();
    }
    if (t.dataset.photoRapide && t.files[0]) photoRapide(t.dataset.photoRapide, t.files[0]);
  });

  // Un premier contact sur le curseur suffit à noter (même sans le déplacer)
  document.addEventListener('pointerdown', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.note && S.form && !estNb(S.form.notes[t.dataset.note])) {
      setTimeout(() => { S.form.notes[t.dataset.note] = Number(t.value); majCritere(t.dataset.note); }, 0);
    }
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target;
    const type = form.dataset.form;
    if (!type) return;
    e.preventDefault();
    if (type === 'avis') await enregistrerAvis(form);
    if (type === 'resto') await enregistrerResto(form);
    if (type === 'coefs') {
      const v = {};
      CRITERES.forEach((c) => { const n = lireNombre(form[c.k].value); v[c.k] = n != null && n >= 0 ? n : COEFS_DEFAUT[c.k]; });
      await sauverCoefs(v);
    }
    if (type === 'connexion') {
      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      try { await Cloud.connexion(form.email.value.trim(), form.mdp.value); S.erreur = null; await recharger(); afficher(); } catch (er) { S.erreur = er.message; afficher(); }
    }
  });

  window.addEventListener('hashchange', () => { afficher(); window.scrollTo(0, 0); });

  /* ================================================================
   * Données de démo
   * ================================================================ */

  // Liste Google Maps « Resto à tester » d'Enola, relevée le 26/11/2026 (copie de donnees/liste-google-maps-a-tester.json)
  const A_TESTER_GOOGLE = [{"nom":"Restaurant Géorgien - TIFLIS","nb_avis_google":433,"cuisine":"Géorgien","quartier":null,"adresse":"2 Place de Strasbourg, 34000 Montpellier","lat":43.60332,"lng":3.880008,"note_google":5,"a_tester_note":"Liste Google Maps d'Enola · Fermé temporairement d'après Google (26/11/2026)","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:00:00Z"},{"nom":"Sebiche Smash Burgers","nb_avis_google":1109,"cuisine":"Burger","quartier":null,"adresse":"23 Rue du Faubourg de la Saunerie, 34000 Montpellier","lat":43.6055017,"lng":3.8754049,"note_google":4.9,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:01:00Z"},{"nom":"FRICACCIA : Italian Street Food","nb_avis_google":1192,"cuisine":"Italien","quartier":"Écusson","adresse":"16 Rue des Étuves, 34000 Montpellier","lat":43.6075747,"lng":3.8776894,"note_google":4.8,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:02:00Z"},{"nom":"BERLINPINPIN Kebab Doner","nb_avis_google":1187,"cuisine":"Kebab","quartier":"Gambetta","adresse":"28 Cours Gambetta, 34000 Montpellier","lat":43.6071866,"lng":3.8710941,"note_google":4.6,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:03:00Z"},{"nom":"Le Bloléquin Restaurant Ivoirien","nb_avis_google":423,"cuisine":"Africain","quartier":"Écusson","adresse":"35 Rue Saint-Guilhem, 34000 Montpellier","lat":43.6088565,"lng":3.8740666,"note_google":4.6,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:04:00Z"},{"nom":"Restaurant ASA","nb_avis_google":239,"cuisine":null,"quartier":"Arceaux","adresse":"6 Boulevard des Arceaux, 34000 Montpellier","lat":43.6118723,"lng":3.8660545,"note_google":4.9,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:05:00Z"},{"nom":"NITO GELATO","nb_avis_google":309,"cuisine":"Glacier","quartier":"Écusson","adresse":"47 Rue Saint-Guilhem, 34000 Montpellier","lat":43.6086059,"lng":3.8733463,"note_google":4.9,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:06:00Z"},{"nom":"Broc Café","nb_avis_google":12924,"cuisine":"Brasserie","quartier":null,"adresse":"2 Boulevard Henri IV, 34000 Montpellier","lat":43.6126768,"lng":3.8727868,"note_google":4.8,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:07:00Z"},{"nom":"Le Bistrok","nb_avis_google":951,"cuisine":null,"quartier":"Écusson","adresse":"47 Rue de l'Aiguillerie, 34000 Montpellier","lat":43.6121015,"lng":3.8791063,"note_google":4.8,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:08:00Z"},{"nom":"Restaurant du Petit Jardin","nb_avis_google":2023,"cuisine":"Français","quartier":"Écusson","adresse":"20 Rue Jean-Jacques Rousseau, 34000 Montpellier","lat":43.6122,"lng":3.8733694,"note_google":4.3,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:09:00Z"},{"nom":"YUKIMI","nb_avis_google":5945,"cuisine":"Japonais","quartier":"Port Marianne","adresse":"Rue de Galata, 34000 Montpellier","lat":43.6004839,"lng":3.9008147,"note_google":4.5,"a_tester_note":"Liste Google Maps d'Enola","photo":null,"cree_par":"enola","cree_le":"2026-11-26T12:10:00Z"}];

  function exemple() {
    const r = (id, nom, cuisine, quartier, adresse, lat, lng, ng, pourquoi) => ({ id, nom, cuisine, quartier, adresse, lat, lng, note_google: ng, a_tester_note: pourquoi || null, photo: null, cree_par: 'aurelien', cree_le: '2026-11-0' + id.slice(-1) + 'T12:00:00Z' });
    const n = (a, e, p, d, b, en, q, pr) => { const o = { accueil: a, entree: e, plat: p, dessert: d, boisson: b, environnement: en, qualite_prix: q, proprete: pr }; Object.keys(o).forEach((k) => { if (o[k] != null) o[k] = o[k] / 2; }); Object.keys(o).forEach((k) => { if (o[k] == null) delete o[k]; }); return o; };
    return {
      restos: [
        r('demo-r1', 'Chez Paulette (exemple)', 'Bistrot', 'Écusson', 'Adresse fictive, Écusson', 43.6118, 3.8762, 4.6),
        r('demo-r2', 'Le Petit Comptoir (exemple)', 'Japonais', 'Antigone', 'Adresse fictive, Antigone', 43.6085, 3.8875, 4.4),
        r('demo-r3', 'La Trattoria (exemple)', 'Italien', 'Beaux-Arts', 'Adresse fictive, Beaux-Arts', 43.6160, 3.8800, 4.2),
        r('demo-r4', 'Burger Factory (exemple)', 'Burger', 'Port Marianne', 'Adresse fictive, Port Marianne', 43.6010, 3.8990, 4.0),
        ...A_TESTER_GOOGLE.map((x, i) => Object.assign({ id: 'gmaps-' + (i + 1) }, x))
      ],
      visites: [
        { id: 'demo-v1', resto_id: 'demo-r1', date: '2026-11-14' },
        { id: 'demo-v2', resto_id: 'demo-r1', date: '2026-10-03' },
        { id: 'demo-v3', resto_id: 'demo-r2', date: '2026-11-08' },
        { id: 'demo-v4', resto_id: 'demo-r3', date: '2026-10-25' },
        { id: 'demo-v5', resto_id: 'demo-r4', date: '2026-11-21' }
      ],
      avis: [
        { id: 'demo-a1', plats: {entree: 'Œuf parfait', plat: 'Magret, frites maison', dessert: 'Crème brûlée'}, visite_id: 'demo-v1', personne: 'aurelien', notes: n(9, 8, 9, 8.5, 7, 8, 9, 9), prix: 32, commentaire: 'Magret parfait, un peu bruyant.' },
        { id: 'demo-a2', plats: {plat: 'Poulet rôti, purée', dessert: 'Fondant au chocolat'}, visite_id: 'demo-v1', personne: 'enola', notes: n(8.5, null, 8, 9, 6.5, 7.5, 8, 8), prix: 27, commentaire: 'Fondant au chocolat à tomber.' },
        { id: 'demo-a3', plats: {entree: 'Terrine maison', plat: 'Entrecôte'}, visite_id: 'demo-v2', personne: 'aurelien', notes: n(8, 7.5, 8.5, null, 7, 8, 8, 9), prix: 25, commentaire: null },
        { id: 'demo-a4', plats: {entree: 'Velouté de potimarron', plat: 'Joue de bœuf', dessert: 'Tarte Tatin'}, visite_id: 'demo-v2', personne: 'enola', notes: n(8, 7, 8, 8.5, 7, 7.5, 7.5, 8.5), prix: 25, commentaire: null },
        { id: 'demo-a5', plats: {entree: 'Edamame', plat: 'Ramen tonkotsu'}, visite_id: 'demo-v3', personne: 'aurelien', notes: n(7, 7.5, 7, null, 6, 7.5, 6.5, 8), prix: 38, commentaire: 'Ramen correct, cher pour la quantité.' },
        { id: 'demo-a6', plats: {entree: 'Gyozas', plat: 'Ramen miso', dessert: 'Mochi glacé'}, visite_id: 'demo-v3', personne: 'enola', notes: n(7.5, 8, 7.5, 7, 7, 8, 7, 8), prix: 35, commentaire: 'Les gyozas valent le détour.' },
        { id: 'demo-a7', plats: {plat: 'Pâtes à la truffe', dessert: 'Tiramisu'}, visite_id: 'demo-v4', personne: 'aurelien', notes: n(8, null, 8.5, 9, 7.5, 7, 8, 8), prix: 29, commentaire: 'Tiramisu maison excellent.' },
        { id: 'demo-a8', plats: {plat: 'Pizza burrata', dessert: 'Panna cotta'}, visite_id: 'demo-v4', personne: 'enola', notes: n(8, null, 9, 8.5, 7, 7.5, 8.5, 8), prix: 26, commentaire: null },
        { id: 'demo-a9', plats: {plat: 'Burger cheddar'}, visite_id: 'demo-v5', personne: 'aurelien', notes: n(6.5, null, 7.5, null, 7, 6, 7, 7), prix: 18, commentaire: 'Bon burger, frites molles.' }
      ],
      photos: [],
      reglages: []
    };
  }

  /* ================================================================
   * Démarrage
   * ================================================================ */

  async function demarrer() {
    try {
      await Store.init();
      if (Store.connecte() && moi()) await recharger();
      afficher();
    } catch (e) {
      console.error(e);
      $('#app').innerHTML = '<div class="connexion"><h1>Nos restos</h1><p>Connexion impossible. Vérifie le réseau puis recharge la page.</p></div>';
    }
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  demarrer();
})();
