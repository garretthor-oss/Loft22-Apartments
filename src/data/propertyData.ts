import type { DoorUnit, RoomPhoto } from '../types.ts';

export const PROPERTY_ADDRESS = '13400 N 22nd St, Phoenix, AZ 85022';
export const LEASING_EMAIL = 'Loft22apartments@gmail.com';
export const VIDEO_PREVIEW_URL =
  'https://drive.google.com/file/d/16AVUN54PXcpdxJOH7hq6v-yo2tL9zfma/preview';
export const VIDEO_SHARE_URL =
  'https://drive.google.com/file/d/16AVUN54PXcpdxJOH7hq6v-yo2tL9zfma/view?usp=sharing';

export const INITIAL_UNITS: DoorUnit[] = [
  {
    id: 'Unit 5',
    floor: 'upstairs',
    available: false,
    floorLabel: 'Upstairs • 2nd Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 6',
    floor: 'upstairs',
    available: true,
    floorLabel: 'Upstairs • 2nd Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 7',
    floor: 'upstairs',
    available: false,
    floorLabel: 'Upstairs • 2nd Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 8',
    floor: 'upstairs',
    available: true,
    floorLabel: 'Upstairs • 2nd Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 1',
    floor: 'downstairs',
    available: false,
    floorLabel: 'Downstairs • 1st Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 2',
    floor: 'downstairs',
    available: true,
    floorLabel: 'Downstairs • 1st Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 3',
    floor: 'downstairs',
    available: false,
    floorLabel: 'Downstairs • 1st Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
  {
    id: 'Unit 4',
    floor: 'downstairs',
    available: true,
    floorLabel: 'Downstairs • 1st Floor',
    perk: '3 Full Bedrooms (Sliding Closets) • 2 Full Baths • Stacking Laundry',
  },
];

export const ROOM_PHOTOS: RoomPhoto[] = [
  {
    id: 'room-0',
    fileId: '1AnhBMMpKdtfGlPqG64Y04X4I5WQBCUiX',
    category: 'living',
    badge: 'Kitchen & Living',
    title: 'Open-Concept Kitchen & Living',
    desc: 'Crisp white upper and lower cabinetry with under-cabinet lighting, stainless steel double-door refrigerator and dishwasher, single-basin sink with gooseneck faucet, and seamless flow into the living area with luxury vinyl plank flooring.',
    imgUrl: 'https://lh3.googleusercontent.com/d/1AnhBMMpKdtfGlPqG64Y04X4I5WQBCUiX=w1600',
    fallbackUrl: 'https://drive.google.com/thumbnail?id=1AnhBMMpKdtfGlPqG64Y04X4I5WQBCUiX&sz=w1600',
    fallbackKind: 'kitchen',
  },
  {
    id: 'room-1',
    fileId: '1xaDNpTFX7nP4-x8sgLXrlGiPHRPn3VQT',
    category: 'living',
    badge: 'Kitchen & Living',
    title: 'Sunlit Living Room & Mountain Views',
    desc: 'Spacious living area featuring a large window framing North Phoenix palm trees and mountain views, warm neutral walls, wood-look luxury vinyl plank flooring, and direct entry access.',
    imgUrl: 'https://lh3.googleusercontent.com/d/1xaDNpTFX7nP4-x8sgLXrlGiPHRPn3VQT=w1600',
    fallbackUrl: 'https://drive.google.com/thumbnail?id=1xaDNpTFX7nP4-x8sgLXrlGiPHRPn3VQT&sz=w1600',
    fallbackKind: 'living',
  },
  {
    id: 'room-2',
    fileId: '1ga2NmupRMmJ0-U2Y1aMR-ibd1sj-U6NP',
    category: 'bedrooms',
    badge: 'Primary Bedroom',
    title: 'Primary Bedroom Suite',
    desc: 'Bright primary bedroom featuring a wide sliding-door closet with built-in shelving and hanging storage, central ceiling air vent, warm neutral paint, and continuous wood-look luxury vinyl plank flooring.',
    imgUrl: 'https://lh3.googleusercontent.com/d/1ga2NmupRMmJ0-U2Y1aMR-ibd1sj-U6NP=w1600',
    fallbackUrl: 'https://drive.google.com/thumbnail?id=1ga2NmupRMmJ0-U2Y1aMR-ibd1sj-U6NP&sz=w1600',
    fallbackKind: 'primary-bed',
  },
  {
    id: 'room-3',
    fileId: '1w2kaNBTmklmmF15C266tAvDpulAEy0vz',
    category: 'bedrooms',
    badge: 'Secondary Bedrooms',
    title: 'Two Full Secondary Bedrooms',
    desc: 'In addition to the primary suite, each home includes two full-size secondary bedrooms—both equipped with sliding closet doors, large picture windows for natural Arizona sunlight, and continuous luxury vinyl plank flooring.',
    imgUrl: 'https://lh3.googleusercontent.com/d/1w2kaNBTmklmmF15C266tAvDpulAEy0vz=w1600',
    fallbackUrl: 'https://drive.google.com/thumbnail?id=1w2kaNBTmklmmF15C266tAvDpulAEy0vz&sz=w1600',
    fallbackKind: 'secondary-bed',
  },
  {
    id: 'room-4',
    fileId: '1kP40TJHymPAT75YoMEqVkut8GBmts7SD',
    category: 'bathroom',
    badge: 'Bathrooms',
    title: 'Two Modern Full Bathrooms',
    desc: 'Each residence features two full bathrooms with glass-enclosed walk-in showers, built-in illuminated niche shelving, white shaker vanities with quartz countertops, oval mirrors, and warm-glow sconce lighting.',
    imgUrl: 'https://lh3.googleusercontent.com/d/1kP40TJHymPAT75YoMEqVkut8GBmts7SD=w1600',
    fallbackUrl: 'https://drive.google.com/thumbnail?id=1kP40TJHymPAT75YoMEqVkut8GBmts7SD&sz=w1600',
    fallbackKind: 'bathroom',
  },
];

export const APARTMENT_FEATURES = [
  {
    title: '3 Full Bedrooms & 2 Full Bathrooms',
    detail:
      'Approximately 950 sq. ft. featuring a primary suite plus 2 full secondary bedrooms—all 3 equipped with sliding closet doors—and 2 full bathrooms.',
  },
  {
    title: 'Luxury Vinyl Plank Flooring',
    detail: 'Durable, stylish wood-look LVP flooring throughout the entire home.',
  },
  {
    title: 'In-Unit Stacking Washer & Dryer',
    detail: 'Every unit comes with its own private stacking washer and dryer right inside your apartment.',
  },
  {
    title: 'On-Site Resident Parking',
    detail: 'Open, unassigned resident parking available right on the property.',
  },
  {
    title: 'No-Pet Community',
    detail: 'To preserve brand-new interior finishes and allergy-friendly homes, pets are not permitted.',
  },
];

export const NEARBY_LANDMARKS = [
  'The Shops at Norterra',
  'Desert Ridge Marketplace',
  'North Mountain Park',
  'Lookout Mountain Preserve',
  'Highly Rated Local Schools',
];
