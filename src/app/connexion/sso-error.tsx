import { ssoErrorMessage } from "@/lib/auth/sso";

type SearchParams = Promise<{ error?: string | string[] }>;

/** Lit `?error=<code>` posé par Better Auth après un refus de Google. */
export async function SsoError({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  return <SsoErrorNotice code={typeof error === "string" ? error : undefined} />;
}

export function SsoErrorNotice({ code }: { code: string | undefined }) {
  const message = ssoErrorMessage(code);
  if (!message) return null;
  return (
    <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm leading-normal text-destructive">
      {message}
    </p>
  );
}
