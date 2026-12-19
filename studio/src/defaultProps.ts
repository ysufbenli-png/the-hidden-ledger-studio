import type { EpisodeStoryboard } from './schemas/storyboard';

export const DEFAULT_SHORT_STORYBOARD: EpisodeStoryboard = {
  id: 'ep01-short-01',
  title: "The 3-Second Trick Hidden Inside 'Free' Apps",
  format: 'short',
  fps: 30,
  voice: 'am_michael',
  showCaptions: true,
  seriesLabel: 'THE HIDDEN LEDGER',
  scenes: [
    {
      id: 'hook',
      type: 'hook-title',
      kicker: 'HIDDEN ECONOMICS',
      headline: 'Why "Free" Apps Make $142 Billion',
      subheadline: 'You are not the customer. You are the trigger.',
      narration:
        'You never paid a dollar for that free app — and that is exactly how it makes a fortune.',
      durationSec: 4.5,
      accent: 'gold',
      sfx: 'sub-boom',
    },
    {
      id: 'stat-revenue',
      type: 'kinetic-stat',
      label: 'Global In-App Spending',
      value: 142,
      prefix: '$',
      suffix: 'B',
      decimals: 0,
      caption: 'Consumers spent over $142 billion inside mobile apps in a single year.',
      comparisonPct: 86,
      comparisonLabel: 'Revenue from "free-to-download" apps',
      narration:
        'Every year, users pour roughly 142 billion dollars into mobile apps. Over four fifths of that comes from apps that cost zero to install.',
      durationSec: 5.0,
      accent: 'gold',
      source: 'data.ai / Sensor Tower State of Mobile',
      sfx: 'whoosh',
    },
  ],
};

export const DEFAULT_LONGFORM_STORYBOARD: EpisodeStoryboard = {
  id: 'ep01-longform-preview',
  title: "The $100 Billion Trap Hidden Inside 'Free' Apps",
  format: 'longform',
  fps: 30,
  voice: 'am_michael',
  showCaptions: true,
  seriesLabel: 'THE HIDDEN LEDGER',
  scenes: [
    {
      id: 'cold-open',
      type: 'hook-title',
      kicker: 'DOCUMENTARY · EPISODE 01',
      headline: "The $100 Billion Trap Inside 'Free' Apps",
      subheadline: 'How tiny behavioral nudges quietly turned free software into the richest machine on Earth.',
      narration:
        'In 2008, paying ninety-nine cents for an app felt normal. Today, almost every top app is free — and somehow makes ten times more money.',
      durationSec: 5.5,
      accent: 'gold',
      sfx: 'sub-boom',
    },
  ],
};
