/**
 * Everything on the Westeros Trivia page comes from the app itself (repo thintallqomar/westeros-trivia, Dec 16 2026):
 * the heraldry tokens (apps/app/DESIGN.md, design/tokens.json), the questions and their two extra wordings (packages/engine),
 * the eight houses and titles (engine progress.ts) and the cast portraits (apps/app/src/cast/cast.ts, dark theme).
 * No player numbers, reviews or results exist, so none are shown.
 */

export const SLUG = 'westeros-trivia';
export const LIVE_URL = 'https://westeros-trivia.slimwing.workers.dev/';

export const SEO = {
  title: 'Westeros Trivia: a heraldic quiz game, designed and built by Qomardeen Tijani',
  description:
    'Westeros Trivia is a live quiz game for Game of Thrones, House of the Dragon and A Knight of the Seven Kingdoms: 1,724 questions, each written three ways, Solo, Daily Raven, Wildfire, Party and Online play, and a design system drawn from heraldry. Designed by Qomardeen Tijani, who directed the build with AI tools.',
};

export const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;700&family=Grenze+Gotisch:wght@500;600;700&display=swap';
export const DISPLAY = "'Grenze Gotisch', 'UnifrakturMaguntia', Georgia, serif";
export const BODY = "'Atkinson Hyperlegible Next', 'Atkinson Hyperlegible', system-ui, sans-serif";

/** The app's tinctures. Metals: argent, or. Colours: azure, gules, vert, sable. */
export const T = {
  ground: '#EEF0F3',
  argent: '#FFFFFF',
  or: '#E0A526',
  orShade: '#A9770C',
  azure: '#1D4F9E',
  azureTint: '#E5ECF8',
  gules: '#B42B22',
  vert: '#1F6F45',
  sable: '#16171B',
  ink2: '#474A54',
  muted: '#595D67',
  line: '#7A7E88',
  /* The app's dark surfaces, used for the playable card so it looks like the game. */
  dBg: '#15161A',
  dSurface: '#1F2127',
  dRaised: '#2A2D35',
  dText: '#F3F4F6',
  dText2: '#B9BCC5',
  dDivider: '#343842',
  dFocus: '#8DB0EE',
  dGold: '#E8B23A',
} as const;

export const TINCTURES = [
  { name: 'Argent', kind: 'metal', hex: '#FFFFFF', says: 'The page and the cards.' },
  { name: 'Or', kind: 'metal', hex: '#E0A526', says: 'The one button that moves you on.' },
  { name: 'Azure', kind: 'colour', hex: '#1D4F9E', says: 'Links, focus and the welcome field.' },
  { name: 'Gules', kind: 'colour', hex: '#B42B22', says: 'Wrong answers and Wildfire.' },
  { name: 'Vert', kind: 'colour', hex: '#1F6F45', says: 'Right answers.' },
  { name: 'Sable', kind: 'colour', hex: '#16171B', says: 'Text, outlines and the dark theme.' },
] as const;

/** WCAG contrast ratio of two hex colours, worked out here rather than typed in. */
export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export const FACTS = [
  { k: 'Role', v: 'Solo designer, directed the AI build' },
  { k: 'Platform', v: 'Web app you can install, works offline' },
  { k: 'Stack', v: 'Expo, React Native Web, Cloudflare Workers' },
  { k: 'Status', v: 'Live' },
];

export const SHOWS = { got: 'Game of Thrones', hotd: 'House of the Dragon', knight: 'A Knight of the Seven Kingdoms' } as const;
export type ShowId = keyof typeof SHOWS;

export type Question = { id: string; show: ShowId; difficulty: 'easy' | 'medium' | 'hard'; wordings: [string, string, string]; options: [string, string, string, string]; answer: number };

