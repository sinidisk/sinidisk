// =====================================================================
// 1. CONFIGURATION & TEXTES
// =====================================================================
const EMAIL_ACCUEIL = "sinidisk@gmail.com";

const PAGES = {
  Sinidesign: {
    dossier: "SiniDesign",
    logo: "sinidesign",
    texte: "SiniDesign regroupe tous mes projets graphiques et d'illustrations pertinents."
  },
  SiniPhoto: {
    dossier: "SiniPhoto",
    logo: "siniphoto",
    texte: "SiniPhoto regroupe tous mes projets photographiques pertinents."
  },
  SiniVideo: {
    dossier: "SiniVideo",
    logo: "sinivideo",
    texte: "SiniVideo regroupe tous mes projets vidéos pertinents."
  },
  Downloaded: {
    dossier: "Downloaded",
    logo: "downloaded",
    texte: "Downloaded est un média digital sur le paysage artistique provençal avec des influences d'estetiques du vieux Internet. https://www.instagram.com/downloadedmedia/ https://www.tiktok.com/@downloadedmedia"
  },
  endeNeka: {
    dossier: "EndeNeka",
    logo: "endeneka",
    texte: "endeNeka est un projet personel racontant une histoire dramatique se déclinant sous plusieurs médiums. https://www.instagram.com/endeneka/ https://www.youtube.com/@endeneka8456 https://www.endeneka.vercel.app/"
  },
  APropos: {
    titre: "À propos",
    logo: "apropos"
  }
};

const A_PROPOS = {
  portrait: "apropos/portrait.jpg",
  description: [
    "Je suis SiniDisk, artiste et fondateur du média indépendant Downloaded, dédié à la mise en avant du paysage créatif du sud de la France, ainsi que du projet artistique EndeNeka, qui se déploie sur plusieurs disciplines basé sur l'experience d'un descendant de l'immigration à Marseille. Mon univers s’inscrit dans l’art d’internet, entre les artistes Newgrounds et MySpace de l’époque — comme So-Me, Jamie Hewlett et Eddsworld — et le mouvement néo-Y2K incarné par Terrell ,Froyo Tam ou Timothy Luke. Actuellement en apprentissage sur les arts plastiques, je souhaite poursuivre cette exploration multidisciplinaire et approfondir ma culture artistique.",
    "I am SiniDisk, artist and founder of the independent media Downloaded, dedicated to highlighting the creative landscape of southern France, as well as the artistic project EndeNeka, which is spread over several disciplines based on the experience of a descendant of immigration in Marseille. My universe is part of the art of the internet, between artists like Newgrounds and MySpace at the time—such as So-Me, Jamie Hewlett and Eddsworld—and the neo-Y2K movement embodied by Terrell, Froyo Tam or Timothy Luke. Currently learning about the visual arts, I wish to continue this multidisciplinary exploration and deepen my artistic culture."
  ],
  liens: [
    ["E-mail", "mailto:sinidisk@gmail.com"],
    ["Instagram", "https://www.instagram.com/sinidisk/"],
    ["YouTube", "https://www.youtube.com/@SiniDisk"]
  ]
};

// =====================================================================
// 2. SÉLECTEURS, ÉTAT & UTILITAIRES
// =====================================================================
const $ = selector => document.querySelector(selector);
const page = $("#page");
const menu = $("#menu");
const cd = $("#cd");
const haut = $("#haut");

let donnees = { logos: {}, pages: {} };
let demande = 0;
let audioCtx = null;

const logo = nom => donnees.logos[nom] || `logos/${nom}.svg`;

function el(tag, props = {}, ...enfants) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...enfants);
  return node;
}

// Rend cliquables les URLs présentes dans un texte
function paragraphe(texte) {
  const morceaux = texte.split(/(https?:\/\/\S+)/).map((part, i) =>
    i % 2
      ? el("a", { href: part, textContent: part, target: "_blank", rel: "noopener" })
      : part
  );
  return el("p", {}, ...morceaux);
}

const entete = p => el("h1", {}, el("img", { src: logo(p.logo), alt: p.titre }));

// =====================================================================
// 3. RETOUR SONORE (Web Audio API)
// =====================================================================
function jouerSon(type = "hover") {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    if (type === "click") {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    } else {
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.035);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    }

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  } catch {
    // Silencieux si l'audio est bloqué par le navigateur
  }
}

// Chargement différé des vidéos au scroll
const videos = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.src = entry.target.dataset.src;
      videos.unobserve(entry.target);
    });
  },
  { rootMargin: "300px" }
);

