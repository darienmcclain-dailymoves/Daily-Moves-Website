import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LevelBadge } from '@/components/community/LevelBadge';
import { ShirtClaimForm } from './ShirtClaimForm';
import { getLevelReward } from '@/hooks/useSkillScores';
import { useShirtReward } from '@/hooks/useShirtReward';
import { Sparkles, Gift, PartyPopper } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LevelUpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newLevel: number;
  levelTitle: string;
}

export function LevelUpModal({ open, onOpenChange, newLevel, levelTitle }: LevelUpModalProps) {
  const [showShirtForm, setShowShirtForm] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const { hasClaimed } = useShirtReward();
  
  const reward = getLevelReward(newLevel);
  const hasShirtReward = newLevel === 4 && reward === 'Free Shirt';

  useEffect(() => {
    if (!open) {
      setShowShirtForm(false);
      setClaimed(false);
    }
  }, [open]);

  const handleClaimSuccess = () => {
    setClaimed(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            {hasShirtReward ? (
              <Gift className="w-8 h-8 text-primary animate-bounce" />
            ) : (
              <PartyPopper className="w-8 h-8 text-primary" />
            )}
          </div>
          
          <DialogTitle className="text-2xl">
            {claimed ? 'Reward Claimed!' : 'Level Up!'}
          </DialogTitle>
          
          <DialogDescription className="space-y-4">
            {!showShirtForm && !claimed && (
              <>
                <div className="flex items-center justify-center gap-2 py-4">
                  <Sparkles className="w-5 h-5 text-yellow-500" />
                  <span className="text-lg font-semibold">
                    You've reached Level {newLevel}!
                  </span>
                  <Sparkles className="w-5 h-5 text-yellow-500" />
                </div>
                
                <div className="flex justify-center">
                  <LevelBadge level={newLevel} size="lg" showTitle />
                </div>
                
                <p className="text-muted-foreground mt-4">
                  Welcome to the <strong>{levelTitle}</strong> tier! Keep pushing to unlock more achievements.
                </p>
                
                {hasShirtReward && !hasClaimed && (
                  <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="flex items-center gap-2 text-primary font-semibold mb-2">
                      <Gift className="w-5 h-5" />
                      Special Reward Unlocked!
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      You've earned a <strong>FREE Daily Moves shirt</strong>! Claim it now.
                    </p>
                    <Button 
                      onClick={() => setShowShirtForm(true)}
                      className="w-full"
                    >
                      Claim Your Free Shirt
                    </Button>
                  </div>
                )}
                
                {(!hasShirtReward || hasClaimed) && (
                  <Button 
                    onClick={() => onOpenChange(false)}
                    className="w-full mt-4"
                  >
                    Continue
                  </Button>
                )}
              </>
            )}
            
            {showShirtForm && !claimed && (
              <ShirtClaimForm 
                onSuccess={handleClaimSuccess}
                onCancel={() => setShowShirtForm(false)}
              />
            )}
            
            {claimed && (
              <div className="space-y-4 py-4">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-green-500/10 rounded-full flex items-center justify-center">
                    <Gift className="w-8 h-8 text-green-500" />
                  </div>
                  <p className="text-muted-foreground">
                    Your free shirt is on the way! We'll notify you when it ships.
                  </p>
                </div>
                <Button 
                  onClick={() => onOpenChange(false)}
                  className="w-full"
                >
                  Awesome!
                </Button>
              </div>
            )}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
