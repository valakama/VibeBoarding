import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/features/landing/legal-shell";

export const metadata: Metadata = {
  title: "Mentions légales — VibeBoarding",
  description:
    "Mentions légales, informations d'édition, d'hébergement et de propriété intellectuelle de VibeBoarding.",
};

const SECTIONS = [
  {
    title: "2. Hébergement",
    body: "La plateforme VibeBoarding est hébergée sur une infrastructure cloud sécurisée conforme aux standards européens de protection des données.",
  },
  {
    title: "3. Propriété intellectuelle",
    body: "L'ensemble des contenus présents sur le site VibeBoarding (textes, interfaces, graphismes, mascotte Bado, logos et code source) est protégé par le droit de la propriété intellectuelle. Toute reproduction ou représentation non autorisée est interdite.",
  },
  {
    title: "4. Responsabilité",
    body: "VibeBoarding s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées sur le site. Toutefois, l'éditeur ne saurait être tenu responsable d'éventuelles interruptions temporaires du service ou d'inexactitudes indépendantes de sa volonté.",
  },
];

export default function MentionsLegalesPage() {
  return (
    <LegalShell
      eyebrow="Informations légales"
      title="Mentions légales"
      updatedAt="Dernière mise à jour : décembre 2026"
      activePage="mentions-legales"
    >
      <section className="flex flex-col gap-3">
        <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-[#141414]">
          1. Éditeur du site
        </h2>
        <p className="text-[16px] leading-[26px] text-[#57524C]">
          Le site et la plateforme{" "}
          <strong className="font-semibold text-[#141414]">VibeBoarding</strong> sont
          édités par l&apos;équipe projet VibeBoarding dans le cadre du développement de
          la plateforme d&apos;onboarding personnalisé.
        </p>
        <p className="text-[16px] leading-[26px] text-[#57524C]">
          Contact :{" "}
          <a
            href="mailto:contact@vibeboarding.fr"
            className="text-[#EC5638] hover:underline font-medium"
          >
            contact@vibeboarding.fr
          </a>
        </p>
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
          5. Données personnelles
        </h2>
        <p className="text-[16px] leading-[26px] text-[#57524C]">
          Pour en savoir plus sur la gestion de vos données personnelles et vos droits,
          consultez notre{" "}
          <Link
            href="/confidentialite"
            className="text-[#EC5638] hover:underline font-medium"
          >
            Politique de confidentialité
          </Link>
          .
        </p>
      </section>
    </LegalShell>
  );
}
