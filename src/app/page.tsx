"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Bell,
  BookOpen,
  Brain,
  Calendar,
  Check,
  ChevronDown,
  House,
  Lightbulb,
  ListChecks,
  Network,
  Play,
  Route,
  Sparkles,
  Square,
  SquareCheck,
  X,
} from "lucide-react";

type MissionFilter = "toutes" | "personnelles" | "equipe";

interface MockMission {
  id: string;
  title: string;
  subtitle: string;
  category: "personnelles" | "equipe";
  defaultDone: boolean;
  late?: boolean;
}

const INITIAL_MISSIONS: MockMission[] = [
  {
    id: "m1",
    title: "Découvrir l'équipe et les rituels",
    subtitle: "Équipe Produit · Buddy : Claire",
    category: "equipe",
    defaultDone: true,
  },
  {
    id: "m2",
    title: "Configurer ton environnement de développement",
    subtitle: "Personnel · Notion · Setup poste dev",
    category: "personnelles",
    defaultDone: true,
  },
  {
    id: "m3",
    title: "Lire la charte d'architecture front-end",
    subtitle: "Personnel · Échéance lun. 7 déc. · Notion",
    category: "personnelles",
    defaultDone: false,
  },
  {
    id: "m4",
    title: "Compléter ton dossier RH et ta mutuelle",
    subtitle: "Personnel · Prévue le 4 déc. · Drive",
    category: "personnelles",
    defaultDone: false,
    late: true,
  },
];

const FAQ_ITEMS = [
  {
    id: "faq-1",
    question: "Comment est généré le parcours d'un nouvel arrivant ?",
    answer:
      "Le profil est prérempli à partir du CV, puis croisé avec le contexte de l'entreprise et les sources connectées (Notion, Slack, Drive) pour générer un brouillon de parcours structuré en étapes et missions.",
  },
  {
    id: "faq-2",
    question: "Les managers gardent-ils la main sur les missions ?",
    answer:
      "Oui. Le manager relit le brouillon généré par l'IA, ajoute ou modifie les missions et le valide avant que l'onboardé y accède. Il peut aussi ajuster le parcours à tout moment.",
  },
  {
    id: "faq-3",
    question: "Comment sont protégés nos documents confidentiels ?",
    answer:
      "L'administrateur choisit précisément les espaces Notion, canaux Slack publics et dossiers Drive que l'IA peut lire. Aucune source sensible n'est exposée.",
  },
  {
    id: "faq-4",
    question: "Comment se connectent les nouveaux arrivants ?",
    answer:
      "Il n'y a pas d'inscription libre : le compte est créé par le manager ou le CEO, qui envoie une invitation. La connexion se fait ensuite simplement via SSO (Google ou Microsoft).",
  },
  {
    id: "faq-5",
    question: "À quoi servent le buddy principal et les référents ?",
    answer:
      "Chaque mission indique la bonne personne à solliciter (référent issu de l'organigramme), et un buddy principal accompagne l'onboardé pour toutes les questions du quotidien.",
  },
  {
    id: "faq-6",
    question: "Quels outils sont compatibles dès le départ ?",
    answer:
      "VibeBoarding se connecte à Google SSO, Microsoft SSO, Notion, Slack, Google Drive, ainsi qu'à Google Calendar et Outlook pour synchroniser les événements d'onboarding.",
  },
];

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

