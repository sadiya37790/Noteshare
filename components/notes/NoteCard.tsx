import Link from 'next/link';
import { formatDate, branchColor, cn } from '@/lib/utils';
import { ThumbsUp, Download, FileText, Image as ImageIcon, BookOpen } from 'lucide-react';
import type { NoteWithProfile } from '@/lib/types';

interface NoteCardProps {
  note: NoteWithProfile;
}

export function NoteCard({ note }: NoteCardProps) {
  const uploaderName = note.profiles?.name ?? 'Anonymous';
  const uploaderInitial = uploaderName[0]?.toUpperCase() ?? 'A';
  const hasImages = note.file_urls.some(u => /\.(jpg|jpeg|png)$/i.test(u));
  const hasPdf = note.file_urls.some(u => u.endsWith('.pdf'));

  return (
    <Link
      href={`/notes/${note.id}`}
      className={cn(
        'card card-hover group flex flex-col p-4 gap-3 relative overflow-hidden',
        note.is_hidden && 'opacity-70 ring-2 ring-red-200 dark:ring-red-900/50'
      )}
    >
      {/* Hidden badge */}
      {note.is_hidden && (
        <span className="absolute top-3 right-3 text-xs font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">
          Hidden
        </span>
      )}

      {/* Type pill */}
      <div className="flex items-start justify-between gap-2">
        <span className={cn(
          'text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full',
          note.type === 'paper'
            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
            : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300'
        )}>
          {note.type === 'paper' ? '📝 Question Paper' : '📚 Notes'}
        </span>
        {/* File type icons */}
        <div className="flex gap-1 shrink-0 mt-0.5">
          {hasPdf && <FileText className="h-3.5 w-3.5 text-gray-400" />}
          {hasImages && <ImageIcon className="h-3.5 w-3.5 text-gray-400" />}
        </div>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
        {note.title}
      </h3>

      {/* Subject + unit */}
      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
        {note.subject}{note.unit ? ` · ${note.unit}` : ''}
      </p>

      {/* Branch / Semester badges */}
      <div className="flex flex-wrap gap-1.5">
        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', branchColor(note.branch))}>
          {note.branch}
        </span>
        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          Sem {note.semester}
        </span>
        {note.type === 'paper' && note.exam_year && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
            {note.exam_year}
          </span>
        )}
      </div>

      {/* Footer: uploader + stats */}
      <div className="mt-auto pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {note.profiles?.avatar_url ? (
            <img src={note.profiles.avatar_url} alt="" className="h-5 w-5 rounded-full object-cover shrink-0" />
          ) : (
            <div className="h-5 w-5 rounded-full gradient-brand flex items-center justify-center shrink-0 text-white text-[10px] font-bold">
              {uploaderInitial}
            </div>
          )}
          <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{uploaderName}</span>
          <span className="text-xs text-gray-400 dark:text-gray-600 shrink-0">· {formatDate(note.created_at)}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <ThumbsUp className="h-3.5 w-3.5" />
            {note.helpful_count}
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <Download className="h-3.5 w-3.5" />
            {note.download_count}
          </span>
        </div>
      </div>
    </Link>
  );
}
