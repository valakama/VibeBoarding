import Image from "next/image";

import badoAccueil from "../../../mascotte/assets/animated/bado-accueil.svg";

const EXAMPLES = [
  { title: "Configurer ton poste", meta: "Mission personnelle", tone: "done" },
  { title: "Rencontrer ton équipe", meta: "Point d'équipe · lundi 09:30", tone: "current" },
  { title: "Première contribution", meta: "Mission d'équipe", tone: "upcoming" },
] as const;

const OFFSETS = ["", "ml-8", "ml-16"];

/** Panneau gauche de la planche « Connexion SSO ». */
export function IntroPanel() {
  return (
    <section
      aria-label="Présentation"
      className="flex flex-[1_1_480px] flex-col gap-10 overflow-hidden bg-[#FBDDD4] px-14 py-12 text-[#16161D]"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid size-[34px] place-items-center rounded-[10px] bg-[#7A2E5A]">
          <span className="size-3.5 rounded-full bg-white" />
        </span>
        <span className="font-['Unbounded',sans-serif] text-[19px] font-bold tracking-[-0.01em]">vibeboarding</span>
      </div>
      <div className="flex max-w-[520px] flex-col gap-[18px]">
        <p className="font-['Unbounded',sans-serif] text-[46px] font-bold leading-[1.1] tracking-[-0.03em]">
          Ton arrivée, <span className="text-[#7A2E5A]">sans te perdre.</span>
        </p>
        <p className="text-lg leading-normal text-[#4A2E24]">
          Un parcours d&apos;intégration taillé pour toi : tes missions, les bonnes personnes et la bonne doc, au
          même endroit.
        </p>
      </div>
      <div className="mt-auto flex items-end justify-between gap-6">
        <ul aria-hidden="true" className="flex max-w-[440px] flex-1 flex-col gap-3">
          {EXAMPLES.map((example, i) => (
            <ExampleCard key={example.title} {...example} className={OFFSETS[i]} />
          ))}
        </ul>
        <Image src={badoAccueil} alt="Bado, la mascotte, te souhaite la bienvenue" width={140} height={140} unoptimized />
      </div>
    </section>
  );
}

function ExampleCard({
  title,
  meta,
  tone,
  className,
}: (typeof EXAMPLES)[number] & { className: string }) {
  const current = tone === "current";
  return (
    <li
      className={`flex items-center gap-3.5 rounded-[18px] px-[18px] py-4 ${className} ${
        current ? "bg-[#7A2E5A] text-white" : "bg-[#FDEEE8]"
      }`}
    >
      <ExampleMark tone={tone} />
      <span className="flex flex-col">
        <span className="font-semibold">{title}</span>
        <span className={`text-[13px] ${current ? "text-[#F4E4EC]" : "text-[#6B4A3E]"}`}>{meta}</span>
      </span>
    </li>
  );
}

function ExampleMark({ tone }: { tone: (typeof EXAMPLES)[number]["tone"] }) {
  if (tone === "done") {
    return (
      <span className="grid size-7 place-items-center rounded-full bg-[#7A2E5A] text-white">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12l5 5 9-10" />
        </svg>
      </span>
    );
  }
  const border = tone === "current" ? "border-white" : "border-[#EFB3A1]";
  return <span className={`size-7 rounded-full border-2 ${border}`} />;
}
