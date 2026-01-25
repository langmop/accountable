import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore } from '@/store/useStore';
import { Plus, Trash2, Gift, Zap, ListTodo, Code, Dumbbell, Briefcase, FileText } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

export function SettingsDialog() {
  const {
    isSettingsOpen,
    toggleSettings,
    rewardsList,
    punishmentsList,
    addReward,
    removeReward,
    addPunishment,
    removePunishment,
    tasksList,
    addTask,
    removeTask,
  } = useStore();

  const [newItem, setNewItem] = useState('');
  
  // Task State
  const [taskName, setTaskName] = useState('');
  const [taskDuration, setTaskDuration] = useState('');
  const [taskIcon, setTaskIcon] = useState<'code' | 'project' | 'gym' | 'other'>('other');

  const handleAddReward = () => {
    if (newItem.trim()) {
      addReward(newItem.trim());
      setNewItem('');
    }
  };

  const handleAddPunishment = () => {
    if (newItem.trim()) {
      addPunishment(newItem.trim());
      setNewItem('');
    }
  };

  const handleAddTask = () => {
    if (taskName.trim() && taskDuration.trim()) {
      addTask({
        id: crypto.randomUUID(),
        name: taskName.trim(),
        duration: taskDuration.trim(),
        icon: taskIcon,
      });
      setTaskName('');
      setTaskDuration('');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
        case 'code': return <Code className="w-4 h-4" />;
        case 'project': return <Briefcase className="w-4 h-4" />;
        case 'gym': return <Dumbbell className="w-4 h-4" />;
        default: return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <Dialog open={isSettingsOpen} onOpenChange={toggleSettings}>
      <DialogContent className="sm:max-w-[500px] h-[600px] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            Configure App
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="rewards" className="flex-1 flex flex-col mt-4">
          <div className="px-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="rewards" className="gap-2">
                <Gift className="w-4 h-4" /> Rewards
              </TabsTrigger>
              <TabsTrigger value="punishments" className="gap-2">
                <Zap className="w-4 h-4" /> Punishments
              </TabsTrigger>
              <TabsTrigger value="tasks" className="gap-2">
                <ListTodo className="w-4 h-4" /> Tasks
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="p-6 flex-1 flex flex-col gap-4 overflow-hidden">
            <div className="flex gap-2">
              <Input
                placeholder="Add new item..."
                value={newItem}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewItem(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') {
                    // Item adding handled by buttons for now
                  }
                }}
              />
              <TabsContent value="rewards" className="mt-0">
                <Button onClick={handleAddReward} size="icon">
                  <Plus className="w-4 h-4" />
                </Button>
              </TabsContent>
              <TabsContent value="punishments" className="mt-0">
                <Button onClick={handleAddPunishment} size="icon" variant="destructive">
                  <Plus className="w-4 h-4" />
                </Button>
              </TabsContent>
            </div>
            
            <TabsContent value="tasks" className="mt-0 space-y-3">
                 <div className="grid gap-2">
                   <Input 
                     placeholder="Task Name (e.g. Study Math)"
                     value={taskName}
                     onChange={(e) => setTaskName(e.target.value)}
                   />
                   <div className="flex gap-2">
                     <Input 
                       placeholder="Duration (e.g. 1 hour)"
                       className="flex-1"
                       value={taskDuration}
                       onChange={(e) => setTaskDuration(e.target.value)}
                     />
                     <select 
                       className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                       value={taskIcon}
                       onChange={(e) => setTaskIcon(e.target.value as any)}
                     >
                       <option value="other">Other</option>
                       <option value="code">Code</option>
                       <option value="project">Project</option>
                       <option value="gym">Gym</option>
                     </select>
                     <Button onClick={handleAddTask}>Add</Button>
                   </div>
                 </div>
            </TabsContent>

            <ScrollArea className="flex-1 pr-4">
              <TabsContent value="rewards" className="mt-0 space-y-2">
                {rewardsList.length === 0 && (
                  <p className="text-center py-8 text-muted-foreground italic">No rewards added yet.</p>
                )}
                {rewardsList.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border group transition-colors hover:border-success/30"
                  >
                    <span className="text-sm font-medium">{item}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                      onClick={() => removeReward(item)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="punishments" className="mt-0 space-y-2">
                {punishmentsList.length === 0 && (
                  <p className="text-center py-8 text-muted-foreground italic">No punishments added yet.</p>
                )}
                {punishmentsList.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border group transition-colors hover:border-destructive/30"
                  >
                    <span className="text-sm font-medium">{item}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                      onClick={() => removePunishment(item)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="tasks" className="mt-0 space-y-2">
                {tasksList.length === 0 && (
                  <p className="text-center py-8 text-muted-foreground italic">No tasks added yet.</p>
                )}
                {tasksList.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border group transition-colors hover:border-primary/30"
                  >
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-background rounded-md border text-muted-foreground">
                            {getIcon(task.icon)}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium">{task.name}</span>
                            <span className="text-xs text-muted-foreground">{task.duration}</span>
                        </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                      onClick={() => removeTask(task.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </TabsContent>
            </ScrollArea>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
