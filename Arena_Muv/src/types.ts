export type UserRole = 'student' | 'teacher' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  cpf?: string;
  role: UserRole;
  points: number;
  avatar?: string;
  memberSince: string;
  referralCode?: string;
  usedReferralCode?: boolean;
}

export interface WorkoutSession {
  id: string;
  userId: string;
  type: string;
  location: string;
  timestamp: string;
  pointsEarned: number;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  cost: number;
  image: string;
  category: 'supplements' | 'clothing' | 'accessories';
  isBestSeller?: boolean;
}

export interface RankingEntry {
  userId: string;
  name: string;
  avatar?: string;
  points: number;
  rank: number;
  tier: string;
}
