import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { benchmark } from '../website/content/sources.mjs';

const archiveRoot = process.argv[2];
assert.ok(archiveRoot, 'Usage: node scripts/verify-archive.mjs path/to/public-soup-snapshot');
const base = resolve(archiveRoot);
const resultBytes = await readFile(join(base, 'results/result.json'));
const result = JSON.parse(resultBytes);
const checks = JSON.parse(await readFile(join(base, 'results/checks.json'), 'utf8'));
const resultDigest = createHash('sha256').update(resultBytes).digest('hex');
assert.equal(resultDigest, checks.result_sha256, 'Archived checks must refer to these exact result bytes');

const solution = join(base, 'solution');
const files = (await readdir(solution, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && !entry.parentPath.split(sep).includes('__pycache__'))
  .map((entry) => relative(solution, join(entry.parentPath, entry.name)).split(sep).join('/'))
  .sort();
const digest = createHash('sha256');
for (const name of files) {
  digest.update(name).update(await readFile(join(solution, name)));
}
const solutionDigest = digest.digest('hex');
assert.equal(solutionDigest, checks.solution_sha256, 'Archived checks must refer to this solution tree');

for (const [variant, side] of [['base', 'before'], ['solution', 'after']]) {
  const runs = result.runs[variant];
  assert.equal(runs.length, 2);
  assert.ok(runs.every((run) => run.exit_code === 0 && run.metrics.steps === 64));
  const wallTime = (runs[0].wall_s + runs[1].wall_s) / 2;
  assert.ok(Math.abs(wallTime - benchmark.time[side]) <= 0.00501);
  assert.equal(Math.max(...runs.map((run) => run.gpu_peak_mib)), benchmark.memory[side]);
  assert.equal(result.summary[variant].wall_s, benchmark.time[side]);
  assert.equal(result.evals[variant].mean_loss, benchmark.loss[side]);
  assert.equal(result.evals[variant].rows, 256);
}

assert.equal(checks.checks.length, benchmark.checksTotal);
assert.equal(checks.checks.filter(({ ok }) => ok).length, benchmark.checksPassed);
assert.ok(checks.checks.find(({ check }) => check.startsWith('4.')).detail.startsWith(`${benchmark.kernelShare}%`));
assert.ok(checks.checks.find(({ check }) => check.startsWith('10.')).detail.startsWith(
  `${benchmark.regressionsPassed} passed, ${benchmark.regressionWarnings} warnings`,
));

console.log(JSON.stringify({
  verifiedAt: new Date().toISOString(),
  resultSha256: resultDigest,
  solutionSha256: solutionDigest,
  archivedSoupVersion: result.versions['soup-cli'],
  wallSeconds: [benchmark.time.before, benchmark.time.after],
  speedup: +(benchmark.time.before / benchmark.time.after).toFixed(4),
  peakMemoryMiB: [benchmark.memory.before, benchmark.memory.after],
  memoryReductionPct: +(100 * (1 - benchmark.memory.after / benchmark.memory.before)).toFixed(2),
  evaluationLoss: [benchmark.loss.before, benchmark.loss.after],
  relativeLossChangePct: +(100 * (benchmark.loss.after / benchmark.loss.before - 1)).toFixed(3),
  challengeChecksPassed: benchmark.checksPassed,
  regressionTestsPassed: benchmark.regressionsPassed,
  regressionWarnings: benchmark.regressionWarnings,
  minimumKernelSharePct: benchmark.kernelShare,
  verification: 'Archive integrity and arithmetic. GPU benchmark execution was outside this run.',
}, null, 2));
