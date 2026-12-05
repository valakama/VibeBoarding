import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { ReactNode } from "react";

// Les clients e-mail ignorent les variables CSS : couleurs de la palette « corail » (globals.css) en dur.
const COLORS = {
  page: "#e9e8e2",
  card: "#ffffff",
  header: "#fbddd4",
  text: "#16161d",
  muted: "#5e5e6b",
  primary: "#7a2e5a",
  onPrimary: "#ffffff",
};
const FONT = "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif";
const TITLE_FONT = "Unbounded, 'Plus Jakarta Sans', system-ui, sans-serif";

export type BadoPose = "logo" | "accueil" | "bravo" | "encouragement";

/** PNG de Bado (Gmail et Outlook n'affichent pas le SVG), par URL absolue `APP_URL/bado/email/…`. */
export function badoUrl(pose: BadoPose): string {
  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  return `${appUrl}/bado/email/bado-${pose}.png`;
}

export type EmailLayoutProps = {
  heading: string;
  /** Texte d'aperçu affiché par la boîte de réception à côté de l'objet. */
  preview?: string;
  /** Illustration de Bado au-dessus du contenu. */
  bado?: Exclude<BadoPose, "logo">;
  children: ReactNode;
};

/** Gabarit commun de tous les e-mails : en-tête avec Bado, titre, contenu, pied de page. */
export function EmailLayout({ heading, preview, bado, children }: EmailLayoutProps) {
  return (
    <Html lang="fr">
      <Head />
      {preview ? <Preview>{preview}</Preview> : null}
      <Body style={{ margin: 0, padding: "32px 16px", background: COLORS.page, fontFamily: FONT }}>
        <Container style={{ maxWidth: 576, background: COLORS.card, borderRadius: 24, overflow: "hidden" }}>
          <Section style={{ background: COLORS.header, padding: "28px 36px" }}>
            <Img src={badoUrl("logo")} width={32} height={45} alt="Bado, la mascotte de VibeBoarding" />
            <Heading
              as="h1"
              style={{ margin: "20px 0 0", fontFamily: TITLE_FONT, fontSize: 28, lineHeight: 1.15, color: COLORS.text }}
            >
              {heading}
            </Heading>
          </Section>
          <Section style={{ padding: "28px 36px", color: COLORS.text, fontSize: 15, lineHeight: 1.6 }}>
            {bado ? <Img src={badoUrl(bado)} width={160} height={160} alt="" style={{ margin: "0 auto 8px" }} /> : null}
            {children}
          </Section>
          <Section style={{ padding: "20px 36px", borderTop: `1px solid ${COLORS.page}` }}>
            <Text style={{ margin: 0, fontSize: 12, color: COLORS.muted }}>
              VibeBoarding pour Nébula · Cet e-mail t&apos;est envoyé dans le cadre de ton intégration.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

/** Bouton d'action principal, aux couleurs de la palette. */
export function EmailButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button
      href={href}
      style={{
        display: "inline-block",
        padding: "16px 28px",
        borderRadius: 999,
        background: COLORS.primary,
        color: COLORS.onPrimary,
        fontWeight: 700,
        textDecoration: "none",
      }}
    >
      {children}
    </Button>
  );
}
