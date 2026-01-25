import { Code2, Wrench, Dumbbell, Clock, CheckCircle2, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import type { Task } from '@/types';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  completed: boolean;
  completionTime?: string;
  onToggle: () => void;
}

const iconMap = {
  code: Code2,
  project: Wrench,
  gym: Dumbbell,
  other: FileText,
};

export function TaskCard({ task, completed, completionTime, onToggle }: TaskCardProps) {
  const Icon = iconMap[task.icon];

  return (
    <Card className={cn(
      'transition-all duration-300 hover:shadow-md',
      completed && 'border-success bg-success/5'
    )}>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <Checkbox
            checked={completed}
            onCheckedChange={onToggle}
            className="mt-1"
          />
          <div className="flex-1 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={cn(
                  'p-2 rounded-lg transition-colors',
                  completed ? 'bg-success/20 text-success' : 'bg-primary/10 text-primary'
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={cn(
                    'font-semibold text-lg',
                    completed && 'text-success line-through'
                  )}>
                    {task.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{task.duration}</span>
                  </div>
                </div>
              </div>
              {completed && (
                <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Done
                </Badge>
              )}
            </div>
            
            {completionTime && (
              <div className="pl-11">
                <div className="text-sm text-muted-foreground">
                  Completed at <span className="font-medium text-foreground">{completionTime}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}