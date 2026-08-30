import { getSupabaseAdmin } from '../client';
import { SystemLog } from '../types';

/**
 * Write a log entry to the database.
 * Requires admin privileges (service role).
 */
export async function writeLog(
  level: 'info' | 'warn' | 'error',
  message: string,
  payload?: Record<string, unknown> | null
): Promise<SystemLog> {
  const admin = getSupabaseAdmin();
  
  const { data, error } = await admin
    .from('logs')
    .insert([
      {
        level,
        message,
        payload: payload || null,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('Failed to write log to Supabase:', error);
    throw error;
  }

  return data;
}

/**
 * Fetch logs for system status checks.
 * Requires admin privileges (service role).
 */
export async function getLogs(limit: number = 100): Promise<SystemLog[]> {
  const admin = getSupabaseAdmin();
  
  const { data, error } = await admin
    .from('logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Failed to fetch logs from Supabase:', error);
    throw error;
  }

  return data || [];
}

