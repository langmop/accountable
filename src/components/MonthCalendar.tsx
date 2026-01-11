import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Trophy, AlertTriangle, Zap } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { useStore } from '@/store/useStore';
import type { DayRecord } from '@/types';
import { cn } from '@/lib/utils';

export function MonthCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const { monthRecords, loadMonthRecords } = useStore();

  useEffect(() => {
    loadMonthRecords(currentMonth.getFullYear(), currentMonth.getMonth());
  }, [currentMonth, loadMonthRecords]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getRecordForDay = (day: Date): DayRecord | undefined => {
    const dateStr = format(day, 'yyyy-MM-dd');
    return monthRecords.find(r => r.date === dateStr);
  };

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();

  // Pad the start of the month with empty cells
  const startDay = monthStart.getDay();
  const paddingDays = Array.from({ length: startDay }, (_, i) => i);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">Monthly Progress</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={previousMonth}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="font-semibold min-w-[140px] text-center">
              {format(currentMonth, 'MMMM yyyy')}
            </span>
            <Button variant="outline" size="icon" onClick={nextMonth}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {/* Week day headers */}
          {weekDays.map(day => (
            <div key={day} className="text-center text-sm font-semibold text-muted-foreground py-2">
              {day}
            </div>
          ))}
          
          {/* Padding days */}
          {paddingDays.map(i => (
            <div key={`padding-${i}`} className="aspect-square" />
          ))}
          
          {/* Calendar days */}
          {daysInMonth.map(day => {
            const record = getRecordForDay(day);
            const isToday = isSameDay(day, today);
            const dayNum = format(day, 'd');

            return (
              <button
                key={day.toISOString()}
                onClick={() => record && useStore.getState().viewRecordResult(record)}
                disabled={!record}
                className={cn(
                  'aspect-square p-3 rounded-lg transition-all relative border text-left',
                  record && 'hover:scale-105 active:scale-95 cursor-pointer',
                  isToday && !record?.allCompleted && 'bg-yellow-50 border-yellow-200',
                  isToday && record?.allCompleted && record.completedBeforeDeadline && 'bg-success/20 border-success/40',
                  !isToday && !record && 'bg-muted/10 border-transparent opacity-50',
                  !isToday && record?.allCompleted && record.completedBeforeDeadline && 'bg-success/10 border-success/30 hover:bg-success/20',
                  !isToday && record?.allCompleted && !record.completedBeforeDeadline && 'bg-warning/10 border-warning/30 hover:bg-warning/20',
                  !isToday && record && !record.allCompleted && 'bg-destructive/10 border-destructive/30 hover:bg-destructive/20'
                )}
              >
                <div className="flex flex-col justify-between h-full">
                  <span className={cn(
                    'text-sm font-medium',
                    isToday && 'font-bold text-primary underline decoration-2 underline-offset-4'
                  )}>
                    {dayNum}
                  </span>
                  
                  <div className="flex items-center justify-end">
                    {record?.allCompleted ? (
                      record.completedBeforeDeadline ? (
                        <Trophy className="w-4 h-4 text-success" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-warning" />
                      )
                    ) : record && !isToday ? (
                      <Zap className="w-4 h-4 text-destructive" />
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-success/10 border border-success/30" />
            <span className="text-muted-foreground">Success</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-destructive/10 border border-destructive/30" />
            <span className="text-muted-foreground">Late</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-muted/20 border" />
            <span className="text-muted-foreground">Incomplete</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}