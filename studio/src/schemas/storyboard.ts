import { z } from 'zod';

const AccentSchema = z.enum(['gold', 'blue', 'red', 'green']).default('gold');

const BaseSceneSchema = z.object({
  id: z.string().min(1),
  narration: z.string().min(1),
  durationSec: z.number().min(2).max(18),
  accent: AccentSchema.optional(),
  source: z.string().optional(),
  sfx: z.enum(['none', 'whoosh', 'sub-boom', 'click', 'paper']).default('whoosh').optional(),
});

export const HookTitleSceneSchema = BaseSceneSchema.extend({
  type: z.literal('hook-title'),
  kicker: z.string().optional(),
  headline: z.string().min(1),
  subheadline: z.string().optional(),
});

export const KineticStatSceneSchema = BaseSceneSchema.extend({
  type: z.literal('kinetic-stat'),
  label: z.string().min(1),
  value: z.number(),
  prefix: z.string().default(''),
  suffix: z.string().default(''),
  decimals: z.number().int().min(0).max(2).default(0),
  caption: z.string().optional(),
  comparisonPct: z.number().min(0).max(100).optional(),
  comparisonLabel: z.string().optional(),
});

export const ChartPointSchema = z.object({
  label: z.string().min(1),
  value: z.number(),
  highlight: z.boolean().optional(),
});

export const AnimatedChartSceneSchema = BaseSceneSchema.extend({
  type: z.literal('animated-chart'),
  chartType: z.enum(['bar', 'line']).default('bar'),
  title: z.string().min(1),
  unitPrefix: z.string().default(''),
  unitSuffix: z.string().default(''),
  callout: z.string().optional(),
  data: z.array(ChartPointSchema).min(2).max(8),
});

export const WorldMapSceneSchema = BaseSceneSchema.extend({
  type: z.literal('world-map'),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  highlightCountries: z.array(z.string()).min(1),
  marker: z
    .object({
      lon: z.number().min(-180).max(180),
      lat: z.number().min(-90).max(90),
      label: z.string().min(1),
    })
    .optional(),
});

export const NewspaperQuoteSceneSchema = BaseSceneSchema.extend({
  type: z.literal('newspaper-quote'),
  publication: z.string().min(1),
  dateLabel: z.string().optional(),
  headline: z.string().min(1),
  quote: z.string().min(1),
  highlightText: z.string().min(1),
});

export const PhoneMockupSceneSchema = BaseSceneSchema.extend({
  type: z.literal('phone-mockup'),
  appName: z.string().min(1),
  badge: z.string().optional(),
  headline: z.string().min(1),
  priceTag: z.string().optional(),
  subline: z.string().optional(),
  alertText: z.string().optional(),
});

export const ChapterCardSceneSchema = BaseSceneSchema.extend({
  type: z.literal('chapter-card'),
  chapterNumber: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
});

export const SplitCompareSceneSchema = BaseSceneSchema.extend({
  type: z.literal('split-compare'),
  title: z.string().optional(),
  leftTitle: z.string().min(1),
  leftValue: z.string().min(1),
  leftDetail: z.string().optional(),
  rightTitle: z.string().min(1),
  rightValue: z.string().min(1),
  rightDetail: z.string().optional(),
});

export const IronicQuizSceneSchema = BaseSceneSchema.extend({
  type: z.literal('ironic-quiz'),
  letter: z.string().min(1).max(2),
  prompt: z.string().min(1),
  wrongGuess: z.string().min(1),
  ironicAnswer: z.string().min(1),
  realTerm: z.string().optional(),
  narrationSetup: z.string().min(1).optional(),
  narrationPunchline: z.string().min(1).optional(),
  countdownSec: z.number().min(1.0).max(5.0).default(2.2).optional(),
  setupDurSec: z.number().optional(),
});

const DifficultySchema = z.enum(['EASY', 'MEDIUM', 'HARD', 'ONLY 1%']).default('MEDIUM').optional();

