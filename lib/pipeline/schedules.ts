import "server-only";

import { getActiveSources } from "@/lib/supabase/queries/sources";
import { getScheduleBySourceId, getSchedules, insertSchedule } from "@/lib/supabase/queries/schedules";
import { createHourlyHomepageSchedule, listRemoteScheduleIds, setScheduleActive } from "@/lib/scraping/oxylabs-scheduler";

export type ScheduleSyncSummary = { created: number; existing: number; deactivated: number; sourceNames: string[] };

export async function syncOxylabsSchedules(): Promise<ScheduleSyncSummary> {
  const sources = await getActiveSources();
  const summary: ScheduleSyncSummary = { created: 0, existing: 0, deactivated: 0, sourceNames: sources.map((source) => source.name) };
  console.info("[scheduler] syncing active sources", summary.sourceNames);

  for (const source of sources) {
    if (await getScheduleBySourceId(source.id)) {
      summary.existing += 1;
      continue;
    }
    const scheduleId = await createHourlyHomepageSchedule(source.listing_url);
    await insertSchedule({ source_id: source.id, oxylabs_schedule_id: scheduleId });
    summary.created += 1;
  }

  const stored = await getSchedules();
  const activeSourceIds = new Set(sources.map((source) => source.id));
  const allowedScheduleIds = new Set(stored.filter((schedule) => activeSourceIds.has(schedule.source_id)).map((schedule) => schedule.oxylabs_schedule_id));
  const remoteIds = await listRemoteScheduleIds();
  for (const scheduleId of remoteIds) {
    if (!allowedScheduleIds.has(scheduleId)) {
      await setScheduleActive(scheduleId, false);
      summary.deactivated += 1;
    }
  }
  console.info("[scheduler] sync completed", summary);
  return summary;
}
