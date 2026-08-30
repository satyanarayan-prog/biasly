import { runAnalysis } from "@/lib/pipeline/analyze";
import { processScheduledResults } from "@/lib/pipeline/scheduled-results";
import { syncOxylabsSchedules } from "@/lib/pipeline/schedules";
import { writeLog } from "@/lib/supabase/queries/logs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorizedCron(request: Request): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request): Promise<Response> {
  if (!isAuthorizedCron(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let scheduler: { scheduleSync: Awaited<ReturnType<typeof syncOxylabsSchedules>>; summary: Awaited<ReturnType<typeof processScheduledResults>> } | { error: string };
  try {
    const scheduleSync = await syncOxylabsSchedules();
    scheduler = { scheduleSync, summary: await processScheduledResults() };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[cron] scheduled-result processing failed", error);
    await writeLog("error", "Cron scheduled-result processing failed.", { error: message }).catch(() => undefined);
    scheduler = { error: message };
  }

  try {
    const analysis = await runAnalysis();
    await writeLog("info", "Cron pipeline completed.", { scheduler, analysis });
    return Response.json({ scheduler, analysis });
  } catch (error) {
    console.error("[cron] analysis failed", error);
    await writeLog("error", "Cron analysis failed.", { scheduler, error: error instanceof Error ? error.message : "Unknown error" }).catch(() => undefined);
    return Response.json({ scheduler, error: "Analysis pipeline failed." }, { status: 500 });
  }
}
