import { getSupabaseAdmin } from '../client';
import {
  OxylabsSchedule,
  InsertOxylabsSchedule,
  OxylabsScheduleRun,
  InsertOxylabsScheduleRun,
} from '../types';

/**
 * Fetch all Oxylabs schedules currently stored in Supabase.
 * Requires admin privileges (service role).
 */
export async function getSchedules(): Promise<OxylabsSchedule[]> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('oxylabs_schedules')
    .select('*');

  if (error) {
    console.error('Error fetching oxylabs schedules:', error);
    throw error;
  }

  return data || [];
}

/**
 * Insert a new schedule record.
 * Requires admin privileges (service role).
 */
export async function insertSchedule(schedule: InsertOxylabsSchedule): Promise<OxylabsSchedule> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('oxylabs_schedules')
    .insert([schedule])
    .select()
    .single();

  if (error) {
    console.error('Error inserting oxylabs schedule:', error);
    throw error;
  }

  return data;
}

export async function getScheduleBySourceId(sourceId: string): Promise<OxylabsSchedule | null> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from("oxylabs_schedules")
    .select("*")
    .eq("source_id", sourceId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Delete a schedule record by its Oxylabs schedule ID string.
 * Requires admin privileges (service role).
 */
export async function deleteScheduleByOxylabsId(oxylabsScheduleId: string): Promise<void> {
  const admin = getSupabaseAdmin();
  const { error } = await admin
    .from('oxylabs_schedules')
    .delete()
    .eq('oxylabs_schedule_id', oxylabsScheduleId);

  if (error) {
    console.error(`Error deleting schedule with Oxylabs ID ${oxylabsScheduleId}:`, error);
    throw error;
  }
}

/**
 * Fetch schedule runs.
 * Requires admin privileges (service role).
 */
export async function getScheduleRuns(limit: number = 50): Promise<OxylabsScheduleRun[]> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('oxylabs_schedule_runs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching schedule runs:', error);
    throw error;
  }

  return data || [];
}

/**
 * Insert a schedule run record.
 * Requires admin privileges (service role).
 */
export async function insertScheduleRun(run: InsertOxylabsScheduleRun): Promise<OxylabsScheduleRun> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('oxylabs_schedule_runs')
    .insert([run])
    .select()
    .single();

  if (error) {
    console.error('Error inserting schedule run:', error);
    throw error;
  }

  return data;
}

/**
 * Update status/processed timestamp for an existing schedule run by its job ID.
 * Requires admin privileges (service role).
 */
export async function updateScheduleRun(
  jobId: string,
  updates: Partial<Omit<OxylabsScheduleRun, 'id' | 'job_id' | 'created_at'>>
): Promise<OxylabsScheduleRun> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('oxylabs_schedule_runs')
    .update(updates)
    .eq('job_id', jobId)
    .select()
    .single();

  if (error) {
    console.error(`Error updating schedule run for job ID ${jobId}:`, error);
    throw error;
  }

  return data;
}

export async function getScheduleRunByJobId(jobId: string): Promise<OxylabsScheduleRun | null> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from("oxylabs_schedule_runs")
    .select("*")
    .eq("job_id", jobId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}
