export interface Product {
  id: string;
  name: string;
  collection: string;
  category: 'Titanium' | 'Acetate' | 'Rimless' | 'Blue-Light';
  price: number;
  originalPrice?: number;
  image: string;
  badge?: string;
  rating: number;
  reviewCount: number;
  description: string;
  material: string;
  weight: string;
  dimensions: {
    lensWidth: number;
    bridge: number;
    temple: number;
  };
  colors: { name: string; hex: string }[];
  features: string[];
}

export interface GoogleReview {
  id: string;
  author: string;
  avatarInitials: string;
  rating: number;
  date: string;
  text: string;
  verifiedFrame: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'aether-ti-01',
    name: 'Aether Halo Round',
    collection: 'Aero Titanium',
    category: 'Titanium',
    price: 8490,
    originalPrice: 9990,
    image: '/images/titanium-round.svg',
    badge: 'Bestseller',
    rating: 4.9,
    reviewCount: 142,
    description:
      'Precision-milled Japanese beta-titanium round frames engineered for weightless all-day balance. Features micro-grooved nose pads and anti-reflective spatial optics.',
    material: 'Japanese Beta-Titanium',
    weight: '11.4g',
    dimensions: { lensWidth: 48, bridge: 21, temple: 145 },
    colors: [
      { name: 'Brushed Silver', hex: '#cbd5e1' },
      { name: 'Champagne Gold', hex: '#d4af37' },
      { name: 'Obsidian Matte', hex: '#1e293b' },
    ],
    features: [
      'Hypoallergenic beta-titanium chassis',
      '1.67 high-index AR-coated lenses included',
      'Zero-screw spring hinge architecture',
    ],
  },
  {
    id: 'solis-slate-02',
    name: 'Solis Smoked Wayfarer',
    collection: 'Sculpted Acetate',
    category: 'Acetate',
    price: 7290,
    image: '/images/acetate-wayfarer.svg',
    badge: 'New Arrival',
    rating: 4.8,
    reviewCount: 98,
    description:
      'Hand-polished translucent smoked-slate Mazzucchelli acetate with beveled spatial edges and custom titanium core wire.',
    material: 'Bio-Acetate & Titanium Core',
    weight: '22.0g',
    dimensions: { lensWidth: 52, bridge: 19, temple: 148 },
    colors: [
      { name: 'Smoked Slate', hex: '#475569' },
      { name: 'Crystal Amber', hex: '#b45309' },
      { name: 'Deep Ink', hex: '#0f172a' },
    ],
    features: [
      'Plant-based Italian Mazzucchelli acetate',
      '5-barrel custom German hinges',
      'Blue-violet light filtration ready',
    ],
  },
  {
    id: 'vega-rimless-03',
    name: 'Vega Rimless Navigator',
    collection: 'Zero-G Series',
    category: 'Rimless',
    price: 10490,
    image: '/images/rimless-aviator.svg',
    badge: 'Atelier Pick',
    rating: 5.0,
    reviewCount: 76,
    description:
      'Architectural rimless navigator silhouette suspended on tension-mounted titanium temples. Virtually invisible on the face with razor-sharp optical clarity.',
    material: 'Surgical Grade Titanium',
    weight: '8.9g',
    dimensions: { lensWidth: 54, bridge: 18, temple: 145 },
    colors: [
      { name: 'Space Titanium', hex: '#94a3b8' },
      { name: 'Gunmetal', hex: '#334155' },
    ],
    features: [
      'Ultra-light 8.9g rimless construction',
      'Hydrophobic & oleophobic lens coating',
      'Custom-fitted bridge geometry',
    ],
  },
  {
    id: 'lyra-crystal-04',
    name: 'Lyra Champagne Cat-Eye',
    collection: 'Lumina Studio',
    category: 'Blue-Light',
    price: 7990,
    originalPrice: 9290,
    image: '/images/cat-eye-crystal.svg',
    badge: 'Limited',
    rating: 4.9,
    reviewCount: 114,
    description:
      'Luminous crystal-champagne cat-eye frames designed to catch ambient light. Paired with digital-comfort blue-light filtering optics.',
    material: 'Crystal Acetate & Gold Alloy',
    weight: '19.5g',
    dimensions: { lensWidth: 50, bridge: 20, temple: 142 },
    colors: [
      { name: 'Champagne Crystal', hex: '#fde68a' },
      { name: 'Rose Quartz', hex: '#fbcfe8' },
      { name: 'Clear Frost', hex: '#e2e8f0' },
    ],
    features: [
      '40% high-energy blue light attenuation',
      'Hand-finished faceted browline',
      'Includes vegan leather spatial case',
    ],
  },
];

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: 'rev-1',
    author: 'Elena Rostova',
    avatarInitials: 'ER',
    rating: 5,
    date: '2 weeks ago',
    text: 'The most futuristic optical studio I have ever visited. My Aether Halo Round frames feel weightless and the digital eye exam was effortless.',
    verifiedFrame: 'Aether Halo Round',
  },
  {
    id: 'rev-2',
    author: 'Marcus Vance',
    avatarInitials: 'MV',
    rating: 5,
    date: '1 month ago',
    text: 'Incredible craftsmanship. Ordered the Vega Rimless Navigator with high-index prescription lenses—delivered in 4 days with crystal-clear optics.',
    verifiedFrame: 'Vega Rimless Navigator',
  },
  {
    id: 'rev-3',
    author: 'Sora Takahashi',
    avatarInitials: 'ST',
    rating: 5,
    date: '3 weeks ago',
    text: 'The smoked slate acetate is stunning in person. Staff helped me dial in the exact temple fit. Easily a 5-star experience.',
    verifiedFrame: 'Solis Smoked Wayfarer',
  },
];

export const STORE_CONTACT = {
  brand: 'Aether Optics',
  tagline: 'Spatial Eyewear & Precision Optometry',
  address: '442 Mercer Glassworks, Suite 2B, New York, NY 10013',
  phone: '+1 (212) 555-0194',
  email: 'atelier@aetheroptics.studio',
  hours: 'Mon–Sat: 10:00 AM – 7:30 PM | Sun: 11:00 AM – 5:00 PM',
  googleRating: '4.9',
  googleTotalReviews: '430+',
};
