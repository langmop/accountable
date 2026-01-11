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
import { Plus, Trash2, Gift, Zap } from 'lucide-react';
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
  } = useStore();

  const [newItem, setNewItem] = useState('');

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

  return (
    <Dialog open={isSettingsOpen} onOpenChange={toggleSettings}>
      <DialogContent className="sm:max-w-[500px] h-[600px] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            Configure Rewards & Punishments
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="rewards" className="flex-1 flex flex-col mt-4">
          <div className="px-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="rewards" className="gap-2">
                <Gift className="w-4 h-4" /> Rewards
              </TabsTrigger>
              <TabsTrigger value="punishments" className="gap-2">
                <Zap className="w-4 h-4" /> Punishments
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
            </ScrollArea>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
