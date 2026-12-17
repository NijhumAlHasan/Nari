export type SubscriptionTier = 'free' | 'instant' | 'plus';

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

export interface RemoteConfig {
  sosCountdownSec: number;
  maintenanceMode: boolean;
  bannerMessage: string;
  instantPriceBDT: number;
  plusPriceBDT: number;
  features: FeatureFlags;
}

export interface HelplineItem {
  id: string;
  number: string;
  title: string;
  desc: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  city: string;
}

export interface SafetyZone {
  id: string;
  name: string;
  risk: 'safe' | 'caution' | 'danger';
  score: number;
  summary: string;
  coordinates: { latitude: number; longitude: number }[];
}

export interface SafeSpot {
  id: string;
  title: string;
  type: 'police' | 'hospital' | 'haven';
  phone: string;
  latitude: number;
  longitude: number;
}

export interface CommunityPost {
  id: string;
  author: string;
  tag: string;
  title: string;
  summary: string;
  body: string;
  publishedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
