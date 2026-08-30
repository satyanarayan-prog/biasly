import { NextRequest, NextResponse } from 'next/server';
import { validateAdminSecret } from '../../../lib/auth/admin-auth';
import { runManualScrape } from '../../../lib/pipeline/scrape';

export async function POST(request: NextRequest) {
  const adminSecretHeader = request.headers.get('x-biasly-admin-secret');
  
  if (!validateAdminSecret(adminSecretHeader)) {
    console.warn("[API Scrape] Unauthorized scrape request attempt.");
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const { sources, limitPerSource, limit } = body;

    // Support both limitPerSource (reference system) and limit (fallback)
    const finalLimit = typeof limitPerSource === 'number' ? limitPerSource : (typeof limit === 'number' ? limit : undefined);

    console.log(`[API Scrape] Triggering manual scrape. Sources: ${sources || 'all'}, limitPerSource: ${finalLimit || 'default (5)'}`);
    
    const summary = await runManualScrape({
      sources: Array.isArray(sources) ? sources : undefined,
      limitPerSource: finalLimit
    });

    return NextResponse.json(summary);
  } catch (err: any) {
    console.error('[API Scrape] Scraper endpoint encountered error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
