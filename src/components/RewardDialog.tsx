import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Trophy, Sparkles, Gift } from 'lucide-react';

interface RewardDialogProps {
  open: boolean;
  reward: string;
  onClose: () => void;
}

export function RewardDialog({ open, reward, onClose }: RewardDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Trophy className="w-6 h-6 text-success" />
              Congratulations!
              <Trophy className="w-6 h-6 text-success" />
            </div>
          </DialogTitle>
          <DialogDescription className="text-center">
            You completed all tasks before midnight (12 AM)!
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={reward}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ 
                type: 'spring', 
                stiffness: 200, 
                damping: 20 
              }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-success/20 via-primary/20 to-warning/20 rounded-full blur-2xl animate-pulse" />
              
              <div className="relative bg-gradient-to-br from-success/10 to-primary/10 rounded-2xl p-8 border-2 border-success/30">
                <motion.div
                  animate={{
                    rotate: [0, 2, -2, 0],
                    scale: [1, 1.02, 1],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="text-center relative z-10"
                >
                  <div className="bg-background/40 backdrop-blur-md rounded-xl p-6 border border-white/20 shadow-2xl">
                    <Gift className="w-20 h-20 mx-auto mb-4 text-success drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                    <h3 className="text-xl font-medium text-muted-foreground uppercase tracking-[0.2em] mb-3">
                      Your Reward
                    </h3>
                    <div className="relative">
                      <div className="absolute -inset-1 bg-linear-to-r from-success to-primary opacity-20 blur" />
                      <p className="relative text-4xl font-black text-foreground tracking-tight py-2 leading-tight">
                        {reward}
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className="absolute top-4 right-4"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-6 h-6 text-warning" />
                </motion.div>
                
                <motion.div
                  className="absolute bottom-4 left-4"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-6 h-6 text-primary" />
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <Button onClick={onClose} className="w-full" size="lg">
          Claim Reward
        </Button>
      </DialogContent>
    </Dialog>
  );
}