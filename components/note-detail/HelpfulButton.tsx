'use client';

import { useState } from 'react';
import { ThumbsUp, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface HelpfulButtonProps {
  noteId: string;
  initialCount: number;
  initialVoted: boolean;
  isLoggedIn: boolean;
}

export function HelpfulButton({ noteId, initialCount, initialVoted, isLoggedIn }: HelpfulButtonProps) {
  const [voted, setVoted] = useState(initialVoted);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!isLoggedIn) {
      toast.error('Sign in to mark notes as helpful');
      return;
    }
    if (loading) return;
    setLoading(true);

    // Optimistic update
    const wasVoted = voted;
    setVoted(!wasVoted);
    setCount(c => wasVoted ? c - 1 : c + 1);

    const res = await fetch(`/api/notes/${noteId}/vote`, { method: 'POST' });
    if (!res.ok) {
      // Revert
      setVoted(wasVoted);
      setCount(c => wasVoted ? c + 1 : c - 1);
      toast.error('Failed to update vote');
    } else {
      toast.success(voted ? 'Vote removed' : 'Marked as helpful! 👍');
    }
    setLoading(false);
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label={voted ? 'Remove helpful vote' : 'Mark as helpful'}
      className={cn(
        'flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all',
        voted
          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
          : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'
      )}
    >
      {loading
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : <ThumbsUp className={cn('h-4 w-4 transition-transform', voted && 'scale-110 fill-current')} />}
      Helpful · {count}
    </button>
  );
}
