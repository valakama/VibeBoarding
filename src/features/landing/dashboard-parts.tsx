import {
  BookOpen,
  Calendar,
  Check,
  House,
  ListChecks,
  Network,
  Route,
} from "lucide-react";
import { BadoLogoIcon } from "./bado-icons";

const SIDEBAR_LINKS = [
  { label: "Mon parcours", icon: Route },
  { label: "Missions", icon: ListChecks },
  { label: "Organigramme", icon: Network },
  { label: "Wiki interne", icon: BookOpen },
  { label: "Agenda", icon: Calendar },
];

const UPCOMING_STEPS = [
  { num: "3", period: "Semaines 2 à 3", title: "Première contribution" },
  { num: "4", period: "Mois 2", title: "Autonomie" },
];

const AGENDA_EVENTS = [
  { day: "LUN.", num: "7", title: "Point d'équipe Produit", meta: "09:30 - 10:00 · Meet" },
  { day: "MAR.", num: "8", title: "Formation sécurité", meta: "14:00 - 15:00 · Orion" },
  { day: "JEU.", num: "10", title: "1:1 avec Claire", meta: "11:00 - 11:30 · Bureau" },
];

export function DashboardSidebar() {
  return (
    <aside className="bg-[#1E2236] text-white border-b lg:border-b-0 lg:border-r border-[#2B304A] p-4 flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 px-2">
          <BadoLogoIcon className="w-5 h-5 shrink-0" />
          <span className="text-[13px] leading-[18px] font-semibold text-white">
            vibeboarding
          </span>
        </div>
        <nav aria-label="Aperçu navigation dashboard" className="flex flex-col gap-1">
          <div className="flex items-center justify-between px-2.5 py-2 rounded-[8px] bg-white/10 text-white">
            <span className="flex items-center gap-2">
              <House className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[12px] leading-[16px] font-medium">Accueil</span>
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#EC5638]" />
          </div>
          {SIDEBAR_LINKS.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] text-[#B8C0D0]"
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[12px] leading-[16px] font-medium">{label}</span>
            </div>
          ))}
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
  );
}

function JourneyStepCards({
  completedCount,
  totalMissions,
}: {
  completedCount: number;
  totalMissions: number;
}) {
  return (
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
          <span className="text-[11px] leading-[16px] text-white/85">Semaine 1</span>
          <span className="text-[12px] leading-[16px] font-medium text-white">
            Découvrir Nébula
          </span>
        </div>
        <span className="text-[11px] leading-[16px] font-medium text-white tabular-nums">
          En cours · {completedCount} / {totalMissions}
        </span>
      </div>
      {UPCOMING_STEPS.map((step) => (
        <div
          key={step.num}
          className="bg-white border border-[#E6E1D8] rounded-[10px] p-3 flex flex-col justify-between gap-2"
        >
          <div className="flex flex-col gap-1">
            <span className="w-5 h-5 rounded-full bg-[#F2EFE9] text-[#6E6860] text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
              {step.num}
            </span>
            <span className="text-[11px] leading-[16px] text-[#7A746B]">
              {step.period}
            </span>
            <span className="text-[12px] leading-[16px] font-medium text-[#141414]">
              {step.title}
            </span>
          </div>
          <span className="text-[11px] leading-[16px] text-[#7A746B]">À venir</span>
        </div>
      ))}
    </div>
  );
}

export function JourneyProgress({
  completedCount,
  totalMissions,
  progressPct,
}: {
  completedCount: number;
  totalMissions: number;
  progressPct: number;
}) {
  const plural = completedCount > 1 ? "s" : "";
  return (
    <div className="bg-[#FAF8F5] border border-[#E6E1D8] rounded-[12px] p-4 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-4 items-center">
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] leading-[16px] tracking-wider font-medium uppercase text-[#7A746B]">
          Parcours d&apos;intégration
        </span>
        <span className="text-[36px] leading-[42px] tracking-[-0.8px] font-bold text-[#141414] tabular-nums">
          {progressPct} %
        </span>
        <span className="text-[12px] leading-[18px] text-[#6E6860]">
          {completedCount} mission{plural} terminée{plural} sur {totalMissions}
        </span>
        <div className="w-full h-1.5 rounded-full bg-[#E6E1D8] overflow-hidden mt-1">
          <div
            className="h-full rounded-full bg-[#EC5638] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
      <JourneyStepCards completedCount={completedCount} totalMissions={totalMissions} />
    </div>
  );
}

export function AgendaCard() {
  return (
    <div className="bg-white border border-[#E6E1D8] rounded-[12px] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[15px] leading-[22px] font-semibold text-[#141414]">
          Agenda
        </span>
        <span className="text-[11px] leading-[16px] text-[#7A746B]">Google Calendar</span>
      </div>
      <div className="flex flex-col gap-3">
        {AGENDA_EVENTS.map((ev) => (
          <div key={ev.title} className="flex items-start gap-2.5">
            <div className="w-9 py-1 rounded-[6px] bg-[#FAF8F5] border border-[#E6E1D8] text-[#141414] flex flex-col items-center shrink-0">
              <span className="text-[10px] leading-[12px] font-medium uppercase text-[#7A746B]">
                {ev.day}
              </span>
              <span className="text-[13px] leading-[16px] font-semibold tabular-nums">
                {ev.num}
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] leading-[18px] font-medium text-[#141414] truncate">
                {ev.title}
              </span>
              <span className="text-[12px] leading-[16px] text-[#7A746B] tabular-nums">
                {ev.meta}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
