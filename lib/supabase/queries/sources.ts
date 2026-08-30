import { supabase, getSupabaseAdmin } from '../client';
import { Source, InsertSource } from '../types';

/**
 * Fetch all active sources from the database.
 * Accessible publicly.
 */
export async function getActiveSources(): Promise<Source[]> {
  const { data, error } = await supabase
    .from('sources')
    .select('*')
    .eq('active', true)
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching active sources:', error);
    throw error;
  }

  return data || [];
}

/**
 * Fetch all sources (active or inactive).
 * Accessible publicly.
 */
export async function getAllSources(): Promise<Source[]> {
  const { data, error } = await supabase
    .from('sources')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching all sources:', error);
    throw error;
  }

  return data || [];
}

/**
 * Insert a new source.
 * Requires admin privileges (service role).
 */
export async function insertSource(source: InsertSource): Promise<Source> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('sources')
    .insert([source])
    .select()
    .single();

  if (error) {
    console.error('Error inserting source:', error);
    throw error;
  }

  return data;
}

/**
 * Update an existing source by ID.
 * Requires admin privileges (service role).
 */
export async function updateSource(id: string, updates: Partial<InsertSource>): Promise<Source> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('sources')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating source:', error);
    throw error;
  }

  return data;
}

