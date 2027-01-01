export interface SpellSuggestion {
  word: string;
  suggestion: string;
  index: number;
  length: number;
  /** True only for high-confidence unambiguous typos safe for gentle autocorrect */
  autoCorrectable: boolean;
}

/**
 * High-confidence, unambiguous typos safe for automatic correction on blur
 * or one-click fixing.
 */
const EXACT_TYPOS: Record<string, string> = {
  // General English typos
  teh: 'the',
  adn: 'and',
  wiht: 'with',
  fo: 'of',
  taht: 'that',
  wich: 'which',
  becuase: 'because',
  beacuse: 'because',
  recieve: 'receive',
  seperate: 'separate',
  definately: 'definitely',
  definatly: 'definitely',
  occassion: 'occasion',
  recomend: 'recommend',
  recommened: 'recommended',
  untill: 'until',
  beleive: 'believe',
  calender: 'calendar',
  cancle: 'cancel',
  availble: 'available',
  avalable: 'available',
  beautifull: 'beautiful',
  beatiful: 'beautiful',
  comfertable: 'comfortable',
  comfrtable: 'comfortable',
  comfortble: 'comfortable',
  expirience: 'experience',
  experiance: 'experience',
  experienc: 'experience',
  diffrent: 'different',
  especally: 'especially',
  excellant: 'excellent',
  excelent: 'excellent',
  freindly: 'friendly',
  guarentee: 'guarantee',
  hapiness: 'happiness',
  immediatly: 'immediately',
  importent: 'important',
  intresting: 'interesting',
  knowlege: 'knowledge',
  maintenence: 'maintenance',
  neccessary: 'necessary',
  necesary: 'necessary',
  oppurtunity: 'opportunity',
  peacfull: 'peaceful',
  peacful: 'peaceful',
  perfekt: 'perfect',
  pleasent: 'pleasant',
  populer: 'popular',
  privet: 'private',
  privte: 'private',
  proffesional: 'professional',
  relaxe: 'relax',
  relaxng: 'relaxing',
  speical: 'special',
  spacial: 'special',
  stuning: 'stunning',
  tommorow: 'tomorrow',
  togehter: 'together',
  wonderfull: 'wonderful',
  famly: 'family',
  familly: 'family',
  familes: 'families',
  peple: 'people',
  pepol: 'people',
  persn: 'person',
  peron: 'person',
  childern: 'children',
  coupl: 'couple',
  coupls: 'couples',
  groop: 'group',
  grouops: 'groups',

  // Travel & hospitality typos
  accomodation: 'accommodation',
  accomodations: 'accommodations',
  acommodation: 'accommodation',
  itinery: 'itinerary',
  itinarary: 'itinerary',
  itenary: 'itinerary',
  itenirary: 'itinerary',
  itinarery: 'itinerary',
  brekfast: 'breakfast',
  breakfst: 'breakfast',
  brakfast: 'breakfast',
  breafast: 'breakfast',
  dinning: 'dining',
  diner: 'dinner',
  lunc: 'lunch',
  restaurent: 'restaurant',
  restuarant: 'restaurant',
  resturant: 'restaurant',
  vegeterian: 'vegetarian',
  vegiterian: 'vegetarian',
  sightseing: 'sightseeing',
  sigtseeing: 'sightseeing',
  siteseeing: 'sightseeing',
  sighseeing: 'sightseeing',
  airpot: 'airport',
  ariport: 'airport',
  arport: 'airport',
  transferes: 'transfers',
  tranfers: 'transfers',
  transfr: 'transfer',
  tranfer: 'transfer',
  honeymon: 'honeymoon',
  honeymn: 'honeymoon',
  honemoon: 'honeymoon',
  holliday: 'holiday',
  hollyday: 'holiday',
  holidy: 'holiday',
  vacaton: 'vacation',
  vacationss: 'vacations',
  pakage: 'package',
  packge: 'package',
  pakages: 'packages',
  packges: 'packages',
  depature: 'departure',
  departur: 'departure',
  arival: 'arrival',
  arrivel: 'arrival',
  arrivl: 'arrival',
  checkin: 'check-in',
  checkout: 'check-out',
  checkn: 'check-in',
  chekout: 'check-out',
  passanger: 'passenger',
  passangers: 'passengers',
  travler: 'traveler',
  travlers: 'travelers',
  travelleres: 'travellers',
  fligh: 'flight',
  fligth: 'flight',
  fligts: 'flights',
  airfar: 'airfare',
  airfair: 'airfare',
  hotal: 'hotel',
  hotl: 'hotel',
  hotles: 'hotels',
  hotals: 'hotels',
  resrot: 'resort',
  resortsa: 'resorts',
  insurence: 'insurance',
  insurnace: 'insurance',
  incurance: 'insurance',
  vehical: 'vehicle',
  vehicel: 'vehicle',
  tickit: 'ticket',
  tickts: 'tickets',
  ticet: 'ticket',
  guid: 'guide',
  guids: 'guides',
  excurtion: 'excursion',
  excursian: 'excursion',
  advanture: 'adventure',
  adventur: 'adventure',
  luxary: 'luxury',
  luxry: 'luxury',
  beches: 'beaches',
  bechs: 'beaches',
  bech: 'beach',
  mountian: 'mountain',
  mountians: 'mountains',
  mountan: 'mountain',
  valey: 'valley',
  valleysa: 'valleys',
  glacer: 'glacier',
  wterfall: 'waterfall',
  waterfal: 'waterfall',
  snokeling: 'snorkeling',
  snorkling: 'snorkeling',
  scubaadiving: 'scuba diving',
  cruse: 'cruise',
  housebot: 'houseboat',
  shikhara: 'shikara',
  deset: 'desert',
  islnd: 'island',
  isands: 'islands',
  templ: 'temple',
  templs: 'temples',
  monastry: 'monastery',
  scenc: 'scenic',
  scenicc: 'scenic',
  pinnic: 'picnic',
  forrest: 'forest',
  seasn: 'season',
  domstic: 'domestic',
  internatinal: 'international',
  internationl: 'international',
  intrenational: 'international',
  nigts: 'nights',
  nihts: 'nights',
  nighs: 'nights',
  dyas: 'days',
  optinal: 'optional',
  includ: 'include',
  inclued: 'included',
  includs: 'includes',
  inclusin: 'inclusion',
  inclusins: 'inclusions',
  exclud: 'exclude',
  excludd: 'excluded',
  excluds: 'excludes',
  exclusin: 'exclusion',
  exclusins: 'exclusions',
  hilight: 'highlight',
  hilights: 'highlights',
  highlite: 'highlight',
  highlites: 'highlights',
  higlight: 'highlight',
  higlights: 'highlights',
  expences: 'expenses',
  expens: 'expense',
  curreny: 'currency',
  passprt: 'passport',
  visaa: 'visa',
  evisa: 'e-Visa',
  sumary: 'summary',
  overvew: 'overview',
  duraion: 'duration',
  druration: 'duration',
  prominade: 'promenade',
  heritge: 'heritage',
  cultrural: 'cultural',
  cultur: 'culture',
  shoping: 'shopping',
  marcket: 'market',
  evenng: 'evening',
  mornng: 'morning',
  aftrnoon: 'afternoon',
  sunsat: 'sunset',
  sunrice: 'sunrise',
  panaromic: 'panoramic',
  panormic: 'panoramic',
  pickp: 'pickup',
  dropp: 'drop',
  balcny: 'balcony',
  sweem: 'swim',
  swiming: 'swimming',
  paraglidin: 'paragliding',
  rafitng: 'rafting',
  treking: 'trekking',
  gondla: 'gondola',
  cablecar: 'cable car',

  // Destinations & Indian places
  thiland: 'Thailand',
  thialand: 'Thailand',
  thailnd: 'Thailand',
  thaiand: 'Thailand',
  singapur: 'Singapore',
  singapoor: 'Singapore',
  singapre: 'Singapore',
  sigapore: 'Singapore',
  singapour: 'Singapore',
  dubaai: 'Dubai',
  dubia: 'Dubai',
  dubi: 'Dubai',
  himchal: 'Himachal',
  himachl: 'Himachal',
  himacal: 'Himachal',
  gujrat: 'Gujarat',
  gujarath: 'Gujarat',
  shmla: 'Shimla',
  simla: 'Shimla',
  shimlla: 'Shimla',
  manli: 'Manali',
  manalli: 'Manali',
  manaly: 'Manali',
  kshmir: 'Kashmir',
  kashmr: 'Kashmir',
  kasmir: 'Kashmir',
  srinagr: 'Srinagar',
  srinager: 'Srinagar',
  gulmrg: 'Gulmarg',
  pahalgm: 'Pahalgam',
  sonmrg: 'Sonamarg',
  solng: 'Solang',
  rohtng: 'Rohtang',
  kufrii: 'Kufri',
  balii: 'Bali',
  indonaesia: 'Indonesia',
  indonesai: 'Indonesia',
  vietnm: 'Vietnam',
  veitnam: 'Vietnam',
  maldivas: 'Maldives',
  maldivs: 'Maldives',
  maldeves: 'Maldives',
  malysia: 'Malaysia',
  malasia: 'Malaysia',
  kerla: 'Kerala',
  kerela: 'Kerala',
  goaa: 'Goa',
  rajsthan: 'Rajasthan',
  rajasthn: 'Rajasthan',
  udipur: 'Udaipur',
  jaipr: 'Jaipur',
  jaisalmr: 'Jaisalmer',
  darjeling: 'Darjeeling',
  gangtk: 'Gangtok',
  ladak: 'Ladakh',
  ladah: 'Ladakh',
  uttaraknd: 'Uttarakhand',
  nainitl: 'Nainital',
  rishiksh: 'Rishikesh',
  muzooorie: 'Mussoorie',
  mussorie: 'Mussoorie',
  bangkk: 'Bangkok',
  bangkook: 'Bangkok',
  phukett: 'Phuket',
  puket: 'Phuket',
  krabii: 'Krabi',
  bejing: 'Beijing',
  beijng: 'Beijing',
  shangai: 'Shanghai',
  shanghaii: 'Shanghai',
  chna: 'China',
  jpan: 'Japan',
  tokiyo: 'Tokyo',
  eurpoe: 'Europe',
  europ: 'Europe',
  switzerlnd: 'Switzerland',
  pariss: 'Paris',
  londan: 'London',
  maldiv: 'Maldives',
  maurituius: 'Mauritius',
  mauritios: 'Mauritius',
  suratt: 'Surat',
  ahmdabad: 'Ahmedabad',
  ahemdabad: 'Ahmedabad',
  chandigar: 'Chandigarh',
  chandighar: 'Chandigarh',
  delhii: 'Delhi',
  mumbay: 'Mumbai',

  // Months
  janury: 'January',
  januray: 'January',
  febuary: 'February',
  feburary: 'February',
  febrary: 'February',
  marhc: 'March',
  apirl: 'April',
  agust: 'August',
  augest: 'August',
  septmber: 'September',
  septembr: 'September',
  octber: 'October',
  octobr: 'October',
  novmber: 'November',
  novembr: 'November',
  decmber: 'December',
  decembr: 'December',
};

