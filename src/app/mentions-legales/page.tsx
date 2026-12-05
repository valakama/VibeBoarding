import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Mentions légales — VibeBoarding",
  description:
    "Mentions légales, informations d'édition, d'hébergement et de propriété intellectuelle de VibeBoarding.",
};

function BadoLogoIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="27.5 38 145 145"
      role="img"
      aria-label="VibeBoarding"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M56 174 Q52 120 54 74 Q55 44 82 42 L118 42 Q145 44 146 74 Q148 120 144 174 Q133.0 184 122.0 174 Q111.0 184 100.0 174 Q89.0 184 78.0 174 Q67.0 184 56.0 174 Z M90 54 H110 A4 4 0 0 1 110 62 H90 A4 4 0 0 1 90 54 Z"
        fill="#EC5638"
        fillRule="evenodd"
      />
      <circle cx="84" cy="104" r="12" fill="#FFFFFF" />
      <circle cx="85" cy="105" r="6.5" fill="#141414" />
      <circle cx="116" cy="104" r="12" fill="#FFFFFF" />
      <circle cx="117" cy="105" r="6.5" fill="#141414" />
      <path
        d="M93 124 Q100 131 107 124"
        fill="none"
        stroke="#141414"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function MentionsLegalesPage() {
  return (
    <div
      style={{
        fontFamily:
          "var(--font-geist-sans), system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
      className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#141414] antialiased selection:bg-[#F2D9D1] selection:text-[#141414]"
    >
      <header className="sticky top-0 z-50 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E6E1D8]">
        <div className="max-w-[1140px] mx-auto px-6 h-[72px] flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] rounded-[8px]"
          >
            <BadoLogoIcon className="w-7 h-7 shrink-0" />
            <span className="text-[17px] leading-[24px] tracking-[-0.3px] font-semibold text-[#141414]">
              VibeBoarding
            </span>
          </Link>

          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[9px] text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#57524C] hover:text-[#141414] hover:bg-[#EFECE6]/80 active:scale-[0.97] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 transition-[color,background-color,transform] duration-150 ease-out"
          >
            <ArrowLeft
              className="w-4 h-4 transition-transform duration-150 ease-out group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Retour à l&apos;accueil
          </Link>
        </div>
      </header>

      <main className="flex-1 py-20">
        <article className="max-w-[740px] mx-auto px-6 flex flex-col gap-10">
          <div className="flex flex-col gap-3 border-b border-[#E6E1D8] pb-8">
            <span className="font-mono text-[12px] leading-[16px] tracking-wider uppercase font-medium text-[#EC5638]">
              Informations légales
            </span>
            <h1 className="text-[32px] leading-[38px] md:text-[40px] md:leading-[46px] tracking-[-0.9px] font-bold text-[#141414]">
              Mentions légales
            </h1>
            <p className="text-[14px] leading-[20px] text-[#7A746B]">
              Dernière mise à jour : décembre 2026
            </p>
          </div>

          <section className="flex flex-col gap-3">
            <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-[#141414]">
              1. Éditeur du site
            </h2>
            <p className="text-[16px] leading-[26px] text-[#57524C]">
              Le site et la plateforme{" "}
              <strong className="font-semibold text-[#141414]">VibeBoarding</strong> sont
              édités par l&apos;équipe projet VibeBoarding dans le cadre du développement
              de la plateforme d&apos;onboarding personnalisé.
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

          <section className="flex flex-col gap-3 border-t border-[#E6E1D8] pt-8">
            <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-[#141414]">
              2. Hébergement
            </h2>
            <p className="text-[16px] leading-[26px] text-[#57524C]">
              La plateforme VibeBoarding est hébergée sur une infrastructure cloud
              sécurisée conforme aux standards européens de protection des données.
            </p>
          </section>

          <section className="flex flex-col gap-3 border-t border-[#E6E1D8] pt-8">
            <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-[#141414]">
              3. Propriété intellectuelle
            </h2>
            <p className="text-[16px] leading-[26px] text-[#57524C]">
              L&apos;ensemble des contenus présents sur le site VibeBoarding (textes,
              interfaces, graphismes, mascotte Bado, logos et code source) est protégé par
              le droit de la propriété intellectuelle. Toute reproduction ou représentation
              non autorisée est interdite.
            </p>
          </section>

          <section className="flex flex-col gap-3 border-t border-[#E6E1D8] pt-8">
            <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-[#141414]">
              4. Responsabilité
            </h2>
            <p className="text-[16px] leading-[26px] text-[#57524C]">
              VibeBoarding s&apos;efforce d&apos;assurer l&apos;exactitude et la mise à jour
              des informations diffusées sur le site. Toutefois, l&apos;éditeur ne saurait
              être tenu responsable d&apos;éventuelles interruptions temporaires du service
              ou d&apos;inexactitudes indépendantes de sa volonté.
            </p>
          </section>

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
        </article>
      </main>

      <footer className="border-t border-[#E6E1D8] py-8">
        <div className="max-w-[1140px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] rounded-[6px]"
          >
            <BadoLogoIcon className="w-5 h-5 shrink-0" />
            <span className="text-[14px] leading-[20px] font-semibold text-[#141414]">
              VibeBoarding
            </span>
          </Link>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/confidentialite"
              className="text-[13px] leading-[20px] text-[#7A746B] hover:text-[#141414] transition-colors"
            >
              Confidentialité
            </Link>
            <Link
              href="/mentions-legales"
              className="text-[13px] leading-[20px] text-[#141414] font-medium"
            >
              Mentions légales
            </Link>
            <span className="text-[13px] leading-[20px] text-[#7A746B]">
              © 2026 VibeBoarding
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
