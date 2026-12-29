import { z } from 'zod';

const tokenCountSchema = z.number().int().nonnegative();

const dogfoodSkillSchema = z.object({
  name: z.string().min(1),
  path: z.string().min(1),
  version: z.string().min(1),
  budget: z.object({
    l1Tokens: tokenCountSchema,
    l2Tokens: tokenCountSchema,
    l3Tokens: tokenCountSchema.optional(),
    l3Files: tokenCountSchema,
  }),
  lint: z.object({
    errors: z.number().int().nonnegative(),
    warnings: z.number().int().nonnegative(),
    strictPassed: z.boolean(),
  }),
});

const dogfoodEvalMatrixSchema = z.object({
  skill: z.string().min(1),
  benchmark: z.string().min(1),
  model: z.string().min(1),
  cases: z.number().int().nonnegative(),
  trials: z.number().int().nonnegative(),
  baselinePassRate: z.number().min(0).max(1),
  withSkillPassRate: z.number().min(0).max(1),
  deltaPassRate: z.number().min(-1).max(1),
  avgCostUsd: z.number().min(0),
  avgLatencyMs: z.number().min(0),
  baselineMeanScore: z.number().optional(),
  withSkillMeanScore: z.number().optional(),
  deltaMeanScore: z.number().optional(),
  reportUrl: z.string().url().optional(),
});

export const DogfoodSnapshotSchema = z.object({
  schemaVersion: z.literal('1.0'),
  repo: z.string().url(),
  commit: z.string().min(7),
  tag: z.string().optional(),
  generatedAt: z.string().datetime(),
  skills: z.array(dogfoodSkillSchema),
  evalMatrices: z.array(dogfoodEvalMatrixSchema),
});

export type DogfoodSnapshot = z.infer<typeof DogfoodSnapshotSchema>;

export function parseDogfoodSnapshot(raw: unknown): DogfoodSnapshot {
  return DogfoodSnapshotSchema.parse(raw);
}
