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
import { WordSyncedCaptions } from '../components/WordSyncedCaptions';

function renderScene(scene: Scene, isShort: boolean): React.ReactNode {
  switch (scene.type) {
    case 'hook-title':
      return <HookTitle {...scene} isShort={isShort} />;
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
      return <ChapterCard {...scene} isShort={isShort} />;
    case 'split-compare':
      return <SplitCompare {...scene} isShort={isShort} />;
    case 'ironic-quiz':
      return <IronicQuizCard {...scene} isShort={isShort} />;
    case 'kelime-oyunu':
      return <KelimeOyunuCard {...scene} isShort={isShort} />;
    case 'missing-vowels':
      return <MissingVowelsCard {...scene} isShort={isShort} />;
    case 'lingo-word':
      return <LingoWordCard {...scene} isShort={isShort} />;
  }
}

export const LedgerComposition: React.FC<{ storyboard: EpisodeStoryboard; isShort: boolean }> = ({
  storyboard,
  isShort,
}) => {
  const { fps } = useVideoConfig();

  let cursorFrame = 0;
  const scheduled = storyboard.scenes.map((scene, index) => {
    const durationInFrames = Math.max(1, Math.round(scene.durationSec * fps));
    const from = cursorFrame;
    cursorFrame += durationInFrames;
    return { scene, index, from, durationInFrames };
  });

  return (
    <AbsoluteFill>
      <FilmBackdrop isShort={isShort} bgmStyle={storyboard.bgmStyle} />

      {scheduled.map(({ scene, index, from, durationInFrames }) => (
        <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
          <SceneWrapper
            durationInFrames={durationInFrames}
            isShort={isShort}
            seriesLabel={storyboard.seriesLabel}
            source={scene.source}
            sceneIndex={index}
            totalScenes={storyboard.scenes.length}
          >
            {renderScene(scene, isShort)}
          </SceneWrapper>
        </Sequence>
      ))}

      {storyboard.showCaptions && (
        <WordSyncedCaptions words={storyboard.wordTimestamps} isShort={isShort} />
      )}

      {storyboard.audioFile && <Audio src={staticFile(storyboard.audioFile)} />}
    </AbsoluteFill>
  );
};
