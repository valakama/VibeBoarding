import Link from "next/link";
import { ArrowDown, ArrowRight, Brain, Lightbulb, Sparkles } from "lucide-react";
import { BadoLogoIcon, BadoMascot } from "./bado-icons";

const STATS = [
  { value: "12 %", label: "Jugent l'accueil réussi", source: "Gallup", positive: false },
  { value: "≈ 30 %", label: "Partent avant 90 jours", source: "Jobvite", positive: false },
  {
    value: "+82 %",
    label: "Rétention avec structure",
    source: "Brandon Hall Group",
    positive: true,
  },
  {
    value: "+70 %",
    label: "Productivité dès le départ",
    source: "Brandon Hall Group",
    positive: true,
  },
];

const STEPS = [
  {
    icon: Brain,
    title: "Connectez vos savoirs",
    description:
      "Notion, Slack, Drive : vos ressources existantes deviennent un socle vivant, sans rien réécrire.",
  },
  {
    icon: Sparkles,
    title: "L'IA cadre, les managers valident",
    description:
      "L'IA génère un brouillon de parcours à partir du CV et de vos docs ; le manager ajuste les missions et valide.",
  },
  {
    icon: Lightbulb,
    title: "Avancez en toute clarté",
    description:
      "La recrue sait exactement quoi faire dès 9h, et son manager suit l'avancement en temps réel.",
  },
];

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E6E1D8]">
      <div className="max-w-[1140px] mx-auto px-6 h-[72px] flex items-center justify-between gap-4">
        <a
          href="#"
          className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] rounded-[8px]"
        >
          <BadoLogoIcon className="w-7 h-7 shrink-0" />
          <span className="text-[17px] leading-[24px] tracking-[-0.3px] font-semibold text-[#141414]">
            VibeBoarding
          </span>
        </a>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            className="hidden sm:inline-flex items-center justify-center h-9 px-3.5 rounded-[9px] text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#57524C] hover:text-[#141414] hover:bg-[#EFECE6]/80 active:scale-[0.97] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 transition-[color,background-color,transform] duration-150 ease-out cursor-pointer"
          >
            Se connecter
          </button>

          <button
            type="button"
            className="inline-flex items-center justify-center h-9 px-4 rounded-[9px] bg-[#EC5638] text-white text-[14px] leading-[20px] tracking-[-0.01em] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(20,20,20,0.12)] hover:bg-[#DC4B2E] active:scale-[0.97] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 transition-[background-color,transform] duration-150 ease-out cursor-pointer"
          >
            Demander une démo
          </button>
        </div>
      </div>
    </header>
  );
}

