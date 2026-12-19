import fs from 'node:fs';
import path from 'node:path';
import { EpisodeStoryboardSchema } from '../src/schemas/storyboard';

const EPISODES_DIR = path.resolve(__dirname, '../../episodes');

function findStoryboards(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findStoryboards(fullPath));
    } else if (entry.name === 'storyboard.json') {
      results.push(fullPath);
    }
  }
  return results;
}

const files = findStoryboards(EPISODES_DIR);
if (files.length === 0) {
  console.log('No storyboard.json files found.');
  process.exit(0);
}

let hasError = false;
for (const file of files) {
  const rel = path.relative(path.resolve(__dirname, '../..'), file);
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const parsed = EpisodeStoryboardSchema.safeParse(raw);
  if (!parsed.success) {
    console.error(`FAIL ${rel}:`);
    for (const issue of parsed.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    hasError = true;
    continue;
  }

  const sb = parsed.data;
  const maxSceneSec = sb.format === 'short' ? 6.0 : 7.5;
  const warnings: string[] = [];

  for (let i = 0; i < sb.scenes.length; i++) {
    const scene = sb.scenes[i];
    if (scene.durationSec > maxSceneSec) {
      warnings.push(
        `Scene "${scene.id}" duration ${scene.durationSec}s exceeds pacing target (${maxSceneSec}s)`
      );
    }
    if (i > 0 && sb.scenes[i - 1].type === scene.type && scene.type !== 'chapter-card') {
      warnings.push(
        `Consecutive duplicate scene type "${scene.type}" at "${sb.scenes[i - 1].id}" -> "${scene.id}"`
      );
    }
  }

  const totalSec = sb.scenes.reduce((sum, s) => sum + s.durationSec, 0);
  console.log(`PASS ${rel} (${sb.format}, ${sb.scenes.length} scenes, ${totalSec.toFixed(1)}s)`);
  for (const w of warnings) {
    console.warn(`  WARN: ${w}`);
  }
}

if (hasError) {
  process.exit(1);
}