/**
 * Curated travel dictionary for fuzzy edit-distance suggestions.
 * Words here are NEVER silently overwritten — only suggested as chips.
 */
const TRAVEL_DICTIONARY: string[] = [
  'accommodation', 'adventure', 'afternoon', 'airport', 'airfare', 'arrival',
  'available', 'balcony', 'bamboo', 'Bangkok', 'beach', 'beaches', 'beautiful',
  'Beijing', 'breakfast', 'budget', 'cable', 'cancel', 'category', 'cedar',
  'Chandigarh', 'check-in', 'check-out', 'children', 'China', 'climb',
  'comfortable', 'couple', 'couples', 'cruise', 'cultural', 'culture',
  'currency', 'custom', 'Dal', 'Darjeeling', 'days', 'December', 'Delhi',
  'departure', 'desert', 'destination', 'destinations', 'dining', 'dinner',
  'domestic', 'Dubai', 'duration', 'evening', 'excluded', 'excursion',
  'exclusions', 'expenses', 'experience', 'families', 'family', 'February',
  'flight', 'flights', 'forest', 'friendly', 'gallery', 'Gangtok', 'garden',
  'glacier', 'Goa', 'gondola', 'group', 'groups', 'guide', 'guided', 'Gujarat',
  'Gulmarg', 'heritage', 'highlight', 'highlights', 'Himachal', 'Himalayan',
  'holiday', 'holidays', 'honeymoon', 'hotel', 'hotels', 'houseboat',
  'included', 'inclusions', 'India', 'Indonesia', 'insurance', 'international',
  'island', 'islands', 'itinerary', 'Jain', 'Jaipur', 'January', 'Japan',
  'journey', 'June', 'July', 'Kashmir', 'Kerala', 'Krabi', 'Kufri', 'Ladakh',
  'lagoon', 'lake', 'lunch', 'luxury', 'Malaysia', 'Maldives', 'Manali',
  'March', 'marina', 'market', 'Mashobra', 'Mauritius', 'meals', 'monastery',
  'morning', 'mountain', 'mountains', 'Mumbai', 'Mussoorie', 'Nainital',
  'nights', 'November', 'October', 'optional', 'overview', 'package',
  'packages', 'Pahalgam', 'palace', 'panoramic', 'paragliding', 'passenger',
  'passport', 'peaceful', 'perfect', 'person', 'Phuket', 'picnic', 'pine',
  'places', 'popular', 'private', 'promenade', 'rafting', 'Rajasthan',
  'relaxed', 'relaxing', 'resort', 'resorts', 'restaurant', 'ridge',
  'Rishikesh', 'river', 'Rohtang', 'safari', 'scenic', 'season', 'September',
  'Shanghai', 'shikara', 'Shimla', 'shopping', 'sightseeing', 'Singapore',
  'snorkeling', 'snow', 'Solang', 'Sonamarg', 'special', 'Srinagar', 'stays',
  'stunning', 'summary', 'sunrise', 'sunset', 'Surat', 'Switzerland', 'temple',
  'temples', 'Thailand', 'ticket', 'tickets', 'tour', 'tours', 'transfer',
  'transfers', 'travel', 'traveler', 'travelers', 'trekking', 'trip', 'trips',
  'Ubud', 'Udaipur', 'Uttarakhand', 'vacation', 'valley', 'valleys',
  'vegetarian', 'vehicle', 'Vietnam', 'viewpoint', 'viewpoints', 'visa',
  'waterfall', 'weekend', 'winter', 'wonderful',
];

