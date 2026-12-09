import { getRegistryIndex } from '@/lib/registry';

export const dynamic = 'force-static';

/** Index for the immutable v1 channel. */
export function GET() {
  return new Response(JSON.stringify(getRegistryIndex('v1'), null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
