'use client';

import { useState } from 'react';
import { Bookmark, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface BookmarkButtonProps {
  noteId: string;
  initialBookmarked: boolean;
  isLoggedIn: boolean;
}

export function BookmarkButton({ noteId, initialBookmarked, isLoggedIn }: BookmarkButtonProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!isLoggedIn) {
      toast.error('Sign in to save notes');
      return;
    }
    if (loading) return;
    setLoading(true);
    const was = bookmarked;
    setBookmarked(!was);

    const res = await fetch(`/api/notes/${noteId}/bookmark`, { method: 'POST' });
    if (!res.ok) {
      setBookmarked(was);
      toast.error('Failed to update bookmark');
    } else {
      toast.success(was ? 'Removed from saved' : 'Saved to your profile!');
    }
    setLoading(false);
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label={bookmarked ? 'Remove bookmark' : 'Save note'}
      className={cn(
        'flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all',
        bookmarked
          ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
          : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-amber-300 dark:hover:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20'
      )}
    >
      {loading
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : <Bookmark className={cn('h-4 w-4', bookmarked && 'fill-current')} />}
      {bookmarked ? 'Saved' : 'Save'}
    </button>
  );
}