function BadoMascot({
  className = "w-14 h-14",
  mode = "idle",
  showShadow = true,
}: {
  className?: string;
  mode?: "idle" | "active";
  showShadow?: boolean;
}) {
  return (
    <svg
      className={`bado-svg ${mode === "active" ? "bado-active" : "bado-idle"} ${className}`}
      viewBox="0 0 200 200"
      role="img"
      aria-label="Bado, mascotte de VibeBoarding"
      xmlns="http://www.w3.org/2000/svg"
    >
      <style>{`
        .bado-svg .bado-root,
        .bado-svg .bado-eye,
        .bado-svg .bado-pupil,
        .bado-svg .bado-shadow {
          transform-box: fill-box;
        }
        .bado-svg .bado-root {
          transform-origin: 50% 100%;
        }
        .bado-svg .bado-eye {
          transform-origin: 50% 50%;
          animation: bado-blink 4.6s infinite;
        }
        .bado-svg .bado-shadow {
          transform-origin: 50% 50%;
        }
        .bado-svg.bado-idle .bado-root {
          animation: bado-sway 4.2s infinite cubic-bezier(0.3, 0.7, 0.4, 1);
        }
        .bado-svg.bado-idle .bado-shadow {
          animation: bado-shadow-pulse 4.2s infinite ease-in-out;
        }
        .group:hover .bado-svg.bado-idle .bado-root {
          animation: bado-jelly 0.65s ease-out;
        }
        .bado-svg.bado-active .bado-root {
          animation: bado-jelly 0.6s ease-out, bado-breathe 3.6s 0.6s infinite ease-in-out;
        }
        @keyframes bado-blink {
          0%, 90%, 100% { transform: scaleY(1); }
          93% { transform: scaleY(0.08); }
        }
        @keyframes bado-sway {
          0%, 100% { transform: none; }
          18% { transform: translateY(-6px) scale(0.95, 1.06); }
          32% { transform: translateY(0) scale(1.08, 0.92); }
          44% { transform: none; }
          60% { transform: rotate(-5deg); }
          74% { transform: rotate(4deg); }
          86% { transform: rotate(-2deg); }
        }
        @keyframes bado-shadow-pulse {
          0%, 100% { transform: scaleX(1); opacity: 0.08; }
          18% { transform: scaleX(0.84); opacity: 0.05; }
          32% { transform: scaleX(1.08); opacity: 0.1; }
        }
        @keyframes bado-jelly {
          0% { transform: scale(1.15, 0.85); }
          30% { transform: translateY(-8px) scale(0.92, 1.08); }
          55% { transform: scale(1.04, 0.97); }
          100% { transform: none; }
        }
        @keyframes bado-breathe {
          0%, 100% { transform: none; }
          50% { transform: scale(1.04, 0.96); }
        }
        @media (prefers-reduced-motion: reduce) {
          .bado-svg * { animation: none !important; }
        }
      `}</style>
      {showShadow && (
        <ellipse
          className="bado-shadow"
          cx="100"
          cy="186"
          rx="46"
          ry="5"
          fill="#141414"
          opacity="0.08"
        />
      )}
      <g className="bado-root">
        <path
          d="M56 174 Q52 120 54 74 Q55 44 82 42 L118 42 Q145 44 146 74 Q148 120 144 174 Q133.0 184 122.0 174 Q111.0 184 100.0 174 Q89.0 184 78.0 174 Q67.0 184 56.0 174 Z M90 54 H110 A4 4 0 0 1 110 62 H90 A4 4 0 0 1 90 54 Z"
          fill="#EC5638"
          fillRule="evenodd"
        />
        <g className="bado-eye">
          <circle cx="84" cy="104" r="12" fill="#FFFFFF" />
          <g className="bado-pupil">
            <circle cx="85" cy="105" r="6.5" fill="#141414" />
          </g>
        </g>
        <g className="bado-eye">
          <circle cx="116" cy="104" r="12" fill="#FFFFFF" />
          <g className="bado-pupil">
            <circle cx="117" cy="105" r="6.5" fill="#141414" />
          </g>
        </g>
        <path
          d="M93 124 Q100 131 107 124"
          fill="none"
          stroke="#141414"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export default function Home() {
  const [missionFilter, setMissionFilter] = useState<MissionFilter>("toutes");
  const [doneIds, setDoneIds] = useState<string[]>(
    INITIAL_MISSIONS.filter((m) => m.defaultDone).map((m) => m.id)
  );
  const [faqOpen, setFaqOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleMission = (id: string) => {
    setDoneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const completedCount = doneIds.length;
  const totalMissions = INITIAL_MISSIONS.length;
  const progressPct = Math.round((completedCount / totalMissions) * 100);

  const filteredMissions = INITIAL_MISSIONS.filter((mission) => {
    if (missionFilter === "toutes") return true;
    return mission.category === missionFilter;
  });

  return (
    <div
      style={{
        fontFamily:
          "var(--font-geist-sans), system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
      className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#141414] antialiased selection:bg-[#F2D9D1] selection:text-[#141414]"
    >
      {/* 1. Minimal Sticky Navbar */}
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

      <main className="flex-1">
        {/* 2. Clean Editorial Hero */}
        <section className="pt-20 pb-20 lg:pt-24 lg:pb-24">
          <div className="max-w-[1140px] mx-auto px-6 flex flex-col items-center text-center gap-12">
            <div className="max-w-[920px] flex flex-col items-center gap-6">
              <h1 className="text-[36px] leading-[42px] tracking-[-1px] md:text-[56px] md:leading-[64px] md:tracking-[-1.6px] font-bold text-[#141414]">
                Transformez chaque arrivée
                <br className="hidden md:block" /> en succès dès le jour 1.
              </h1>

              <p className="text-[17px] leading-[26px] md:text-[19px] md:leading-[30px] text-[#57524C] max-w-[760px]">
                Centralisez vos docs, laissez l&apos;IA préparer un parcours validé par les
                managers
                <br className="hidden md:block" /> et offrez à chaque arrivant un cap
                limpide.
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

            {/* Clean Dashboard Preview with Peeking Bado + Speech Bubble */}
            <div id="demo-apercu" className="relative w-full mt-6 scroll-mt-24">
              {/* Peeking Bado + Speech Bubble on top-right edge */}
              <div
                aria-hidden="true"
                className="hidden md:flex items-end gap-2.5 pointer-events-none absolute -top-[54px] right-7 z-20"
              >
                <div className="relative mb-5 bg-white border border-[#E2DDD4] rounded-full px-3.5 py-1.5 shadow-[0_6px_18px_-6px_rgba(20,20,20,0.12)]">
                  <span className="text-[12px] leading-[16px] font-medium text-[#141414] whitespace-nowrap">
                    La bonne vibe dès le jour 1.
                  </span>
                  <span className="absolute -right-1.5 bottom-2.5 w-2.5 h-2.5 bg-white border-r border-b border-[#E2DDD4] -rotate-45" />
                </div>
                <BadoMascot className="w-16 h-16 shrink-0" showShadow={false} />
              </div>

              <div className="w-full text-left bg-white border border-[#E2DDD4] rounded-[16px] shadow-[0_20px_56px_-24px_rgba(20,20,20,0.18)] overflow-hidden">
                {/* Window Chrome */}
                <div className="px-5 py-3 bg-[#FAF8F5] border-b border-[#E6E1D8] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E5C5BC]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E6DFD3]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D6D0C5]" />
                    <span className="ml-3 font-mono text-[12px] leading-[16px] text-[#7A746B]">
                      app.vibeboarding.fr/mon-parcours
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-medium text-[#57524C]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#047857]" />
                    Vue Onboardé
                  </span>
                </div>

              {/* Embedded Dashboard Content */}
              <div className="bg-white grid grid-cols-1 lg:grid-cols-[200px_1fr]">
                {/* High-Contrast Sidebar (#1E2236) */}
                <aside className="bg-[#1E2236] text-white border-b lg:border-b-0 lg:border-r border-[#2B304A] p-4 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 px-2">
                      <BadoLogoIcon className="w-5 h-5 shrink-0" />
                      <span className="text-[13px] leading-[18px] font-semibold text-white">
                        vibeboarding
                      </span>
                    </div>

                    <nav
                      aria-label="Aperçu navigation dashboard"
                      className="flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between px-2.5 py-2 rounded-[8px] bg-white/10 text-white">
                        <span className="flex items-center gap-2">
                          <House className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span className="text-[12px] leading-[16px] font-medium">
                            Accueil
                          </span>
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#EC5638]" />
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] text-[#B8C0D0]">
                        <Route className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="text-[12px] leading-[16px] font-medium">
                          Mon parcours
                        </span>
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] text-[#B8C0D0]">
                        <ListChecks className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="text-[12px] leading-[16px] font-medium">
                          Missions
                        </span>
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] text-[#B8C0D0]">
                        <Network className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="text-[12px] leading-[16px] font-medium">
                          Organigramme
                        </span>
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] text-[#B8C0D0]">
                        <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="text-[12px] leading-[16px] font-medium">
                          Wiki interne
                        </span>
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] text-[#B8C0D0]">
                        <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="text-[12px] leading-[16px] font-medium">
                          Agenda
                        </span>
                      </div>
                    </nav>
                  </div>

                  <div className="bg-white/6 border border-white/10 rounded-[10px] p-2.5 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#EC5638] text-white flex items-center justify-center text-[11px] font-semibold shrink-0">
                      MD
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[12px] leading-[16px] font-medium text-white truncate">
                        Michel Durand
                      </span>
                      <span className="text-[11px] leading-[15px] text-[#94A3B8] truncate">
                        Onboardé · Produit
                      </span>
                    </div>
                  </div>
                </aside>

                {/* Embedded Main Dashboard */}
                <div className="p-6 flex flex-col gap-5 min-w-0 bg-white">
                  {/* Greeting Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[12px] leading-[16px] text-[#7A746B]">
                        Jour 4 de ton intégration chez Nébula
                      </span>
                      <span className="text-[22px] leading-[30px] tracking-[-0.3px] font-semibold text-[#141414]">
                        Bonjour Michel
                      </span>
                      <span className="text-[13px] leading-[20px] text-[#6E6860]">
                        Développeur front-end · Équipe Produit · Manager : Claire Petit
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#E6E1D8] bg-[#FAF8F5] text-[#141414] text-[12px] leading-[16px] font-medium">
                        <Play className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                        Visite guidée
                      </span>
                      <span className="w-8 h-8 rounded-[8px] border border-[#E6E1D8] bg-[#FAF8F5] text-[#141414] inline-flex items-center justify-center">
                        <Bell className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>

                  {/* Ton parcours d'intégration */}
                  <div className="bg-[#FAF8F5] border border-[#E6E1D8] rounded-[12px] p-4 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-4 items-center">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[11px] leading-[16px] tracking-wider font-medium uppercase text-[#7A746B]">
                        Parcours d&apos;intégration
                      </span>
                      <span className="text-[36px] leading-[42px] tracking-[-0.8px] font-bold text-[#141414] tabular-nums">
                        {progressPct} %
                      </span>
                      <span className="text-[12px] leading-[18px] text-[#6E6860]">
                        {completedCount} mission{completedCount > 1 ? "s" : ""} terminée
                        {completedCount > 1 ? "s" : ""} sur {totalMissions}
                      </span>
                      <div className="w-full h-1.5 rounded-full bg-[#E6E1D8] overflow-hidden mt-1">
                        <div
                          className="h-full rounded-full bg-[#EC5638] transition-all duration-300 ease-out"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 items-stretch">
                      <div className="bg-white border border-[#E6E1D8] rounded-[10px] p-3 flex flex-col justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <span className="w-5 h-5 rounded-full bg-[#141414] text-white inline-flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
                          </span>
                          <span className="text-[11px] leading-[16px] text-[#7A746B]">
                            Avant l&apos;arrivée
                          </span>
                          <span className="text-[12px] leading-[16px] font-medium text-[#141414]">
                            Préparer ton arrivée
                          </span>
                        </div>
                        <span className="text-[11px] leading-[16px] font-medium text-[#047857]">
                          Terminé
                        </span>
                      </div>

                      <div className="bg-[#EC5638] rounded-[10px] p-3 flex flex-col justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <span className="w-5 h-5 rounded-full bg-white text-[#EC5638] text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                            2
                          </span>
                          <span className="text-[11px] leading-[16px] text-white/85">
                            Semaine 1
                          </span>
                          <span className="text-[12px] leading-[16px] font-medium text-white">
                            Découvrir Nébula
                          </span>
                        </div>
                        <span className="text-[11px] leading-[16px] font-medium text-white tabular-nums">
                          En cours · {completedCount} / 4
                        </span>
                      </div>

                      <div className="bg-white border border-[#E6E1D8] rounded-[10px] p-3 flex flex-col justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <span className="w-5 h-5 rounded-full bg-[#F2EFE9] text-[#6E6860] text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
                            3
                          </span>
                          <span className="text-[11px] leading-[16px] text-[#7A746B]">
                            Semaines 2 à 3
                          </span>
                          <span className="text-[12px] leading-[16px] font-medium text-[#141414]">
                            Première contribution
                          </span>
                        </div>
                        <span className="text-[11px] leading-[16px] text-[#7A746B]">
                          À venir
                        </span>
                      </div>

                      <div className="bg-white border border-[#E6E1D8] rounded-[10px] p-3 flex flex-col justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <span className="w-5 h-5 rounded-full bg-[#F2EFE9] text-[#6E6860] text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
                            4
                          </span>
                          <span className="text-[11px] leading-[16px] text-[#7A746B]">
                            Mois 2
                          </span>
                          <span className="text-[12px] leading-[16px] font-medium text-[#141414]">
                            Autonomie
                          </span>
                        </div>
                        <span className="text-[11px] leading-[16px] text-[#7A746B]">
                          À venir
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tes missions + Agenda */}
                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_270px] gap-4 items-start">
                    {/* Tes missions */}
                    <div className="bg-white border border-[#E6E1D8] rounded-[12px] p-4 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[15px] leading-[22px] font-semibold text-[#141414]">
                          Tes missions
                        </span>
                        <div className="inline-flex items-center gap-1 bg-[#FAF8F5] border border-[#E6E1D8] p-0.5 rounded-[8px]">
                          {(
                            [
                              { id: "toutes", label: "Toutes" },
                              { id: "personnelles", label: "Personnelles" },
                              { id: "equipe", label: "Équipe" },
                            ] as const
                          ).map((tab) => {
                            const active = missionFilter === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setMissionFilter(tab.id)}
                                className={`px-2.5 py-1 rounded-[6px] text-[12px] leading-[16px] font-medium transition-colors cursor-pointer ${
                                  active
                                    ? "bg-[#141414] text-white"
                                    : "text-[#6E6860] hover:text-[#141414]"
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="divide-y divide-[#EFECE6]">
                        {filteredMissions.map((mission) => {
                          const isDone = doneIds.includes(mission.id);
                          return (
                            <button
                              key={mission.id}
                              type="button"
                              onClick={() => toggleMission(mission.id)}
                              className="w-full py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-left hover:bg-[#FAF8F5] -mx-1 px-1 rounded-[6px] transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {isDone ? (
                                  <SquareCheck
                                    className="w-[17px] h-[17px] text-[#EC5638] shrink-0"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Square
                                    className="w-[17px] h-[17px] text-[#9A9389] shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                                <div className="flex flex-col min-w-0">
                                  <span
                                    className={`text-[13px] leading-[18px] font-medium truncate ${
                                      isDone
                                        ? "text-[#7A746B] line-through"
                                        : "text-[#141414]"
                                    }`}
                                  >
                                    {mission.title}
                                  </span>
                                  <span className="text-[12px] leading-[16px] text-[#7A746B]">
                                    {mission.subtitle}
                                  </span>
                                </div>
                              </div>

                              <span
                                className={`text-[11px] leading-[16px] font-medium shrink-0 ${
                                  isDone
                                    ? "text-[#047857]"
                                    : mission.late
                                    ? "text-[#B45309]"
                                    : "text-[#6E6860]"
                                }`}
                              >
                                {isDone
                                  ? "Terminée"
                                  : mission.late
                                  ? "En retard"
                                  : "En cours"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Agenda */}
                    <div className="bg-white border border-[#E6E1D8] rounded-[12px] p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[15px] leading-[22px] font-semibold text-[#141414]">
                          Agenda
                        </span>
                        <span className="text-[11px] leading-[16px] text-[#7A746B]">
                          Google Calendar
                        </span>
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-9 py-1 rounded-[6px] bg-[#FAF8F5] border border-[#E6E1D8] text-[#141414] flex flex-col items-center shrink-0">
                            <span className="text-[10px] leading-[12px] font-medium uppercase text-[#7A746B]">
                              LUN.
                            </span>
                            <span className="text-[13px] leading-[16px] font-semibold tabular-nums">
                              7
                            </span>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[13px] leading-[18px] font-medium text-[#141414] truncate">
                              Point d&apos;équipe Produit
                            </span>
                            <span className="text-[12px] leading-[16px] text-[#7A746B] tabular-nums">
                              09:30 - 10:00 · Meet
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <div className="w-9 py-1 rounded-[6px] bg-[#FAF8F5] border border-[#E6E1D8] text-[#141414] flex flex-col items-center shrink-0">
                            <span className="text-[10px] leading-[12px] font-medium uppercase text-[#7A746B]">
                              MAR.
                            </span>
                            <span className="text-[13px] leading-[16px] font-semibold tabular-nums">
                              8
                            </span>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[13px] leading-[18px] font-medium text-[#141414] truncate">
                              Formation sécurité
                            </span>
                            <span className="text-[12px] leading-[16px] text-[#7A746B] tabular-nums">
                              14:00 - 15:00 · Orion
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <div className="w-9 py-1 rounded-[6px] bg-[#FAF8F5] border border-[#E6E1D8] text-[#141414] flex flex-col items-center shrink-0">
                            <span className="text-[10px] leading-[12px] font-medium uppercase text-[#7A746B]">
                              JEU.
                            </span>
                            <span className="text-[13px] leading-[16px] font-semibold tabular-nums">
                              10
                            </span>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[13px] leading-[18px] font-medium text-[#141414] truncate">
                              1:1 avec Claire
                            </span>
                            <span className="text-[12px] leading-[16px] text-[#7A746B] tabular-nums">
                              11:00 - 11:30 · Bureau
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Minimal Stats Strip — Red & Green, centered with vertical dividers */}
        <section aria-label="Chiffres clés de l'onboarding" className="py-10">
          <div className="max-w-[1140px] mx-auto px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-stretch lg:divide-x divide-[#E6E1D8]">
              <article className="py-4 px-6 flex flex-col items-center justify-center text-center gap-1.5">
                <span className="text-[44px] leading-[48px] tracking-[-1.2px] font-bold text-[#DC2626] tabular-nums">
                  12 %
                </span>
                <p className="text-[15px] leading-[22px] font-medium text-[#141414]">
                  Jugent l&apos;accueil réussi
                </p>
                <span className="text-[13px] leading-[18px] text-[#7A746B]">Gallup</span>
              </article>

              <article className="py-4 px-6 flex flex-col items-center justify-center text-center gap-1.5">
                <span className="text-[44px] leading-[48px] tracking-[-1.2px] font-bold text-[#DC2626] tabular-nums">
                  ≈ 30 %
                </span>
                <p className="text-[15px] leading-[22px] font-medium text-[#141414]">
                  Partent avant 90 jours
                </p>
                <span className="text-[13px] leading-[18px] text-[#7A746B]">Jobvite</span>
              </article>

              <article className="py-4 px-6 flex flex-col items-center justify-center text-center gap-1.5">
                <span className="text-[44px] leading-[48px] tracking-[-1.2px] font-bold text-[#047857] tabular-nums">
                  +82 %
                </span>
                <p className="text-[15px] leading-[22px] font-medium text-[#141414]">
                  Rétention avec structure
                </p>
                <span className="text-[13px] leading-[18px] text-[#7A746B]">
                  Brandon Hall Group
                </span>
              </article>

              <article className="py-4 px-6 flex flex-col items-center justify-center text-center gap-1.5">
                <span className="text-[44px] leading-[48px] tracking-[-1.2px] font-bold text-[#047857] tabular-nums">
                  +70 %
                </span>
                <p className="text-[15px] leading-[22px] font-medium text-[#141414]">
                  Productivité dès le départ
                </p>
                <span className="text-[13px] leading-[18px] text-[#7A746B]">
                  Brandon Hall Group
                </span>
              </article>
            </div>
          </div>
        </section>

        {/* 4. How It Works — Pure Editorial Columns (Zero boxes, zero badges) */}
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
              <article className="border-t border-[#E6E1D8] pt-6 flex flex-col gap-3">
                <Brain
                  className="w-5 h-5 text-[#EC5638]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <h3 className="text-[20px] leading-[28px] tracking-[-0.3px] font-semibold text-[#141414]">
                  Connectez vos savoirs
                </h3>
                <p className="text-[16px] leading-[26px] text-[#57524C]">
                  Notion, Slack, Drive : vos ressources existantes deviennent un socle
                  vivant, sans rien réécrire.
                </p>
              </article>

              <article className="border-t border-[#E6E1D8] pt-6 flex flex-col gap-3">
                <Sparkles
                  className="w-5 h-5 text-[#EC5638]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <h3 className="text-[20px] leading-[28px] tracking-[-0.3px] font-semibold text-[#141414]">
                  L&apos;IA cadre, les managers valident
                </h3>
                <p className="text-[16px] leading-[26px] text-[#57524C]">
                  L&apos;IA génère un brouillon de parcours à partir du CV et de vos docs ;
                  le manager ajuste les missions et valide.
                </p>
              </article>

              <article className="border-t border-[#E6E1D8] pt-6 flex flex-col gap-3">
                <Lightbulb
                  className="w-5 h-5 text-[#EC5638]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <h3 className="text-[20px] leading-[28px] tracking-[-0.3px] font-semibold text-[#141414]">
                  Avancez en toute clarté
                </h3>
                <p className="text-[16px] leading-[26px] text-[#57524C]">
                  La recrue sait exactement quoi faire dès 9h, et son manager suit
                  l&apos;avancement en temps réel.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 5. Integrations — Refined Horizontal Pills */}
        <section id="integrations" className="py-16 border-t border-[#E6E1D8]">
          <div className="max-w-[1140px] mx-auto px-6 flex flex-col items-center text-center gap-8">
            <div className="flex flex-col gap-2">
              <h2 className="text-[26px] leading-[34px] md:text-[32px] md:leading-[40px] tracking-[-0.6px] font-bold text-[#141414]">
                Connecté à vos outils dès le départ
              </h2>
              <p className="text-[16px] leading-[24px] text-[#6E6860]">
                Connexion SSO et synchronisation automatique avec votre agenda et vos
                documents.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="group bg-white border border-[#E6E1D8] hover:border-[#EC5638] hover:bg-[#FDF4F1] rounded-[12px] h-11 pl-2 pr-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] hover:shadow-[0_8px_20px_-8px_rgba(236,86,56,0.35)] hover:-translate-y-0.5 flex items-center gap-2.5 transition-all duration-200 ease-out cursor-default">
                <span className="w-7 h-7 rounded-[7px] bg-[#FAF8F5] border border-[#EFECE6] group-hover:bg-[#EC5638] group-hover:border-[#EC5638] inline-flex items-center justify-center shrink-0 transition-colors duration-200">
                  <svg
                    className="w-4 h-4 text-[#141414] group-hover:text-white transition-colors duration-200"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
                  </svg>
                </span>
                <span className="text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#141414] group-hover:text-[#B83B22] transition-colors duration-200">
                  Google SSO
                </span>
              </div>

              <div className="group bg-white border border-[#E6E1D8] hover:border-[#EC5638] hover:bg-[#FDF4F1] rounded-[12px] h-11 pl-2 pr-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] hover:shadow-[0_8px_20px_-8px_rgba(236,86,56,0.35)] hover:-translate-y-0.5 flex items-center gap-2.5 transition-all duration-200 ease-out cursor-default">
                <span className="w-7 h-7 rounded-[7px] bg-[#FAF8F5] border border-[#EFECE6] group-hover:bg-[#EC5638] group-hover:border-[#EC5638] inline-flex items-center justify-center shrink-0 transition-colors duration-200">
                  <svg
                    className="w-4 h-4 text-[#141414] group-hover:text-white transition-colors duration-200"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M3 3h8.5v8.5H3V3zm9.5 0H21v8.5h-8.5V3zM3 12.5h8.5V21H3v-8.5zm9.5 0H21V21h-8.5v-8.5z" />
                  </svg>
                </span>
                <span className="text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#141414] group-hover:text-[#B83B22] transition-colors duration-200">
                  Microsoft SSO
                </span>
              </div>

              <div className="group bg-white border border-[#E6E1D8] hover:border-[#EC5638] hover:bg-[#FDF4F1] rounded-[12px] h-11 pl-2 pr-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] hover:shadow-[0_8px_20px_-8px_rgba(236,86,56,0.35)] hover:-translate-y-0.5 flex items-center gap-2.5 transition-all duration-200 ease-out cursor-default">
                <span className="w-7 h-7 rounded-[7px] bg-[#FAF8F5] border border-[#EFECE6] group-hover:bg-[#EC5638] group-hover:border-[#EC5638] inline-flex items-center justify-center shrink-0 transition-colors duration-200">
                  <svg
                    className="w-4 h-4 text-[#141414] group-hover:text-white transition-colors duration-200"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.98-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952l1.448.327s0 .84-1.168.84l-3.22.186c-.094-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.14c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z" />
                  </svg>
                </span>
                <span className="text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#141414] group-hover:text-[#B83B22] transition-colors duration-200">
                  Notion
                </span>
              </div>

              <div className="group bg-white border border-[#E6E1D8] hover:border-[#EC5638] hover:bg-[#FDF4F1] rounded-[12px] h-11 pl-2 pr-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] hover:shadow-[0_8px_20px_-8px_rgba(236,86,56,0.35)] hover:-translate-y-0.5 flex items-center gap-2.5 transition-all duration-200 ease-out cursor-default">
                <span className="w-7 h-7 rounded-[7px] bg-[#FAF8F5] border border-[#EFECE6] group-hover:bg-[#EC5638] group-hover:border-[#EC5638] inline-flex items-center justify-center shrink-0 transition-colors duration-200">
                  <svg
                    className="w-4 h-4 text-[#141414] group-hover:text-white transition-colors duration-200"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5z" />
                    <path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
                    <path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5z" />
                    <path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14z" />
                    <path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z" />
                    <path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z" />
                    <path d="M10 9.5C10 8.67 9.33 8 8.5 8h-5C2.67 8 2 8.67 2 9.5S2.67 11 3.5 11h5c.83 0 1.5-.67 1.5-1.5z" />
                    <path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5z" />
                  </svg>
                </span>
                <span className="text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#141414] group-hover:text-[#B83B22] transition-colors duration-200">
                  Slack
                </span>
              </div>

              <div className="group bg-white border border-[#E6E1D8] hover:border-[#EC5638] hover:bg-[#FDF4F1] rounded-[12px] h-11 pl-2 pr-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] hover:shadow-[0_8px_20px_-8px_rgba(236,86,56,0.35)] hover:-translate-y-0.5 flex items-center gap-2.5 transition-all duration-200 ease-out cursor-default">
                <span className="w-7 h-7 rounded-[7px] bg-[#FAF8F5] border border-[#EFECE6] group-hover:bg-[#EC5638] group-hover:border-[#EC5638] inline-flex items-center justify-center shrink-0 transition-colors duration-200">
                  <svg
                    className="w-4 h-4 text-[#141414] group-hover:text-white transition-colors duration-200"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 3h6l6 10.5-3 5.5H6l-3-5.5L9 3z" />
                    <path d="M3 13.5h18" />
                    <path d="M9 3l6 16" />
                  </svg>
                </span>
                <span className="text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#141414] group-hover:text-[#B83B22] transition-colors duration-200">
                  Google Drive
                </span>
              </div>

              <div className="group bg-white border border-[#E6E1D8] hover:border-[#EC5638] hover:bg-[#FDF4F1] rounded-[12px] h-11 pl-2 pr-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] hover:shadow-[0_8px_20px_-8px_rgba(236,86,56,0.35)] hover:-translate-y-0.5 flex items-center gap-2.5 transition-all duration-200 ease-out cursor-default">
                <span className="w-7 h-7 rounded-[7px] bg-[#FAF8F5] border border-[#EFECE6] group-hover:bg-[#EC5638] group-hover:border-[#EC5638] inline-flex items-center justify-center shrink-0 transition-colors duration-200">
                  <svg
                    className="w-4 h-4 text-[#141414] group-hover:text-white transition-colors duration-200"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                    <path d="M9 15h6" />
                  </svg>
                </span>
                <span className="text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#141414] group-hover:text-[#B83B22] transition-colors duration-200">
                  Google Calendar
                </span>
              </div>

              <div className="group bg-white border border-[#E6E1D8] hover:border-[#EC5638] hover:bg-[#FDF4F1] rounded-[12px] h-11 pl-2 pr-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] hover:shadow-[0_8px_20px_-8px_rgba(236,86,56,0.35)] hover:-translate-y-0.5 flex items-center gap-2.5 transition-all duration-200 ease-out cursor-default">
                <span className="w-7 h-7 rounded-[7px] bg-[#FAF8F5] border border-[#EFECE6] group-hover:bg-[#EC5638] group-hover:border-[#EC5638] inline-flex items-center justify-center shrink-0 transition-colors duration-200">
                  <svg
                    className="w-4 h-4 text-[#141414] group-hover:text-white transition-colors duration-200"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                </span>
                <span className="text-[14px] leading-[20px] tracking-[-0.01em] font-medium text-[#141414] group-hover:text-[#B83B22] transition-colors duration-200">
                  Outlook
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Final CTA Banner — Deep Night #1E2236 + Bado */}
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
                    Connexion SSO sécurisée · Comptes créés par les managers · Aucune
                    friction dès le premier matin.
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
      </main>

      {/* 7. Minimalist Footer */}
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

      {/* Floating Bado Mascot + FAQ Widget */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
        {faqOpen && (
          <div
            role="dialog"
            aria-label="Questions fréquentes VibeBoarding"
            className="w-[calc(100vw-40px)] max-w-[380px] max-h-[520px] bg-white border border-[#E2DDD4] rounded-[16px] shadow-xl flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3.5 bg-[#FAF8F5] border-b border-[#E6E1D8] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-10 h-10 rounded-[10px] bg-white border border-[#E6E1D8] inline-flex items-center justify-center shrink-0">
                  <BadoMascot className="w-9 h-9" mode="active" />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[14px] leading-[20px] font-semibold text-[#141414]">
                    Questions fréquentes
                  </span>
                  <span className="text-[12px] leading-[16px] text-[#6E6860] truncate">
                    Salut, moi c&apos;est Bado. L&apos;essentiel en un clic.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFaqOpen(false)}
                aria-label="Fermer la FAQ"
                className="w-8 h-8 rounded-[8px] text-[#7A746B] hover:text-[#141414] hover:bg-[#EFECE6] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto divide-y divide-[#EFECE6] px-4 py-2">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="py-2.5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full flex items-center justify-between gap-3 text-left group cursor-pointer"
                    >
                      <span className="text-[13px] leading-[19px] font-semibold text-[#141414] group-hover:text-[#EC5638] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#7A746B] shrink-0 transition-transform duration-150 ${
                          isOpen ? "rotate-180 text-[#EC5638]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-[13px] leading-[20px] text-[#57524C]">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setFaqOpen((prev) => !prev)}
          aria-expanded={faqOpen}
          aria-label={faqOpen ? "Fermer la FAQ Bado" : "Ouvrir la FAQ avec Bado"}
          className="group relative w-16 h-16 rounded-full bg-white border border-[#E2DDD4] shadow-md hover:shadow-lg hover:border-[#EC5638]/60 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC5638] focus-visible:ring-offset-2 transition-all duration-150 cursor-pointer"
        >
          <span className="w-13 h-13 inline-flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5">
            <BadoMascot className="w-13 h-13" />
          </span>
        </button>
      </div>
    </div>
  );
}
