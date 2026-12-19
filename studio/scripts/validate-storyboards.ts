import fs from 'node:fs';
import path from 'node:path';
import { EpisodeStoryboardSchema } from '../src/schemas/storyboard';

const ROOT_DIR = path.resolve(__dirname, '../..');
const SCAN_DIRS = [
  path.join(ROOT_DIR, 'episodes'),
  path.join(ROOT_DIR, 'shorts'),
];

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
  return results.sort();
}

const files = SCAN_DIRS.flatMap(findStoryboards);
if (files.length === 0) {
  console.log('No storyboard.json files found.');
  process.exit(0);
}

let hasError = false;
let totalWarnings = 0;

for (const file of files) {
  const rel = path.relative(ROOT_DIR, file);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`FAIL ${rel}: Invalid JSON (${(err as Error).message})`);
    hasError = true;
    continue;
  }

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
  const maxSceneSec = sb.format === 'short' ? 6.0 : 13.0;
  const warnings: string[] = [];

  for (let i = 0; i < sb.scenes.length; i++) {
    const scene = sb.scenes[i];
    const sceneLimit = scene.type === 'ironic-quiz' ? 14.5 : maxSceneSec;
    if (scene.durationSec > sceneLimit) {
      warnings.push(
        `Scene "${scene.id}" duration ${scene.durationSec}s exceeds pacing target (${sceneLimit}s)`
      );
    }
    if (
      i > 0 &&
      sb.scenes[i - 1].type === scene.type &&
      scene.type !== 'chapter-card' &&
      scene.type !== 'ironic-quiz'
    ) {
      warnings.push(
        `Consecutive duplicate scene type "${scene.type}" at "${sb.scenes[i - 1].id}" -> "${scene.id}"`
      );
    }
    if (scene.type === 'newspaper-quote') {
      if (!scene.quote.toLowerCase().includes(scene.highlightText.toLowerCase())) {
        console.error(
          `FAIL ${rel}: scene "${scene.id}" highlightText not found inside quote`
        );
        hasError = true;
      }
    }
  }

  const totalSec = sb.scenes.reduce((sum, s) => sum + s.durationSec, 0);
  totalWarnings += warnings.length;
  console.log(`PASS ${rel} (${sb.format}, ${sb.scenes.length} scenes, ${totalSec.toFixed(1)}s)`);
  for (const w of warnings) {
    console.warn(`  WARN: ${w}`);
  }
}

console.log(`\nValidated ${files.length} storyboards (warnings: ${totalWarnings}).`);
if (hasError) {
  process.exit(1);
}
