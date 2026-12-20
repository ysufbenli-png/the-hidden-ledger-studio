import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import type { EpisodeStoryboard, Scene } from '../schemas/storyboard';
import { FilmBackdrop } from '../components/FilmBackdrop';
import { SceneWrapper } from '../components/SceneWrapper';
import { HookTitle } from '../components/HookTitle';
import { KineticStat } from '../components/KineticStat';
import { AnimatedChart } from '../components/AnimatedChart';
import { AnimatedWorldMap } from '../components/AnimatedWorldMap';
import { NewspaperHighlight } from '../components/NewspaperHighlight';
import { PhoneMockup } from '../components/PhoneMockup';
import { ChapterCard } from '../components/ChapterCard';
import { SplitCompare } from '../components/SplitCompare';
import { IronicQuizCard } from '../components/IronicQuizCard';
import { KelimeOyunuCard } from '../components/KelimeOyunuCard';
import { MissingVowelsCard } from '../components/MissingVowelsCard';
import { LingoWordCard } from '../components/LingoWordCard';
import { PassaparolaWheel } from '../components/PassaparolaWheel';
import { DealOrTrapCard } from '../components/DealOrTrapCard';
import { SplitOrStealCard } from '../components/SplitOrStealCard';
import { PressOneButtonCard } from '../components/PressOneButtonCard';
import { EditorialImage } from '../components/EditorialImage';
import { EditorialCardFlip } from '../components/EditorialCardFlip';
import { WordSyncedCaptions } from '../components/WordSyncedCaptions';

const SEAMLESS_STAGE_TYPES = new Set([
  'passaparola-wheel',
  'deal-or-trap',
  'split-or-steal',
  'press-one-button',
]);

function renderScene(
  scene: Scene,
  isShort: boolean,
  bgmStyle?: 'documentary' | 'gameshow' | 'fun-gameshow',
  visualTheme?: 'dark' | 'warm-editorial',
  computedPriorStates?: Record<string, 'correct' | 'wrong'>
): React.ReactNode {
  switch (scene.type) {
    case 'hook-title':
      return <HookTitle {...scene} isShort={isShort} bgmStyle={bgmStyle} visualTheme={visualTheme} />;
    case 'kinetic-stat':
      return <KineticStat {...scene} isShort={isShort} />;
    case 'animated-chart':
      return <AnimatedChart {...scene} isShort={isShort} />;
    case 'world-map':
      return <AnimatedWorldMap {...scene} isShort={isShort} />;
    case 'newspaper-quote':
      return <NewspaperHighlight {...scene} isShort={isShort} />;
    case 'phone-mockup':
      return <PhoneMockup {...scene} isShort={isShort} />;
    case 'chapter-card':
      return <ChapterCard {...scene} isShort={isShort} visualTheme={visualTheme} />;
    case 'split-compare':
      return <SplitCompare {...scene} isShort={isShort} visualTheme={visualTheme} />;
    case 'ironic-quiz':
      return <IronicQuizCard {...scene} isShort={isShort} />;
    case 'kelime-oyunu':
      return <KelimeOyunuCard {...scene} isShort={isShort} />;
    case 'missing-vowels':
      return <MissingVowelsCard {...scene} isShort={isShort} />;
    case 'lingo-word':
      return <LingoWordCard {...scene} isShort={isShort} />;
    case 'passaparola-wheel':
      return (
        <PassaparolaWheel
          {...scene}
          isShort={isShort}
          computedPriorStates={computedPriorStates}
        />
      );
    case 'deal-or-trap':
      return <DealOrTrapCard {...scene} isShort={isShort} />;
    case 'split-or-steal':
      return <SplitOrStealCard {...scene} isShort={isShort} />;
    case 'press-one-button':
      return <PressOneButtonCard {...scene} isShort={isShort} />;
    case 'editorial-image':
      return <EditorialImage {...scene} isShort={isShort} visualTheme={visualTheme} />;
    case 'editorial-card-flip':
      return <EditorialCardFlip {...scene} isShort={isShort} visualTheme={visualTheme} />;
  }
}

export const LedgerComposition: React.FC<{ storyboard: EpisodeStoryboard; isShort: boolean }> = ({
  storyboard,
  isShort,
}) => {
  const { fps } = useVideoConfig();

  let cursorFrame = 0;
  let runningWheelStates: Record<string, 'correct' | 'wrong'> = {};
  const scheduled = storyboard.scenes.map((scene, index) => {
    const durationInFrames = Math.max(1, Math.round(scene.durationSec * fps));
    const from = cursorFrame;
    cursorFrame += durationInFrames;

    let priorStatesSnapshot: Record<string, 'correct' | 'wrong'> | undefined;
    if (scene.type === 'passaparola-wheel') {
      priorStatesSnapshot = { ...(scene.priorStates ?? {}), ...runningWheelStates };
      runningWheelStates = {
        ...runningWheelStates,
        [scene.letter]: scene.outcome,
      };
    }

    return { scene, index, from, durationInFrames, priorStatesSnapshot };
  });

  return (
    <AbsoluteFill>
      <FilmBackdrop
        isShort={isShort}
        bgmStyle={storyboard.bgmStyle}
        visualTheme={storyboard.visualTheme}
      />

      {scheduled.map(({ scene, index, from, durationInFrames, priorStatesSnapshot }) => {
        const isSeamless = SEAMLESS_STAGE_TYPES.has(scene.type);
        const prevIsSame = index > 0 && scheduled[index - 1].scene.type === scene.type;
        const nextIsSame =
          index < scheduled.length - 1 && scheduled[index + 1].scene.type === scene.type;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            <SceneWrapper
              durationInFrames={durationInFrames}
              isShort={isShort}
              seriesLabel={storyboard.seriesLabel}
              source={scene.source}
              sceneIndex={index}
              totalScenes={storyboard.scenes.length}
              bgmStyle={storyboard.bgmStyle}
              visualTheme={storyboard.visualTheme}
              noFadeIn={isSeamless && prevIsSame}
              noFadeOut={isSeamless && nextIsSame}
              staticCamera={scene.type === 'editorial-image' || isSeamless}
            >
              {renderScene(
                scene,
                isShort,
                storyboard.bgmStyle,
                storyboard.visualTheme,
                priorStatesSnapshot
              )}
            </SceneWrapper>
          </Sequence>
        );
      })}

      {storyboard.showCaptions && (
        <WordSyncedCaptions
          words={storyboard.wordTimestamps}
          isShort={isShort}
          bgmStyle={storyboard.bgmStyle}
        />
      )}

      {storyboard.audioFile && <Audio src={staticFile(storyboard.audioFile)} />}
    </AbsoluteFill>
  );
};
