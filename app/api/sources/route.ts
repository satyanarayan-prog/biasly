import { NextResponse } from 'next/server';
import { getActiveSources } from '../../../lib/supabase/queries/sources';

export async function GET() {
  try {
    const activeSources = await getActiveSources();
    return NextResponse.json(activeSources);
  } catch (err: any) {
    console.error('[API Sources] Fetching active sources failed:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