/** Six real questions from the bank, two per show, each with the two other wordings the app can serve. */
export const QUESTIONS: Question[] = [
  {"id": "got008", "show": "got", "difficulty": "easy", "wordings": ["'Stick them with the pointy end.' What is the little blade called?", "'Stick them with the pointy end.' What name does the little sword carry?", "The advice was 'Stick them with the pointy end.' What is the small blade called?"], "options": ["Needle", "Ice", "Oathkeeper", "Heartsbane"], "answer": 0},
  {"id": "got044", "show": "got", "difficulty": "hard", "wordings": ["Ned cleaned it in the godswood. Tywin melted it into two. What was it called?", "Ned cleaned it in the godswood, and Tywin melted it down into two. What was its name?", "Which sword did Ned clean in the godswood before Tywin had it melted into two?"], "options": ["Longclaw", "Dawn", "Lady Forlorn", "Ice"], "answer": 3},
  {"id": "hotd003", "show": "hotd", "difficulty": "easy", "wordings": ["Rhaenyra's yellow she-dragon is the only one she ever rides. What is her name?", "The yellow she-dragon is the only one Rhaenyra ever rides. What is she called?", "What is the name of Rhaenyra's yellow she-dragon, the only one she ever flies?"], "options": ["Sunfyre", "Caraxes", "Syrax", "Vermithor"], "answer": 2},
  {"id": "hotd040", "show": "hotd", "difficulty": "hard", "wordings": ["A castle, a trap, and three dragons in one sky. Where does Rhaenys fall?", "A trap at a castle, and three dragons in a single sky. Where does Rhaenys die?", "Where does Rhaenys fall, caught in a trap with three dragons sharing one sky?"], "options": ["The Burning Mill", "The Gullet", "Tumbleton", "Rook’s Rest"], "answer": 3},
  {"id": "kn009", "show": "knight", "difficulty": "easy", "wordings": ["He broke a lance and broke a rebellion. What is Prince Baelor's byname?", "He broke a lance and a rebellion along with it. What is Prince Baelor called?", "What byname does Prince Baelor carry, the man who broke a lance and a rebellion?"], "options": ["Breakspear", "Brightflame", "the Blessed", "Bloodraven"], "answer": 0},
  {"id": "kn040", "show": "knight", "difficulty": "hard", "wordings": ["Years later he will drink wildfire to prove it. What does Aerion believe he is?", "He will one day drink wildfire to prove it. What does Aerion think he is?", "What does Aerion believe himself to be, a belief he will one day prove by drinking wildfire?"], "options": ["A god", "A dragon", "A sorcerer", "A king"], "answer": 1},
];

/** The eight houses a player can swear to. Colours as the app paints them (engine progress.ts). */
export const HOUSES = [
  { id: 'stark', name: 'Stark', field: '#8C939B', charge: '#F2F2F0', words: 'Winter Is Coming', sigil: 'Direwolf' },
  { id: 'lannister', name: 'Lannister', field: '#8E1B1B', charge: '#E8C15A', words: 'Hear Me Roar!', sigil: 'Lion' },
  { id: 'targaryen', name: 'Targaryen', field: '#141414', charge: '#C0262A', words: 'Fire and Blood', sigil: 'Dragon' },
  { id: 'baratheon', name: 'Baratheon', field: '#D9A92C', charge: '#151515', words: 'Ours Is the Fury', sigil: 'Stag' },
  { id: 'greyjoy', name: 'Greyjoy', field: '#1C1C1C', charge: '#C9A646', words: 'We Do Not Sow', sigil: 'Kraken' },
  { id: 'tyrell', name: 'Tyrell', field: '#2F6B3A', charge: '#E3C567', words: 'Growing Strong', sigil: 'Rose' },
  { id: 'martell', name: 'Martell', field: '#D2691E', charge: '#B3202A', words: 'Unbowed, Unbent, Unbroken', sigil: 'Sun and spear' },
  { id: 'arryn', name: 'Arryn', field: '#5E8FC4', charge: '#F4F4F2', words: 'As High as Honor', sigil: 'Falcon and moon' },
] as const;

/** Titles earned by right answers over time. */
export const TITLES = [
  { at: 0, name: 'Smallfolk' }, { at: 15, name: 'Squire' }, { at: 40, name: 'Hedge Knight' }, { at: 80, name: 'Sworn Sword' },
  { at: 150, name: 'Knight of the Realm' }, { at: 250, name: 'Kingsguard' }, { at: 400, name: 'Master of Whisperers' },
  { at: 600, name: 'Hand of the King' }, { at: 900, name: 'Ruler of the Seven Kingdoms' },
] as const;

