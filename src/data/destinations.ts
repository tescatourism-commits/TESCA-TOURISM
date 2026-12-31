export type DestinationCategory = 'domestic' | 'international';

export interface ItineraryDay {
  day: string;
  title: string;
  summary: string;
  highlight: string;
}

export interface Destination {
  slug: string;
  name: string;
  regionLabel: string;
  country: string;
  category: DestinationCategory;
  featured?: boolean;
  eyebrow: string;
  tagline: string;
  duration: string;
  priceFrom: string;
  priceNote: string;
  bestSeason: string;
  visaStatus: string;
  idealFor: string[];
  image: string;
  imageAlt: string;
  editorialIntro: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
}

export const DESTINATIONS: Destination[] = [
  {
    slug: 'shimla-manali',
    name: 'Shimla & Manali',
    regionLabel: 'Himachal Highlands',
    country: 'India',
    category: 'domestic',
    featured: true,
    eyebrow: 'Most Requested Domestic Escape',
    tagline: 'Cedar-scented colonial ridges, alpine snow valleys & private valley drives.',
    duration: '6 Nights / 7 Days',
    priceFrom: '₹24,999',
    priceNote: 'per person • Ex-Chandigarh / Delhi (Flights optional)',
    bestSeason: 'Oct – Jun (Snow: Dec – Feb)',
    visaStatus: 'Domestic • No Visa Needed',
    idealFor: ['Families', 'Honeymoon', 'Snow Seekers', 'Groups'],
    image: '/images/manali.jpg',
    imageAlt: 'Snow-capped Himalayan peaks and evergreen pine forests of Solang Valley in Manali',
    editorialIntro:
      'From Shimla’s lantern-lit Mall Road and deodar forests to Manali’s sweeping Solang Valley and the dramatic climb through Atal Tunnel into Sissu, this flagship Himachal route pairs scenic private transfers with hand-selected mountain stays.',
    highlights: [
      'Private AC Innova/Tempo Traveller throughout Himachal',
      'Kufri ridge excursion & evening walk along Christ Church, Shimla',
      'Scenic Kullu Valley drive with Beas riverside stops',
      'Solang Valley & Atal Tunnel – Sissu snow corridor excursion',
      'Old Manali café lane, Hadimba Cedar Temple & Vashisht hot springs',
    ],
    inclusions: [
      '6 nights in vetted 3★/4★ mountain-view hotels (MAP: breakfast + dinner)',
      'Private dedicated vehicle with hill-experienced driver',
      'All tolls, parking, fuel, and driver allowances',
      'Sightseeing as per itinerary including Kufri, Kullu & Solang Valley',
      '24/7 TESCA WhatsApp Trip Captain support',
    ],
    exclusions: [
      'Airfare / train fare from home city to Delhi or Chandigarh',
      'Adventure activity fees (paragliding, skiing, ropeway, ATV)',
      'Rohtang Pass / special union vehicle permit charges if applicable',
      'Lunches, room heater charges (where billed directly), and 5% GST',
    ],
    itinerary: [
      {
        day: 'Day 01',
        title: 'Arrival & Ascent to Shimla',
        summary: 'Pickup from Chandigarh or Delhi and wind upward through Shivalik pine hills into Shimla. Check in, rest, and enjoy an unhurried sunset stroll along the Ridge.',
        highlight: 'First glimpse of colonial Shimla glowing at dusk',
      },
      {
        day: 'Day 02',
        title: 'Kufri Highlands & Heritage Walk',
        summary: 'Morning excursion to Kufri viewpoints and cedar meadows. Return by afternoon to browse Lakkar Bazaar, Scandal Point, and Christ Church.',
        highlight: 'Golden-hour photography from Jakhoo & Ridge',
      },
      {
        day: 'Day 03',
        title: 'Shimla to Manali via Kullu Valley',
        summary: 'One of North India’s most scenic drives beside the turquoise Beas River. Pause at Pandoh Dam, Kullu shawl weaving hubs, and river viewpoints before reaching Manali.',
        highlight: 'Riverside tea stop along the Kullu gorge',
      },
      {
        day: 'Day 04',
        title: 'Hadimba, Old Manali & Tibetan Monastery',
        summary: 'Visit the centuries-old wooden Hadimba Temple tucked inside giant deodars, then unwind at Vashisht springs and Old Manali’s riverside cafés.',
        highlight: 'Slow-paced heritage & café afternoon',
      },
      {
        day: 'Day 05',
        title: 'Solang Valley & Atal Tunnel to Sissu',
        summary: 'Head up early to Solang Valley for panoramic snow peaks and optional adventure sports, then pass through the engineering marvel Atal Tunnel into Lahaul’s dramatic Sissu landscape.',
        highlight: 'High-altitude Himalayan panorama in Sissu',
      },
      {
        day: 'Day 06',
        title: 'Naggar Castle & Return Toward Chandigarh',
        summary: 'Explore historic Naggar Castle overlooking apple orchards before beginning a scenic descent to Chandigarh for your final restful evening.',
        highlight: 'Apple valley views & heritage architecture',
      },
      {
        day: 'Day 07',
        title: 'Departure with Mountain Memories',
        summary: 'Leisure breakfast and timely transfer to Chandigarh airport or railway station for your flight/train home.',
        highlight: 'Smooth door-to-terminal drop',
      },
    ],
  },
  {
    slug: 'shimla-weekend',
    name: 'Shimla & Mashobra',
    regionLabel: 'Colonial Hill Retreat',
    country: 'India',
    category: 'domestic',
    eyebrow: 'Short Alpine Reset',
    tagline: 'Quiet pine retreats, heritage walks & crisp mountain air above the clouds.',
    duration: '3 Nights / 4 Days',
    priceFrom: '₹14,999',
    priceNote: 'per person • Ex-Chandigarh',
    bestSeason: 'Year-Round',
    visaStatus: 'Domestic • No Visa Needed',
    idealFor: ['Couples', 'Long Weekends', 'Senior Citizens'],
    image: '/images/shimla.jpg',
    imageAlt: 'Shimla hillside glowing with warm twilight lights beneath misty indigo mountains',
    editorialIntro:
      'Designed for travelers craving cool air and timeless charm without long highway hours—pair classic Shimla Mall Road with the peaceful pine estates of Mashobra and Naldehra.',
    highlights: [
      'Boutique stay in quieter Mashobra or central Shimla',
      'Kufri & Naldehra cedar forest golf ridge',
      'Evening leisure on The Ridge & Heritage Mall Road',
      'Optional Kalka–Shimla Toy Train experience',
    ],
    inclusions: [
      '3 nights boutique accommodation with daily breakfast & dinner',
      'Private AC sedan / SUV ex-Chandigarh',
      'Complete hill sightseeing & driver expenses',
    ],
    exclusions: [
      'Flights / train tickets & optional Toy Train fare',
      'Monument entry fees & personal expenses',
      '5% GST',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Chandigarh to Shimla', summary: 'Scenic 3.5-hour climb with evening walk at The Ridge.', highlight: 'Hillside dusk promenade' },
      { day: 'Day 02', title: 'Kufri & Mashobra Cedar Trails', summary: 'Pine-forest picnic viewpoints and serene orchard lanes.', highlight: 'Crowd-free cedar ridge' },
      { day: 'Day 03', title: 'Naldehra & Mall Road Heritage', summary: 'Morning mountain views followed by local café & shopping time.', highlight: 'Christ Church twilight' },
      { day: 'Day 04', title: 'Departure to Chandigarh', summary: 'Breakfast and smooth downhill drive.', highlight: 'Easy return' },
    ],
  },
  {
    slug: 'thailand',
    name: 'Thailand',
    regionLabel: 'Andaman & Bangkok',
    country: 'Thailand',
    category: 'international',
    featured: true,
    eyebrow: 'Island & City Classic',
    tagline: 'Emerald limestone lagoons, sunrise longtail boats & vibrant Bangkok nights.',
    duration: '5 Nights / 6 Days',
    priceFrom: '₹39,999',
    priceNote: 'per person • Land + transfers (Ex-India flights extra/bundled)',
    bestSeason: 'Nov – Apr',
    visaStatus: 'Visa-Free / Simple Entry Support*',
    idealFor: ['Friends', 'Couples', 'Families', 'First-Timers'],
    image: '/images/thailand.jpg',
    imageAlt: 'Turquoise lagoon in Krabi Thailand surrounded by limestone cliffs and traditional wooden longtail boat',
    editorialIntro:
      'Skip the noisy tourist traps — our Thailand trip mixes Krabi’s calm islands and Phi Phi lagoons with Bangkok temples, river dinners, and easy veg food.',
    highlights: [
      'Krabi Four Islands & Koh Phi Phi speedboat excursion',
      'Private longtail boat sunset option at Railay Beach',
      'Grand Palace district, Chao Phraya dinner cruise & IconSiam',
      'Central 4★ beachfront & city-center stays',
    ],
    inclusions: [
      '5 nights in clean 4★ hotels (3N Krabi + 2N Bangkok) with breakfast',
      'Private airport transfers & intercity domestic flight guidance',
      'Phi Phi & Four Islands shared speedboat tour with lunch',
      'Bangkok city temple trail + Chao Phraya evening river cruise',
      'TESCA pre-departure entry & forex checklist',
    ],
    exclusions: [
      'International return airfare & national park island fee (~THB 400)',
      'Meals not mentioned, personal shopping & travel insurance',
      'Optional upgrades (private yacht / Phuket add-on)',
      'GST & TCS as per prevailing government rules',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrive Krabi & Coastal Sunset', summary: 'Warm airport welcome and private transfer to your Ao Nang resort. Unwind along the golden bay at sunset.', highlight: 'Andaman evening breeze' },
      { day: 'Day 02', title: 'Koh Phi Phi & Maya Bay Lagoon', summary: 'Glide across turquoise waters to Maya Bay, Pileh Lagoon, and Viking Cave with snorkeling and island lunch.', highlight: 'Crystal emerald lagoon swim' },
      { day: 'Day 03', title: 'Four Islands & Railay Cliffs', summary: 'Longtail cruise past dramatic limestone karsts, sandbar walks at Chicken Island, and evening free for coastal cafés.', highlight: 'Iconic karst photography' },
      { day: 'Day 04', title: 'Fly to Bangkok & Chao Phraya Cruise', summary: 'Short flight north to Bangkok. Evening glittering river dinner cruise passing Wat Arun illuminated in gold.', highlight: 'Illuminated river skyline' },
      { day: 'Day 05', title: 'Bangkok Heritage & Modern Shopping', summary: 'Guided visit to Golden Buddha & Marble Temple followed by shopping at Siam and IconSiam.', highlight: 'Classic culture meets luxury retail' },
      { day: 'Day 06', title: 'Departure Home', summary: 'Relaxed hotel breakfast and private airport transfer timed to your return flight.', highlight: 'Easy airport drop' },
    ],
  },
  {
    slug: 'dubai',
    name: 'Dubai',
    regionLabel: 'Arabian Gulf Icons',
    country: 'UAE',
    category: 'international',
    featured: true,
    eyebrow: 'Luxury Desert & Skyline',
    tagline: 'Amber twilight towers, golden dune safaris & unforgettable family experiences.',
    duration: '4 Nights / 5 Days',
    priceFrom: '₹44,999',
    priceNote: 'per person • Hotel, transfers, sightseeing & UAE Visa support',
    bestSeason: 'Oct – Apr',
    visaStatus: 'UAE Tourist e-Visa (3–5 Days)',
    idealFor: ['Families', 'Couples', 'Luxury', 'Shoppers'],
    image: '/images/dubai.jpg',
    imageAlt: 'Dubai twilight skyline glowing in warm gold reflecting over calm marina waters',
    editorialIntro:
      'Just a short direct flight from Gujarat, Dubai rewards every generation—pairing record-setting architecture like Burj Khalifa and Museum of the Future with serene desert sunsets and Abu Dhabi’s architectural grandeur.',
    highlights: [
      'Burj Khalifa 124th/125th floor sunset slot & Fountain show',
      'Premium red-dune Desert Safari with BBQ dinner & cultural show',
      'Marina Dhow Dinner Cruise along illuminated skyscrapers',
      'Optional day trip to Abu Dhabi Grand Mosque & Louvre',
    ],
    inclusions: [
      '4 nights in 4★ central Dubai hotel with daily breakfast',
      'Return private airport transfers & UAE tourist visa processing',
      'Half-day Dubai city tour + Marina Dhow dinner cruise',
      'Desert safari with 4×4 dune bashing & Veg/Non-Veg BBQ',
      'Burj Khalifa standard non-prime ticket (upgradeable)',
    ],
    exclusions: [
      'International return airfare & Tourism Dirham hotel fee',
      'Optional tickets (Museum of the Future, Frame, Global Village)',
      'Personal expenses, insurance, GST & TCS',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrival & Marina Twilight Cruise', summary: 'Land in Dubai, transfer to your hotel, and step aboard a glass-deck Marina Dhow cruise with dinner and live music.', highlight: 'City lights mirrored on water' },
      { day: 'Day 02', title: 'Old & New Dubai + Burj Khalifa', summary: 'Morning tour spanning Jumeirah, Palm viewpoint, and historic spice souks, culminating at Dubai Mall & Burj Khalifa.', highlight: 'Skyline views above the clouds' },
      { day: 'Day 03', title: 'Golden Dunes Desert Safari', summary: 'Relaxed morning before a 4×4 adventure across red desert dunes, sunset photos, henna, and Arabian camp dinner.', highlight: 'Amber desert sunset' },
      { day: 'Day 04', title: 'Miracle Garden / Abu Dhabi Option', summary: 'Customize your day: Sheikh Zayed Grand Mosque in Abu Dhabi or Dubai’s Miracle Garden, Global Village, or Atlantis Aquaventure.', highlight: 'Planned around your family' },
      { day: 'Day 05', title: 'Morning Leisure & Departure', summary: 'Last-minute souvenir run and private transfer to DXB Airport.', highlight: 'Zero-rush checkout' },
    ],
  },
  {
    slug: 'singapore',
    name: 'Singapore',
    regionLabel: 'Garden City Futures',
    country: 'Singapore',
    category: 'international',
    featured: true,
    eyebrow: 'Immaculate Family Favorite',
    tagline: 'Futuristic gardens, Sentosa island fun & clean, easy city travel.',
    duration: '4 Nights / 5 Days',
    priceFrom: '₹54,999',
    priceNote: 'per person • Land + major passes + e-Visa desk',
    bestSeason: 'Year-Round',
    visaStatus: 'Singapore e-Visa (In-House Filing)',
    idealFor: ['Families with Kids', 'Couples', 'Seniors'],
    image: '/images/singapore.jpg',
    imageAlt: 'Singapore twilight skyline with illuminated futuristic supertree gardens and emerald waterfront',
    editorialIntro:
      'Clean, safe, walk-friendly, and wildly imaginative—Singapore delights kids and grandparents alike. Enjoy Gardens by the Bay’s mist-filled Cloud Forest, Sentosa thrills, Night Safari, and rich Little India vegetarian dining.',
    highlights: [
      'Gardens by the Bay (Cloud Forest + Flower Dome) & Supertree light show',
      'Full-day Universal Studios Singapore on Sentosa Island',
      'Singapore Flyer or Marina Bay Sands SkyPark sunset option',
      'Night Safari tram expedition & Singapore River cruise',
    ],
    inclusions: [
      '4 nights in well-connected 4★ hotel near MRT with breakfast',
      'Return airport transfers & Singapore e-Visa documentation support',
      'Half-day city tour (Merlion, Chinatown, Little India)',
      'Gardens by the Bay + Universal Studios + Night Safari entries',
    ],
    exclusions: [
      'Return international airfare & travel insurance',
      'Lunches, dinners & optional Sentosa cable car upgrades',
      'GST & TCS as applicable',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Welcome to the Garden City', summary: 'Private transfer from Changi (with time to admire Jewel Vortex!). Evening Night Safari tram tour.', highlight: 'Jewel Changi + Night Safari' },
      { day: 'Day 02', title: 'Iconic City & Gardens by the Bay', summary: 'Merlion Park, colonial civic district, and afternoon inside Cloud Forest & Flower Dome ahead of the Supertree symphony.', highlight: 'Supertree Grove lights' },
      { day: 'Day 03', title: 'Universal Studios & Sentosa Island', summary: 'A full joyful day across Hollywood, Sci-Fi City, and Ancient Egypt, capped with Wings of Time coastal show.', highlight: 'All-age theme park magic' },
      { day: 'Day 04', title: 'Cultural Quarters & Marina Night', summary: 'Explore Little India, Arab Street, Orchard Road, and optional Marina Bay Sands SkyPark views at dusk.', highlight: 'Heritage lanes & luxury skyline' },
      { day: 'Day 05', title: 'Departure via Changi', summary: 'Breakfast and smooth transfer to the world’s finest airport for your flight home.', highlight: 'Easy send-off' },
    ],
  },
  {
    slug: 'china',
    name: 'China',
    regionLabel: 'Imperial & Modern East',
    country: 'China',
    category: 'international',
    featured: true,
    eyebrow: 'Signature TESCA Visa Route',
    tagline: 'Misty Great Wall ridges, bullet trains at 350 km/h & neon Shanghai skylines.',
    duration: '7 Nights / 8 Days',
    priceFrom: '₹84,999',
    priceNote: 'per person • Land + bullet train + strict visa guidance',
    bestSeason: 'Apr – May & Sep – Nov',
    visaStatus: 'Sticker Visa (Full TESCA Support)',
    idealFor: ['Explorers', 'Families', 'Business + Leisure'],
    image: '/images/china.jpg',
    imageAlt: 'Great Wall of China winding gracefully across misty autumn mountains at golden sunrise',
    editorialIntro:
      'China is amazing — and hard to plan on your own. With our own visa team, we handle invite checks, forms, bullet-train tickets, local tips, and Indian food help smoothly.',
    highlights: [
      'Mutianyu Great Wall ridge hike with round-trip cable car',
      'Forbidden City, Temple of Heaven & Beijing Hutong alleys',
      'High-speed bullet train (Beijing → Shanghai in ~4.5 hrs)',
      'Shanghai Bund twilight promenade, Yu Garden & Pudong skyline',
    ],
    inclusions: [
      '7 nights in 4★/5★ international hotels (Beijing + Shanghai) with breakfast',
      'Dedicated English-speaking licensed guides & private coaches',
      '2nd-class high-speed bullet train Beijing to Shanghai',
      'All major monument entries including Great Wall cable car',
      'End-to-end China visa document audit & appointment guidance',
    ],
    exclusions: [
      'International airfare & official embassy/VFS visa fees',
      'Lunches, dinners (Indian restaurant assistance included), tips',
      'Travel insurance, GST & TCS',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrive Beijing — Imperial Capital', summary: 'Warm guide reception and private transfer. Evening gentle walk near Wangfujing & restful night.', highlight: 'Smooth arrival with local guide' },
      { day: 'Day 02', title: 'Forbidden City & Temple of Heaven', summary: 'Walk centuries of royal courtyards at Tiananmen & Forbidden City, then serene jade-roofed Temple of Heaven.', highlight: 'Timeless Ming architecture' },
      { day: 'Day 03', title: 'The Great Wall at Mutianyu', summary: 'Ascend by cable car to a quieter, breathtaking stretch of the Great Wall draped in mountain mist.', highlight: 'Bucket-list Himalayan-like ridge' },
      { day: 'Day 04', title: 'Summer Palace & Bullet Train to Shanghai', summary: 'Morning stroll beside Kunming Lake, then board the 350 km/h Fuxing bullet train south to Shanghai.', highlight: 'World-famous rail experience' },
      { day: 'Day 05', title: 'Old Shanghai, Yu Garden & The Bund', summary: 'Contrast classical Ming gardens and Jade Buddha Temple with the dazzling riverside sweep of The Bund at dusk.', highlight: 'Old world meets futuristic Pudong' },
      { day: 'Day 06', title: 'Zhujiajiao Water Town', summary: 'Day excursion to stone bridges, lantern canals, and quiet tea houses along Shanghai’s ancient Venetian village.', highlight: 'Tranquil canal reflections' },
      { day: 'Day 07', title: 'Shanghai Tower / Disneyland Option', summary: 'Choose futuristic skyline observation decks and luxury shopping, or a full-day Shanghai Disneyland adventure.', highlight: 'Flexible signature day' },
      { day: 'Day 08', title: 'Departure Home', summary: 'Leisure morning and private airport transfer (Maglev train option available!).', highlight: '300 km/h Maglev farewell' },
    ],
  },
  {
    slug: 'kashmir',
    name: 'Kashmir Valley',
    regionLabel: 'Paradise Highlands',
    country: 'India',
    category: 'domestic',
    eyebrow: 'Poetic Valley Circuit',
    tagline: 'Wooden shikaras on mirror lakes, saffron meadows & Gulmarg alpine ridges.',
    duration: '5 Nights / 6 Days',
    priceFrom: '₹26,499',
    priceNote: 'per person • Ex-Srinagar',
    bestSeason: 'Apr – Oct & Dec – Feb (Snow)',
    visaStatus: 'Domestic • No Visa Needed',
    idealFor: ['Honeymoon', 'Families', 'Photographers'],
    image: '/images/kashmir.jpg',
    imageAlt: 'Carved wooden shikara boat gliding across mirror-like Dal Lake at sunrise in Kashmir',
    editorialIntro:
      'Wake up to mist drifting off Dal Lake inside a carved walnut houseboat, ride the high-altitude Gulmarg Gondola, and trace pine-framed rivers across Pahalgam.',
    highlights: [
      '1 night heritage deluxe houseboat stay on Dal Lake',
      'Private sunset shikara ride & Mughal Gardens',
      'Gulmarg meadow & Gondola cable-car coordination',
      'Pahalgam Lidder River valley & Betaab Valley drive',
    ],
    inclusions: [
      '5 nights (4N boutique hotels + 1N houseboat) with breakfast & dinner',
      'Dedicated private vehicle ex-Srinagar',
      '1-hour complimentary private shikara ride on Dal Lake',
    ],
    exclusions: [
      'Airfare to/from Srinagar & Gulmarg Gondola tickets',
      'Union cab fees for Betaab/Aru valleys & pony rides',
      '5% GST',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrive Srinagar & Dal Lake Shikara', summary: 'Check in to your houseboat and float past floating gardens at sunset.', highlight: 'Mirror-lake golden hour' },
      { day: 'Day 02', title: 'Srinagar to Gulmarg', summary: 'Alpine pine ascent to Gulmarg meadows and panoramic Gondola views.', highlight: 'Snowline views year-round' },
      { day: 'Day 03', title: 'Gulmarg to Pahalgam', summary: 'Drive past Pampore saffron fields into the emerald Lidder Valley.', highlight: 'Saffron & willow route' },
      { day: 'Day 04', title: 'Pahalgam Valley Explorations', summary: 'Unhurried morning across Betaab and Aru valleys beside glacial streams.', highlight: 'Snow-fed mountain rivers' },
      { day: 'Day 05', title: 'Return to Srinagar & Mughal Gardens', summary: 'Nishat Bagh, Shalimar Bagh, and authentic Kashmiri craft stops.', highlight: 'Terraced royal gardens' },
      { day: 'Day 06', title: 'Departure from Srinagar', summary: 'Warm breakfast and airport transfer.', highlight: 'Timely terminal drop' },
    ],
  },
  {
    slug: 'bali',
    name: 'Bali',
    regionLabel: 'Island of Sanctuaries',
    country: 'Indonesia',
    category: 'international',
    eyebrow: 'Tropical Villa Escape',
    tagline: 'Emerald rice terraces, private jungle pool villas & cliffside ocean temples.',
    duration: '5 Nights / 6 Days',
    priceFrom: '₹42,999',
    priceNote: 'per person • Villas + private driver',
    bestSeason: 'Apr – Oct',
    visaStatus: 'Visa on Arrival / e-VOA Support',
    idealFor: ['Honeymoon', 'Couples', 'Wellness', 'Friends'],
    image: '/images/bali.jpg',
    imageAlt: 'Sunrise over emerald terraced rice fields and luxury infinity pool villa in Ubud Bali',
    editorialIntro:
      'Slow down between Ubud’s misty jungle infinity pools and Uluwatu’s dramatic golden cliff sunsets—guided by your own private Balinese driver for total freedom.',
    highlights: [
      'Private pool villa experience in Ubud',
      'Tegalalang rice terraces, waterfalls & sacred Tirta Empul',
      'Uluwatu cliff temple & golden-hour Kecak fire dance',
      'Nusa Penida island day trip option',
    ],
    inclusions: [
      '5 nights (3N Seminyak/Kuta + 2N Ubud private pool villa) with breakfast',
      'Private AC vehicle with English-speaking Balinese driver',
      'Sightseeing tickets as listed',
    ],
    exclusions: [
      'International airfare & Indonesia e-VOA fee',
      'Lunches, dinners, spa extras, GST & TCS',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrive Bali & Coastal Check-In', summary: 'Transfer to your resort and enjoy an oceanfront sunset.', highlight: 'Warm island welcome' },
      { day: 'Day 02', title: 'Uluwatu Cliffs & Kecak Sunset', summary: 'Relaxed beaches followed by dramatic cliff-edge sunset performance.', highlight: 'Indian Ocean fire dance' },
      { day: 'Day 03', title: 'Nusa Penida / Water Sports Day', summary: 'Optional turquoise island day trip to Kelingking & Crystal Bay.', highlight: 'Dramatic limestone cliffs' },
      { day: 'Day 04', title: 'Transfer to Ubud Highlands', summary: 'Scenic drive past sacred water temples and emerald jungle valleys.', highlight: 'Private jungle pool villa' },
      { day: 'Day 05', title: 'Ubud Rice Terraces & Swing', summary: 'Morning mist over Tegalalang terraces, artisan markets & café culture.', highlight: 'Sunrise valley serenity' },
      { day: 'Day 06', title: 'Departure Home', summary: 'Slow breakfast and private airport transfer.', highlight: 'Unrushed departure' },
    ],
  },
];

export const DOMESTIC_DESTINATIONS = DESTINATIONS.filter((d) => d.category === 'domestic');
export const INTERNATIONAL_DESTINATIONS = DESTINATIONS.filter((d) => d.category === 'international');
export const FEATURED_DESTINATIONS = DESTINATIONS.filter((d) => d.featured);

export function getDestinationBySlug(slug: string): Destination | undefined {
  return DESTINATIONS.find((d) => d.slug === slug);
}
