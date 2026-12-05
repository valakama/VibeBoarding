import { isAuthorizedCron, runReminders } from "@/features/relances/relances";
import { remindersDeps } from "@/features/relances/store";
import { toIsoDate } from "@/lib/domain";

/** Cron du matin (NAS, #33) : `Authorization: Bearer ${CRON_SECRET}`. */
export async function GET(request: Request) {
  if (!isAuthorizedCron(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ error: "Non autorisé" }, { status: 401 });
  }
  const result = await runReminders(toIsoDate(new Date()), remindersDeps);
  return Response.json(result);
}
