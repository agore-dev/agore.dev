/**
 * Postbuild step for the static export.
 *
 * Two things cannot be expressed by Next's export alone:
 *
 * 1. The per-page markdown files live under `out/llms.mdx/**` because a route
 *    handler cannot share a path with a page. This script copies them to the
 *    real URL (`out/en/skill/docs/user/tutorials.md`), so every page listed in
 *    `llms.txt` resolves as a plain file on any static host.
 * 2. The 404 page is rendered by Next but a static host expects `404.html`;
 *    Next already writes it, so nothing else is needed here.
 */
import { cp, rm } from 'node:fs/promises';
import path from 'node:path';

const outDir = path.resolve(import.meta.dirname, '..', 'out');
const markdownDir = path.join(outDir, 'llms.mdx');

try {
  await cp(markdownDir, outDir, { recursive: true, force: true });
  await rm(markdownDir, { recursive: true, force: true });
  console.log('postbuild-export: copied out/llms.mdx/** -> out/**');
} catch (error) {
  console.error('postbuild-export: no out/llms.mdx directory was generated', error);
  process.exitCode = 1;
}
