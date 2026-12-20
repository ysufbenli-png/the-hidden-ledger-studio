import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadPlayfair } from '@remotion/google-fonts/PlayfairDisplay';
import { loadFont as loadJetBrains } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadFredoka } from '@remotion/google-fonts/Fredoka';

const inter = loadInter('normal', { weights: ['500', '600', '700', '800'], subsets: ['latin', 'latin-ext'] });
const playfair = loadPlayfair('normal', { weights: ['600', '700', '800'], subsets: ['latin', 'latin-ext'] });
const jetbrains = loadJetBrains('normal', { weights: ['500', '700'], subsets: ['latin', 'latin-ext'] });
const fredoka = loadFredoka('normal', { weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export const FONT_FAMILIES = {
  sans: `${inter.fontFamily}, "Segoe UI", Arial, sans-serif`,
  serif: `${playfair.fontFamily}, "Georgia", "Times New Roman", serif`,
  mono: `${jetbrains.fontFamily}, "Consolas", monospace`,
  display: `${fredoka.fontFamily}, "Segoe UI", Arial, sans-serif`,
} as const;
