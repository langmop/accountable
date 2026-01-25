import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Target } from 'lucide-react';
import { TaskCard } from '@/components/TaskCard';
import { DailyProgress } from '@/components/DailyProgress';
import { MonthCalendar } from '@/components/MonthCalendar';
import { StreakTracker } from '@/components/StreakTracker';
import { RewardDialog } from '@/components/RewardDialog';
import { PunishmentDialog } from '@/components/PunishmentDialog';
import { SettingsDialog } from '@/components/SettingsDialog';
import { useStore } from '@/store/useStore';
import { PlusCircle } from 'lucide-react';

function App() {
  const {
    todayRecord,
    showRewardDialog,
    showPunishmentDialog,
    selectedReward,
    selectedPunishment,
    isSelectedLateStatus,
    loadTodayRecord,
    toggleTask,
    closeRewardDialog,
    closePunishmentDialog,
    toggleSettings,
    tasksList,
    fixJan22Record,
  } = useStore();

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fixJan22Record().then(() => {
      loadTodayRecord().then(() => {
        useStore.getState().checkLastUnclaimedResult();
      });
    });
    
    // Check results on mount
    useStore.getState().checkAndShowResult();
    
    // Update time every minute and check for day change
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      // Check if day has changed (crossed midnight)
      const newDate = format(now, 'yyyy-MM-dd');
      const currentDateInStore = useStore.getState().currentDate;
      
      // Periodically check if punishment should be shown (e.g. if deadline passed)
      useStore.getState().checkAndShowResult();
      
      if (newDate !== currentDateInStore) {
        // Day changed! Reload today's record
        console.log('Day changed from', currentDateInStore, 'to', newDate);
        loadTodayRecord().then(() => {
           // check result for the newly loaded/created record
           useStore.getState().checkAndShowResult();
           // also check if yesterday needs a punishment shown
           useStore.getState().checkLastUnclaimedResult();
        });
      }
    }, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, [loadTodayRecord]);

  // Check whenever todayRecord changes
  useEffect(() => {
    if (todayRecord) {
      useStore.getState().checkAndShowResult();
    }
  }, [todayRecord]);

  if (!todayRecord) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Calculate days until May 1st
  const targetDate = new Date(2026, 4, 1); // May 1st, 2026 (Month is 0-indexed)
  const today = new Date();
  const diffTime = targetDate.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Accountable</h1>
                <p className="text-sm text-muted-foreground">Daily Task Tracker with Rewards</p>
              </div>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <div className="bg-linear-to-br from-primary/10 to-primary/5 border border-primary/20 px-4 py-2 rounded-xl flex items-center gap-3 shadow-inner">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <span className="text-lg font-black text-primary">{daysRemaining}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary/70">Countdown</span>
                  <span className="text-sm font-bold text-foreground">Days till May 1st</span>
                </div>
              </div>

              <Button 
                onClick={() => toggleSettings(true)} 
                variant="outline" 
                className="gap-2 border-primary/20 hover:border-primary/50 hover:bg-primary/5 h-12"
              >
                <PlusCircle className="w-4 h-4 text-primary" />
                Add Reward & Punishment
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Tasks & Progress */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <DailyProgress record={todayRecord} currentTime={currentTime} />
              <StreakTracker />
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                Today's Tasks
                <span className="text-sm text-muted-foreground font-normal">
                  (Complete before midnight - 12 AM)
                </span>
              </h2>
              <div className="space-y-4">
                {tasksList.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    completed={todayRecord.tasks[task.id]?.completed || false}
                    completionTime={todayRecord.tasks[task.id]?.completionTime}
                    onToggle={() => toggleTask(task.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Calendar */}
          <div className="lg:col-span-1">
            <MonthCalendar />
          </div>
        </div>
      </main>

      {/* Dialogs */}
      <RewardDialog
        open={showRewardDialog}
        reward={selectedReward}
        onClose={closeRewardDialog}
      />
      
      <PunishmentDialog
        open={showPunishmentDialog}
        punishment={selectedPunishment}
        isLate={isSelectedLateStatus}
        onClose={closePunishmentDialog}
      />

      <SettingsDialog />
    </div>
  );
}

export default App;