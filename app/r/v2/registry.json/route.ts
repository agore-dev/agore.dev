import { getRegistryIndex } from '@/lib/registry';

export const dynamic = 'force-static';

/** Index for the immutable v2 channel. */
export function GET() {
  return new Response(JSON.stringify(getRegistryIndex('v2'), null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