const KNOWN_WORDS = new Set<string>([
  ...TRAVEL_DICTIONARY.map((w) => w.toLowerCase()),
  ...Object.values(EXACT_TYPOS).map((w) => w.toLowerCase()),
  // Common short/valid domain words that should never trigger fuzzy guesses
  'about', 'across', 'after', 'along', 'also', 'always', 'area', 'around',
  'back', 'best', 'boat', 'book', 'both', 'break', 'bring', 'calm', 'camp',
  'city', 'clean', 'clear', 'club', 'coast', 'cool', 'cozy', 'crowd', 'date',
  'dates', 'deep', 'drop', 'dusk', 'easy', 'extra', 'fare', 'fast', 'feel',
  'feels', 'food', 'free', 'from', 'full', 'good', 'great', 'half', 'hill',
  'hills', 'home', 'hour', 'hours', 'into', 'just', 'kids', 'kind', 'lake',
  'lane', 'lanes', 'late', 'lead', 'left', 'life', 'like', 'live', 'local',
  'long', 'love', 'made', 'main', 'mall', 'many', 'more', 'most', 'near',
  'need', 'needed', 'next', 'nice', 'none', 'note', 'notes', 'only', 'open',
  'over', 'pace', 'pack', 'park', 'pass', 'peak', 'peaks', 'plan', 'plus',
  'pool', 'port', 'price', 'quick', 'real', 'rest', 'rice', 'ride', 'road',
  'room', 'rooms', 'route', 'safe', 'same', 'sand', 'save', 'self', 'sent',
  'serene', 'shop', 'short', 'show', 'side', 'site', 'size', 'slow', 'snowy',
  'solo', 'spot', 'star', 'stay', 'step', 'stop', 'sure', 'take', 'team',
  'text', 'than', 'that', 'them', 'then', 'they', 'this', 'time', 'tips',
  'town', 'tree', 'trek', 'true', 'type', 'under', 'upon', 'very', 'view',
  'views', 'walk', 'warm', 'water', 'week', 'well', 'west', 'what', 'when',
  'where', 'will', 'with', 'work', 'world', 'year', 'your', 'zero', 'zone',
  'april', 'august', 'autumn', 'balis', 'beachfront', 'border', 'bridge',
  'buffet', 'cabs', 'cafe', 'cafes', 'campus', 'castle', 'central', 'chalet',
  'chasing', 'checkout', 'climate', 'clouds', 'coastal', 'cottage', 'cruises',
  'deserted', 'downtown', 'drive', 'drives', 'driver', 'drivers', 'early',
  'enjoy', 'entry', 'express', 'famous', 'ferry', 'filing', 'flowers', 'fresh',
  'friends', 'front', 'gardens', 'gateway', 'global', 'golden', 'grand',
  'green', 'harbour', 'harbor', 'havens', 'hidden', 'hillside', 'himalayas',
  'historic', 'hopping', 'iconic', 'inlet', 'inner', 'lakes', 'lakeside',
  'landmark', 'leisure', 'lights', 'luxury', 'magical', 'meadow', 'meadows',
  'memories', 'modern', 'monsoon', 'months', 'morning', 'nature', 'nearby',
  'night', 'nightlife', 'north', 'ocean', 'office', 'orchard', 'outdoor',
  'parks', 'party', 'paths', 'peaks', 'photos', 'picks', 'places', 'planned',
  'planning', 'plaza', 'point', 'points', 'ports', 'prime', 'pure', 'quiet',
  'rain', 'region', 'regions', 'rivers', 'roads', 'royal', 'sailing', 'scenery',
  'season', 'seasons', 'seeker', 'seekers', 'seniors', 'service', 'services',
  'shared', 'shore', 'shores', 'short', 'shrine', 'sights', 'silver', 'simple',
  'skyline', 'slopes', 'small', 'smooth', 'snorkelling', 'south', 'speed',
  'spring', 'square', 'staff', 'start', 'starting', 'state', 'station', 'stops',
  'street', 'streets', 'style', 'summer', 'sunny', 'super', 'supertree',
  'surrounded', 'sweet', 'taxes', 'temple', 'terrain', 'theme', 'things',
  'thrill', 'through', 'today', 'total', 'tower', 'towns', 'traditional',
  'trail', 'trails', 'train', 'trains', 'transit', 'traveling', 'travelling',
  'tropical', 'tunnel', 'underwater', 'urban', 'value', 'vibrant', 'views',
  'village', 'villages', 'visit', 'visits', 'volcano', 'voyage', 'waters',
  'waves', 'welcome', 'white', 'worldwide', 'worth', 'yacht', 'years', 'young',
  'mashobra', 'naldehra', 'kalka', 'dharamshala', 'mcleodganj', 'dalhousie',
  'kasol', 'spiti', 'atal', 'rohtang', 'sentosa', 'gardens', 'merlion', 'burj',
  'khalifa', 'palm', 'jumeirah', 'deira', 'dhow', 'phi', 'railay', 'pattaya',
  'ayutthaya', 'chiang', 'kuta', 'seminyak', 'nusa', 'penida', 'tanah', 'lot',
  'uluwatu', 'tegallalang', 'forbidden', 'terracotta', 'xian', 'bund',
  'pudong', 'wall', 'great', 'swiss', 'alps', 'interlaken', 'lucerne', 'zermatt',
  'hanoi', 'halong', 'danang', 'ho', 'chi', 'minh', 'sapa', 'phu', 'quoc',
  'alleppey', 'munnar', 'thekkady', 'kochi', 'kovalam', 'wayanad', 'varkala',
  'gokarna', 'panaji', 'calangute', 'baga', 'anjuna', 'candolim', 'palolem',
  'havelock', 'andaman', 'nicobar', 'gujarati', 'indian', 'adults', 'adult',
  'child', 'couple', 'nights', 'days', 'optional', 'flights', 'gst', 'visa',
  'e-visa', 'sticker', 'on-arrival', 'needed', 'help', 'desk', 'support',
  'direct', 'non-stop', 'deluxe', 'premium', 'standard', 'comfort', 'luxury',
  'classic', 'signature', 'escape', 'retreat', 'gateway', 'getaway', 'wonders',
  'paradise', 'explorer', 'highlights', 'discovery', 'essence', 'charm',
  'trails', 'shores', 'peaks', 'valleys', 'cities', 'island', 'islands',
  'desert', 'beach', 'beaches', 'forest', 'forests', 'hills', 'snow',
  'family-friendly', 'kid-friendly', 'crowd-free', 'stress-free', 'value-packed',
  'well-paced', 'handpicked', 'curated', 'custom', 'customized', 'personalised',
  'personalized', 'flexible', 'hassle-free', 'door-to-door', 'end-to-end',
]);

