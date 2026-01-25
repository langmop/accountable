import { create } from 'zustand';
import { format } from 'date-fns';
import type { DayRecord, Task } from '@/types';
import { INITIAL_TASKS, REWARDS, PUNISHMENTS } from '@/types';
import { db } from '@/lib/db';

interface AppState {
  currentDate: string;
  todayRecord: DayRecord | null;
  monthRecords: DayRecord[];
  showRewardDialog: boolean;
  showPunishmentDialog: boolean;
  selectedReward: string;
  selectedPunishment: string;
  isSelectedLateStatus: boolean;
  rewardsList: string[];
  punishmentsList: string[];
  tasksList: Task[];
  isSettingsOpen: boolean;
  
  // Actions
  loadTodayRecord: () => Promise<void>;
  loadMonthRecords: (year: number, month: number) => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  checkAndShowResult: () => void;
  checkLastUnclaimedResult: () => Promise<void>;
  viewRecordResult: (record: DayRecord) => Promise<void>;
  openRewardResult: () => void;
  openPunishmentResult: () => void;
  closeRewardDialog: () => void;
  closePunishmentDialog: () => void;
  addReward: (reward: string) => void;
  removeReward: (reward: string) => void;
  addPunishment: (punishment: string) => void;
  removePunishment: (punishment: string) => void;
  addTask: (task: Task) => void;
  removeTask: (taskId: string) => void;
  fixJan22Record: () => Promise<void>;
  toggleSettings: (open: boolean) => void;
}

const getRandomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const useStore = create<AppState>((set, get) => ({
  currentDate: format(new Date(), 'yyyy-MM-dd'),
  todayRecord: null,
  monthRecords: [],
  showRewardDialog: false,
  showPunishmentDialog: false,
  selectedReward: '',
  selectedPunishment: '',
  isSelectedLateStatus: true,
  rewardsList: JSON.parse(localStorage.getItem('rewards') || JSON.stringify(REWARDS)),
  punishmentsList: JSON.parse(localStorage.getItem('punishments') || JSON.stringify(PUNISHMENTS)),
  tasksList: JSON.parse(localStorage.getItem('tasks') || JSON.stringify(INITIAL_TASKS)),
  isSettingsOpen: false,

  loadTodayRecord: async () => {
    await db.init();
    
    // Get current calendar date (changes at midnight 12 AM)
    const now = new Date();
    const currentDate = format(now, 'yyyy-MM-dd');
    
    console.log('Loading record for date:', currentDate, 'Time:', format(now, 'HH:mm:ss'));
    
    let record = await db.getRecord(currentDate);

    if (!record) {
      // Create new record for today (day starts at 12 AM, deadline at 12 PM)
      console.log('Creating new record for', currentDate);
      const { rewardsList, punishmentsList } = get();
      record = {
        date: currentDate,
        tasks: {},
        allCompleted: false,
        completedBeforeDeadline: false,
        reward: getRandomItem(rewardsList),
        punishment: getRandomItem(punishmentsList),
      };
      const { tasksList } = get();
      tasksList.forEach(task => {
        record!.tasks[task.id] = { completed: false };
      });
      await db.saveRecord(record);
    } else {
      console.log('Loaded existing record for', currentDate, record);
    }

    set({ currentDate, todayRecord: record });
  },

  loadMonthRecords: async (year: number, month: number) => {
    const allRecords = await db.getAllRecords();
    const monthStart = format(new Date(year, month, 1), 'yyyy-MM-dd');
    const monthEnd = format(new Date(year, month + 1, 0), 'yyyy-MM-dd');
    
    const filtered = allRecords.filter(
      r => r.date >= monthStart && r.date <= monthEnd
    );
    
    set({ monthRecords: filtered });
  },

  toggleTask: async (taskId: string) => {
    const { todayRecord } = get();
    if (!todayRecord) return;

    const taskState = todayRecord.tasks[taskId] || { completed: false };
    const now = new Date();
    const nowTime = format(now, 'HH:mm');

    const updatedRecord: DayRecord = {
      ...todayRecord,
      tasks: {
        ...todayRecord.tasks,
        [taskId]: {
          completed: !taskState.completed,
          completionTime: !taskState.completed ? nowTime : undefined,
          completedAt: !taskState.completed ? now.getTime() : undefined,
        },
      },
    };

    // Check if all tasks are completed
    const { tasksList } = get();
    const allCompleted = tasksList.every(
      task => updatedRecord.tasks[task.id]?.completed
    );
    updatedRecord.allCompleted = allCompleted;

    if (allCompleted) {
      // Check if completed before deadline (midnight of same day)
      // Day runs from 12 AM (midnight) to 11:59 PM
      // Deadline is at 12 AM (midnight) of NEXT day
      // So if completed on the same calendar date = before deadline (reward)
      // If completed on a different date = after deadline (punishment)
      const completionDate = format(now, 'yyyy-MM-dd');
      const recordDate = updatedRecord.date;
      const completedBeforeDeadline = completionDate === recordDate;
      updatedRecord.completedBeforeDeadline = completedBeforeDeadline;
      
      console.log('All tasks completed at', format(now, 'HH:mm'), 'on date', completionDate,
                  'Record date:', recordDate, 'Before deadline?', completedBeforeDeadline);
    }

    await db.saveRecord(updatedRecord);
    set({ todayRecord: updatedRecord });

    // Check if we should show reward/punishment
    get().checkAndShowResult();
  },

  checkAndShowResult: () => {
    const { todayRecord } = get();
    if (!todayRecord || todayRecord.rewardShown) return;

    // Case 1: All completed before deadline -> Reward
    if (todayRecord.allCompleted && todayRecord.completedBeforeDeadline) {
      const reward = todayRecord.reward || getRandomItem(get().rewardsList);
      const updatedRecord = { ...todayRecord, reward, rewardShown: true };
      db.saveRecord(updatedRecord);
      set({ 
        todayRecord: updatedRecord, 
        selectedReward: reward,
        showRewardDialog: true 
      });
      return;
    }

    // Case 2: All completed but AFTER deadline -> Punishment
    if (todayRecord.allCompleted && !todayRecord.completedBeforeDeadline) {
      const punishment = todayRecord.punishment || getRandomItem(get().punishmentsList);
      const updatedRecord = { ...todayRecord, punishment, rewardShown: true };
      db.saveRecord(updatedRecord);
      set({ 
        todayRecord: updatedRecord, 
        selectedPunishment: punishment,
        isSelectedLateStatus: true,
        showPunishmentDialog: true 
      });
      return;
    }

    // Case 3: Midnight passed but NOT all completed -> Punishment
    const now = new Date();
    const currentDate = format(now, 'yyyy-MM-dd');
    if (currentDate > todayRecord.date && !todayRecord.allCompleted) {
      const punishment = todayRecord.punishment || getRandomItem(get().punishmentsList);
      const updatedRecord = { ...todayRecord, punishment, rewardShown: true };
      db.saveRecord(updatedRecord);
      set({ 
        todayRecord: updatedRecord, 
        selectedPunishment: punishment,
        isSelectedLateStatus: false,
        showPunishmentDialog: true 
      });
    }
  },

  checkLastUnclaimedResult: async () => {
    const { todayRecord } = get();
    if (!todayRecord) return;

    // Check yesterday's record
    const now = new Date();
    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = format(yesterdayDate, 'yyyy-MM-dd');
    
    const record = await db.getRecord(yesterday);

    // If yesterday was incomplete and we haven't shown the punishment yet
    if (record && !record.allCompleted && !record.rewardShown) {
      const punishment = record.punishment || getRandomItem(get().punishmentsList);
      const updatedRecord = { ...record, punishment, rewardShown: true };
      await db.saveRecord(updatedRecord);
      
      // Update month records if they are loaded
      const { monthRecords } = get();
      if (monthRecords.length > 0) {
        set({ monthRecords: monthRecords.map(r => r.date === yesterday ? updatedRecord : r) });
      }

      set({ 
        selectedPunishment: punishment,
        isSelectedLateStatus: false,
        showPunishmentDialog: true 
      });
    }
  },

  viewRecordResult: async (record: DayRecord) => {
    if (record.allCompleted && record.completedBeforeDeadline) {
      let reward = record.reward;
      if (!reward) {
        reward = getRandomItem(get().rewardsList);
        const updatedRecord = { ...record, reward, rewardShown: true };
        await db.saveRecord(updatedRecord);
        // Update local state if it's today's record
        if (get().todayRecord?.date === record.date) {
          set({ todayRecord: updatedRecord });
        }
      }
      set({ selectedReward: reward, showRewardDialog: true });
    } else {
      let punishment = record.punishment;
      if (!punishment) {
        punishment = getRandomItem(get().punishmentsList);
        const updatedRecord = { ...record, punishment, rewardShown: true };
        await db.saveRecord(updatedRecord);
        if (get().todayRecord?.date === record.date) {
          set({ todayRecord: updatedRecord });
        }
      }
      set({ 
        selectedPunishment: punishment, 
        isSelectedLateStatus: record.allCompleted,
        showPunishmentDialog: true 
      });
    }
  },

  openRewardResult: () => {
    const { todayRecord } = get();
    if (todayRecord?.reward) {
      set({ selectedReward: todayRecord.reward, showRewardDialog: true });
    }
  },

  openPunishmentResult: () => {
    const { todayRecord } = get();
    if (todayRecord?.punishment) {
      set({ selectedPunishment: todayRecord.punishment, showPunishmentDialog: true });
    }
  },

  closeRewardDialog: () => set({ showRewardDialog: false }),
  closePunishmentDialog: () => set({ showPunishmentDialog: false }),

  addReward: (reward: string) => {
    const newList = [...get().rewardsList, reward];
    localStorage.setItem('rewards', JSON.stringify(newList));
    set({ rewardsList: newList });
  },

  removeReward: (reward: string) => {
    const newList = get().rewardsList.filter(r => r !== reward);
    localStorage.setItem('rewards', JSON.stringify(newList));
    set({ rewardsList: newList });
  },

  addPunishment: (punishment: string) => {
    const newList = [...get().punishmentsList, punishment];
    localStorage.setItem('punishments', JSON.stringify(newList));
    set({ punishmentsList: newList });
  },

  removePunishment: (punishment: string) => {
    const newList = get().punishmentsList.filter(p => p !== punishment);
    localStorage.setItem('punishments', JSON.stringify(newList));
    set({ punishmentsList: newList });
  },

  addTask: async (task: Task) => {
    const { tasksList, todayRecord } = get();
    const newList = [...tasksList, task];
    localStorage.setItem('tasks', JSON.stringify(newList));
    set({ tasksList: newList });

    // Update today record if exists
    if (todayRecord) {
        const updatedRecord = {
            ...todayRecord,
            tasks: {
                ...todayRecord.tasks,
                [task.id]: { completed: false }
            }
        };
        await db.saveRecord(updatedRecord);
        set({ todayRecord: updatedRecord });
    }
  },

  removeTask: (taskId: string) => {
    const newList = get().tasksList.filter(t => t.id !== taskId);
    localStorage.setItem('tasks', JSON.stringify(newList));
    set({ tasksList: newList });
  },

  fixJan22Record: async () => {
    await db.init();
    const targetDate = '2026-01-22'; // Use current year
    const record = await db.getRecord(targetDate);
    
    // User said "other then 22 JAN i was able to do it everyday"
    // Implies 22 Jan was NOT able to do it (Failed).
    // Ensure it exists and is marked incomplete.
    
    const { tasksList, rewardsList, punishmentsList } = get();
    
    let updatedRecord: DayRecord;
    
    if (record) {
       console.log('Fixing Jan 22 Record (Existing):', record);
       updatedRecord = { 
         ...record, 
         allCompleted: false, // Ensure incomplete
         rewardShown: true, // Don't show new dialogs repeatedly check
         punishment: record.punishment || getRandomItem(punishmentsList)
       };
    } else {
       console.log('Creating Jan 22 Record (Missing) as Failed');
       updatedRecord = {
        date: targetDate,
        tasks: {},
        allCompleted: false,
        completedBeforeDeadline: false,
        reward: getRandomItem(rewardsList),
        punishment: getRandomItem(punishmentsList),
        rewardShown: true // Assume processed to avoid popup spam on load
      };
      tasksList.forEach(task => {
        updatedRecord.tasks[task.id] = { completed: false };
      });
    }
    
    await db.saveRecord(updatedRecord);
    console.log('Jan 22 Record Updated:', updatedRecord);
    
    // If we are currently viewing Jan 22 (unlikely but possible if testing), reload
    if (get().currentDate === targetDate) {
        set({ todayRecord: updatedRecord });
    }
  },

  toggleSettings: (open: boolean) => set({ isSettingsOpen: open }),
}));