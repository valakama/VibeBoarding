const KNOWN_AVATAR_SLUGS = new Set([
  "adrien-fabre",
  "alexandre-roy",
  "amina-diallo",
  "antoine-mercier",
  "bastien-henry",
  "chloe-dubois",
  "claire-petit",
  "clara-vidal",
  "elodie-garnier",
  "elsa-brun",
  "emma-robin",
  "helene-caron",
  "hugo-martin",
  "ines-lambert",
  "jade-morin",
  "jeanne-morel",
  "julien-bernard",
  "karim-haddad",
  "laura-nguyen",
  "lea-fontaine",
  "louis-renard",
  "lucas-moreau",
  "lucie-perrin",
  "manon-chevalier",
  "marc-leroy",
  "mathilde-colin",
  "mehdi-amrani",
  "michel-durand",
  "nathan-blanc",
  "nina-rousseau",
  "paul-lefevre",
  "pauline-garcia",
  "quentin-dupuis",
  "romain-faure",
  "sarah-benali",
  "sofia-martins",
  "sophie-marchand",
  "theo-gauthier",
  "thomas-girard",
  "victor-lemaire",
  "yanis-roux",
  "zoe-barbier",
]);

/** « Élodie Garnier » → « elodie-garnier ». */
export function avatarSlugFor(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Chemin local `/avatars/<prenom-nom>.jpg` si la photo existe, sinon `null`. */
export function avatarPhotoFor(name: string): string | null {
  const slug = avatarSlugFor(name);
  if (!slug || !KNOWN_AVATAR_SLUGS.has(slug)) return null;
  return `/avatars/${slug}.jpg`;
}
