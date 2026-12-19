import React from 'react';
import type { EpisodeStoryboard } from '../schemas/storyboard';
import { LedgerComposition } from './LedgerComposition';

export const ViralShort: React.FC<{ storyboard: EpisodeStoryboard }> = ({ storyboard }) => {
  return <LedgerComposition storyboard={storyboard} isShort={true} />;
};
