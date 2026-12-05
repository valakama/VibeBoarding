import Link from "next/link";

import { SectionCard } from "@/components/vb/section-card";

import type { ContactRow, OrgTreeViewModel } from "./model";

function OrgTreeColumn({
  tree,
}: {
  tree: OrgTreeViewModel;
}) {
  return (
    <div className="flex flex-1 basis-[280px] flex-col items-center">
      {tree.ceo ? (
        <div className="rounded-xl bg-tint px-4 py-2.5 text-center text-tint-foreground">
          <div className="text-sm font-semibold">{tree.ceo.fullName}</div>
          <div className="text-xs text-tint-muted-foreground">{tree.ceo.jobTitle}</div>
        </div>
      ) : null}

      <div className="h-4 w-0.5 bg-input" aria-hidden="true" />
      <div className="h-0.5 w-2/3 bg-input" aria-hidden="true" />

      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="flex flex-col items-center">
          <div className="hidden h-4 w-0.5 bg-input sm:block" aria-hidden="true" />
          {tree.manager ? (
            <div className="w-full rounded-xl border-2 border-primary p-2.5 text-center">
              <div className="text-sm font-semibold">{tree.manager.fullName}</div>
              <div className="text-xs text-muted-foreground">
                {tree.manager.jobTitle ? `${tree.manager.jobTitle} · ta manager` : "Ta manager"}
              </div>
            </div>
          ) : null}
          <div className="h-3.5 w-0.5 bg-input" aria-hidden="true" />
          <div className="flex w-full flex-col gap-1.5">
            {tree.me ? (
              <div className="rounded-xl bg-tint px-2.5 py-2 text-center text-[13px] font-bold text-tint-foreground">
                {tree.me.fullName} · toi
              </div>
            ) : null}
            {tree.teammates.map((mate) => (
              <div
                key={mate.id}
                className="rounded-xl bg-muted px-2.5 py-2 text-center text-[13px]"
              >
                {mate.fullName}
                {mate.jobTitle ? ` · ${mate.jobTitle}` : ""}
              </div>
            ))}
          </div>
        </div>

        {tree.keyLeads.map((lead) => (
          <div key={lead.id} className="flex flex-col items-center">
            <div className="hidden h-4 w-0.5 bg-input sm:block" aria-hidden="true" />
            <div className="w-full rounded-xl border border-input p-2.5 text-center">
              <div className="text-sm font-semibold">{lead.fullName}</div>
              {lead.jobTitle ? (
                <div className="text-xs text-muted-foreground">{lead.jobTitle}</div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function QuiFaitQuoiCardView({
  tree,
  contacts,
}: {
  tree: OrgTreeViewModel;
  contacts: readonly ContactRow[];
}) {
  return (
    <SectionCard
      id="organigramme"
      title="Qui fait quoi"
      action={
        <Link href="/organigramme" className="text-link hover:text-link-hover">
          Voir tout l&apos;organigramme
        </Link>
      }
    >
      <div className="flex flex-wrap gap-6">
        <OrgTreeColumn tree={tree} />

        <div className="flex flex-1 basis-[210px] flex-col gap-2.5">
          <h3 className="text-sm font-semibold text-muted-foreground">À qui t&apos;adresser ?</h3>
          {contacts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun contact renseigné.</p>
          ) : (
            contacts.map((row) => (
              <div
                key={row.personId}
                className="flex items-center justify-between gap-2.5 rounded-xl bg-muted px-3.5 py-2.5 text-sm"
              >
                <span className="text-muted-foreground">{row.topics}</span>
                <span className="font-semibold text-foreground">{row.name}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </SectionCard>
  );
}
