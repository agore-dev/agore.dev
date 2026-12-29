#!/usr/bin/env node
/**
 * Positive and negative contract checks for lib/dogfood-schema.ts.
 */
import { ZodError } from 'zod';
import { parseDogfoodSnapshot } from '../lib/dogfood-schema.ts';

const validSnapshot = {
  schemaVersion: '1.0',
  repo: 'https://github.com/agore-dev/effective-skills',
  commit: '0123456789abcdef0123456789abcdef01234567',
  tag: 'dogfood-2026-12-29',
  generatedAt: '2026-12-29T04:17:00.000Z',
  skills: [
    {
      name: 'agore-dogfood',
      path: 'skills/agore-dogfood',
      version: '1.2.0',
      budget: { l1Tokens: 80, l2Tokens: 1200, l3Tokens: 3400, l3Files: 3 },
      lint: { errors: 0, warnings: 0, strictPassed: true },
    },
  ],
  evalMatrices: [
    {
      skill: 'agore-dogfood',
      benchmark: 'skill-authoring',
      model: 'example-model',
      cases: 40,
      trials: 3,
      baselinePassRate: 0.62,
      withSkillPassRate: 0.85,
      deltaPassRate: 0.23,
      avgCostUsd: 0.014,
      avgLatencyMs: 920,
      reportUrl: 'https://github.com/agore-dev/effective-skills/actions/runs/1',
    },
  ],
};

const minimalSnapshot = {
  schemaVersion: '1.0',
  repo: 'https://github.com/agore-dev/effective-skills',
  commit: '0123456',
  generatedAt: '2026-12-29T04:17:00Z',
  skills: [
    {
      name: 'agore-dogfood',
      path: 'skills/agore-dogfood',
      version: '1.2.0',
      budget: { l1Tokens: 80, l2Tokens: 1200, l3Files: 0 },
      lint: { errors: 1, warnings: 2, strictPassed: false },
    },
  ],
  evalMatrices: [
    {
      skill: 'agore-dogfood',
      benchmark: 'skill-authoring',
      model: 'example-model',
      cases: 10,
      trials: 1,
      baselinePassRate: 0,
      withSkillPassRate: 1,
      deltaPassRate: -1,
      avgCostUsd: 0,
      avgLatencyMs: 0,
    },
  ],
};

let passed = 0;
const failures = [];

function expectValid(label, raw) {
  try {
    const parsed = parseDogfoodSnapshot(raw);
    if (parsed.schemaVersion !== '1.0') throw new Error('unexpected parsed snapshot');
    passed += 1;
  } catch (error) {
    failures.push(`${label}: expected valid, got ${error.message}`);
  }
}

function expectInvalid(label, mutate) {
  const raw = structuredClone(validSnapshot);
  mutate(raw);
  try {
    parseDogfoodSnapshot(raw);
    failures.push(`${label}: expected rejection, but passed`);
  } catch (error) {
    if (error instanceof ZodError) passed += 1;
    else failures.push(`${label}: expected ZodError, got ${error}`);
  }
}

expectValid('full snapshot', validSnapshot);
expectValid('minimal snapshot with optional fields omitted', minimalSnapshot);

expectInvalid('baselinePassRate > 1', (s) => { s.evalMatrices[0].baselinePassRate = 1.01; });
expectInvalid('withSkillPassRate < 0', (s) => { s.evalMatrices[0].withSkillPassRate = -0.01; });
expectInvalid('deltaPassRate out of range', (s) => { s.evalMatrices[0].deltaPassRate = 1.2; });
expectInvalid('negative avgCostUsd', (s) => { s.evalMatrices[0].avgCostUsd = -0.5; });
expectInvalid('negative avgLatencyMs', (s) => { s.evalMatrices[0].avgLatencyMs = -1; });
expectInvalid('missing top-level commit', (s) => { delete s.commit; });
expectInvalid('commit shorter than 7 chars', (s) => { s.commit = 'abc12'; });
expectInvalid('missing budget.l1Tokens', (s) => { delete s.skills[0].budget.l1Tokens; });
expectInvalid('wrong schemaVersion', (s) => { s.schemaVersion = '2.0'; });
expectInvalid('non-URL repo', (s) => { s.repo = 'not-a-url'; });
expectInvalid('invalid reportUrl', (s) => { s.evalMatrices[0].reportUrl = 'not-a-url'; });
expectInvalid('non-datetime generatedAt', (s) => { s.generatedAt = 'yesterday'; });
expectInvalid('non-boolean strictPassed', (s) => { s.skills[0].lint.strictPassed = 'yes'; });

if (failures.length > 0) {
  console.error(`[dogfood-schema] ${failures.length} failure(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`[dogfood-schema] ok: ${passed} checks passed (2 valid, ${passed - 2} rejected)`);
