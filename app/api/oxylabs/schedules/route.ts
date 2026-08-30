import { validateAdminSecret } from "@/lib/auth/admin-auth";
import { syncOxylabsSchedules } from "@/lib/pipeline/schedules";
import { getSchedules } from "@/lib/supabase/queries/schedules";
import { writeLog } from "@/lib/supabase/queries/logs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    return Response.json(await getSchedules());
  } catch (error) {
    console.error("[scheduler] unable to list schedules", error);
    return Response.json({ error: "Unable to list schedules." }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!validateAdminSecret(request.headers.get("x-biasly-admin-secret"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const summary = await syncOxylabsSchedules();
    await writeLog("info", "Oxylabs schedules synchronized.", { summary });
    return Response.json(summary);
  } catch (error) {
    console.error("[scheduler] schedule sync failed", error);
    await writeLog("error", "Oxylabs schedule sync failed.", { error: error instanceof Error ? error.message : "Unknown error" }).catch(() => undefined);
    return Response.json({ error: "Oxylabs schedule sync failed." }, { status: 500 });
  }
}
