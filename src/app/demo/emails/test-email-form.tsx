import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { sendTestEmail } from "./actions";
import { DEFAULT_TEST_RECIPIENT } from "./test-email";

export function TestEmailForm() {
  return (
    <form action={sendTestEmail} className="flex flex-wrap items-center gap-2">
      <label htmlFor="test-email-to" className="sr-only">
        Destinataire de l&apos;e-mail de test
      </label>
      <Input
        id="test-email-to"
        name="to"
        type="email"
        placeholder={DEFAULT_TEST_RECIPIENT}
        className="w-64"
      />
      <Button type="submit">Envoyer un e-mail de test</Button>
    </form>
  );
}