export const MODES = [
  { name: 'Solo', line: 'Pick the shows, category, difficulty, length and timer. Or five easy questions straight from the welcome screen.' },
  { name: 'Daily Raven', line: 'The same ten questions for everyone each day, one try, and no question repeats within 30 days.' },
  { name: 'Wildfire', line: 'Sixty seconds on the clock. A wrong answer burns three of them.' },
  { name: 'Party and Two players', line: 'Two to ten people pass one phone round. A player can pass a question on instead of guessing.' },
  { name: 'Online', line: 'Up to eight players, each on their own phone, answering the same question at once.' },
  { name: 'Challenge codes', line: 'A code or a link gives a friend your exact questions and the score to beat.' },
] as const;

export const DECISIONS = [
  { h: 'A web app, not the app stores', p: 'Fans play at watch parties and pass links around, so the game opens from a link, installs to the home screen and works offline after the first visit. Native builds exist, but going to the stores is still undecided.' },
  { h: 'Accounts are offered, never required', p: 'A guest plays first. An account is just a username and password, and no email is kept, so a lost password comes back only with the recovery code the player saved.' },
  { h: 'One engine for the phone and the server', p: 'Scoring, timers and the Daily Raven live in one shared TypeScript engine, used by the app and by the Cloudflare Worker that runs online rooms, so a room can never disagree with a phone.' },
  { h: 'Questions keep their place', p: 'Question IDs are positional, so a challenge code made today still names the same questions tomorrow. Questions are edited in place, never inserted or removed.' },
  { h: 'Accessible by default', p: 'WCAG 2.2 AA is a requirement, not a hope: 4.5:1 text, Atkinson Hyperlegible Next for reading, full keyboard play with answers on keys 1 to 4, 44px touch targets, and a timer announced at 10, 5 and 3 seconds left.' },
] as const;

export type CastId = 'wren' | 'corvane' | 'oren' | 'tamsin' | 'ilse' | 'bram';

