// Connexion SSO Google (#31) : configuration lue dans l'environnement et
// messages des refus que Better Auth renvoie sur /connexion (?error=<code>).

export type GoogleCredentials = { clientId: string; clientSecret: string };

type GoogleEnv = Record<string, string | undefined>;

/** Clés du client OAuth Google, ou `null` si l'une manque : Google reste alors désactivé. */
export function googleCredentials(env: GoogleEnv): GoogleCredentials | null {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

/** `socialProviders` de Better Auth : Google seulement s'il est configuré, sans inscription libre. */
export function socialProviders(env: GoogleEnv) {
  const credentials = googleCredentials(env);
  return credentials ? { google: { ...credentials, disableSignUp: true } } : {};
}

/**
 * Le compte Google se rattache au compte pré-créé de même e-mail. Un compte créé
 * par un manager n'a pas d'e-mail vérifié : on l'accepte, mais Google n'est pas
 * « de confiance », donc le rattachement exige une adresse vérifiée par Google.
 */
export const accountLinking: { enabled?: boolean; requireLocalEmailVerified: boolean } = {
  requireLocalEmailVerified: false,
};

const NO_SIGN_UP =
  "Aucun compte Viboarding n'existe pour cette adresse Google. Pas d'inscription libre : ton compte est créé par ton manager ou par la direction.";
const NOT_LINKED =
  "Impossible de rattacher ce compte Google à ton compte Viboarding : Google n'a pas confirmé cette adresse. Préviens ton manager.";
const GENERIC = "La connexion avec Google a échoué. Réessaie, ou préviens ton manager si ça continue.";

const MESSAGES: Record<string, string> = {
  signup_disabled: NO_SIGN_UP,
  account_not_linked: NOT_LINKED,
  unable_to_link_account: NOT_LINKED,
  email_not_verified: NOT_LINKED,
};

/** Message à afficher pour le code d'erreur reçu, ou `null` s'il n'y en a pas. */
export function ssoErrorMessage(code: string | undefined): string | null {
  if (!code) return null;
  return MESSAGES[code] ?? GENERIC;
}