// =====================================================================
// 4. RENDU DES PAGES
// =====================================================================
function accueil() {
  const titlebar = el(
    "div",
    { className: "mac-titlebar" },
    el(
      "div",
      { className: "mac-lights", ariaHidden: "true" },
      el("span", { className: "mac-light close" }),
      el("span", { className: "mac-light min" }),
      el("span", { className: "mac-light max" })
    ),
    el("span", { className: "mac-title", textContent: "About this Artist" })
  );

  const imgLogo = el("img", {
    className: "accueil-logo",
    src: logo("silversini"),
    alt: "SiniDisk"
  });
  imgLogo.addEventListener("pointerenter", () => jouerSon("hover"));

  const specs = el(
    "dl",
    { className: "mac-specs" },
    el("dt", { textContent: "Role" }),
    el("dd", { textContent: "Graphismes appliqués + Photographie" }),
    el("dt", { textContent: "Location" }),
    el("dd", { textContent: "Marseille, France" }),
    el("dt", { textContent: "E-mail" }),
    el("dd", { textContent: EMAIL_ACCUEIL })
  );

  const emailBtn = el("a", {
    className: "mac-btn primary",
    href: `mailto:${EMAIL_ACCUEIL}`,
    textContent: "Contact..."
  });
  emailBtn.addEventListener("pointerenter", () => jouerSon("hover"));
  emailBtn.addEventListener("click", () => jouerSon("click"));

  const moreBtn = el("a", {
    className: "mac-btn",
    href: "#APropos",
    textContent: "More Info..."
  });
  moreBtn.addEventListener("pointerenter", () => jouerSon("hover"));
  moreBtn.addEventListener("click", () => jouerSon("click"));

  const body = el(
    "div",
    { className: "mac-body" },
    imgLogo,
    el("div", { className: "mac-version", textContent: "Version 2027 · Portfolio" }),
    el("div", { className: "mac-divider" }),
    specs,
    el("div", { className: "mac-actions" }, emailBtn, moreBtn),
    el("div", { className: "mac-footer", textContent: "© 2026 SiniDisk" })
  );

  const win = el("div", { className: "mac-window" }, titlebar, body);
  page.replaceChildren(el("section", { className: "accueil" }, win));
}

function aPropos() {
  const liens = A_PROPOS.liens.map(([nom, href]) =>
    el(
      "li",
      {},
      el("a", {
        href,
        textContent: nom,
        target: href.startsWith("http") ? "_blank" : "",
        rel: "noopener"
      })
    )
  );

  page.replaceChildren(
    el(
      "article",
      { className: "projet" },
      entete(PAGES.APropos),
      el("img", { className: "portrait", src: A_PROPOS.portrait, alt: "Portrait" }),
      ...A_PROPOS.description.map(paragraphe),
      el("h2", { textContent: "Réseaux et contact" }),
      el("ul", { className: "contacts" }, ...liens)
    )
  );
}

function projet(nom) {
  const p = PAGES[nom];
  const m = donnees.pages[p.dossier] || { photos: [], videos: [] };
  const galerie = el("div", { className: "galerie" });

  m.photos.forEach(src => galerie.append(el("img", { loading: "lazy", src, alt: "" })));

  m.videos.forEach(src => {
    const v = el("video", { controls: true, preload: "metadata", playsInline: true });
    v.dataset.src = src;
    galerie.append(v);
    videos.observe(v);
  });

  if (!galerie.children.length) {
    galerie.append(
      el("p", {
        textContent: `Ajoutez des fichiers dans ${p.dossier}/photos ou ${p.dossier}/videos.`
      })
    );
  }

  page.replaceChildren(
    el("article", { className: "projet" }, entete({ ...p, titre: nom }), paragraphe(p.texte), galerie)
  );
}

// =====================================================================
// 5. NAVIGATION, MENU CD & ÉVÉNEMENTS
// =====================================================================
function placerCD(ouvert) {
  document.body.classList.toggle("open", ouvert);
  menu.inert = !ouvert;
  cd.setAttribute("aria-expanded", ouvert);
  cd.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");

  const slot = $("#slot");
  cd.style.transform = ouvert ? `translateY(${slot.getBoundingClientRect().top - 16}px)` : "";
}

function construireMenu() {
  const liens = Object.entries(PAGES).map(([nom, p]) =>
    el(
      "a",
      {
        className: "item",
        href: `#${nom}`,
        ariaCurrent: location.hash === `#${nom}` ? "page" : null
      },
      el("img", { src: logo(p.logo), alt: p.titre || nom })
    )
  );

  liens.splice(3, 0, el("div", { id: "slot" }));
  menu.replaceChildren(...liens, el("a", { href: "#", textContent: "Homepage" }));
}

async function afficher() {
  const n = ++demande;
  placerCD(false);
  page.classList.add("sort");

  await new Promise(resolve => setTimeout(resolve, 250));

  try {
    const reponse = await fetch("manifest.json", { cache: "no-store" });
    if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
    donnees = await reponse.json();
  } catch (e) {
    console.error("manifest.json introuvable : lancez « python3 serveur.py --export »", e);
  }

  if (n !== demande) return;

  videos.disconnect();
  const nom = location.hash.slice(1);

  if (nom === "APropos") {
    aPropos();
  } else if (Object.hasOwn(PAGES, nom)) {
    projet(nom);
  } else {
    accueil();
  }

  construireMenu();
  scrollTo(0, 0);
  page.classList.remove("sort");
}

const majHaut = () => {
  haut.classList.toggle(
    "visible",
    scrollY > 40 && document.documentElement.scrollHeight > innerHeight
  );
};

// Écouteurs globaux
addEventListener("scroll", majHaut, { passive: true });
addEventListener("resize", majHaut);
addEventListener("resize", () => document.body.classList.contains("open") && placerCD(true));
addEventListener("keydown", e => e.key === "Escape" && placerCD(false));
addEventListener("hashchange", afficher);

haut.onclick = () => {
  scrollTo({
    top: 0,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  });
};

cd.onclick = () => {
  jouerSon("click");
  placerCD(!document.body.classList.contains("open"));
};

menu.onclick = e => {
  const a = e.target.closest("a");
  if ((a && a.hash === location.hash) || !a) {
    placerCD(false);
  }
};

// Lancement initial
construireMenu();
afficher();