import { getRegistryIndex } from '@/lib/registry';

export const dynamic = 'force-static';

/** `/r/registry.json`: the shadcn registry index for discovery and tooling. */
export function GET() {
  return new Response(JSON.stringify(getRegistryIndex(), null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
