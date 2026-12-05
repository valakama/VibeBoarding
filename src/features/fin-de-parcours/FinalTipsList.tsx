import type { FinalTips } from "@/db/schema";

/** Les trois conseils pour la suite, numérotés. */
export function FinalTipsList({ tips }: { tips: FinalTips }) {
  return (
    <ol aria-label="Conseils pour la suite" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {tips.map((tip, index) => (
        <li key={tip.title} className="flex flex-col gap-2 rounded-2xl bg-muted p-5">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-full bg-primary font-heading text-sm font-bold text-primary-foreground"
          >
            {index + 1}
          </span>
          <strong className="font-semibold">{tip.title}</strong>
          <p className="text-sm leading-relaxed text-muted-foreground">{tip.body}</p>
        </li>
      ))}
    </ol>
  );
}
