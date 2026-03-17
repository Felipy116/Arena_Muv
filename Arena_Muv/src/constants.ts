import { User, Reward, WorkoutSession, RankingEntry } from './types';

export const MOCK_USER: User = {
  id: 'mover_99',
  name: 'Alex Silva',
  email: 'alex@movearena.com',
  phone: '(11) 99999-9999',
  cpf: '123.456.789-00',
  role: 'student',
  points: 999999,
  avatar: '',
  memberSince: 'Jan 2023',
  referralCode: 'ALE-9X2K',
};

export const MOCK_TEACHER: User = {
  id: 'teacher_01',
  name: 'Prof. André',
  email: 'andre@movearena.com',
  role: 'teacher',
  points: 45000,
  avatar: '',
  memberSince: 'Mar 2022',
};

export const MOCK_ADMIN: User = {
  id: 'admin_01',
  name: 'Admin Arena',
  email: 'admin@admin.com',
  role: 'admin',
  points: 0,
  avatar: '',
  memberSince: 'Jan 2022',
};

export const MOCK_REWARDS: Reward[] = [
  {
    id: '1',
    name: 'Whey Protein Isolado',
    description: 'Sabor Chocolate Belga - 900g',
    cost: 850,
    image: 'https://images.unsplash.com/photo-1593095191850-2a733009e0bb?q=80&w=400&h=300&auto=format&fit=crop',
    category: 'supplements',
    isBestSeller: true,
  },
  {
    id: '2',
    name: 'T-shirt Move Arena',
    description: 'Tecnologia Dry-Fit - Edição Limitada',
    cost: 420,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=400&h=300&auto=format&fit=crop',
    category: 'clothing',
  },
  {
    id: '3',
    name: 'Kit Halteres Ajustáveis',
    description: 'Par de 5kg a 20kg',
    cost: 1200,
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&h=300&auto=format&fit=crop',
    category: 'accessories',
  },
];

export const MOCK_HISTORY: WorkoutSession[] = [
  {
    id: 'h1',
    userId: 'mover_99',
    type: 'Check-in Realizado',
    location: 'Smart Fit Centro',
    timestamp: 'Hoje, 08:30',
    pointsEarned: 50,
  },
  {
    id: 'h2',
    userId: 'mover_99',
    type: 'Prêmio Resgatado',
    location: 'Whey Protein 900g',
    timestamp: 'Ontem, 19:15',
    pointsEarned: -200,
  },
  {
    id: 'h3',
    userId: 'mover_99',
    type: 'Check-in Realizado',
    location: 'Crossfit Box A',
    timestamp: '12 Out, 07:10',
    pointsEarned: 50,
  },
];

export const MOCK_RANKING: RankingEntry[] = [
  {
    userId: 'mover_99',
    name: 'Alex Silva',
    points: 999999,
    rank: 1,
    tier: 'Legendary',
    avatar: '',
  },
];
