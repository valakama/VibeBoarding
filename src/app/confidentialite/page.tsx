import type { Metadata } from "next";
import { LegalShell } from "@/features/landing/legal-shell";

export const metadata: Metadata = {
  title: "Politique de confidentialité — VibeBoarding",
  description:
    "Informations sur la collecte, le traitement et la protection des données personnelles sur VibeBoarding.",
};

const COLLECTED_DATA = [
  "Informations d'identité professionnelle (nom, prénom, e-mail professionnel, poste, équipe et rattachement managérial).",
  "CV et informations de profil fournis pour préremplir le profil de l'onboardé et personnaliser son parcours.",
  "Données de suivi des missions, commentaires et événements synchronisés avec le calendrier professionnel.",
  "Extraits des sources internes explicitement sélectionnées par l'administrateur (Notion, Slack, Google Drive).",
];

const SECTIONS = [
  {
    title: "2. Finalité et base légale",
    body: "Les données sont utilisées exclusivement pour générer le parcours d'onboarding, faciliter la mise en relation avec le buddy et les référents, et permettre aux managers et à la direction de suivre l'avancement des intégrations. Les retours d'onboardés affichés à la direction sont agrégés et anonymisés.",
  },
  {
    title: "3. Sécurité et cloisonnement des accès",
    body: "L'accès à la plateforme s'effectue uniquement sur invitation via SSO (Google, Microsoft). Les managers n'ont accès qu'aux données de leurs propres onboardés, et l'administrateur choisit précisément les espaces et documents accessibles lors de la génération des parcours afin d'éviter toute exposition de données confidentielles.",
  },
  {
    title: "4. Durée de conservation",
    body: "Les données sont conservées pendant la durée strictement nécessaire à l'accompagnement de l'intégration et au suivi interne défini par l'entreprise cliente, puis supprimées ou anonymisées.",
  },
];

export default function ConfidentialitePage() {
  return (
    <LegalShell
      eyebrow="Protection des données"
      title="Politique de confidentialité"
      updatedAt="Dernière mise à jour : décembre 2026"
      activePage="confidentialite"
    >
      <section className="flex flex-col gap-3">
        <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-[#141414]">
          1. Données collectées
        </h2>
        <p className="text-[16px] leading-[26px] text-[#57524C]">
          Dans le cadre de l&apos;utilisation de VibeBoarding, nous traitons uniquement
          les informations nécessaires à la création et au suivi des parcours
          d&apos;intégration :
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-2 text-[16px] leading-[26px] text-[#57524C]">
          {COLLECTED_DATA.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {SECTIONS.map((section) => (
        <section
          key={section.title}
          className="flex flex-col gap-3 border-t border-[#E6E1D8] pt-8"
        >
          <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-[#141414]">
            {section.title}
          </h2>
          <p className="text-[16px] leading-[26px] text-[#57524C]">{section.body}</p>
        </section>
      ))}

      <section className="flex flex-col gap-3 border-t border-[#E6E1D8] pt-8">
        <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-[#141414]">
          5. Vos droits (RGPD)
        </h2>
        <p className="text-[16px] leading-[26px] text-[#57524C]">
          Conformément au Règlement Général sur la Protection des Données (RGPD), vous
          disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement et de
          limitation du traitement de vos données personnelles. Pour exercer ces droits,
          contactez l&apos;équipe VibeBoarding à l&apos;adresse{" "}
          <a
            href="mailto:privacy@vibeboarding.fr"
            className="text-[#EC5638] hover:underline font-medium"
          >
            privacy@vibeboarding.fr
          </a>
          .
        </p>
      </section>
    </LegalShell>
  );
}
