import Link from "next/link";

import { Bado } from "@/components/bado/bado";
import { BrandLogo } from "@/components/shell/BrandLogo";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  { title: "Configurer ton poste", meta: "Mission personnelle", tone: "done", offset: "" },
  { title: "Rencontrer ton équipe", meta: "Point d'équipe · lundi 09:30", tone: "current", offset: "sm:ml-8" },
  { title: "Première contribution", meta: "Mission d'équipe", tone: "upcoming", offset: "sm:ml-16" },
] as const;

type Tone = (typeof EXAMPLES)[number]["tone"];

/** Panneau gauche de la planche « Connexion SSO ». */
export function IntroPanel() {
  return (
    <section
      aria-label="Présentation"
      className="flex flex-[1_1_480px] flex-col gap-10 overflow-hidden bg-tint px-8 py-12 text-tint-foreground sm:px-14"
    >
      <Link
        href="/"
        className="w-fit rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <BrandLogo size="lg" className="px-0" />
      </Link>
      <div className="flex max-w-[520px] flex-col gap-[18px]">
        <p className="font-heading text-3xl leading-[1.12] font-bold tracking-[-0.03em] sm:text-[42px]">
          Ton arrivée, <span className="text-tint-accent sm:whitespace-nowrap">sans te perdre.</span>
        </p>
        <p className="text-lg leading-normal text-tint-muted-foreground">
          Un parcours d&apos;intégration taillé pour toi : tes missions, les bonnes personnes et la bonne doc, au
          même endroit.
        </p>
      </div>
      <div className="mt-auto flex items-end justify-between gap-6">
        <ul aria-hidden="true" className="flex max-w-[440px] flex-1 flex-col gap-3">
          {EXAMPLES.map((example) => (
            <ExampleCard key={example.title} {...example} />
          ))}
        </ul>
        <Bado
          state="accueil"
          animated
          size={140}
          loading="eager"
          alt="Bado, la mascotte, te souhaite la bienvenue"
          className="hidden sm:block"
        />
      </div>
    </section>
  );
}

function ExampleCard({ title, meta, tone, offset }: (typeof EXAMPLES)[number]) {
  const current = tone === "current";
  return (
    <li
      className={cn(
        "flex items-center gap-3.5 rounded-[18px] px-[18px] py-4",
        offset,
        current ? "bg-highlight text-highlight-foreground" : "bg-tint-soft",
      )}
    >
      <ExampleMark tone={tone} />
      <span className="flex flex-col">
        <span className="font-semibold">{title}</span>
        <span className={cn("text-[13px]", current ? "text-highlight-foreground/85" : "text-tint-soft-foreground")}>
          {meta}
        </span>
      </span>
    </li>
  );
}

function ExampleMark({ tone }: { tone: Tone }) {
  if (tone === "done") {
    return (
      <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12l5 5 9-10" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className={cn("size-7 rounded-full border-2", tone === "current" ? "border-highlight-foreground" : "border-tint-line")}
    />
  );
}