function matchCase(source: string, replacement: string): string {
  if (!source) return replacement;
  // Preserve explicit branded/proper-noun casing when source is lowercase
  if (source === source.toUpperCase() && source.length > 1) {
    return replacement.toUpperCase();
  }
  if (source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      // Treat adjacent transposition (e.g. "fligth" -> "flight") as distance 1
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d = Math.min(d, prev[j - 1]);
      }
      curr[j] = d;
      if (d < rowMin) rowMin = d;
    }
    if (rowMin > 2) return 99;
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

function findFuzzySuggestion(lowerWord: string): string | null {
  if (lowerWord.length < 5) return null;
  let bestWord: string | null = null;
  let bestDist = 99;
  const maxDist = lowerWord.length >= 8 ? 2 : 1;

  for (const dictWord of TRAVEL_DICTIONARY) {
    const dictLower = dictWord.toLowerCase();
    if (dictLower === lowerWord) return null;
    // Fast prefix/length filter
    if (Math.abs(dictLower.length - lowerWord.length) > maxDist) continue;
    if (dictLower[0] !== lowerWord[0] && dictLower[1] !== lowerWord[1]) continue;

    const d = levenshtein(lowerWord, dictLower);
    if (d > 0 && d <= maxDist && d < bestDist) {
      bestDist = d;
      bestWord = dictWord;
      if (d === 1) break;
    }
  }
  return bestWord;
}

