'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { BRANCHES, SEMESTERS } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SlidersHorizontal, X } from 'lucide-react';

export function FilterPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const branch   = searchParams.get('branch')   ?? '';
  const semester = searchParams.get('semester')  ?? '';
  const type     = searchParams.get('type')      ?? '';
  const sort     = searchParams.get('sort')      ?? 'newest';

  const setParam = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    router.push(`/?${params.toString()}`);
  }, [router, searchParams]);

  const hasFilters = branch || semester || type;
  const clearAll = () => {
    const params = new URLSearchParams();
    const q = searchParams.get('q');
    if (q) params.set('q', q);
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="card p-4 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-sm flex items-center gap-2 text-gray-900 dark:text-white">
          <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
          Filters
        </h2>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      {/* Sort */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sort by</p>
        <div className="flex gap-2">
          {(['newest', 'helpful'] as const).map(s => (
            <button
              key={s}
              onClick={() => setParam('sort', s)}
              className={cn(
                'flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors',
                sort === s
                  ? 'gradient-brand text-white border-transparent shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              )}
            >
              {s === 'newest' ? 'Newest' : 'Most Helpful'}
            </button>
          ))}
        </div>
      </div>

      {/* Type */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</p>
        <div className="flex gap-2">
          {[
            { value: '', label: 'All' },
            { value: 'notes', label: '📚 Notes' },
            { value: 'paper', label: '📝 Papers' },
          ].map(opt => (
            <button
              key={opt.value}
              onClick={() => setParam('type', opt.value)}
              className={cn(
                'flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors',
                type === opt.value
                  ? 'gradient-brand text-white border-transparent shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Branch */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Branch</p>
        <div className="flex flex-wrap gap-1.5">
          {BRANCHES.map(b => (
            <button
              key={b}
              onClick={() => setParam('branch', branch === b ? '' : b)}
              className={cn(
                'px-2.5 py-1 rounded-full text-xs font-medium border transition-all',
                branch === b
                  ? 'gradient-brand text-white border-transparent shadow-sm scale-105'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-indigo-300 dark:hover:border-indigo-700'
              )}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Semester */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Semester</p>
        <div className="grid grid-cols-4 gap-1.5">
          {SEMESTERS.map(s => (
            <button
              key={s}
              onClick={() => setParam('semester', semester === String(s) ? '' : String(s))}
              className={cn(
                'py-1.5 rounded-lg text-xs font-semibold border transition-all',
                semester === String(s)
                  ? 'gradient-brand text-white border-transparent shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-indigo-300 dark:hover:border-indigo-700'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