export function HeroHeader() {
  return (
    <div className="max-w-[920px] flex flex-col items-center gap-6">
      <h1 className="text-[36px] leading-[42px] tracking-[-1px] md:text-[56px] md:leading-[64px] md:tracking-[-1.6px] font-bold text-[#141414]">
        Transformez chaque arrivée
        <br className="hidden md:block" /> en succès dès le jour 1.
      </h1>

      <p className="text-[17px] leading-[26px] md:text-[19px] md:leading-[30px] text-[#57524C] max-w-[760px]">
        Centralisez vos docs, laissez l&apos;IA préparer un parcours validé par les
        managers
        <br className="hidden md:block" /> et offrez à chaque arrivant un cap limpide.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
        <a
          href="#demo-apercu"
          className="group inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[10px] bg-[#EC5638] text-white text-[15px] leading-[20px] tracking-[-0.01em] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(20,20,20,0.14)] hover:bg-[#DC4B2E] active:scale-[0.97] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 transition-[background-color,transform] duration-150 ease-out"
        >
          Découvrir la démo
          <ArrowRight
            className="w-4 h-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>

        <a
          href="#comment-ca-marche"
          className="group inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-[10px] text-[#4A4640] text-[15px] leading-[20px] tracking-[-0.01em] font-medium hover:text-[#141414] hover:bg-[#EFECE6]/80 active:scale-[0.97] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 transition-[color,background-color,transform] duration-150 ease-out"
        >
          Comment ça marche
          <ArrowDown
            className="w-4 h-4 text-[#7A746B] group-hover:text-[#141414] transition-transform duration-150 ease-out group-hover:translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}

export function StatsSection() {
  return (
    <section aria-label="Chiffres clés de l'onboarding" className="py-10">
      <div className="max-w-[1140px] mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-stretch lg:divide-x divide-[#E6E1D8]">
          {STATS.map((stat) => (
            <article
              key={stat.label}
              className="py-4 px-6 flex flex-col items-center justify-center text-center gap-1.5"
            >
              <span
                className={`text-[44px] leading-[48px] tracking-[-1.2px] font-bold tabular-nums ${
                  stat.positive ? "text-[#047857]" : "text-[#DC2626]"
                }`}
              >
                {stat.value}
              </span>
              <p className="text-[15px] leading-[22px] font-medium text-[#141414]">
                {stat.label}
              </p>
              <span className="text-[13px] leading-[18px] text-[#7A746B]">
                {stat.source}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section id="comment-ca-marche" className="py-24">
      <div className="max-w-[1140px] mx-auto px-6 flex flex-col gap-14">
        <div className="max-w-[600px] flex flex-col gap-3">
          <h2 className="text-[32px] leading-[38px] tracking-[-0.8px] md:text-[42px] md:leading-[48px] md:tracking-[-1.1px] font-bold text-[#141414] text-balance">
            Comment ça marche
          </h2>
          <p className="text-[18px] leading-[28px] text-[#57524C]">
            Trois étapes simples pour passer de la signature au premier succès.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {STEPS.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="border-t border-[#E6E1D8] pt-6 flex flex-col gap-3"
            >
              <Icon
                className="w-5 h-5 text-[#EC5638]"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <h3 className="text-[20px] leading-[28px] tracking-[-0.3px] font-semibold text-[#141414]">
                {title}
              </h3>
              <p className="text-[16px] leading-[26px] text-[#57524C]">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  return (
    <section className="pt-8 pb-20">
      <div className="max-w-[1140px] mx-auto px-6">
        <div className="relative rounded-[28px] bg-[#1E2236] text-white px-8 py-12 md:px-14 md:py-16 overflow-hidden shadow-[0_24px_60px_-20px_rgba(30,34,54,0.35)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_20%,rgba(236,86,56,0.28),transparent_48%)]"
          />
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-3 max-w-[620px]">
              <h2 className="text-[30px] leading-[36px] md:text-[42px] md:leading-[48px] tracking-[-0.9px] font-extrabold text-white text-balance">
                Offrez un premier jour limpide à chaque nouvelle recrue.
              </h2>
              <p className="text-[17px] leading-[26px] text-white/75 text-pretty">
                Connexion SSO sécurisée · Comptes créés par les managers · Aucune friction
                dès le premier matin.
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <button
                  type="button"
                  className="group inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[10px] bg-[#EC5638] text-white text-[15px] leading-[20px] tracking-[-0.01em] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.28)] hover:bg-[#DC4B2E] active:scale-[0.97] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E2236] transition-[background-color,transform] duration-150 ease-out cursor-pointer"
                >
                  Demander une démo
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <div className="shrink-0">
              <BadoMascot className="w-32 h-32 md:w-36 md:h-36" showShadow={false} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-[#E6E1D8] py-8">
      <div className="max-w-[1140px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <a
          href="#"
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] rounded-[6px]"
        >
          <BadoLogoIcon className="w-5 h-5 shrink-0" />
          <span className="text-[14px] leading-[20px] font-semibold text-[#141414]">
            VibeBoarding
          </span>
        </a>

        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/confidentialite"
            className="text-[13px] leading-[20px] text-[#7A746B] hover:text-[#141414] transition-colors"
          >
            Confidentialité
          </Link>
          <Link
            href="/mentions-legales"
            className="text-[13px] leading-[20px] text-[#7A746B] hover:text-[#141414] transition-colors"
          >
            Mentions légales
          </Link>
          <span className="text-[13px] leading-[20px] text-[#7A746B]">
            © 2026 VibeBoarding
          </span>
        </div>
      </div>
    </footer>
  );
}
