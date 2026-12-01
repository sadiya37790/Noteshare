'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, Loader2 } from 'lucide-react';
import { useState } from 'react';

export function LoadMoreButton({ currentPage }: { currentPage: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const handleLoadMore = () => {
    setLoading(true);
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(currentPage + 1));
    router.push(`/?${params.toString()}`, { scroll: false });
    // Reset loading after navigation
    setTimeout(() => setLoading(false), 800);
  };

  return (
    <div className="flex justify-center pt-4">
      <button
        onClick={handleLoadMore}
        disabled={loading}
        className="flex items-center gap-2 px-8 py-3 rounded-xl border-2 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 font-semibold text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
        {loading ? 'Loading…' : 'Load more'}
      </button>
    </div>
  );
}