const WORD_RE = /[A-Za-z][A-Za-z'-]{1,}/g;

/**
 * Finds spelling mistakes in a piece of admin text.
 * Skips URLs, slugs, paths, emails, and ignored words.
 */
export function checkSpelling(
  text: string,
  ignoredWords?: Set<string>
): SpellSuggestion[] {
  if (!text || text.trim().length < 2) return [];
  // Skip URLs or relative paths entirely
  if (/^(https?:\/\/|\/[a-z0-9/_-]+)/i.test(text.trim())) return [];

  const suggestions: SpellSuggestion[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;
  WORD_RE.lastIndex = 0;

  while ((match = WORD_RE.exec(text)) !== null) {
    const word = match[0];
    const index = match.index;
    const lower = word.toLowerCase();

    if (word.length < 2 || word.length > 24) continue;
    if (ignoredWords?.has(lower)) continue;
    if (seen.has(lower)) continue;

    // Skip words inside URLs/emails/paths
    const prevChar = index > 0 ? text[index - 1] : ' ';
    const nextChar = text[index + word.length] ?? ' ';
    if (prevChar === '/' || prevChar === '@' || nextChar === '@') continue;
    // Skip ALL-CAPS acronyms (GST, UAE, INR, AC, LED)
    if (word.length <= 4 && word === word.toUpperCase()) continue;

    // 1. Check exact high-confidence typo dictionary
    const exact = EXACT_TYPOS[lower];
    if (exact && exact.toLowerCase() !== lower) {
      seen.add(lower);
      suggestions.push({
        word,
        suggestion: matchCase(word, exact),
        index,
        length: word.length,
        autoCorrectable: true,
      });
      continue;
    }

    // 2. Skip known valid words before fuzzy lookup
    if (KNOWN_WORDS.has(lower)) continue;

    // 3. Fuzzy match against curated travel dictionary (suggest only, never auto-overwrite)
    const fuzzy = findFuzzySuggestion(lower);
    if (fuzzy && fuzzy.toLowerCase() !== lower) {
      seen.add(lower);
      suggestions.push({
        word,
        suggestion: matchCase(word, fuzzy),
        index,
        length: word.length,
        autoCorrectable: false,
      });
    }
  }

  return suggestions;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replaces every occurrence of a specific misspelled word in text, preserving casing.
 */
export function applyWordFix(text: string, wrong: string, correct: string): string {
  const re = new RegExp(`\\b${escapeRegExp(wrong)}\\b`, 'gi');
  return text.replace(re, (matched) => matchCase(matched, correct));
}

/**
 * Applies all high-confidence exact autocorrections to text and returns what changed.
 */
export function autoCorrectText(
  text: string,
  ignoredWords?: Set<string>
): { corrected: string; fixes: { from: string; to: string }[] } {
  const suggestions = checkSpelling(text, ignoredWords).filter((s) => s.autoCorrectable);
  if (suggestions.length === 0) {
    return { corrected: text, fixes: [] };
  }
  let next = text;
  const fixes: { from: string; to: string }[] = [];
  for (const s of suggestions) {
    const updated = applyWordFix(next, s.word, s.suggestion);
    if (updated !== next) {
      fixes.push({ from: s.word, to: s.suggestion });
      next = updated;
    }
  }
  return { corrected: next, fixes };
}

/**
 * Applies all suggestions (both exact & fuzzy) when the user clicks "Fix all".
 */
export function applyAllFixes(text: string, suggestions: SpellSuggestion[]): string {
  let next = text;
  for (const s of suggestions) {
    next = applyWordFix(next, s.word, s.suggestion);
  }
  return next;
}

/**
 * Strips any leading currency prefix ("₹", "Rs.", "Rs", "INR") from a stored price string.
 */
export function stripRupeePrefix(value: string): string {
  return value.replace(/^\s*(?:₹|rs\.?|inr)\s*/gi, '').replace(/₹/g, '').trimStart();
}

/**
 * Ensures a price string starts with the Indian Rupee symbol (₹) when non-empty.
 */
export function ensureRupeePrefix(value: string): string {
  const bare = stripRupeePrefix(value).trim();
  if (!bare) return '';
  return `₹${bare}`;
}

/**
 * Formats pure numeric price strings using Indian digit grouping (e.g. "24999" -> "24,999").
 * Leaves custom text like "24,999 onwards" untouched.
 */
export function formatIndianPriceNumber(value: string): string {
  const bare = stripRupeePrefix(value).trim();
  if (!bare) return '';
  if (/^\d[\d,]*$/.test(bare)) {
    const num = Number(bare.replace(/,/g, ''));
    if (Number.isFinite(num) && num >= 0) {
      return num.toLocaleString('en-IN');
    }
  }
  return bare;
}
