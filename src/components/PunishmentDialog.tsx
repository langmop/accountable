import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Zap } from 'lucide-react';

interface PunishmentDialogProps {
  open: boolean;
  punishment: string;
  onClose: () => void;
  isLate?: boolean; // New prop to differentiate late vs missed
}

export function PunishmentDialog({ open, punishment, onClose, isLate = true }: PunishmentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            <div className="flex items-center justify-center gap-2 mb-2 text-destructive">
              <AlertTriangle className="w-6 h-6" />
              {isLate ? 'Deadline Missed' : 'Unfinished Tasks'}
              <AlertTriangle className="w-6 h-6" />
            </div>
          </DialogTitle>
          <DialogDescription className="text-center">
            {isLate 
              ? 'You completed tasks after midnight (12 AM)' 
              : 'The day ended before yours tasks were finished'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={punishment}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ 
                type: 'spring', 
                stiffness: 150, 
                damping: 15 
              }}
              className="relative"
            >
              <motion.div
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(239, 68, 68, 0.3)',
                    '0 0 40px rgba(239, 68, 68, 0.5)',
                    '0 0 20px rgba(239, 68, 68, 0.3)',
                  ],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="bg-destructive/10 rounded-2xl p-8 border-2 border-destructive/30"
              >
                <motion.div
                  animate={{
                    y: [0, -10, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="text-center"
                >
                  <Zap className="w-16 h-16 mx-auto mb-4 text-destructive" />
                  <h3 className="text-2xl font-bold text-foreground mb-2">
                    Your Punishment
                  </h3>
                  <p className="text-xl font-semibold text-destructive">
                    {punishment}
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <Button 
          onClick={onClose} 
          className="w-full" 
          size="lg"
          variant="destructive"
        >
          Accept Punishment
        </Button>
      </DialogContent>
    </Dialog>
  );
}