import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getCurrentUser, homePathForUser, SIGN_IN_PATH } from "@/lib/auth/session";

// « / » n'a pas d'écran : il aiguille vers la connexion ou la page d'arrivée.
export default function Home() {
  return (
    <Suspense>
      <RedirectToHome />
    </Suspense>
  );
}

async function RedirectToHome(): Promise<null> {
  const user = await getCurrentUser();
  redirect(user ? await homePathForUser(user) : SIGN_IN_PATH);
}
