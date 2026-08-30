import { getScheduleRuns } from "@/lib/supabase/queries/schedules";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    return Response.json(await getScheduleRuns());
  } catch (error) {
    console.error("[scheduler] unable to list runs", error);
    return Response.json({ error: "Unable to list schedule runs." }, { status: 500 });
  }
}
