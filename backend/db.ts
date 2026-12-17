import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = process.env.VERCEL ? '/tmp/nari-data' : path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface FeatureFlags {
  sirenOnSos: boolean;
  fakeCall: boolean;
  walkWithMe: boolean;
  safeMap: boolean;
  peerGuard: boolean;
  angelChat: boolean;
  discreetCalculator: boolean;
  community: boolean;
}

export interface AppConfig {
  sosCountdownSec: number;
  maintenanceMode: boolean;
  bannerMessage: string;
  instantPriceBDT: number;
  plusPriceBDT: number;
  features: FeatureFlags;
}

export interface NariDb {
  config: AppConfig;
  contacts: { id: string; name: string; phone: string; relation: string }[];
  helplines: { id: string; number: string; title: string; desc: string }[];
  peers: {
    id: string;
    name: string;
    distanceMeters: number;
    locationName: string;
    etaMinutes: number;
    status: 'online' | 'offline';
    isVerified: boolean;
  }[];
  sosEvents: {
    id: string;
    userName: string;
    latitude: number | null;
    longitude: number | null;
    status: 'active' | 'resolved';
    createdAt: string;
  }[];
  zones: {
    id: string;
    name: string;
    risk: 'safe' | 'caution' | 'danger';
    score: number;
    summary: string;
    coordinates: { latitude: number; longitude: number }[];
  }[];
  spots: {
    id: string;
    title: string;
    type: 'police' | 'hospital' | 'haven';
    phone: string;
    latitude: number;
    longitude: number;
  }[];
  incidentReports: {
    id: string;
    zoneId?: string;
    description: string;
    createdAt: string;
  }[];
  communityPosts: {
    id: string;
    author: string;
    tag: string;
    title: string;
    summary: string;
    body: string;
    publishedAt: string;
  }[];
}

export const DEFAULT_FEATURES: FeatureFlags = {
  sirenOnSos: true,
  fakeCall: true,
  walkWithMe: true,
  safeMap: true,
  peerGuard: true,
  angelChat: true,
  discreetCalculator: true,
  community: true,
};

const DEFAULT_DB: NariDb = {
  config: {
    sosCountdownSec: 3,
    maintenanceMode: false,
    bannerMessage: '',
    instantPriceBDT: 120,
    plusPriceBDT: 1200,
    features: { ...DEFAULT_FEATURES },
  },
  contacts: [
    { id: 'c1', name: 'Amma (Mother)', phone: '+8801711000001', relation: 'Family' },
    { id: 'c2', name: 'Nusrat Jahan', phone: '+8801811000002', relation: 'Friend' },
  ],
  helplines: [
    { id: 'h1', number: '999', title: 'Bangladesh National Emergency', desc: 'Police, Fire & Ambulance (24/7 Toll-Free)' },
    { id: 'h2', number: '109', title: 'Women & Children Helpline', desc: 'Ministry of Women and Children Affairs (24/7)' },
    { id: 'h3', number: '10921', title: 'One-Stop Crisis Centre', desc: 'Medical, Legal & Police Support' },
  ],
  peers: [
    {
      id: 'peer-1',
      name: 'Farzana Siddiqua',
      distanceMeters: 85,
      locationName: 'Dhanmondi Rd 27 (Outside Lazz Pharma)',
      etaMinutes: 1.5,
      status: 'online',
      isVerified: true,
    },
    {
      id: 'peer-2',
      name: 'Tania Kabir',
      distanceMeters: 140,
      locationName: 'Sobhanbagh Lane (Near Metro Exit)',
      etaMinutes: 2,
      status: 'online',
      isVerified: true,
    },
    {
      id: 'peer-3',
      name: 'Dr. Nusrat Jahan',
      distanceMeters: 310,
      locationName: 'Dhanmondi 32 Main Avenue',
      etaMinutes: 4,
      status: 'online',
      isVerified: true,
    },
  ],
  sosEvents: [],
  zones: [
    {
      id: 'z-gulshan',
      name: 'Gulshan 2 Diplomatic Zone',
      risk: 'safe',
      score: 88,
      summary: 'Well-lit avenues, regular police patrol, high CCTV coverage.',
      coordinates: [
        { latitude: 23.7965, longitude: 90.411 },
        { latitude: 23.7965, longitude: 90.4195 },
        { latitude: 23.7895, longitude: 90.4195 },
        { latitude: 23.7895, longitude: 90.411 },
      ],
    },
    {
      id: 'z-banani',
      name: 'Banani Road 11 Corridor',
      risk: 'caution',
      score: 64,
      summary: 'Busy commercial area; stay on main roads after 10:30 PM.',
      coordinates: [
        { latitude: 23.7935, longitude: 90.401 },
        { latitude: 23.7935, longitude: 90.4085 },
        { latitude: 23.7865, longitude: 90.4085 },
        { latitude: 23.7865, longitude: 90.401 },
      ],
    },
    {
      id: 'z-mohakhali',
      name: 'Mohakhali Bus Terminal Perimeter',
      risk: 'danger',
      score: 36,
      summary: 'Crowded transit hub with frequent harassment reports at night.',
      coordinates: [
        { latitude: 23.781, longitude: 90.397 },
        { latitude: 23.781, longitude: 90.4045 },
        { latitude: 23.7745, longitude: 90.4045 },
        { latitude: 23.7745, longitude: 90.397 },
      ],
    },
  ],
  spots: [
    { id: 's1', title: 'Gulshan Police Station', type: 'police', phone: '01320041414', latitude: 23.7925, longitude: 90.4167 },
    { id: 's2', title: 'Banani Police Outpost', type: 'police', phone: '01320041421', latitude: 23.7911, longitude: 90.4043 },
    { id: 's3', title: 'United Hospital Emergency', type: 'hospital', phone: '10666', latitude: 23.8047, longitude: 90.4158 },
    { id: 's4', title: 'NARI Verified Safe Cafe (Banani)', type: 'haven', phone: '+8801711000099', latitude: 23.7892, longitude: 90.4055 },
  ],
  incidentReports: [],
  communityPosts: [
    {
      id: 'p1',
      author: 'Samira Karim',
      tag: 'Safety Guide',
      title: 'Top 10 Safety Measures for Women Commuting Alone',
      summary: 'Practical habits for late-night rickshaw, CNG, and ride-share trips in Dhaka.',
      body: '1. Share live ride details with a trusted contact before boarding.\n2. Sit behind the driver or near exits in public transit.\n3. Keep 999 and NARI SOS accessible on your lock screen.',
      publishedAt: '2h ago',
    },
    {
      id: 'p2',
      author: 'Adv. Lisa Rahman',
      tag: 'Legal Support',
      title: 'Know Your Rights: Reporting Harassment & Cyberbullying in Bangladesh',
      summary: 'Step-by-step guide to filing a GD, calling 999, or reaching 109.',
      body: 'You can call 999 toll-free 24/7 from any mobile operator. For women-specific emergencies, call 109.',
      publishedAt: '5h ago',
    },
  ],
};

export function readDb(): NariDb {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2));
    return structuredClone(DEFAULT_DB);
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as Partial<NariDb>;
    return {
      ...structuredClone(DEFAULT_DB),
      ...parsed,
      config: {
        ...DEFAULT_DB.config,
        ...(parsed.config ?? {}),
        features: {
          ...DEFAULT_FEATURES,
          ...(parsed.config?.features ?? {}),
        },
      },
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

export function writeDb(db: NariDb): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
