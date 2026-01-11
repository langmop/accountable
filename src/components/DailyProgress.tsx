import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trophy, AlertTriangle, Clock, Calendar, Gift, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { TASKS } from '@/types';
import type { DayRecord } from '@/types';
import { useStore } from '@/store/useStore';

interface DailyProgressProps {
  record: DayRecord | null;
  currentTime: Date;
}

export function DailyProgress({ record, currentTime }: DailyProgressProps) {
  const { viewRecordResult, checkAndShowResult } = useStore();
  
  if (!record) return null;

  const completedCount = TASKS.filter(t => record.tasks[t.id]?.completed).length;
  const progress = (completedCount / TASKS.length) * 100;
  const currentHour = currentTime.getHours();
  const currentMinute = currentTime.getMinutes();
  
  const currentDateStr = format(currentTime, 'yyyy-MM-dd');
  const isPastDeadline = currentDateStr > record.date;
  
  // Calculate time until midnight
  const minutesUntilMidnight = (23 - currentHour) * 60 + (60 - currentMinute);
  const hoursLeft = Math.floor(minutesUntilMidnight / 60);
  const minutesLeft = minutesUntilMidnight % 60;
  
  let timeText = '';
  if (isPastDeadline) {
    timeText = 'Deadline Passed';
  } else if (hoursLeft > 0) {
    timeText = `${hoursLeft}h ${minutesLeft}m remaining`;
  } else {
    timeText = `${minutesLeft}m remaining`;
  }

  // Format the current date for display
  const displayDate = format(currentTime, 'EEEE, MMM d');
  const displayTime = format(currentTime, 'h:mm a');

  return (
    <Card className="overflow-hidden border-none shadow-xl bg-linear-to-br from-card to-card/50 backdrop-blur-sm">
      <div className="absolute top-0 left-0 w-full h-1 bg-primary/20">
        <div 
          className="h-full bg-primary transition-all duration-1000 ease-out" 
          style={{ width: `${progress}%` }} 
        />
      </div>
      
      <CardHeader>
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-2xl font-bold tracking-tight">Today's Progress</CardTitle>
            <Badge variant={isPastDeadline ? 'destructive' : 'secondary'} className="px-3 py-1 font-semibold animate-pulse">
              <Clock className="w-4 h-4 mr-1.5" />
              {timeText}
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground bg-secondary/30 w-fit px-3 py-1.5 rounded-full">
            <Calendar className="w-4 h-4 text-primary" />
            <span className="font-medium">{displayDate}</span>
            <span className="opacity-30">|</span>
            <span className="font-bold text-foreground">{displayTime}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-8 flex flex-col items-center text-center">
        <div className="space-y-4 w-full max-w-sm mx-auto">
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
              Completion Status
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-primary">
                {completedCount}
              </span>
              <span className="text-xl font-bold text-muted-foreground/40">/</span>
              <span className="text-xl font-bold text-muted-foreground/40">{TASKS.length}</span>
            </div>
            <span className="text-sm font-bold text-primary/80 bg-primary/5 px-3 py-1 rounded-full mt-1">
              {Math.round(progress)}% progress
            </span>
          </div>
          <Progress value={progress} className="h-3 rounded-full bg-secondary/50 shadow-inner" />
        </div>

        {/* Reward Section */}
        {record.allCompleted && record.completedBeforeDeadline && (
          <div className="relative group overflow-hidden p-8 rounded-3xl border border-success/30 bg-success/5 transition-all hover:bg-success/10 w-full">
            <div className="absolute top-0 right-0 p-4 opacity-5 transform group-hover:scale-110 transition-transform">
              <Trophy className="w-24 h-24 text-success" />
            </div>
            <div className="flex flex-col items-center gap-6 relative z-10">
              <div className="p-4 bg-success/20 rounded-2xl shadow-xl ring-4 ring-success/10">
                <Trophy className="w-10 h-10 text-success" />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-black text-success tracking-tight uppercase">Champion Mindset!</p>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Earned Reward</span>
                  <span className="text-xl font-bold text-success drop-shadow-sm">{record.reward}</span>
                </div>
              </div>
              <Button 
                onClick={() => viewRecordResult(record)} 
                className="w-full max-w-[240px] bg-success hover:bg-success/90 text-success-foreground font-bold shadow-lg shadow-success/20 py-7 rounded-2xl text-lg transition-all hover:-translate-y-1 active:scale-95"
              >
                <Gift className="w-5 h-5 mr-2" />
                Claim Reward
              </Button>
            </div>
          </div>
        )}

        {/* Punishment Section (Completed Late) */}
        {record.allCompleted && !record.completedBeforeDeadline && (
          <div className="relative group overflow-hidden p-8 rounded-3xl border border-warning/30 bg-warning/5 transition-all hover:bg-warning/10 w-full">
            <div className="absolute top-0 right-0 p-4 opacity-5 transform group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-24 h-24 text-warning" />
            </div>
            <div className="flex flex-col items-center gap-6 relative z-10">
              <div className="p-4 bg-warning/20 rounded-2xl shadow-xl ring-4 ring-warning/10">
                <Zap className="w-10 h-10 text-warning" />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-black text-warning tracking-tight uppercase">Late Completion</p>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Required Penalty</span>
                  <span className="text-xl font-bold text-warning drop-shadow-sm">{record.punishment}</span>
                </div>
              </div>
              <Button 
                onClick={() => viewRecordResult(record)} 
                variant="outline"
                className="w-full max-w-[240px] border-warning/30 text-warning hover:bg-warning/10 font-bold py-7 rounded-2xl text-lg transition-all hover:-translate-y-1 active:scale-95"
              >
                <AlertTriangle className="w-5 h-5 mr-2" />
                View Penalty
              </Button>
            </div>
          </div>
        )}

        {/* Punishment Section (Deadline Passed, Incomplete) */}
        {isPastDeadline && !record.allCompleted && (
          <div className="relative group overflow-hidden p-8 rounded-3xl border border-destructive/30 bg-destructive/5 transition-all hover:bg-destructive/10 w-full">
            <div className="absolute top-0 right-0 p-4 opacity-5 transform group-hover:scale-110 transition-transform">
              <Zap className="w-24 h-24 text-destructive" />
            </div>
            <div className="flex flex-col items-center gap-6 relative z-10">
              <div className="p-4 bg-destructive/20 rounded-2xl shadow-xl ring-4 ring-destructive/10">
                <AlertTriangle className="w-10 h-10 text-destructive" />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-black text-destructive tracking-tight uppercase">Deadline Missed</p>
                {record.punishment && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Required Penalty</span>
                    <span className="text-xl font-bold text-destructive drop-shadow-sm">{record.punishment}</span>
                  </div>
                )}
              </div>
              {record.punishment ? (
                <Button 
                  onClick={() => viewRecordResult(record)} 
                  variant="destructive"
                  className="w-full max-w-[240px] font-bold shadow-lg shadow-destructive/20 py-7 rounded-2xl text-lg transition-all hover:-translate-y-1 active:scale-95"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  View Punishment
                </Button>
              ) : (
                 <Button 
                  onClick={checkAndShowResult} 
                  variant="destructive"
                  className="w-full max-w-[240px] font-bold shadow-lg shadow-destructive/20 py-7 rounded-2xl text-lg transition-all active:scale-95"
                >
                  Check Status
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}