export const KelimeOyunuSceneSchema = BaseSceneSchema.extend({
  type: z.literal('kelime-oyunu'),
  clue: z.string().min(1),
  answer: z.string().min(3).max(14),
  revealOrder: z.array(z.number().int().min(0)).min(1).max(5),
  difficulty: DifficultySchema,
  narrationSetup: z.string().min(1).optional(),
  narrationReveal: z.string().min(1).optional(),
  countdownSec: z.number().min(1.5).max(6.0).default(3.0).optional(),
  setupDurSec: z.number().optional(),
});

export const MissingVowelsSceneSchema = BaseSceneSchema.extend({
  type: z.literal('missing-vowels'),
  category: z.string().min(1),
  disemvoweled: z.string().min(1),
  answer: z.string().min(1),
  difficulty: DifficultySchema,
  narrationSetup: z.string().min(1).optional(),
  narrationReveal: z.string().min(1).optional(),
  countdownSec: z.number().min(1.5).max(6.0).default(3.0).optional(),
  setupDurSec: z.number().optional(),
});

export const LingoWordSceneSchema = BaseSceneSchema.extend({
  type: z.literal('lingo-word'),
  clue: z.string().min(1),
  answer: z.string().length(5),
  guesses: z.array(z.string().length(5)).min(1).max(3),
  difficulty: DifficultySchema,
  narrationSetup: z.string().min(1).optional(),
  narrationReveal: z.string().min(1).optional(),
  countdownSec: z.number().min(1.5).max(6.0).default(3.2).optional(),
  setupDurSec: z.number().optional(),
});

export const PassaparolaWheelSceneSchema = BaseSceneSchema.extend({
  type: z.literal('passaparola-wheel'),
  wheelLetters: z.array(z.string().min(1).max(2)).min(6).max(26),
  letter: z.string().min(1).max(2),
  priorStates: z.record(z.string(), z.enum(['correct', 'wrong'])).default({}).optional(),
  question: z.string().min(1),
  guessedAnswer: z.string().min(1),
  correctAnswer: z.string().min(1),
  outcome: z.enum(['correct', 'wrong']),
  category: z.string().optional(),
  narrationSetup: z.string().min(1).optional(),
  narrationReveal: z.string().min(1).optional(),
  countdownSec: z.number().min(1.2).max(4.5).default(1.8).optional(),
  setupDurSec: z.number().optional(),
});

export const DealOrTrapSceneSchema = BaseSceneSchema.extend({
  type: z.literal('deal-or-trap'),
  stage: z.enum(['open-boxes', 'banker-offer', 'final-reveal']),
  playerBox: z.number().int().min(1).max(6).default(4),
  boxes: z
    .array(
      z.object({
        num: z.number().int(),
        value: z.string(),
        opened: z.boolean().default(false),
        isNewOpen: z.boolean().optional(),
      })
    )
    .length(6),
  ladder: z
    .array(
      z.object({
        value: z.string(),
        eliminated: z.boolean().default(false),
        isTop: z.boolean().optional(),
      })
    )
    .min(4)
    .max(8),
  offerAmount: z.string().optional(),
  headline: z.string().min(1),
  subline: z.string().optional(),
  narrationSetup: z.string().optional(),
  narrationReveal: z.string().optional(),
  countdownSec: z.number().min(1.0).max(4.5).default(2.0).optional(),
  setupDurSec: z.number().optional(),
});

export const SplitOrStealSceneSchema = BaseSceneSchema.extend({
  type: z.literal('split-or-steal'),
  potAmount: z.string().default('$100,000'),
  stage: z.enum(['promise', 'reveal-a', 'reveal-b']),
  playerALabel: z.string().default('PLAYER A'),
  playerBLabel: z.string().default('PLAYER B'),
  choiceA: z.enum(['SPLIT', 'STEAL']),
  choiceB: z.enum(['SPLIT', 'STEAL']),
  payoutA: z.string().optional(),
  payoutB: z.string().optional(),
  headline: z.string().min(1),
  subline: z.string().optional(),
  narrationSetup: z.string().optional(),
  narrationReveal: z.string().optional(),
  countdownSec: z.number().min(1.0).max(4.5).default(1.8).optional(),
  setupDurSec: z.number().optional(),
});

