import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, TrendingUp, Calendar } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { format, subDays, parseISO } from 'date-fns';

export function StreakTracker() {
  const { monthRecords } = useStore();
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [totalSuccessful, setTotalSuccessful] = useState(0);

  useEffect(() => {
    calculateStreaks();
  }, [monthRecords]);

  const calculateStreaks = () => {
    if (monthRecords.length === 0) {
      setCurrentStreak(0);
      setLongestStreak(0);
      setTotalSuccessful(0);
      return;
    }

    // Calculate current streak (consecutive days from today backwards)
    let current = 0;
    const today = format(new Date(), 'yyyy-MM-dd');
    let checkDate = today;

    for (let i = 0; i < 60; i++) { // Check up to 60 days back
      const record = monthRecords.find(r => r.date === checkDate);
      
      if (record && record.allCompleted && record.completedBeforeDeadline) {
        current++;
        checkDate = format(subDays(parseISO(checkDate), 1), 'yyyy-MM-dd');
      } else if (checkDate === today && (!record || !record.allCompleted)) {
        // Today hasn't been completed yet, check yesterday
        checkDate = format(subDays(parseISO(checkDate), 1), 'yyyy-MM-dd');
      } else {
        break;
      }
    }

    // Calculate longest streak
    let longest = 0;
    let tempStreak = 0;
    const allSortedRecords = [...monthRecords].sort((a, b) => 
      parseISO(a.date).getTime() - parseISO(b.date).getTime()
    );

    for (let i = 0; i < allSortedRecords.length; i++) {
      const record = allSortedRecords[i];
      
      if (record.allCompleted && record.completedBeforeDeadline) {
        tempStreak++;
        if (tempStreak > longest) longest = tempStreak;
      } else {
        tempStreak = 0;
      }
    }

    // Count total successful days
    const total = monthRecords.filter(
      r => r.allCompleted && r.completedBeforeDeadline
    ).length;

    setCurrentStreak(current);
    setLongestStreak(longest);
    setTotalSuccessful(total);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          Your Streaks
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          {/* Current Streak */}
          <div className="text-center p-4 rounded-lg bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20">
            <div className="flex items-center justify-center mb-2">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <div className="text-3xl font-bold text-foreground">{currentStreak}</div>
            <div className="text-xs text-muted-foreground mt-1">Current Streak</div>
            {currentStreak > 0 && (
              <Badge variant="outline" className="mt-2 text-xs bg-orange-500/10 border-orange-500/30">
                🔥 On Fire!
              </Badge>
            )}
          </div>

          {/* Longest Streak */}
          <div className="text-center p-4 rounded-lg bg-gradient-to-br from-primary/10 to-blue-500/10 border border-primary/20">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <div className="text-3xl font-bold text-foreground">{longestStreak}</div>
            <div className="text-xs text-muted-foreground mt-1">Best Streak</div>
          </div>

          {/* Total Successful */}
          <div className="text-center p-4 rounded-lg bg-gradient-to-br from-success/10 to-green-500/10 border border-success/20">
            <div className="flex items-center justify-center mb-2">
              <Calendar className="w-6 h-6 text-success" />
            </div>
            <div className="text-3xl font-bold text-foreground">{totalSuccessful}</div>
            <div className="text-xs text-muted-foreground mt-1">Total Success</div>
          </div>
        </div>

        {currentStreak >= 3 && (
          <div className="mt-4 p-3 rounded-lg bg-success/10 border border-success/30">
            <p className="text-sm text-center font-medium text-success">
              ⚡ Amazing! {currentStreak} days in a row! Keep it up!
            </p>
          </div>
        )}

        {currentStreak === 0 && longestStreak > 0 && (
          <div className="mt-4 p-3 rounded-lg bg-muted/50 border">
            <p className="text-sm text-center text-muted-foreground">
              Your best was {longestStreak} days. Let's beat that record! 💪
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}