export const dynamic = 'force-static';

/**
 * Root LLM index for the hub. Each product site owns its own documentation
 * index, so the hub only points at the three origins and their languages.
 */
export function GET() {
  const body = `# Agore

Open-source ecosystem for agentic AI. Documentation indexes:

- [agore-skill — English](https://skill.agore.dev/llms.txt)
- [agore-skill — English docs](https://skill.agore.dev/en/docs)
- [agore-skill — 中文文档](https://skill.agore.dev/zh/docs)
- [agore-eval — English](https://eval.agore.dev/llms.txt)
- [agore-eval — English docs](https://eval.agore.dev/en/docs)
- [agore-eval — 中文文档](https://eval.agore.dev/zh/docs)
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
