import { FileSearch, Upload } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  hasFilters?: boolean;
}

export function EmptyState({ hasFilters }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-900/30">
        <FileSearch className="h-8 w-8 text-indigo-500" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {hasFilters ? 'No notes match your filters' : 'No notes yet'}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mb-6">
        {hasFilters
          ? "Try adjusting your search or filters to find what you're looking for."
          : 'Be the first to share notes with your fellow students!'}
      </p>
      <Link
        href="/notes/upload"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-sm hover:shadow-md hover:opacity-90 transition-all"
      >
        <Upload className="h-4 w-4" />
        Upload Notes
      </Link>
    </div>
  );
}
