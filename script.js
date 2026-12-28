// ---------- VOS TEXTES ----------
const ACCUEIL = "Graphical designer,illustrator,photograph and creative director.From Marseille,France. sinidisk@gmail.com";
const PAGES = {
  Sinidisk:   { dossier: "Sinidisk",   logo: "sinidisk",   texte: "Sinidisk regroupe tous mes projets graphiques et d'illustrations pertinents." },
  SiniPhoto:  { dossier: "SiniPhoto",  logo: "siniphoto",  texte: "SiniPhoto regroupe tous mes projets photographiques pertinents." },
  SiniVideo:  { dossier: "SiniVideo",  logo: "sinivideo",  texte: "SiniVideo  regroupe tous mes projets vidéos pertinents." },
  Downloaded: { dossier: "Downloaded", logo: "downloaded", texte: "Downloaded est un média digital sur le paysage artistique provençal avec des influences d'estetiques du vieux Internet. https://www.instagram.com/downloadedmedia/ https://www.tiktok.com/@downloadedmedia" },
  endeNeka:   { dossier: "EndeNeka",   logo: "endeneka",   texte: "endeNeka est un projet personel racontant une histoire dramatique se déclinant sous plusieurs médiums. https://www.instagram.com/endeneka/ https://www.youtube.com/@endeneka8456" },
  APropos:    { titre: "À propos", logo: "apropos" }
};
// ---------- PAGE « À PROPOS » : modifiez les textes et les liens ici ----------
const A_PROPOS = {
  portrait: "apropos/portrait.jpg",
  description: [
    "Je suis SiniDisk, artiste et fondateur du média indépendant Downloaded, dédié à la mise en avant du paysage créatif du sud de la France, ainsi que du projet artistique EndeNeka, qui se déploie sur plusieurs disciplines. Mon univers s’inscrit dans l’art d’internet, entre les artistes Newgrounds et MySpace de l’époque — comme So-Me et Eddsworld — et le mouvement néo-Y2K incarné par Terrell ou Timothy Luke. Actuellement en licence d’arts plastiques, je souhaite poursuivre cette exploration multidisciplinaire et approfondir ma culture artistique.",
    "I am SiniDisk, artist and founder of the independent media Downloaded, dedicated to highlighting the creative landscape of southern France, as well as the artistic project EndeNeka, which is being implemented in several disciplines. My universe is part of the art of the internet, between artists like Newgrounds and MySpace at the time—such as So-Me and Eddsworld—and the neo-Y2K movement embodied by Terrell or Timothy Luke. Currently studying for a bachelor’s degree in fine arts, I wish to continue this multidisciplinary exploration and deepen my artistic culture."
  ],
  liens: [
    ["E-mail", "mailto:sinidisk@gmail.com"],
    ["Instagram", "/https://www.instagram.com/sinidisk/"],
    ["YouTube", "https://www.youtube.com/@SiniDisk"]
  ]
};
const COULEURS = ["#e10600", "#0038ff", "#008a2e", "#c400b5", "#d95300", "#6a00ff", "#00a6b5", "#b5a800", "#ff006a", "#00b359", "#3d00b3"];
// --------------------------------

const $ = s => document.querySelector(s);
const page = $("#page"), menu = $("#menu"), cd = $("#cd");
let donnees = { logos: {}, pages: {} }, anim = 0, couleur = 0, demande = 0;
const logo = nom => donnees.logos[nom] || `logos/${nom}.svg`;

const videos = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.src = e.target.dataset.src;
  videos.unobserve(e.target);
}), { rootMargin: "300px" });

function el(tag, props = {}, ...enfants) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...enfants);
  return n;
}

// Luminance relative (WCAG) d'une couleur [r, v, b] entre 0 et 1
const luminance = c => c.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
  .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);

function hslVersRvb(h, s, l) {
  const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}

// Teinte opposée sur la roue chromatique, éclaircie (ou assombrie) jusqu'à un contraste lisible
function complementaire(hex) {
  const rvb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, v, b] = rvb, max = Math.max(...rvb), d = max - Math.min(...rvb);
  const teinte = !d ? 0 : max === r ? (v - b) / d + 6 : max === v ? (b - r) / d + 2 : (r - v) / d + 4;
  const h = (teinte * 60 + 180) % 360, s = d ? .9 : 0;
  const lum = luminance(rvb), clair = lum < .25;
  let l = clair ? .85 : .25;
  while (l > 0 && l < 1) {
    const fond = luminance(hslVersRvb(h, s, l));
    if ((Math.max(lum, fond) + .05) / (Math.min(lum, fond) + .05) >= 3) break; // seuil WCAG pour les grands textes
    l += clair ? .01 : -.01;
  }
  return `hsl(${h} ${s * 100}% ${l * 100}%)`;
}

function colorer(zone, c) {
  zone.style.setProperty("--c", c);
  zone.style.setProperty("--fond", complementaire(c));
}

