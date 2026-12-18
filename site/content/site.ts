// Coordonnées et liens — à remplacer par les vraies infos de 4Lab.
// Contact details and links — replace with 4Lab's real information.

// URL de production — sert de base aux métadonnées Open Graph, au sitemap
// et aux liens canoniques. À changer au moment du déploiement.
export const SITE_URL = "https://4lab.arrioph.com";

export type Phone = {
  /** Code pays, lisible dans les deux langues. Affiche dans la colonne etroite a gauche du numero. */
  label: string;
  display: string;
  href: string;
  /**
   * Personne a joindre sur ce numero, quand il est nominatif. Affichee sous le
   * numero et non a la place du pays : la colonne du pays ne fait que 52px, un
   * nom complet n'y tiendrait pas.
   */
  name?: string;
};

export const CONTACT: {
  email: string;
  city: string;
  phones: Phone[];
} = {
  email: "a.nejmi@arrioph.com",
  city: "Casablanca, MA / Paris, FR",
  /**
   * Plusieurs numeros, un par ligne.
   *
   * `display` est la forme lisible, `href` la forme composable : un lien tel:
   * doit etre en E.164 sans espace ni tiret, sinon certains telephones refusent
   * d'appeler. Les deux sont separes pour ne pas avoir a nettoyer la chaine a
   * chaque affichage, et pour eviter qu'un espace mal place casse un appel.
   */
  phones: [
    // Le Maroc d'abord : c'est le marche principal, et l'adresse ci-dessus
    // annonce Casablanca en premier.
    // Saisi 0669866831 en composition locale ; le zero initial ne vaut qu'au
    // Maroc, un appel depuis l'etranger ne passerait pas. La forme composable
    // le remplace donc par l'indicatif pays.
    { label: "MA", display: "+212 6 69 86 68 31", href: "+212669866831", name: "Ayman Nejmi" },
    {
      label: "FR",
      display: "+33 6 66 11 12 91",
      href: "+33666111291",
      name: "El Mehdi Safraoui",
    },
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
