import { WaterLog, FluidType, UserProfile } from '../types';

export interface DailySummary {
  date: string; // YYYY-MM-DD
  label: string; // e.g., "May 25"
  netHydration: number;
  totalVolume: number;
  goal: number;
  achieved: boolean;
  beveragesCount: number;
}

// Generates 30 days of simulated hydration history matching user targets slightly fluctuated for natural feel
export function generateMonthlyHistory(profile: UserProfile, targetGoal: number, todayLogs: WaterLog[]): DailySummary[] {
  const result: DailySummary[] = [];
  const now = new Date();
  
  // Choose generic beverage mixes based on profile activity
  const fluidMix: { type: FluidType; prob: number; amount: number }[] = [
    { type: 'water', prob: 0.60, amount: 350 },
    { type: 'coffee', prob: 0.15, amount: 250 },
    { type: 'tea', prob: 0.10, amount: 300 },
    { type: 'sports_drink', prob: 0.10, amount: 500 },
    { type: 'alcohol', prob: 0.05, amount: 330 },
  ];

  // Helper to generate a summary for a day
  const getRandomRange = (min: number, max: number) => Math.random() * (max - min) + min;

  for (let i = 29; i >= 1; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString([], { month: 'short', day: 'numeric' });

    // Multipliers for weekends or active lifestyles
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    let multiplier = getRandomRange(0.75, 1.25);
    
    // Dehydration index variation based on climate/activity
    if (profile.activityLevel === 'active') multiplier += 0.15;
    if (profile.climate === 'hot') multiplier += 0.1;
    if (isWeekend) multiplier += 0.1; // Drink more or less on weekends

    const dayGoal = targetGoal;
    const netHydration = Math.round(dayGoal * multiplier);
    const totalVolume = Math.round(netHydration * getRandomRange(1.05, 1.25));
    const achieved = netHydration >= dayGoal;
    const beveragesCount = Math.round(getRandomRange(3, 7));

    result.push({
      date: dateStr,
      label,
      netHydration,
      totalVolume,
      goal: dayGoal,
      achieved,
      beveragesCount,
    });
  }

  // Add today as the final index item
  const todayNet = todayLogs.reduce((sum, log) => sum + log.netHydration, 0);
  const todayTotal = todayLogs.reduce((sum, log) => sum + log.amount, 0);
  
  result.push({
    date: now.toISOString().split('T')[0],
    label: 'Today',
    netHydration: Math.round(todayNet),
    totalVolume: Math.round(todayTotal),
    goal: targetGoal,
    achieved: todayNet >= targetGoal,
    beveragesCount: todayLogs.length,
  });

  return result;
}

// Analyze historical logs to learn custom drinking times
// Returns hourly intervals where user rarely logs water (e.g., between 12:00 and 16:00)
export function identifyLapseWindows(logs: WaterLog[]): { startHour: number; endHour: number; threatLevel: 'high' | 'medium' | 'none' } {
  if (logs.length < 2) {
    // Default high risks
    return { startHour: 13, endHour: 16, threatLevel: 'medium' };
  }

  // Count logs in hourly brackets
  const frequencyMap = new Array(24).fill(0);
  logs.forEach(log => {
    const hr = new Date(log.timestamp).getHours();
    frequencyMap[hr] += 1;
  });

  // Awake hours usually 8:00 to 22:00
  // Find a 3-hour window in standard daytime with minimal logs
  let peakLapseStart = 13; // default post-lunch
  let minLogsInWindow = 999;

  for (let h = 9; h <= 19; h++) {
    // Check 3-hour sum: h, h+1, h+2
    const sum = frequencyMap[h] + frequencyMap[(h + 1) % 24] + frequencyMap[(h + 2) % 24];
    if (sum < minLogsInWindow) {
      minLogsInWindow = sum;
      peakLapseStart = h;
    }
  }

  return {
    startHour: peakLapseStart,
    endHour: (peakLapseStart + 3) % 24,
    threatLevel: minLogsInWindow === 0 ? 'high' : 'medium',
  };
}
