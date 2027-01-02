export const SITE = {
  name: 'TESCA Tourism',
  shortName: 'TESCA',
  tagline: 'Easy India & World Holidays',
  domain: 'https://tescatourism.com',
  email: 'tescatourism@gmail.com',
  phoneDisplay: '+91 99249 60609',
  phoneRaw: '9924960609',
  whatsappNumber: '919924960609',
  foundedYear: 2005,
  parentOrg: 'TESCA Group (Visa Consultancy • Spoken English • Tourism)',
  tourismHead: {
    name: 'Kishan Mandanka',
    role: 'Tourism Head',
    initials: 'KM',
    summary:
      'Leading TESCA Tourism in Surat — overseeing every India and international holiday plan, hotel selection, and smooth guest support from first inquiry to safe return home.',
  },
  founder: {
    name: 'Nikunj Dhanani',
    role: 'Founder, TESCA Group',
    website: 'https://nikunjdhanani.com',
    websiteLabel: 'nikunjdhanani.com',
    summary:
      'Our founder also leads personal counseling and consultation — helping families, couples, and professionals find clarity and practical guidance.',
  },
  branches: [
    {
      name: 'Simada Naka Head Office',
      address: '110, 111, 112, Royal Arcade, Opp. Deep Kamal Mall, Sarthana Jakatnaka, Surat, Gujarat 395006',
      hours: 'Mon – Sat: 10:00 AM – 7:00 PM',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=Royal+Arcade+Opp+Deep+Kamal+Mall+Sarthana+Jakatnaka+Surat+Gujarat+395006',
    },
    {
      name: 'Mota Varachha Branch',
      address: '106–107, Ambika Pinnacle, Lajamni Chowk, Mota Varachha, Surat, Gujarat 394101',
      hours: 'Mon – Sat: 10:00 AM – 7:00 PM',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=Ambika+Pinnacle+Lajamni+Chowk+Mota+Varachha+Surat+Gujarat+394101',
    },
  ],
  sisterSites: [
    { label: 'TESCA Visa Consultancy', href: 'https://tescavisa.com' },
    { label: 'TESCA Spoken English', href: 'https://tesca.co' },
    { label: 'Nikunj Dhanani (Founder)', href: 'https://nikunjdhanani.com' },
  ],
  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/tesca_tourism/' },
    { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61595229308466' },
    { label: 'YouTube', href: 'https://youtube.com/@tescavisaconsultancy' },
  ],
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Destinations', href: '/destinations' },
  { label: 'Visa & Help', href: '/services' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

export const TRUST_STATS = [
  { value: '20+', label: 'Years of Trust', detail: 'Helping Gujarat families since 2005' },
  { value: '18+', label: 'Popular Routes', detail: 'India hills to Asia & Dubai' },
  { value: '97%', label: 'Visa Success', detail: 'Done by our in-house visa team' },
  { value: '24/7', label: 'Trip Support', detail: 'Real people on WhatsApp' },
] as const;

export const TRAVEL_PILLARS = [
  {
    number: '01',
    title: 'In-House Visa Team',
    description:
      'Most agents send your visa files elsewhere. We handle China stickers, Singapore e-Visas, Dubai visas, and Thailand entry rules right inside our own office.',
    accent: 'teal',
  },
  {
    number: '02',
    title: 'Calm Daily Pacing',
    description:
      'No rushed bus marathons. Every trip balances top sights, rest time, clean central hotels, and tasty veg or Jain food.',
    accent: 'amber',
  },
  {
    number: '03',
    title: 'Clear ₹ Pricing',
    description:
      'Every quote clearly lists what is included, what is extra, flight options, and taxes — so you never face surprise bills.',
    accent: 'emerald',
  },
  {
    number: '04',
    title: 'One WhatsApp Contact',
    description:
      'From packing lists and currency tips to airport pickups abroad, one helpful advisor at +91 99249 60609 stays with you.',
    accent: 'slate',
  },
] as const;

export const TESTIMONIALS = [
  {
    quote:
      'Our family of six visited Shimla and Manali in December. The hotel in Solang had snow outside the balcony, and our driver treated my parents like family.',
    author: 'Patel Family',
    route: 'Shimla & Manali • 7 Days',
    origin: 'Mota Varachha, Surat',
    type: 'Family Trip',
  },
  {
    quote:
      'We were worried about China visa papers and veg food. TESCA sorted every form smoothly and booked our bullet train from Beijing to Shanghai without any hassle.',
    author: 'Krunal & Meera Desai',
    route: 'China Trip • 8 Days',
    origin: 'Adajan, Surat',
    type: 'World Tour',
  },
  {
    quote:
      'Dubai and Singapore felt so easy. Tickets, Marina cruise timings, Universal Studios tips, and hotel upgrades were all shared on WhatsApp before we flew.',
    author: 'Hiteshbhai Shah',
    route: 'Dubai & Singapore • 6 Days',
    origin: 'Vesu, Surat',
    type: 'Holiday Trio',
  },
] as const;

export const HOME_FAQS = [
  {
    question: 'Does TESCA Tourism book flights and visas along with packages?',
    answer:
      'Yes. We can plan everything together — flights, visa help (with TESCA Visa Consultancy), 3★ to 5★ hotels, airport pickups, sightseeing tickets, insurance, and currency tips.',
  },
  {
    question: 'Are vegetarian and Jain food options available abroad?',
    answer:
      'Yes. Most of our travelers go from Gujarat and across India, so we arrange Indian veg, Swaminarayan, and Jain food options or nearby restaurants on every trip.',
  },
  {
    question: 'When is the best time to visit Shimla and Manali for snow?',
    answer:
      'For snow in Solang Valley, Kufri, and Atal Tunnel, visit from late December to February. For pleasant weather, flowers, and easy family drives, go from March to June or October to November.',
  },
  {
    question: 'How early should we book China or Singapore trips?',
    answer:
      'Start 45 to 60 days early for China (for visa steps) and 25 to 35 days ahead for Singapore, Dubai, and Thailand to get better flights and central hotels.',
  },
  {
    question: 'Can you change a trip plan for our family or group?',
    answer:
      'Yes! Every trip can be adjusted. Message us on WhatsApp (+91 99249 60609) or fill the form with your dates, people count, and budget — we reply with a custom quote within 24 hours.',
  },
  {
    question: 'How do payments and cancellations work?',
    answer:
      'You can lock most custom trips with a simple booking deposit once flights and rooms are picked. Exact airline and hotel cancel rules are shared in writing before you pay.',
  },
] as const;
