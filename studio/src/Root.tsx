import React from 'react';
import { Composition } from 'remotion';
import { DocumentaryVideo } from './compositions/DocumentaryVideo';
import { ViralShort } from './compositions/ViralShort';
import {
  getTotalDurationFrames,
  type EpisodeStoryboard,
} from './schemas/storyboard';
import { DEFAULT_LONGFORM_STORYBOARD, DEFAULT_SHORT_STORYBOARD } from './defaultProps';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ViralShort"
        component={ViralShort}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={getTotalDurationFrames(DEFAULT_SHORT_STORYBOARD)}
        defaultProps={{ storyboard: DEFAULT_SHORT_STORYBOARD }}
        calculateMetadata={({ props }) => {
          const sb = props.storyboard as EpisodeStoryboard;
          return {
            fps: sb.fps ?? 30,
            durationInFrames: getTotalDurationFrames(sb),
          };
        }}
      />
      <Composition
        id="DocumentaryVideo"
        component={DocumentaryVideo}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={getTotalDurationFrames(DEFAULT_LONGFORM_STORYBOARD)}
        defaultProps={{ storyboard: DEFAULT_LONGFORM_STORYBOARD }}
        calculateMetadata={({ props }) => {
          const sb = props.storyboard as EpisodeStoryboard;
          return {
            fps: sb.fps ?? 30,
            durationInFrames: getTotalDurationFrames(sb),
          };
        }}
      />
    </>
  );
};
