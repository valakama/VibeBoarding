"use client";

import { useState } from "react";
import { Bell, Play, Square, SquareCheck } from "lucide-react";
import { BadoMascot } from "./bado-icons";
import { AgendaCard, DashboardSidebar, JourneyProgress } from "./dashboard-parts";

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

const FILTER_TABS: { id: MissionFilter; label: string }[] = [
  { id: "toutes", label: "Toutes" },
  { id: "personnelles", label: "Personnelles" },
  { id: "equipe", label: "Équipe" },
];

function getMissionStatusColor(isDone: boolean, late?: boolean): string {
  if (isDone) return "text-[#047857]";
  if (late) return "text-[#B45309]";
  return "text-[#6E6860]";
}

function getMissionStatusLabel(isDone: boolean, late?: boolean): string {
  if (isDone) return "Terminée";
  if (late) return "En retard";
  return "En cours";
}

function MissionRow({
  mission,
  isDone,
  onToggle,
}: {
  mission: MockMission;
  isDone: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-full py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-left hover:bg-[#FAF8F5] -mx-1 px-1 rounded-[6px] transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isDone ? (
          <SquareCheck className="w-[17px] h-[17px] text-[#EC5638] shrink-0" aria-hidden="true" />
        ) : (
          <Square className="w-[17px] h-[17px] text-[#9A9389] shrink-0" aria-hidden="true" />
        )}
        <div className="flex flex-col min-w-0">
          <span
            className={`text-[13px] leading-[18px] font-medium truncate ${
              isDone ? "text-[#7A746B] line-through" : "text-[#141414]"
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
        className={`text-[11px] leading-[16px] font-medium shrink-0 ${getMissionStatusColor(isDone, mission.late)}`}
      >
        {getMissionStatusLabel(isDone, mission.late)}
      </span>
    </button>
  );
}

function MissionsCard({
  missions,
  doneIds,
  filter,
  onFilterChange,
  onToggleMission,
}: {
  missions: MockMission[];
  doneIds: string[];
  filter: MissionFilter;
  onFilterChange: (next: MissionFilter) => void;
  onToggleMission: (id: string) => void;
}) {
  return (
    <div className="bg-white border border-[#E6E1D8] rounded-[12px] p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[15px] leading-[22px] font-semibold text-[#141414]">
          Tes missions
        </span>
        <div className="inline-flex items-center gap-1 bg-[#FAF8F5] border border-[#E6E1D8] p-0.5 rounded-[8px]">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`px-2.5 py-1 rounded-[6px] text-[12px] leading-[16px] font-medium transition-colors cursor-pointer ${
                filter === tab.id
                  ? "bg-[#141414] text-white"
                  : "text-[#6E6860] hover:text-[#141414]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[#EFECE6]">
        {missions.map((mission) => (
          <MissionRow
            key={mission.id}
            mission={mission}
            isDone={doneIds.includes(mission.id)}
            onToggle={() => onToggleMission(mission.id)}
          />
        ))}
      </div>
    </div>
  );
}

function DashboardChrome() {
  return (
    <>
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
    </>
  );
}

function DashboardGreeting() {
  return (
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
  );
}

export function DashboardPreview() {
  const [missionFilter, setMissionFilter] = useState<MissionFilter>("toutes");
  const [doneIds, setDoneIds] = useState<string[]>(
    INITIAL_MISSIONS.filter((m) => m.defaultDone).map((m) => m.id)
  );

  const toggleMission = (id: string) => {
    setDoneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const totalMissions = INITIAL_MISSIONS.length;
  const completedCount = doneIds.length;
  const progressPct = Math.round((completedCount / totalMissions) * 100);
  const filteredMissions = INITIAL_MISSIONS.filter((m) =>
    missionFilter === "toutes" ? true : m.category === missionFilter
  );

  return (
    <div id="demo-apercu" className="relative w-full mt-6 scroll-mt-24">
      <DashboardChrome />
      <div className="w-full text-left bg-white border border-[#E2DDD4] rounded-[16px] shadow-[0_20px_56px_-24px_rgba(20,20,20,0.18)] overflow-hidden">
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

        <div className="bg-white grid grid-cols-1 lg:grid-cols-[200px_1fr]">
          <DashboardSidebar />
          <div className="p-6 flex flex-col gap-5 min-w-0 bg-white">
            <DashboardGreeting />
            <JourneyProgress
              completedCount={completedCount}
              totalMissions={totalMissions}
              progressPct={progressPct}
            />
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_270px] gap-4 items-start">
              <MissionsCard
                missions={filteredMissions}
                doneIds={doneIds}
                filter={missionFilter}
                onFilterChange={setMissionFilter}
                onToggleMission={toggleMission}
              />
              <AgendaCard />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
