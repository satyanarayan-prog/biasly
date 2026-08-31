import "server-only";

export type OxylabsScheduledJob = {
  id: string;
  resultStatus: "pending" | "done" | "faulted" | "failed";
};

type ScheduleRunsResponse = { runs?: Array<{ jobs?: Array<{ result_status?: string }> }> };
type ResultResponse = { results?: Array<{ content?: string; status_code?: number }> };

const API_BASE = "https://data.oxylabs.io/v1";

function getAuthHeader(): string {
  const username = process.env.OXY_WSA_USERNAME;
  const password = process.env.OXY_WSA_PASSWORD;
  if (!username || !password) throw new Error("Oxylabs Scheduler credentials are missing.");
  return `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
}

async function request(path: string, init: RequestInit = {}): Promise<string> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { Authorization: getAuthHeader(), "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`Oxylabs Scheduler request ${path} failed (${response.status}).`);
  return text;
}

function getExactIntegerValues(raw: string, field: "schedule_id" | "id"): string[] {
  const matcher = new RegExp(`"${field}"\\s*:\\s*(\\d+)`, "g");
  return Array.from(raw.matchAll(matcher), (match) => match[1]);
}

function parseJson<T>(raw: string): T {
  return JSON.parse(raw) as T;
}

export async function createHourlyHomepageSchedule(url: string): Promise<string> {
  const raw = await request("/schedules", {
    method: "POST",
    body: JSON.stringify({
      cron: "0 0 * * *",
      items: [{ source: "universal", url, render: "html" }],
      end_time: "2036-01-01 00:00:00",
    }),
  });
  const [scheduleId] = getExactIntegerValues(raw, "schedule_id");
  if (!scheduleId) throw new Error("Oxylabs Scheduler create response omitted schedule_id.");
  return scheduleId;
}

export async function listRemoteScheduleIds(): Promise<string[]> {
  const raw = await request("/schedules");
  // IDs in this response are bare integers, so capture only the schedules array content.
  const array = raw.match(/"schedules"\s*:\s*\[([^\]]*)\]/)?.[1] ?? "";
  return Array.from(array.matchAll(/\d+/g), (match) => match[0]);
}

export async function setScheduleActive(scheduleId: string, active: boolean): Promise<void> {
  await request(`/schedules/${encodeURIComponent(scheduleId)}/state`, {
    method: "PUT",
    body: JSON.stringify({ active }),
  });
}

export async function getCompletedScheduleJobs(scheduleId: string): Promise<OxylabsScheduledJob[]> {
  const raw = await request(`/schedules/${encodeURIComponent(scheduleId)}/runs`);
  const ids = getExactIntegerValues(raw, "id");
  const data = parseJson<ScheduleRunsResponse>(raw);
  let idIndex = 0;
  const jobs: OxylabsScheduledJob[] = [];
  for (const run of data.runs ?? []) {
    for (const job of run.jobs ?? []) {
      const id = ids[idIndex++];
      const status = job.result_status;
      if (!id || (status !== "pending" && status !== "done" && status !== "faulted" && status !== "failed")) continue;
      jobs.push({ id, resultStatus: status });
    }
  }
  return jobs;
}

export async function getScheduledJobHtml(jobId: string): Promise<string> {
  const raw = await request(`/queries/${encodeURIComponent(jobId)}/results?type=raw`);
  const data = parseJson<ResultResponse>(raw);
  const result = data.results?.[0];
  if (!result || result.status_code !== 200 || !result.content) {
    throw new Error(`Scheduled job ${jobId} did not return successful homepage HTML.`);
  }
  return result.content;
}