function accueil() {
  const dvd = el("div", { id: "dvd" });
  const texte = () => el("div", { className: "texte" }, el("p", { textContent: ACCUEIL }));
  const noir = texte();
  noir.classList.add("noir");
  noir.setAttribute("aria-hidden", "true");
  const zone = el("section", { className: "accueil" }, dvd, texte(), noir);
  colorer(zone, COULEURS[couleur]);
  zone.style.setProperty("--logo", `url("${logo("logo")}")`);
  page.replaceChildren(zone);

  const img = new Image();
  img.src = logo("logo");
  img.onload = img.onerror = () => {
    if (!zone.isConnected) return;
    cancelAnimationFrame(anim);
    const ratio = img.naturalHeight / img.naturalWidth || .5;
    let x = Math.random() * 100, y = Math.random() * 100, vx = 1, vy = 1, avant;
    const image = t => {
      const dt = Math.min(t - (avant ?? t), 50) / 1000;
      avant = t;
      if (!document.body.classList.contains("open")) {
        const l = Math.min(240, innerWidth * .4), h = l * ratio;
        const maxX = zone.clientWidth - l, maxY = zone.clientHeight - h;
        x += vx * 140 * dt;
        y += vy * 140 * dt;
        let choc = false;
        if (x <= 0 || x >= maxX) { vx = x <= 0 ? 1 : -1; x = Math.max(0, Math.min(x, maxX)); choc = true; }
        if (y <= 0 || y >= maxY) { vy = y <= 0 ? 1 : -1; y = Math.max(0, Math.min(y, maxY)); choc = true; }
        if (choc) colorer(zone, COULEURS[couleur = (couleur + 1) % COULEURS.length]);
        dvd.style.width = l + "px";
        dvd.style.height = h + "px";
        dvd.style.transform = `translate(${x}px,${y}px)`;
        noir.style.maskSize = noir.style.webkitMaskSize = `${l}px ${h}px`;
        noir.style.maskPosition = noir.style.webkitMaskPosition = `${x}px ${y}px`;
      }
      anim = requestAnimationFrame(image);
    };
    anim = requestAnimationFrame(image);
  };
}

// Rend cliquables les adresses écrites dans un texte
function paragraphe(t) {
  return el("p", {}, ...t.split(/(https?:\/\/\S+)/).map((m, i) =>
    i % 2 ? el("a", { href: m, textContent: m, target: "_blank", rel: "noopener" }) : m));
}

const entete = p => el("h1", {}, el("img", { src: logo(p.logo), alt: p.titre }));

function aPropos() {
  const liens = A_PROPOS.liens.map(([nom, href]) => el("li", {},
    el("a", { href, textContent: nom, target: href.startsWith("http") ? "_blank" : "", rel: "noopener" })));
  page.replaceChildren(el("article", { className: "projet" },
    entete(PAGES.APropos),
    el("img", { className: "portrait", src: A_PROPOS.portrait, alt: "Portrait" }),
    ...A_PROPOS.description.map(paragraphe),
    el("h2", { textContent: "Réseaux et contact" }),
    el("ul", { className: "contacts" }, ...liens)));
}

function projet(nom) {
  const p = PAGES[nom], m = donnees.pages[p.dossier] || { photos: [], videos: [] };
  const galerie = el("div", { className: "galerie" });
  m.photos.forEach(src => galerie.append(el("img", { loading: "lazy", src, alt: "" })));
  m.videos.forEach(src => {
    const v = el("video", { controls: true, preload: "metadata", playsInline: true });
    v.dataset.src = src;
    galerie.append(v);
    videos.observe(v);
  });
  if (!galerie.children.length) galerie.append(el("p", { textContent: `Ajoutez des fichiers dans ${p.dossier}/photos ou ${p.dossier}/videos.` }));
  page.replaceChildren(el("article", { className: "projet" },
    entete({ ...p, titre: nom }),
    paragraphe(p.texte), galerie));
}

function placerCD(ouvert) {
  document.body.classList.toggle("open", ouvert);
  menu.inert = !ouvert;
  cd.setAttribute("aria-expanded", ouvert);
  cd.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
  const slot = $("#slot");
  cd.style.transform = ouvert ? `translateY(${slot.getBoundingClientRect().top - 16}px)` : "";
}

async function afficher() {
  const n = ++demande;
  placerCD(false);
  page.classList.add("sort");
  await new Promise(r => setTimeout(r, 250));
  try {
    const reponse = await fetch("manifest.json", { cache: "no-store" });
    if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
    donnees = await reponse.json();
  } catch (e) {
    console.error("manifest.json introuvable : lancez « python3 serveur.py --export »", e);
  }
  if (n !== demande) return;
  cancelAnimationFrame(anim);
  videos.disconnect();
  const nom = location.hash.slice(1);
  nom === "APropos" ? aPropos() : Object.hasOwn(PAGES, nom) ? projet(nom) : accueil();
  construireMenu();
  scrollTo(0, 0);
  page.classList.remove("sort");
}

function construireMenu() {
  const liens = Object.entries(PAGES).map(([nom, p]) =>
    el("a", { className: "item", href: "#" + nom, ariaCurrent: location.hash === "#" + nom ? "page" : null },
      el("img", { src: logo(p.logo), alt: p.titre || nom })));
  liens.splice(3, 0, el("div", { id: "slot" }));
  menu.replaceChildren(...liens, el("a", { href: "#", textContent: "Accueil" }));
}

const haut = $("#haut");
const majHaut = () => haut.classList.toggle("visible",
  scrollY > 40 && document.documentElement.scrollHeight > innerHeight);
addEventListener("scroll", majHaut, { passive: true });
addEventListener("resize", majHaut);
haut.onclick = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

cd.onclick = () => placerCD(!document.body.classList.contains("open"));
menu.onclick = e => {
  const a = e.target.closest("a");
  if (a && a.hash === location.hash) placerCD(false);
  else if (!a) placerCD(false);
};
addEventListener("keydown", e => e.key === "Escape" && placerCD(false));
addEventListener("resize", () => document.body.classList.contains("open") && placerCD(true));
addEventListener("hashchange", afficher);
construireMenu();
afficher();