/** The six original characters, drawn in SVG for the app. None is based on an actor or a real person. */
export const CAST: { id: CastId; name: string; role: string; when: string; svg: string }[] = [
  {"id": "wren", "name": "Wren", "role": "Ranger", "when": "Greets you on the start screen.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 150\"><defs><clipPath id=\"cast-wren-arch\"><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\"/></clipPath><clipPath id=\"cast-wren-half\"><rect x=\"60\" y=\"0\" width=\"60\" height=\"150\"/></clipPath><linearGradient id=\"cast-wren-bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2E4258\"/><stop offset=\"1\" stop-color=\"#121A26\"/></linearGradient></defs><g clip-path=\"url(#cast-wren-arch)\"><rect width=\"120\" height=\"150\" fill=\"url(#cast-wren-bg)\"/><path d=\"M24 118 C18 70 30 30 60 28 C90 30 102 70 96 118 L86 118 C88 80 80 56 60 54 C40 56 32 80 34 118 Z\" fill=\"#D9D3C7\"/><path d=\"M34 50 l4 7 l4 -7 Z M52 40 l4 7 l4 -7 Z M70 40 l4 7 l4 -7 Z M86 50 l-4 7 l-4 -7 Z M30 70 l5 5 l-1 -7 Z M90 70 l-5 5 l1 -7 Z\" fill=\"#F4F0E8\"/><path d=\"M8 150 C10 124 28 114 60 112 C92 114 110 124 112 150 Z\" fill=\"#5C5248\"/><path d=\"M20 150 C24 130 38 120 60 119 C82 120 96 130 100 150 Z\" fill=\"#7A6450\"/><rect x=\"52\" y=\"94\" width=\"16\" height=\"22\" fill=\"#6A3E24\"/><circle cx=\"60\" cy=\"128\" r=\"5\" fill=\"#C9962E\"/><circle cx=\"60\" cy=\"128\" r=\"2.4\" fill=\"#7A5A16\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#7C4B2C\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#6A3E24\" clip-path=\"url(#cast-wren-half)\"/><path d=\"M46 70 Q51 66.5 56 70 Q51 72.5 46 70 Z\" fill=\"#1E120C\"/><path d=\"M64 70 Q69 66.5 74 70 Q69 72.5 64 70 Z\" fill=\"#1E120C\"/><circle cx=\"52.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><circle cx=\"70.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><path d=\"M45 63.5 Q51 61 57 63.5 M63 63.5 Q69 61 75 63.5\" stroke=\"#1E120C\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M60.5 75 L58.6 81 Q60.2 82.2 62 81.2\" stroke=\"#1E120C\" stroke-width=\"1.2\" opacity=\".45\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 89 Q60 90.5 67 89\" stroke=\"#1E120C\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M42 54 C48 44 72 44 78 54 C72 50 48 50 42 54 Z\" fill=\"#1E120C\"/><path d=\"M76 66 C82 78 82 94 76 108 C72 118 70 124 68 130\" stroke=\"#1E120C\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M77 82 h5 M78 92 h5 M77 102 h5 M74 112 h5\" stroke=\"#3A2618\" stroke-width=\"2\" stroke-linecap=\"round\"/></g><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\" fill=\"none\" stroke=\"#D8A437\" stroke-width=\"3\"/><path d=\"M12 60 A48 48 0 0 1 40 18\" fill=\"none\" stroke=\"#F3D892\" stroke-width=\"1.2\" opacity=\".7\"/></svg>"},
  {"id": "corvane", "name": "Lady Corvane", "role": "Noblewoman", "when": "Speaks after a perfect Solo game.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 150\"><defs><clipPath id=\"cast-corvane-arch\"><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\"/></clipPath><clipPath id=\"cast-corvane-half\"><rect x=\"60\" y=\"0\" width=\"60\" height=\"150\"/></clipPath><linearGradient id=\"cast-corvane-bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4A2D5A\"/><stop offset=\"1\" stop-color=\"#211428\"/></linearGradient></defs><g clip-path=\"url(#cast-corvane-arch)\"><rect width=\"120\" height=\"150\" fill=\"url(#cast-corvane-bg)\"/><circle cx=\"60\" cy=\"32\" r=\"13\" fill=\"#1A1016\"/><path d=\"M38 66 C36 48 46 40 60 40 C74 40 84 48 82 66 C78 52 70 48 60 48 C50 48 42 52 38 66 Z\" fill=\"#1A1016\"/><path d=\"M12 150 C14 126 30 116 60 114 C90 116 106 126 108 150 Z\" fill=\"#2E1C38\"/><path d=\"M34 120 L42 92 L52 108 L60 116 L68 108 L78 92 L86 120 C76 116 68 116 60 118 C52 116 44 116 34 120 Z\" fill=\"#5B3870\"/><rect x=\"53\" y=\"96\" width=\"14\" height=\"20\" fill=\"#E1BE9F\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#F0D2B6\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#E1BE9F\" clip-path=\"url(#cast-corvane-half)\"/><path d=\"M46 70 Q51 66.5 56 70 Q51 72.5 46 70 Z\" fill=\"#24161E\"/><path d=\"M64 70 Q69 66.5 74 70 Q69 72.5 64 70 Z\" fill=\"#24161E\"/><circle cx=\"52.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><circle cx=\"70.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><path d=\"M45 63.5 Q51 61 57 63.5 M63 63.5 Q69 61 75 63.5\" stroke=\"#24161E\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M60.5 75 L58.6 81 Q60.2 82.2 62 81.2\" stroke=\"#24161E\" stroke-width=\"1.2\" opacity=\".45\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 89 Q60 90.5 67 89\" stroke=\"#24161E\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M40 56 Q60 44 80 56\" stroke=\"#C9962E\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M60 43 l3.5 6 h-7 Z\" fill=\"#C9962E\"/><circle cx=\"60\" cy=\"52\" r=\"2\" fill=\"#3FA59A\"/></g><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\" fill=\"none\" stroke=\"#D8A437\" stroke-width=\"3\"/><path d=\"M12 60 A48 48 0 0 1 40 18\" fill=\"none\" stroke=\"#F3D892\" stroke-width=\"1.2\" opacity=\".7\"/></svg>"},
  {"id": "oren", "name": "Oren", "role": "Old admiral", "when": "Speaks when you score 60% or more.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 150\"><defs><clipPath id=\"cast-oren-arch\"><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\"/></clipPath><clipPath id=\"cast-oren-half\"><rect x=\"60\" y=\"0\" width=\"60\" height=\"150\"/></clipPath><linearGradient id=\"cast-oren-bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#235063\"/><stop offset=\"1\" stop-color=\"#10242E\"/></linearGradient></defs><g clip-path=\"url(#cast-oren-arch)\"><rect width=\"120\" height=\"150\" fill=\"url(#cast-oren-bg)\"/><path d=\"M36 70 C34 46 46 36 60 36 C74 36 86 46 84 70 C82 54 74 46 60 46 C46 46 38 54 36 70 Z\" fill=\"#D2CEC6\"/><path d=\"M8 150 C10 124 28 114 60 112 C92 114 110 124 112 150 Z\" fill=\"#22405E\"/><path d=\"M48 112 L60 130 L72 112 Z\" fill=\"#C9962E\"/><rect x=\"52\" y=\"94\" width=\"16\" height=\"18\" fill=\"#C98C66\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#DCA27C\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#C98C66\" clip-path=\"url(#cast-oren-half)\"/><path d=\"M46 70 Q51 66.5 56 70 Q51 72.5 46 70 Z\" fill=\"#24323E\"/><path d=\"M64 70 Q69 66.5 74 70 Q69 72.5 64 70 Z\" fill=\"#24323E\"/><circle cx=\"52.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><circle cx=\"70.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><path d=\"M45 63.5 Q51 61 57 63.5 M63 63.5 Q69 61 75 63.5\" stroke=\"#24323E\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M60.5 75 L58.6 81 Q60.2 82.2 62 81.2\" stroke=\"#24323E\" stroke-width=\"1.2\" opacity=\".45\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 89 Q60 92 67 89\" stroke=\"#24323E\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M38 80 C40 104 48 122 60 126 C72 122 80 104 82 80 C78 92 70 96 60 96 C50 96 42 92 38 80 Z\" fill=\"#D2CEC6\"/><path d=\"M50 88 Q60 84 70 88 Q60 92 50 88 Z\" fill=\"#B9B4AA\"/><circle cx=\"85.5\" cy=\"78\" r=\"2.4\" stroke=\"#C9962E\" stroke-width=\"1.4\" fill=\"none\"/></g><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\" fill=\"none\" stroke=\"#D8A437\" stroke-width=\"3\"/><path d=\"M12 60 A48 48 0 0 1 40 18\" fill=\"none\" stroke=\"#F3D892\" stroke-width=\"1.2\" opacity=\".7\"/></svg>"},
  {"id": "tamsin", "name": "Tamsin", "role": "Squire", "when": "Speaks when you score 30% or more.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 150\"><defs><clipPath id=\"cast-tamsin-arch\"><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\"/></clipPath><clipPath id=\"cast-tamsin-half\"><rect x=\"60\" y=\"0\" width=\"60\" height=\"150\"/></clipPath><linearGradient id=\"cast-tamsin-bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7A5A26\"/><stop offset=\"1\" stop-color=\"#33250E\"/></linearGradient></defs><g clip-path=\"url(#cast-tamsin-arch)\"><rect width=\"120\" height=\"150\" fill=\"url(#cast-tamsin-bg)\"/><g fill=\"#26160E\"><circle cx=\"40\" cy=\"58\" r=\"8\"/><circle cx=\"48\" cy=\"46\" r=\"9\"/><circle cx=\"60\" cy=\"42\" r=\"10\"/><circle cx=\"72\" cy=\"46\" r=\"9\"/><circle cx=\"80\" cy=\"58\" r=\"8\"/><circle cx=\"38\" cy=\"70\" r=\"6\"/><circle cx=\"82\" cy=\"70\" r=\"6\"/></g><path d=\"M14 150 C16 126 32 116 60 114 C88 116 104 126 106 150 Z\" fill=\"#8A5530\"/><path d=\"M38 128 H82\" stroke=\"#5A3418\" stroke-width=\"2\"/><circle cx=\"47\" cy=\"138\" r=\"2.4\" fill=\"#C9962E\"/><circle cx=\"73\" cy=\"138\" r=\"2.4\" fill=\"#C9962E\"/><rect x=\"52\" y=\"94\" width=\"16\" height=\"22\" fill=\"#9D5E38\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#B26F45\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#9D5E38\" clip-path=\"url(#cast-tamsin-half)\"/><path d=\"M46 70 Q51 66.5 56 70 Q51 72.5 46 70 Z\" fill=\"#22140C\"/><path d=\"M64 70 Q69 66.5 74 70 Q69 72.5 64 70 Z\" fill=\"#22140C\"/><circle cx=\"52.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><circle cx=\"70.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><path d=\"M45 63.5 Q51 61 57 63.5 M63 63.5 Q69 61 75 63.5\" stroke=\"#22140C\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M60.5 75 L58.6 81 Q60.2 82.2 62 81.2\" stroke=\"#22140C\" stroke-width=\"1.2\" opacity=\".45\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 89 Q60 92 67 89\" stroke=\"#22140C\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/><g fill=\"#7A4426\"><circle cx=\"47\" cy=\"78\" r=\".9\"/><circle cx=\"50\" cy=\"80\" r=\".9\"/><circle cx=\"45\" cy=\"81\" r=\".9\"/><circle cx=\"73\" cy=\"78\" r=\".9\"/><circle cx=\"70\" cy=\"80\" r=\".9\"/><circle cx=\"75\" cy=\"81\" r=\".9\"/></g></g><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\" fill=\"none\" stroke=\"#D8A437\" stroke-width=\"3\"/><path d=\"M12 60 A48 48 0 0 1 40 18\" fill=\"none\" stroke=\"#F3D892\" stroke-width=\"1.2\" opacity=\".7\"/></svg>"},
  {"id": "ilse", "name": "Ilse", "role": "Archivist", "when": "Speaks below 30%.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 150\"><defs><clipPath id=\"cast-ilse-arch\"><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\"/></clipPath><clipPath id=\"cast-ilse-half\"><rect x=\"60\" y=\"0\" width=\"60\" height=\"150\"/></clipPath><linearGradient id=\"cast-ilse-bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#563A2E\"/><stop offset=\"1\" stop-color=\"#24160F\"/></linearGradient></defs><g clip-path=\"url(#cast-ilse-arch)\"><rect width=\"120\" height=\"150\" fill=\"url(#cast-ilse-bg)\"/><path d=\"M28 108 C22 66 34 34 60 32 C86 34 98 66 92 108 L82 104 C84 74 78 54 60 52 C42 54 36 74 38 104 Z\" fill=\"#2F6257\"/><path d=\"M10 150 C12 124 30 114 60 112 C90 114 108 124 110 150 Z\" fill=\"#5C2A3E\"/><path d=\"M48 116 H72 L76 150 H44 Z\" fill=\"#E8DCC0\"/><rect x=\"52\" y=\"94\" width=\"16\" height=\"22\" fill=\"#B5774E\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#C88A5D\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#B5774E\" clip-path=\"url(#cast-ilse-half)\"/><path d=\"M46 70 Q51 66.5 56 70 Q51 72.5 46 70 Z\" fill=\"#24160E\"/><path d=\"M64 70 Q69 66.5 74 70 Q69 72.5 64 70 Z\" fill=\"#24160E\"/><circle cx=\"52.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><circle cx=\"70.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><path d=\"M45 63.5 Q51 61 57 63.5 M63 63.5 Q69 61 75 63.5\" stroke=\"#24160E\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M60.5 75 L58.6 81 Q60.2 82.2 62 81.2\" stroke=\"#24160E\" stroke-width=\"1.2\" opacity=\".45\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 89 Q60 90.5 67 89\" stroke=\"#24160E\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"51\" cy=\"70\" r=\"6.5\" stroke=\"#C9962E\" stroke-width=\"1.6\" fill=\"none\"/><circle cx=\"69\" cy=\"70\" r=\"6.5\" stroke=\"#C9962E\" stroke-width=\"1.6\" fill=\"none\"/><path d=\"M57.5 70 H62.5\" stroke=\"#C9962E\" stroke-width=\"1.6\"/><path d=\"M84 142 L100 108 C104 100 104 94 102 90 C96 96 92 104 88 114 Z\" fill=\"#F2EEE4\"/><path d=\"M84 142 L98 104\" stroke=\"#BDB5A4\" stroke-width=\"1\"/></g><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\" fill=\"none\" stroke=\"#D8A437\" stroke-width=\"3\"/><path d=\"M12 60 A48 48 0 0 1 40 18\" fill=\"none\" stroke=\"#F3D892\" stroke-width=\"1.2\" opacity=\".7\"/></svg>"},
  {"id": "bram", "name": "Bram", "role": "Sellsword", "when": "Names the winner after a Party game.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 150\"><defs><clipPath id=\"cast-bram-arch\"><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\"/></clipPath><clipPath id=\"cast-bram-half\"><rect x=\"60\" y=\"0\" width=\"60\" height=\"150\"/></clipPath><linearGradient id=\"cast-bram-bg\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4A3B2C\"/><stop offset=\"1\" stop-color=\"#1C1510\"/></linearGradient><pattern id=\"bram-mail\" width=\"5\" height=\"5\" patternUnits=\"userSpaceOnUse\"><circle cx=\"2.5\" cy=\"2.5\" r=\"1.7\" fill=\"none\" stroke=\"#5E646C\" stroke-width=\".9\"/></pattern></defs><g clip-path=\"url(#cast-bram-arch)\"><rect width=\"120\" height=\"150\" fill=\"url(#cast-bram-bg)\"/><path d=\"M8 150 C10 124 28 114 60 112 C92 114 110 124 112 150 Z\" fill=\"#8E949C\"/><path d=\"M8 150 C10 124 28 114 60 112 C92 114 110 124 112 150 Z\" fill=\"url(#bram-mail)\"/><rect x=\"52\" y=\"96\" width=\"16\" height=\"18\" fill=\"#4C2A19\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#5C3521\"/><path d=\"M60 44 C76 44 83 58 83 72 C83 89 72 100 60 100 C48 100 37 89 37 72 C37 58 44 44 60 44 Z\" fill=\"#4C2A19\" clip-path=\"url(#cast-bram-half)\"/><path d=\"M46 70 Q51 66.5 56 70 Q51 72.5 46 70 Z\" fill=\"#120A06\"/><path d=\"M64 70 Q69 66.5 74 70 Q69 72.5 64 70 Z\" fill=\"#120A06\"/><circle cx=\"52.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><circle cx=\"70.2\" cy=\"69.4\" r=\".8\" fill=\"#FFFFFF\" opacity=\".8\"/><path d=\"M45 63.5 Q51 61 57 63.5 M63 63.5 Q69 61 75 63.5\" stroke=\"#120A06\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M60.5 75 L58.6 81 Q60.2 82.2 62 81.2\" stroke=\"#120A06\" stroke-width=\"1.2\" opacity=\".45\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 89 Q60 90.5 67 89\" stroke=\"#120A06\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M37 76 C38 104 48 118 60 120 C72 118 82 104 83 76 C80 90 72 96 60 96 C48 96 40 90 37 76 Z\" fill=\"#160D08\"/><path d=\"M50 88 Q60 84 70 88 Q60 91 50 88 Z\" fill=\"#160D08\"/><path d=\"M74 58 L67 80\" stroke=\"#C98A6A\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M52 44 C56 36 66 34 72 40\" stroke=\"#8A5A3A\" stroke-width=\"1.4\" fill=\"none\" opacity=\".6\"/></g><path d=\"M3 148 V60 A57 57 0 0 1 117 60 V148 Z\" fill=\"none\" stroke=\"#D8A437\" stroke-width=\"3\"/><path d=\"M12 60 A48 48 0 0 1 40 18\" fill=\"none\" stroke=\"#F3D892\" stroke-width=\"1.2\" opacity=\".7\"/></svg>"},
];

/** Who reacts to a Solo score, and what they say (cast.ts soloHost). */
export function soloHost(correct: number, total: number): { id: CastId; line: string } {
  const share = total ? correct / total : 0;
  if (share === 1) return { id: 'corvane', line: 'Not a single slip. The whole court will hear of this.' };
  if (share >= 0.6) return { id: 'oren', line: 'Steady hands. I would trust you with a ship.' };
  if (share >= 0.3) return { id: 'tamsin', line: 'Not bad at all. I am still learning too.' };
  return { id: 'ilse', line: 'Every archive starts with an empty shelf. Again?' };
}
