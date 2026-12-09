import { tokensV2, tokensV2Files } from '@/lib/tokens';

export const dynamic = 'force-static';
export const dynamicParams = false;

/**
 * `/tokens/v2.css` (mutable pointer), `/tokens/v2.<sha256>.css` (immutable)
 * and `/tokens/v2.json` (digest manifest). Served as real files by the
 * static export, so consumers can link or `@import` without npm.
 */
export function generateStaticParams() {
  return tokensV2Files.map((file) => ({ file }));
}

export function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  return params.then(({ file }) => {
    if (file === 'v2.css' || file === tokensV2.immutable.slice('/tokens/'.length)) {
      return new Response(tokensV2.css, {
        headers: { 'Content-Type': 'text/css; charset=utf-8' },
      });
    }
    if (file === 'v2.json') {
      return new Response(
        JSON.stringify(
          {
            version: tokensV2.version,
            sha256: tokensV2.sha256,
            mutable: tokensV2.mutable,
            immutable: tokensV2.immutable,
            docs: tokensV2.docs,
            contents: ['core tokens', 'brand tokens', '--agore-* defaults', 'typography'],
          },
          null,
          2,
        ),
        { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
      );
    }
    return new Response('Not found', { status: 404 });
  });
}
