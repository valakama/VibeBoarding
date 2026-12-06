// Courtes bios de l'organigramme, à la première personne, indexées par nom complet.
// Pas de colonne en base (schéma figé) : une personne ajoutée par l'admin ou par import CSV n'a pas de bio.

const BIOS: Record<string, string> = {
  // Direction et responsables
  "Jeanne Morel":
    "J'ai fondé Nébula pour que chaque équipe ait les bonnes données au bon moment. Ma porte est ouverte pour parler vision et stratégie, surtout autour d'un café le lundi matin.",
  "Claire Petit":
    "Je pilote l'équipe Produit et arbitre les priorités de la roadmap. Je suis là depuis la création de Nébula, et j'aime toujours autant les démos du vendredi.",
  "Marc Leroy":
    "Je dirige l'équipe Sales et je connais nos clients par leur prénom. Besoin d'une démo commerciale ? Je suis toujours partant pour la préparer avec toi.",
  "Karim Haddad":
    "Je m'occupe de l'IT et des opérations : accès, matériel, tout ce qui doit marcher dès ton premier jour. Je valide les demandes d'accès en moins de 24 h, promis.",
  "Élodie Garnier":
    "Je dirige l'équipe Data et je veille à ce que nos tableaux de bord disent vrai. Passionnée d'échecs, je cherche toujours un adversaire à la pause déjeuner.",
  "Romain Faure":
    "Je porte la marque Nébula et nos campagnes. J'ai fait mes armes en agence avant de rejoindre une équipe qui construit son propre produit.",
  "Laura Nguyen":
    "Je suis responsable RH : congés, mutuelle, paie, je réponds à tout. Je fais du vélo jusqu'au bureau, même sous la pluie.",

  // Équipe Produit
  "Sarah Benali":
    "Je dessine les écrans de Nébula, des premières maquettes jusqu'à l'UI finale. Je teste chaque parcours avec de vrais utilisateurs avant de le valider.",
  "Yanis Roux":
    "Je construis nos API et je veille sur la base de données. Pose-moi n'importe quelle question sur le schéma, j'adore expliquer.",
  "Lucie Perrin":
    "Je fais vivre le design system et je veille à l'accessibilité de chaque écran. Le week-end, je joue de la basse dans un groupe de rock.",
  "Alexandre Roy":
    "Tech lead de l'équipe Produit, je garde un œil sur l'architecture et je relis beaucoup de code. Les bonnes questions en revue me font plus plaisir que le code parfait.",
  "Mathilde Colin":
    "Product manager, j'écris les specs et je fais remonter les retours clients. J'ai été cliente de Nébula avant d'y travailler.",
  "Bastien Henry":
    "Ingénieur DevOps, je m'occupe des déploiements et du rythme des releases. Si la CI est rouge, je suis sûrement déjà dessus.",
  "Michel Durand":
    "Je viens de rejoindre l'équipe Produit comme développeur front-end. J'aime les interfaces soignées et les animations discrètes.",
  "Amina Diallo":
    "Je suis nouvelle product manager dans l'équipe Produit. Avant Nébula, j'ai lancé une appli de covoiturage entre voisins.",
  "Inès Lambert":
    "Data analyst côté Produit, je transforme l'usage de l'appli en décisions. Je cours mon premier semi-marathon au printemps.",
  "Thomas Girard":
    "Développeur back-end tout juste arrivé, je découvre nos API mission par mission. Grand amateur de jeux de société, j'en apporte souvent au bureau.",
  "Nina Rousseau":
    "Product designer, je rejoins bientôt l'équipe Produit. J'adore croquer les idées au feutre avant d'ouvrir Figma.",
  "Paul Lefèvre":
    "Je suis développeur mobile et je vais porter Nébula sur iOS et Android. Je viens de Lyon et je défends encore la cuisine lyonnaise à chaque déjeuner.",
  "Sofia Martins":
    "QA engineer, je chasse les bugs avant nos clients. J'ai un faible pour les tests automatisés bien rangés.",

  // Data
  "Sophie Marchand":
    "Data engineer, je construis les pipelines qui alimentent l'entrepôt de données. Un flux en panne la nuit ? C'est souvent moi qui le répare au petit matin.",
  "Quentin Dupuis":
    "Data scientist, je conçois nos modèles et je mène les expérimentations. Ancien prof de maths, j'aime expliquer les statistiques simplement.",
  "Elsa Brun":
    "Analytics engineer, je tiens nos modèles dbt et la définition des métriques. Si deux chiffres ne collent pas, viens me voir.",
  "Manon Chevalier":
    "Data analyst, j'aide les équipes métier à lire leurs chiffres. Je cultive des tomates sur mon balcon et j'en distribue tout l'été.",
  "Lucas Moreau":
    "Data engineer, je fiabilise les flux de données clients. Je suis arrivé chez Nébula il y a un an, après un stage dans l'équipe.",

  // Sales
  "Victor Lemaire":
    "Account executive, je suis les grands comptes de Nébula. Je connais par cœur le chemin entre une première démo et une signature.",
  "Pauline Garcia":
    "Sales development rep, je prospecte et j'ouvre les premières conversations avec nos futurs clients. Je pratique l'escalade deux soirs par semaine.",
  "Adrien Fabre":
    "Customer success manager, j'accompagne l'onboarding de nos clients et leurs renouvellements. Un client heureux, c'est ma meilleure journée.",
  "Hugo Martin":
    "Account executive, je travaille surtout avec les PME. Je suis toujours partant pour un afterwork le jeudi.",
  "Julien Bernard":
    "Sales development rep, j'ai rejoint l'équipe Sales cette année. J'apprends la démo produit en la refaisant à qui veut bien l'écouter.",
  "Chloé Dubois":
    "Customer success manager, je suis le premier contact de nos clients au quotidien. Je parle trois langues et j'en apprends une quatrième.",
  "Théo Gauthier":
    "Account executive, je couvre le sud de la France. Je fais souvent mes appels en marchant, casque sur les oreilles.",

  // Ops
  "Clara Vidal":
    "Office manager, je m'occupe des locaux et des badges. C'est moi qui t'accueille le premier jour, avec ton badge et un café.",
  "Hélène Caron":
    "Comptable, je traite les notes de frais et les factures. Envoie-moi tes justificatifs avant le 25 et tout ira bien.",
  "Mehdi Amrani":
    "Administrateur systèmes, je veille sur le réseau et le VPN. Je bricole des claviers mécaniques dans mon temps libre.",
  "Léa Fontaine":
    "Chargée des opérations, je fais en sorte que l'arrivée de chaque nouveau se passe sans accroc. J'adore les listes bien cochées.",
  "Antoine Mercier":
    "Technicien support IT, je réponds aux tickets de #it-support. Un ordinateur récalcitrant ne me résiste pas longtemps.",

  // Marketing
  "Jade Morin":
    "Content manager, j'écris le blog et j'anime nos réseaux sociaux. J'ai toujours un carnet sur moi pour noter les idées d'articles.",
  "Louis Renard":
    "Growth marketer, je travaille l'acquisition et le SEO. Je teste tout, même la couleur des boutons.",
  "Zoé Barbier":
    "Product marketing manager, je prépare les lancements et les messages clés. Je fais le lien entre l'équipe Produit et nos clients.",
  "Emma Robin":
    "Chargée de communication, je raconte la vie de Nébula en interne et en externe. Je photographie chaque événement d'équipe.",
  "Nathan Blanc":
    "Growth marketer, je pilote nos campagnes payantes. Je viens du monde du jeu vidéo et j'en ai gardé le goût des tableaux de scores.",
};

/** Bio de la personne, ou `null` si elle n'en a pas (personne hors seed). */
export function bioOf(fullName: string): string | null {
  return BIOS[fullName] ?? null;
}
