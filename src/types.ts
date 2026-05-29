export type FluidType = 'water' | 'coffee' | 'tea' | 'juice' | 'soda' | 'sports_drink' | 'alcohol' | 'milk';

export interface FluidTypeConfig {
  label: string;
  icon: string;
  hydrationFactor: number; // multiplier for net hydration (e.g., alcohol counts negatively, water is 1.0)
  colorClass: string;
  bgClass: string;
}

export const FLUIDS_CONFIG: Record<FluidType, FluidTypeConfig> = {
  water: {
    label: 'Water',
    icon: 'Droplet',
    hydrationFactor: 1.0,
    colorClass: 'text-blue-500',
    bgClass: 'bg-blue-500',
  },
  sports_drink: {
    label: 'Sports Drink',
    icon: 'Activity',
    hydrationFactor: 1.0,
    colorClass: 'text-emerald-500',
    bgClass: 'bg-emerald-500',
  },
  milk: {
    label: 'Milk / Alternative',
    icon: 'GlassWater',
    hydrationFactor: 1.1, // milk is highly hydrating due to electrolytes/nutrients
    colorClass: 'text-amber-100',
    bgClass: 'bg-amber-100/80',
  },
  juice: {
    label: 'Juice',
    icon: 'Apple',
    hydrationFactor: 0.9,
    colorClass: 'text-orange-500',
    bgClass: 'bg-orange-500',
  },
  tea: {
    label: 'Tea',
    icon: 'CupSoda',
    hydrationFactor: 0.85,
    colorClass: 'text-teal-600',
    bgClass: 'bg-teal-600',
  },
  coffee: {
    label: 'Coffee',
    icon: 'Coffee',
    hydrationFactor: 0.8,
    colorClass: 'text-amber-800',
    bgClass: 'bg-amber-800',
  },
  soda: {
    label: 'Soda',
    icon: 'Wine',
    hydrationFactor: 0.6,
    colorClass: 'text-red-500',
    bgClass: 'bg-red-500',
  },
  alcohol: {
    label: 'Alcohol',
    icon: 'Beer',
    hydrationFactor: -0.6, // dehydrating factor
    colorClass: 'text-purple-600',
    bgClass: 'bg-purple-600',
  },
};

export interface WaterLog {
  id: string;
  amount: number; // in ml
  type: FluidType;
  timestamp: string; // ISO string
  notes?: string;
  netHydration: number; // amount * hydrationFactor
}

export interface UserProfile {
  weight: number; // in kg
  age: number;
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'moderate' | 'active';
  climate: 'cold' | 'moderate' | 'hot';
  customGoal: number | null; // in ml
}

export type CoachPersonality = 'buddy' | 'expert' | 'trainer' | 'zen';

export interface CoachPersonalityConfig {
  id: CoachPersonality;
  name: string;
  avatar: string;
  tagline: string;
  description: string;
  greeting: string;
  tonePrompt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export const PERSONALITIES: Record<CoachPersonality, CoachPersonalityConfig> = {
  buddy: {
    id: 'buddy',
    name: 'HydroBuddy Sam',
    avatar: '😊',
    tagline: 'Your friendly habit companion',
    description: 'Sam is cheering you on! Practical, warm, and highly encouraging, making fluid intake fun.',
    greeting: 'Hey there! Let’s keep you feeling refreshed and full of energy today. How are you feeling?',
    tonePrompt: 'friendly, conversational, encouraging, warm, uses a few water emojis, practical',
  },
  expert: {
    id: 'expert',
    name: 'Dr. Evelyn Moss',
    avatar: '🩺',
    tagline: 'Clinical Hydration Analyst',
    description: 'Brings scientific insights and medical evidence about cell health, brain function, and joint elasticity.',
    greeting: 'Hello. I’m Dr. Moss. I will help analyze your fluid logs to optimize your physiological homeostasis and systemic hydration.',
    tonePrompt: 'professional, scientifically precise, informative, educational, discussing biological processes like cognitive function, cell volume, lymphatic system',
  },
  trainer: {
    id: 'trainer',
    name: 'Coach Rex',
    avatar: '⚡',
    tagline: 'Athletic Performance Specialist',
    description: 'A high-energy trainer focused on muscle endurance, metabolic speed, heat dispersion, and joint cooling.',
    greeting: 'LETS GET IT! Hydrated muscles are strong muscles! Let’s lock in your baseline target and crush your goals today! Boom!',
    tonePrompt: 'high-energy, motivational, sports-oriented, focus on metabolic recovery, muscle fatigue prevention, electrolyte replenishment',
  },
  zen: {
    id: 'zen',
    name: 'Sora',
    avatar: '🍃',
    tagline: 'Mindful Flow Guide',
    description: 'Focuses on hydration as a physical and mental ritual for clarity, cleansing, and peaceful balance.',
    greeting: 'Welcome to this space. Safe and quiet. Let fluid flowing through your temples bring focus, release, and calm.',
    tonePrompt: 'poetic, tranquil, mindful, calming, talking about clarity of thought, inner balance, drinking water as a ritual, slow living',
  },
};
