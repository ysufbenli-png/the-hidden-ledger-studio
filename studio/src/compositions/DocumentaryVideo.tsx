import React from 'react';
import type { EpisodeStoryboard } from '../schemas/storyboard';
import { LedgerComposition } from './LedgerComposition';

export const DocumentaryVideo: React.FC<{ storyboard: EpisodeStoryboard }> = ({ storyboard }) => {
  return <LedgerComposition storyboard={storyboard} isShort={false} />;
};
