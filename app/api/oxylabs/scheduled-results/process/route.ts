import { validateAdminSecret } from "@/lib/auth/admin-auth";
import { processScheduledResults } from "@/lib/pipeline/scheduled-results";
import { syncOxylabsSchedules } from "@/lib/pipeline/schedules";
import { writeLog } from "@/lib/supabase/queries/logs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  if (!validateAdminSecret(request.headers.get("x-biasly-admin-secret"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const scheduleSync = await syncOxylabsSchedules();
    const summary = await processScheduledResults();
    await writeLog("info", "Scheduled Oxylabs results processed.", { scheduleSync, summary });
    return Response.json({ scheduleSync, summary });
  } catch (error) {
    console.error("[scheduler] scheduled result processing failed", error);
    await writeLog("error", "Scheduled Oxylabs result processing failed.", { error: error instanceof Error ? error.message : "Unknown error" }).catch(() => undefined);
    return Response.json({ error: "Scheduled result processing failed." }, { status: 500 });
  }
}
