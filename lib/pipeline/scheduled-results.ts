import "server-only";

import { processSourceHtml } from "@/lib/pipeline/scrape";
import type { ScrapeSummary } from "@/lib/pipeline/types";
import { getActiveSources } from "@/lib/supabase/queries/sources";
import { getScheduleRunByJobId, getSchedules, insertScheduleRun, updateScheduleRun } from "@/lib/supabase/queries/schedules";
import { getCompletedScheduleJobs, getScheduledJobHtml } from "@/lib/scraping/oxylabs-scheduler";

export async function processScheduledResults(limitPerSource = 5): Promise<ScrapeSummary> {
  const startedAt = Date.now();
  const summary: ScrapeSummary = { status: "success", sourcesChecked: [], candidatesFound: 0, candidatesRejected: 0, duplicatesSkipped: 0, detailPagesScraped: 0, articlesInserted: 0, articlesRejected: 0, articlesFailed: 0, totalDurationMs: 0, rejectionReasons: {} };
  const [sources, schedules] = await Promise.all([getActiveSources(), getSchedules()]);
  const sourceById = new Map(sources.map((source) => [source.id, source]));

  for (const schedule of schedules) {
    const source = sourceById.get(schedule.source_id);
    if (!source) continue;
    summary.sourcesChecked.push(source.name);
    try {
      const jobs = await getCompletedScheduleJobs(schedule.oxylabs_schedule_id);
      for (const job of jobs) {
        const status = job.resultStatus === "faulted" ? "failed" : job.resultStatus;
        const existing = await getScheduleRunByJobId(job.id);
        if (!existing) await insertScheduleRun({ oxylabs_schedule_id: schedule.oxylabs_schedule_id, job_id: job.id, status });
        else if (existing.status !== status) await updateScheduleRun(job.id, { status });
        if (job.resultStatus !== "done" || existing?.processed_at) continue;
        try {
          console.info(`[scheduler] processing completed job ${job.id} for ${source.name}`);
          await processSourceHtml(source, await getScheduledJobHtml(job.id), limitPerSource, summary);
          await updateScheduleRun(job.id, { status: "done", processed_at: new Date().toISOString() });
        } catch (error) {
          summary.articlesFailed += 1;
          summary.rejectionReasons["Scheduled homepage processing failed"] = (summary.rejectionReasons["Scheduled homepage processing failed"] ?? 0) + 1;
          await updateScheduleRun(job.id, { status: "failed" });
          console.error(`[scheduler] job ${job.id} failed`, error);
        }
      }
    } catch (error) {
      summary.articlesFailed += 1;
      console.error(`[scheduler] run lookup failed for ${source.name}`, error);
    }
  }
  summary.status = summary.articlesFailed > 0 ? "failed" : "success";
  summary.totalDurationMs = Date.now() - startedAt;
  console.info("[scheduler] scheduled result processing completed", summary);
  return summary;
}
