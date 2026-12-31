import { useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PostComposerProps {
  onSubmit: (content: string) => Promise<unknown>;
}

const MAX_CHARS = 150;

export function PostComposer({ onSubmit }: PostComposerProps) {
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const charsRemaining = MAX_CHARS - content.length;
  const isOverLimit = charsRemaining < 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || submitting || isOverLimit) return;

    setSubmitting(true);
    const result = await onSubmit(content.trim());
    
    if (result) {
      setContent('');
    }
    setSubmitting(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  return (
    <GlassCard className="p-2">
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <div className="flex-1 relative">
          <Textarea
            value={content}
            onChange={handleChange}
            placeholder="Share something with the team..."
            className="min-h-[40px] max-h-[80px] resize-none text-sm pr-12"
            rows={1}
          />
          <span 
            className={cn(
              "absolute bottom-2 right-2 text-xs",
              isOverLimit ? "text-destructive" : charsRemaining <= 20 ? "text-yellow-500" : "text-muted-foreground"
            )}
          >
            {charsRemaining}
          </span>
        </div>
        <Button
          type="submit"
          size="sm"
          disabled={!content.trim() || submitting || isOverLimit}
          className="h-9 w-9 p-0"
        >
          <Send size={16} />
        </Button>
      </form>
    </GlassCard>
  );
}
