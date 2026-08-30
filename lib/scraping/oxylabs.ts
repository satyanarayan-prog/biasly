export class OxylabsError extends Error {
  statusCode?: number;
  
  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'OxylabsError';
    this.statusCode = statusCode;
  }
}

/**
 * Fetches HTML from a target URL using Oxylabs Universal Scraper Realtime endpoint
 * with Basic Auth, an AbortController timeout of 180 seconds, and safe error handling.
 */
export async function fetchHtml(url: string): Promise<string> {
  const username = process.env.OXY_WSA_USERNAME;
  const password = process.env.OXY_WSA_PASSWORD;
  
  if (!username || !password) {
    throw new OxylabsError('Oxylabs credentials (OXY_WSA_USERNAME / OXY_WSA_PASSWORD) are missing in environment.');
  }

  const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 180000); // 180 seconds timeout

  try {
    const response = await fetch('https://realtime.oxylabs.io/v1/queries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify({
        source: 'universal',
        url: url,
        render: 'html'
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new OxylabsError(`Oxylabs WSA returned HTTP status ${response.status}`, response.status);
    }

    const data = await response.json();
    const result = data?.results?.[0];

    if (!result) {
      throw new OxylabsError('No results returned from Oxylabs query response');
    }

    if (result.status_code !== 200) {
      throw new OxylabsError(`Oxylabs target request failed with status code ${result.status_code}`, result.status_code);
    }

    return result.content || '';
  } catch (err: any) {
    clearTimeout(timeoutId);
    
    if (err.name === 'AbortError') {
      throw new OxylabsError('Oxylabs request timed out after 180 seconds');
    }
    
    if (err instanceof OxylabsError) {
      throw err;
    }
    
    throw new OxylabsError(err.message || 'Error occurred while calling Oxylabs API');
  }
}