export const PressOneButtonSceneSchema = BaseSceneSchema.extend({
  type: z.literal('press-one-button'),
  roundLabel: z.string().optional(),
  redText: z.string().min(1),
  blueText: z.string().min(1),
  redPct: z.number().int().min(1).max(99),
  bluePct: z.number().int().min(1).max(99),
  narrationSetup: z.string().optional(),
  narrationReveal: z.string().optional(),
  countdownSec: z.number().min(1.0).max(4.5).default(2.0).optional(),
  setupDurSec: z.number().optional(),
});

export const EditorialImageSceneSchema = BaseSceneSchema.extend({
  type: z.literal('editorial-image'),
  imageFile: z.string().min(1),
  kicker: z.string().optional(),
  headline: z.string().min(1),
  subheadline: z.string().optional(),
  zoomDirection: z.enum(['in', 'out']).default('in').optional(),
});

export const EditorialCardFlipSceneSchema = BaseSceneSchema.extend({
  type: z.literal('editorial-card-flip'),
  title: z.string().min(1),
  cards: z
    .array(
      z.object({
        label: z.string().min(1),
        frontText: z.string().min(1),
        backText: z.string().min(1),
        note: z.string().optional(),
        accent: z.enum(['red', 'gold', 'slate', 'green']).default('red').optional(),
      })
    )
    .min(2)
    .max(3),
});

export const SceneSchema = z.discriminatedUnion('type', [
  HookTitleSceneSchema,
  KineticStatSceneSchema,
  AnimatedChartSceneSchema,
  WorldMapSceneSchema,
  NewspaperQuoteSceneSchema,
  PhoneMockupSceneSchema,
  ChapterCardSceneSchema,
  SplitCompareSceneSchema,
  IronicQuizSceneSchema,
  KelimeOyunuSceneSchema,
  MissingVowelsSceneSchema,
  LingoWordSceneSchema,
  PassaparolaWheelSceneSchema,
  DealOrTrapSceneSchema,
  SplitOrStealSceneSchema,
  PressOneButtonSceneSchema,
  EditorialImageSceneSchema,
  EditorialCardFlipSceneSchema,
]);

export const WordTimestampSchema = z.object({
  word: z.string(),
  start: z.number(),
  end: z.number(),
});

export const EpisodeStoryboardSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  format: z.enum(['short', 'longform']),
  language: z.string().default('en').optional(),
  fps: z.number().int().min(24).max(60).default(30),
  voice: z.string().default('am_michael'),
  edgeVoice: z.string().optional(),
  ttsRate: z.string().optional(),
  ttsPitch: z.string().optional(),
  bgmStyle: z.enum(['documentary', 'gameshow', 'fun-gameshow']).default('documentary').optional(),
  visualTheme: z.enum(['dark', 'warm-editorial']).default('dark').optional(),
  audioFile: z.string().optional(),
  showCaptions: z.boolean().default(true),
  seriesLabel: z.string().default('THE HIDDEN LEDGER'),
  scenes: z.array(SceneSchema).min(1),
  wordTimestamps: z.array(WordTimestampSchema).optional(),
});

export type Scene = z.infer<typeof SceneSchema>;
export type EpisodeStoryboard = z.infer<typeof EpisodeStoryboardSchema>;
export type WordTimestamp = z.infer<typeof WordTimestampSchema>;

export function getTotalDurationFrames(storyboard: EpisodeStoryboard): number {
  const totalSec = storyboard.scenes.reduce((sum, s) => sum + s.durationSec, 0);
  return Math.max(1, Math.round(totalSec * storyboard.fps));
}
