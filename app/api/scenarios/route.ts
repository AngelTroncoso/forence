import { NextResponse } from 'next/server';
import { SCENARIO_LIST } from '@/lib/scenarios';
import { SIGMA_RULES } from '@/lib/forensics';

export const runtime = 'edge';

/**
 * Edge API Route returning catalog metadata for the 5 2026 DFIR scenarios
 * and simplified Sigma detection rules. Zero-cost serverless ready for Vercel.
 */
export async function GET() {
  const sigmaMeta = SIGMA_RULES.map(({ id, title, description, level, tactics, yaml }) => ({
    id,
    title,
    description,
    level,
    tactics,
    yaml,
  }));

  return NextResponse.json(
    {
      platform: 'RetroForensics 2026',
      runtime: 'edge',
      scenarios: SCENARIO_LIST,
      sigmaRules: sigmaMeta,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    }
  );
}
