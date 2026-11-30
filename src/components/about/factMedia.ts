import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Gamepad2, Microscope, Trophy, UtensilsCrossed, Sparkles, Code2, PenTool, Music, BookOpen, Plane } from 'lucide-react';
import { SpineArt, PlateArt, PitchArt, PlainArt } from './FactArt';
import arsenalPhoto from '@/assets/facts/arsenal.webp';
import beansPhoto from '@/assets/facts/beans-plantain.webp';
import ghostShot from '@/assets/games/ghost.webp';
import ghostVideo from '@/assets/games/ghost.mp4';
import rdrShot from '@/assets/games/rdr2.webp';
import rdrVideo from '@/assets/games/rdr2.mp4';
import spideyShot from '@/assets/games/spiderman2.webp';
import spideyVideo from '@/assets/games/spiderman2.mp4';

/**
 * Pictures for the About page "Random facts".
 *
 * Each fact gets its picture from its words, so a fact edited in Admin still finds the right one.
 * To use a real photo: put an optimised .webp in src/assets/facts/, import it here and set `photo`
 * (with `credit` when the licence asks for one, e.g. a Wikimedia Commons CC BY-SA photo).
 * Until then the original illustration (`Art`) is shown.
 */
export interface FactMedia {
  match: RegExp;
  Icon: LucideIcon;
  Art: ComponentType;
  photo?: string;
  /** What the photo shows, for screen readers. Only used with a real photo. */
  alt?: string;
  /** Attribution line required by the photo's licence, shown small under the card. */
  credit?: string;
  /** Focal point for the crop (CSS object-position), so the subject stays in the short card picture. */
  pos?: string;
}

export const FACT_MEDIA: FactMedia[] = [
  // Keywords include the site's 11 languages, so translated facts find their picture too.
  { match: /anatom|science|biology|medic|анатом|التشريح|jikin ɗan adam/i, Icon: Microscope, Art: SpineArt },
  { match: /beans|plantain|dodo|food|jollof|rice|swallow|amala|haricot|frijol|plátano|bohnen|kochbanan|feijão|banana|фасол|плантан|الفاصوليا|الموز|ẹ̀wà|dòdò|wake|agwa|ọgẹdẹ/i, Icon: UtensilsCrossed, Art: PlateArt,
    photo: beansPhoto, alt: 'A bowl of stewed beans topped with fried plantain (dodo)', pos: '50% 40%' },
  { match: /football|arsenal|gunners|coyg|premier league|epl|арсенал|أرسنال/i, Icon: Trophy, Art: PitchArt,
    photo: arsenalPhoto, alt: 'Arsenal players celebrating with the Premier League trophy', pos: '50% 38%' },
  { match: /code|coding|developer|program/i, Icon: Code2, Art: PlainArt },
  { match: /design|sketch|figma|draw/i, Icon: PenTool, Art: PlainArt },
  { match: /music|song|guitar|piano|sing/i, Icon: Music, Art: PlainArt },
  { match: /book|read|novel/i, Icon: BookOpen, Art: PlainArt },
  { match: /travel|trip|fly|flight|countr/i, Icon: Plane, Art: PlainArt },
];

export const mediaFor = (fact: string): FactMedia =>
  FACT_MEDIA.find(m => m.match.test(fact)) ?? { match: /.*/, Icon: Sparkles, Art: PlainArt };

/** Facts about the console are shown as the game shelf instead of as a card of their own. */
export const isGamingFact = (fact: string) => /ps5|playstation|xbox|console|on my ps/i.test(fact);

export const GamingIcon = Gamepad2;

/**
 * The PS5 shelf. Titles stay real text; `genreKey` is translated.
 * `shot`: a PS5 screenshot (Create button) in src/assets/games/, used when present; otherwise the
 * original footer scene `scene` is shown, re-framed with `par` so its focal point stays in view.
 */
export interface Game {
  id: string;
  title: string;
  genreKey: string;
  scene: 'moonlit' | 'frontier' | 'city';
  par: string;
  shot?: string;
  /** A short silent gameplay loop (src/assets/games), played only while the tile is on screen. */
  video?: string;
}

export const GAMES: Game[] = [
  { id: 'ghost', title: 'Ghost of Tsushima', genreKey: 'aboutIntro.gameGenreGhost', scene: 'moonlit', par: 'xMinYMax slice', shot: ghostShot, video: ghostVideo },
  { id: 'rdr2', title: 'Red Dead Redemption 2', genreKey: 'aboutIntro.gameGenreRdr', scene: 'frontier', par: 'xMaxYMax slice', shot: rdrShot, video: rdrVideo },
  { id: 'spiderman2', title: 'Marvel’s Spider-Man 2', genreKey: 'aboutIntro.gameGenreSpidey', scene: 'city', par: 'xMaxYMax slice', shot: spideyShot, video: spideyVideo },
];
