import rawSnapshot from '@/data/dogfood/effective-skills.json';
import { parseDogfoodSnapshot } from './dogfood-schema';

export const dogfoodSnapshot = parseDogfoodSnapshot(rawSnapshot);

export const dogfoodRepoLabel =
  new URL(dogfoodSnapshot.repo).pathname.replace(/^\//, '') || dogfoodSnapshot.repo;
export const dogfoodShortCommit = dogfoodSnapshot.commit.slice(0, 7);

export interface DogfoodPreviewLine {
  text: string;
  tone?: 'default' | 'muted' | 'accent';
}

function formatRate(rate: number) {
  return `${(rate * 100).toFixed(1)}%`;
}

function formatSigned(value: number) {
  return value > 0 ? `+${value}` : String(value);
}

export const dogfoodSkillCommands = {
  inspectAndLint: 'agore skill inspect && agore skill lint --strict',
};

export const dogfoodSkillPreviewLines: DogfoodPreviewLine[] = [
  ...dogfoodSnapshot.skills.flatMap((skill): DogfoodPreviewLine[] => [
    { text: `${skill.name}   v${skill.version}   ${skill.path}`, tone: 'accent' },
    {
      text: `L1 ${skill.budget.l1Tokens} tokens · L2 ${skill.budget.l2Tokens} tokens · L3 ${skill.budget.l3Files} files`,
    },
  ]),
  { text: '' },
  (() => {
    const errors = dogfoodSnapshot.skills.reduce((sum, s) => sum + s.lint.errors, 0);
    const warnings = dogfoodSnapshot.skills.reduce((sum, s) => sum + s.lint.warnings, 0);
    const strictOk = dogfoodSnapshot.skills.every((s) => s.lint.strictPassed);
    return {
      text: `${strictOk ? '✓' : '✗'} strict lint: ${errors} errors, ${warnings} warnings across ${dogfoodSnapshot.skills.length} skills`,
      tone: strictOk ? ('accent' as const) : ('default' as const),
    };
  })(),
];

const primaryEval = dogfoodSnapshot.evalMatrices[0];

export const dogfoodEvalCommand = primaryEval
  ? `agore eval eval skills/${primaryEval.skill}/evals/eval.glm.yaml`
  : 'agore eval eval';

export const dogfoodEvalPreviewLines: DogfoodPreviewLine[] = primaryEval
  ? [
      { text: primaryEval.benchmark, tone: 'muted' },
      { text: `model: ${primaryEval.model}` },
      {
        text: `cases: ${primaryEval.cases} · trials: ${primaryEval.trials} · pass_rate: ${formatRate(primaryEval.baselinePassRate)} → ${formatRate(primaryEval.withSkillPassRate)}`,
      },
      ...(primaryEval.baselineMeanScore !== undefined && primaryEval.withSkillMeanScore !== undefined
        ? [
            {
              text: `mean_score: ${primaryEval.baselineMeanScore} → ${primaryEval.withSkillMeanScore}${primaryEval.deltaMeanScore !== undefined ? ` (${formatSigned(primaryEval.deltaMeanScore)})` : ''}`,
              tone: 'accent' as const,
            },
          ]
        : []),
      {
        text: `cost_usd: $${primaryEval.avgCostUsd.toFixed(4)} · latency: ${primaryEval.avgLatencyMs}ms`,
      },
    ]
  : [];

export const dogfoodPrimarySkill = dogfoodSnapshot.skills[0];
export const dogfoodMaxL1Tokens = Math.max(
  1,
  ...dogfoodSnapshot.skills.map((skill) => skill.budget.l1Tokens),
);
export const dogfoodPrimaryEval = primaryEval;
