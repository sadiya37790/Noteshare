import { createClient } from '@/lib/supabase/server';
import { createPublicClient } from '@/lib/supabase/public';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, BookOpen, GraduationCap, Tag, User2, Download, ThumbsUp, FileText } from 'lucide-react';
import { FilePreview } from '@/components/note-detail/FilePreview';
import { HelpfulButton } from '@/components/note-detail/HelpfulButton';
import { BookmarkButton } from '@/components/note-detail/BookmarkButton';
import { ReportModal } from '@/components/note-detail/ReportModal';
import { DownloadButton } from '@/components/note-detail/DownloadButton';
import { formatDate } from '@/lib/utils';
import { BRANCH_LABELS } from '@/lib/types';
import type { Metadata } from 'next';

const NOTE_DETAIL_COLUMNS =
  'id, user_id, title, description, branch, semester, subject, unit, type, exam_year, file_urls, helpful_count, download_count, is_hidden, created_at, profiles ( name, avatar_url )';

interface PageProps {
  params: Promise<{ id: string }>;
}

const getCachedPublicNote = unstable_cache(
  async (id: string) => {
    const supabase = createPublicClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('notes')
      .select(NOTE_DETAIL_COLUMNS)
      .eq('id', id)
      .eq('is_hidden', false)
      .maybeSingle();
    if (error) return null;
    return data;
  },
  ['public-note-detail'],
  { revalidate: 30, tags: ['notes'] }
);

const getPublicNote = cache((id: string) => getCachedPublicNote(id));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const note = await getPublicNote(id);
  if (!note) return { title: 'NoteShare – Engineering Notes & Question Papers' };

  const typeLabel = note.type === 'paper'
    ? `Question Paper${note.exam_year ? ` (${note.exam_year})` : ''}`
    : 'Study Notes';
  const title = `${note.title} – NoteShare`;
  const description = `${note.branch} Sem ${note.semester} · ${note.subject} (${typeLabel}) on NoteShare`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function NoteDetailPage({ params }: PageProps) {
  const { id } = await params;

  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore
    .getAll()
    .some(c => c.name.startsWith('sb-') && c.name.includes('-auth-token'));

  const [publicNote, authUser] = await Promise.all([
    getPublicNote(id),
    hasAuthCookie
      ? createClient().then(sb => sb.auth.getUser().then(r => r.data.user))
      : Promise.resolve(null),
  ]);

  let note = publicNote;
  const user = authUser;

  // Fallback for hidden notes viewed by their owner
  if (!note && user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from('notes')
      .select(NOTE_DETAIL_COLUMNS)
      .eq('id', id)
      .maybeSingle();
    note = data;
  }

  if (!note) notFound();
  if (note.is_hidden && note.user_id !== user?.id) notFound();

  let userVoted = false;
  let userBookmarked = false;

  if (user) {
    const supabase = await createClient();
    const [{ data: vote }, { data: bookmark }] = await Promise.all([
      supabase.from('votes').select('user_id').eq('user_id', user.id).eq('note_id', id).maybeSingle(),
      supabase.from('bookmarks').select('user_id').eq('user_id', user.id).eq('note_id', id).maybeSingle(),
    ]);
    userVoted = !!vote;
    userBookmarked = !!bookmark;
  }

  const profileData = Array.isArray(note.profiles) ? note.profiles[0] : note.profiles;
  const uploaderName = (profileData as { name?: string | null } | null)?.name ?? 'Anonymous';
  const uploaderAvatar = (profileData as { avatar_url?: string | null } | null)?.avatar_url;
  const isOwner = user?.id === note.user_id;
  const branchLabel = BRANCH_LABELS[note.branch as keyof typeof BRANCH_LABELS] ?? note.branch;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
      {/* Back */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to browse
      </Link>

      {/* Header card */}
      <div className="card p-6 space-y-4">
        {/* Hidden badge for owner */}
        {note.is_hidden && isOwner && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 text-xs font-semibold">
            ⚠ Hidden due to reports
          </div>
        )}

        {/* Type + year badge */}
        <div className="flex flex-wrap gap-2">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            note.type === 'paper'
              ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
              : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
          }`}>
            <FileText className="h-3 w-3" />
            {note.type === 'paper' ? 'Question Paper' : 'Notes'}
            {note.type === 'paper' && note.exam_year ? ` · ${note.exam_year}` : ''}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
            <GraduationCap className="h-3 w-3" />{branchLabel} · Sem {note.semester}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
          {note.title}
        </h1>

        {note.description && (
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{note.description}</p>
        )}

        {/* Meta grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <BookOpen className="h-4 w-4 shrink-0 text-indigo-500" />
            <span className="truncate">{note.subject}</span>
          </div>
          {note.unit && (
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Tag className="h-4 w-4 shrink-0 text-indigo-500" />
              <span className="truncate">{note.unit}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Download className="h-4 w-4 shrink-0 text-green-500" />
            <span>{note.download_count} downloads</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <ThumbsUp className="h-4 w-4 shrink-0 text-amber-500" />
            <span>{note.helpful_count} helpful</span>
          </div>
        </div>

        {/* Uploader + date */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2.5">
            {uploaderAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={uploaderAvatar} alt={uploaderName} className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                <User2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              </div>
            )}
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{uploaderName}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(note.created_at)}
          </div>
        </div>
      </div>

      {/* File preview */}
      <FilePreview fileUrls={note.file_urls as string[]} title={note.title} />

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 items-center">
        <DownloadButton noteId={id} fileUrls={note.file_urls as string[]} title={note.title} />
        <HelpfulButton
          noteId={id}
          initialCount={note.helpful_count}
          initialVoted={userVoted}
          isLoggedIn={!!user}
        />
        <BookmarkButton noteId={id} initialBookmarked={userBookmarked} isLoggedIn={!!user} />
        <div className="ml-auto">
          <ReportModal noteId={id} isLoggedIn={!!user} />
        </div>
      </div>

      {/* Owner actions */}
      {isOwner && (
        <div className="card p-4 border-dashed border-orange-300 dark:border-orange-700 bg-orange-50/50 dark:bg-orange-900/10">
          <p className="text-xs font-semibold text-orange-700 dark:text-orange-400 mb-3">Your upload</p>
          <div className="flex gap-3">
            <Link
              href="/profile"
              className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
            >
              Manage in My Uploads →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
