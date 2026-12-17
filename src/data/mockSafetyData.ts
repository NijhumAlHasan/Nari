import { CommunityPost, SafeSpot, SafetyZone } from '../types/nari';

export const DHAKA_CENTER = {
  latitude: 23.7806,
  longitude: 90.4070,
  latitudeDelta: 0.045,
  longitudeDelta: 0.045,
};

export const SAFETY_ZONES: SafetyZone[] = [
  {
    id: 'z-gulshan',
    name: 'Gulshan 2 Diplomatic Zone',
    risk: 'safe',
    score: 88,
    summary: 'Well-lit avenues, regular police patrol, high CCTV coverage.',
    coordinates: [
      { latitude: 23.7965, longitude: 90.4110 },
      { latitude: 23.7965, longitude: 90.4195 },
      { latitude: 23.7895, longitude: 90.4195 },
      { latitude: 23.7895, longitude: 90.4110 },
    ],
  },
  {
    id: 'z-banani',
    name: 'Banani Road 11 Corridor',
    risk: 'caution',
    score: 64,
    summary: 'Busy commercial area; stay on main roads after 10:30 PM.',
    coordinates: [
      { latitude: 23.7935, longitude: 90.4010 },
      { latitude: 23.7935, longitude: 90.4085 },
      { latitude: 23.7865, longitude: 90.4085 },
      { latitude: 23.7865, longitude: 90.4010 },
    ],
  },
  {
    id: 'z-mohakhali',
    name: 'Mohakhali Bus Terminal Perimeter',
    risk: 'danger',
    score: 36,
    summary: 'Crowded transit hub with frequent harassment reports at night.',
    coordinates: [
      { latitude: 23.7810, longitude: 90.3970 },
      { latitude: 23.7810, longitude: 90.4045 },
      { latitude: 23.7745, longitude: 90.4045 },
      { latitude: 23.7745, longitude: 90.3970 },
    ],
  },
];

export const SAFE_SPOTS: SafeSpot[] = [
  {
    id: 's1',
    title: 'Gulshan Police Station',
    type: 'police',
    phone: '01320041414',
    latitude: 23.7925,
    longitude: 90.4167,
  },
  {
    id: 's2',
    title: 'Banani Police Outpost',
    type: 'police',
    phone: '01320041421',
    latitude: 23.7911,
    longitude: 90.4043,
  },
  {
    id: 's3',
    title: 'United Hospital Emergency',
    type: 'hospital',
    phone: '10666',
    latitude: 23.8047,
    longitude: 90.4158,
  },
  {
    id: 's4',
    title: 'NARI Verified Safe Cafe (Banani)',
    type: 'haven',
    phone: '+8801711000099',
    latitude: 23.7892,
    longitude: 90.4055,
  },
];

export const COMMUNITY_STORIES = [
  { id: 'st1', name: 'Sam', role: 'Safety Lead' },
  { id: 'st2', name: 'Lisa', role: 'Legal Aid' },
  { id: 'st3', name: 'Simla', role: 'Self-Defense' },
  { id: 'st4', name: 'Farah', role: 'Community' },
];

export const COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'p1',
    author: 'Samira Karim',
    tag: 'Safety Guide',
    title: 'Top 10 Safety Measures for Women Commuting Alone',
    summary: 'Practical habits for late-night rickshaw, CNG, and ride-share trips in Dhaka.',
    body: '1. Share live ride details with a trusted contact before boarding.\n2. Sit behind the driver or near exits in public transit.\n3. Keep 999 and NARI SOS accessible on your lock screen.\n4. Trust your instincts—step into a well-lit shop or verified Safe Haven if followed.',
    publishedAt: '2h ago',
  },
  {
    id: 'p2',
    author: 'Adv. Lisa Rahman',
    tag: 'Legal Support',
    title: 'Know Your Rights: Reporting Harassment & Cyberbullying in Bangladesh',
    summary: 'Step-by-step guide to filing a GD, calling 999, or reaching the Women Support & Investigation Division.',
    body: 'You can call 999 toll-free 24/7 from any mobile operator. For domestic violence or women-specific emergencies, the National Helpline Centre for Violence Against Women (109) offers confidential legal, medical, and police referrals.',
    publishedAt: '5h ago',
  },
  {
    id: 'p3',
    author: 'Simla Akter',
    tag: 'Self-Defense',
    title: '3 Simple Wrist-Release Techniques Anyone Can Learn',
    summary: 'Using leverage—not strength—to break free and create distance quickly.',
    body: 'Always rotate your wrist toward the attacker’s thumb—the weakest point of any grip—while stepping back and shouting clearly to draw attention from bystanders.',
    publishedAt: '1d ago',
  },
];
