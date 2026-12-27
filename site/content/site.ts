// Coordonnées et liens — à remplacer par les vraies infos de 4Lab.
// Contact details and links — replace with 4Lab's real information.

// URL de production — sert de base aux métadonnées Open Graph, au sitemap
// et aux liens canoniques. À changer au moment du déploiement.
export const SITE_URL = "https://4lab.arrioph.com";

export const CONTACT = {
  email: "a.nejmi@arrioph.com",
  city: "Casablanca, MA / Paris, FR",
  /** Les deux fondateurs, chacun avec son adresse. Pas de telephone sur le site. */
  people: [
    { name: "Ayman Nejmi", email: "a.nejmi@arrioph.com" },
    { name: "El Mehdi Safraoui", email: "esafraoui@arrioph.com" },
  ],
};

// Bloc « Clients & partenaires ».
// Fichiers blancs sur transparent, recadres au trace. `width` et `height` sont
// leurs dimensions reelles : Clients en deduit une taille a surface egale.
export const CLIENTS = [
  { name: "Coca-Cola", logo: "/clients/coca-cola.png", width: 320, height: 105 },
  { name: "Red Bull", logo: "/clients/red-bull.png", width: 319, height: 189 },
  { name: "Sodexo", logo: "/clients/sodexo.png", width: 312, height: 97 },
  { name: "Fnac Darty", logo: "/clients/fnac-darty.png", width: 493, height: 95 },
  { name: "Colas", logo: "/clients/colas.png", width: 296, height: 95 },
  { name: "Grant Thornton", logo: "/clients/grant-thornton.png", width: 500, height: 96 },
  { name: "France Galop", logo: "/clients/france-galop.png", width: 469, height: 90 },
  { name: "Ofi Invest", logo: "/clients/ofi-invest.png", width: 405, height: 92 },
  { name: "OCB", logo: "/clients/ocb.png", width: 278, height: 90 },
  { name: "Up", logo: "/clients/up.png", width: 97, height: 97 },
  { name: "Subway", logo: "/clients/subway.png", width: 172, height: 37 },
];

export const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/" },
  { label: "LinkedIn", href: "https://linkedin.com/" },
  { label: "YouTube", href: "https://youtube.com/" },
  { label: "TikTok", href: "https://tiktok.com/" },
];
