export const dynamic = 'force-static';

/**
 * Root LLM index. It intentionally stays small: four links, one per product
 * and language. Each product page list lives at `/{lang}/{product}/llms.txt`.
 */
export function GET() {
  const body = `# Agore

Open-source ecosystem for agentic AI. Documentation indexes:

- [agore-skill — English](/en/skill/llms.txt)
- [agore-skill — 中文](/zh/skill/llms.txt)
- [agore-eval — English](/en/eval/llms.txt)
- [agore-eval — 中文](/zh/eval/llms.txt)
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
