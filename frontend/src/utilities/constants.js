export const APP_NAME = 'FindBack';

export const ITEM_TYPES = {
  LOST: 'lost',
  FOUND: 'found',
};

export const ITEM_STATUSES = {
  OPEN: 'open',
  MATCHED: 'matched',
  CLAIMED: 'claimed',
  RETURNED: 'returned',
  CLOSED: 'closed',
};

export const PUBLIC_NAV_LINKS = [
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Features', href: '/#features' },
  { label: 'Recent Listings', href: '/#listings' },
  { label: 'Roles', href: '/#roles' },
];

export const LANDING_CATEGORIES = [
  'All',
  'Electronics',
  'Bags & Wallets',
  'IDs & Cards',
  'Keys',
  'Books & Notes',
  'Accessories',
];

export const LANDING_SAMPLE_LISTINGS = [
  {
    id: 1,
    type: 'found',
    title: 'Sony WH-1000XM5 Headphones',
    category: 'Electronics',
    location: 'Main Library · 2nd Floor Study Hall',
    date: '2026-11-29',
    status: 'open',
    matchScore: 94,
    description: 'Matte black wireless headphones inside a grey hard-shell zip case near desk 24B.',
    accent: 'from-navy-800 to-brand-700',
  },
  {
    id: 2,
    type: 'lost',
    title: 'Navy Herschel Classic Backpack',
    category: 'Bags & Wallets',
    location: 'Science Block · Lecture Hall 3',
    date: '2026-11-28',
    status: 'matched',
    matchScore: 91,
    description: 'Contains spiral engineering notebooks, TI-84 calculator, and a stainless bottle.',
    accent: 'from-brand-600 to-navy-800',
  },
  {
    id: 3,
    type: 'found',
    title: 'University Student ID & Transit Card',
    category: 'IDs & Cards',
    location: 'North Cafeteria Entrance',
    date: '2026-11-30',
    status: 'open',
    matchScore: null,
    description: 'Blue lanyard with campus access card and metro pass handed to cafeteria desk.',
    accent: 'from-sky-600 to-navy-700',
  },
  {
    id: 4,
    type: 'lost',
    title: 'Silver Keyring with Dorm Fob',
    category: 'Keys',
    location: 'Athletic Track & Locker Pavilion',
    date: '2026-11-27',
    status: 'open',
    matchScore: 86,
    description: 'Three brass keys attached to a dark blue rubber fob and small carabiner.',
    accent: 'from-slate-700 to-navy-900',
  },
  {
    id: 5,
    type: 'found',
    title: 'Kindle Paperwhite (11th Gen)',
    category: 'Electronics',
    location: 'Student Union Coffee Bar',
    date: '2026-11-30',
    status: 'open',
    matchScore: 88,
    description: 'Navy fabric flip cover; locked screen displays a custom geometric wallpaper.',
    accent: 'from-navy-700 to-brand-500',
  },
  {
    id: 6,
    type: 'found',
    title: 'Ray-Ban Clubmaster Glasses Case',
    category: 'Accessories',
    location: 'Bus Bay 2 · West Campus Gate',
    date: '2026-11-26',
    status: 'returned',
    matchScore: null,
    description: 'Black leather fold case found on the waiting bench and verified with owner.',
    accent: 'from-emerald-600 to-teal-700',
  },
];
