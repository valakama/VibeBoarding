import type { InboxEmail } from "./email-list";

type EmailPreviewProps = { email?: InboxEmail & { html: string; error: string | null } };

/** Aperçu HTML isolé dans une iframe sans script (sandbox). */
export function EmailPreview({ email }: EmailPreviewProps) {
  if (!email) {
    return <p className="text-muted-foreground text-sm">Sélectionne un e-mail pour voir son aperçu.</p>;
  }
  return (
    <div className="flex h-full flex-col gap-3">
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-muted-foreground">À</dt>
        <dd>{email.to}</dd>
        <dt className="text-muted-foreground">Objet</dt>
        <dd className="font-semibold">{email.subject}</dd>
        {email.error ? (
          <>
            <dt className="text-muted-foreground">Erreur</dt>
            <dd>{email.error}</dd>
          </>
        ) : null}
      </dl>
      <iframe
        title={`Aperçu : ${email.subject}`}
        srcDoc={email.html}
        sandbox=""
        className="border-border min-h-[640px] w-full flex-1 rounded-xl border bg-white"
      />
    </div>
  );
}
