export interface Task {
  id: string;
  name: string;
  duration: string;
  icon: 'code' | 'project' | 'gym' | 'other';
}

export interface DayRecord {
  date: string; // YYYY-MM-DD format
  tasks: {
    [taskId: string]: {
      completed: boolean;
      completionTime?: string; // HH:mm format
      completedAt?: number; // timestamp
    };
  };
  allCompleted: boolean;
  completedBeforeDeadline: boolean;
  reward?: string;
  punishment?: string;
  rewardShown?: boolean;
}

export const INITIAL_TASKS: Task[] = [
  { id: 'dsa', name: '2hr DSA', duration: '2 hours', icon: 'code' },
  { id: 'project', name: '2hr Project Build + System Design', duration: '2 hours', icon: 'project' },
  { id: 'gym', name: 'Gym', duration: '1 hour', icon: 'gym' },
];

export const REWARDS = [
  '1hr Instagram',
  'A Movie',
  'Samosa Party',
  'Eat from Outside',
  'Buy a New Hotwheels Car',
];

export const PUNISHMENTS = [
  'No Breakfast',
  'Skip Office Today and Complete for Tomorrow',
  'Run 2km in Morning',
  'Pay ₹200 to Charity',
  'Play Chess 1hr',
];

/**
 * DEADLINE_HOUR: 24 (represents end of day at 12 AM midnight)
 * 
 * Day cycle: 12 AM (midnight) → ... → 11:59 PM → 12 AM (deadline/new day)
 * 
 * - Complete all tasks BEFORE midnight (within the same day): Get reward ✅
 * - Complete all tasks AFTER midnight (next day): Get punishment ❌
 * - Each day starts at 12 AM (midnight) and you have 24 hours to complete tasks
 */
export const DEADLINE_HOUR = 24; // End of day (12 AM midnight of next day)