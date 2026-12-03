import Link from 'next/link';
import { formatDate, branchColor, cn } from '@/lib/utils';
import { ThumbsUp, Download, FileText, Image as ImageIcon, Paperclip } from 'lucide-react';
import type { NoteWithProfile } from '@/lib/types';

interface NoteCardProps {
  note: NoteWithProfile;
  searchQuery?: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildHighlightRegex(query?: string): RegExp | null {
  const raw = query?.trim() ?? '';
  if (!raw) return null;

  const words = raw
    .split(/[\s_-]+/)
    .map(w => w.trim())
    .filter(w => w.length >= 2);

  const terms = Array.from(new Set([raw, ...words])).sort((a, b) => b.length - a.length);
  if (terms.length === 0) return null;

  return new RegExp(`(${terms.map(escapeRegex).join('|')})`, 'gi');
}

function HighlightText({ text, regex }: { text: string; regex: RegExp | null }) {
  if (!regex || !text) return <>{text}</>;
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="bg-amber-300/90 text-gray-950 dark:bg-amber-400/25 dark:text-amber-200 rounded px-0.5"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function extractFilename(url: string): string {
  const last = url.split('/').pop()?.split('?')[0] ?? '';
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

export function NoteCard({ note, searchQuery }: NoteCardProps) {
  const uploaderName = note.profiles?.name ?? 'Anonymous';
  const uploaderInitial = uploaderName[0]?.toUpperCase() ?? 'A';
  const hasImages = note.file_urls.some(u => /\.(jpg|jpeg|png)$/i.test(u));
  const hasPdf = note.file_urls.some(u => u.toLowerCase().includes('.pdf'));

  const regex = buildHighlightRegex(searchQuery);
  const filenames = (note.file_urls ?? []).map(extractFilename).filter(Boolean);
  const matchedFilename = regex
    ? filenames.find(name => {
        regex.lastIndex = 0;
        return regex.test(name);
      })
    : undefined;
  const matchedDescription = regex && note.description
    ? (() => {
        regex.lastIndex = 0;
        return regex.test(note.description) ? note.description : undefined;
      })()
    : undefined;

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
        <HighlightText text={note.title} regex={regex} />
      </h3>

      {/* Subject + unit */}
      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
        <HighlightText text={note.subject} regex={regex} />
        {note.unit && (
          <>
            {' · '}
            <HighlightText text={note.unit} regex={regex} />
          </>
        )}
      </p>

      {/* Matched description snippet when searching */}
      {matchedDescription && (
        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
          <HighlightText text={matchedDescription} regex={regex} />
        </p>
      )}

      {/* Matched filename pill when searching */}
      {matchedFilename && (
        <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800/80 px-2.5 py-1 rounded-lg max-w-full">
          <Paperclip className="h-3 w-3 shrink-0 text-indigo-500" />
          <span className="truncate">
            <HighlightText text={matchedFilename} regex={regex} />
          </span>
        </div>
      )}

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
