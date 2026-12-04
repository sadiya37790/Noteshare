import { createPublicClient } from '@/lib/supabase/public';
import { NoteCard } from '@/components/notes/NoteCard';
import { NoteCardSkeleton } from '@/components/notes/NoteCardSkeleton';
import { SearchBar } from '@/components/notes/SearchBar';
import { FilterPanel } from '@/components/notes/FilterPanel';
import { EmptyState } from '@/components/notes/EmptyState';
import { Suspense } from 'react';
import { unstable_cache } from 'next/cache';
import { PAGE_SIZE } from '@/lib/types';
import type { NoteWithProfile } from '@/lib/types';
import Link from 'next/link';
import { Upload, Sparkles } from 'lucide-react';
import { LoadMoreButton } from '@/components/notes/LoadMoreButton';

const NOTE_LIST_COLUMNS =
  'id, user_id, title, description, branch, semester, subject, unit, type, exam_year, file_urls, helpful_count, download_count, is_hidden, created_at, profiles(id, name, avatar_url)';

interface HomeSearchParams {
  q?: string;
  branch?: string;
  semester?: string;
  type?: string;
  sort?: string;
  page?: string;
  auth?: string;
}

interface HomePageProps {
  searchParams: Promise<HomeSearchParams>;
}

function matchesSearchQuery(note: NoteWithProfile, rawQuery: string): boolean {
  const qRaw = rawQuery.trim().toLowerCase();
  const qNorm = qRaw.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!qRaw) return true;

  const filenames = (note.file_urls ?? []).map(url => {
    const last = url.split('/').pop()?.split('?')[0] ?? '';
    try {
      return decodeURIComponent(last);
    } catch {
      return last;
    }
  });

  const fields = [
    note.title,
    note.subject,
    note.unit ?? '',
    note.description ?? '',
    ...filenames,
  ];

  return fields.some(field => {
    const fRaw = field.toLowerCase();
    const fNorm = fRaw.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return fRaw.includes(qRaw) || fNorm.includes(qNorm);
  });
}

const getCachedPublicNotes = unstable_cache(
  async (
    q: string,
    branch: string,
    semester: string,
    type: string,
    sort: string,
    page: number
  ): Promise<{ notes: NoteWithProfile[]; hasMore: boolean; error: string | null }> => {
    const supabase = createPublicClient();
    if (!supabase) {
      return { notes: [], hasMore: false, error: null };
    }

    const from = 0;
    const to = page * PAGE_SIZE - 1;
    const trimmedQ = q.trim();

    let matchedIds: string[] | null = null;
    let useJsFallback = false;

    if (trimmedQ) {
      const { data: rpcIds, error: rpcErr } = await supabase.rpc('search_note_ids', {
        p_query: trimmedQ,
      });
      if (!rpcErr && Array.isArray(rpcIds)) {
        matchedIds = rpcIds.map((r: { id: string }) => r.id);
        if (matchedIds.length === 0) {
          return { notes: [], hasMore: false, error: null };
        }
      } else {
        useJsFallback = true;
      }
    }

    let query = supabase
      .from('notes')
      .select(NOTE_LIST_COLUMNS)
      .eq('is_hidden', false);

    if (matchedIds) {
      query = query.in('id', matchedIds);
    }

    if (branch)   query = query.eq('branch', branch);
    if (semester) query = query.eq('semester', parseInt(semester, 10));
    if (type)     query = query.eq('type', type);

    if (sort === 'helpful') {
      query = query.order('helpful_count', { ascending: false }).order('created_at', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = useJsFallback
      ? await query.limit(500)
      : await query.range(from, to + 1);

    if (error) {
      return { notes: [], hasMore: false, error: error.message };
    }

    const rawNotes = (data ?? []) as unknown as NoteWithProfile[];
    const filtered = useJsFallback
      ? rawNotes.filter(note => matchesSearchQuery(note, trimmedQ))
      : rawNotes;

    const limit = page * PAGE_SIZE;
    return {
      notes: filtered.slice(0, limit),
      hasMore: filtered.length > limit,
      error: null,
    };
  },
  ['public-notes-list'],
  { revalidate: 30, tags: ['notes'] }
);

async function AuthRequiredBanner({ searchParams }: HomePageProps) {
  const params = await searchParams;
  if (!params || !('auth' in params)) return null;
  return (
    <div className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 px-4 py-2 text-center text-sm text-amber-800 dark:text-amber-200">
      Please sign in to access that page.
    </div>
  );
}

async function NotesList({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const q        = params.q ?? '';
  const branch   = params.branch ?? '';
  const semester = params.semester ?? '';
  const type     = params.type ?? '';
  const sort     = params.sort ?? 'newest';
  const page     = Math.max(1, parseInt(params.page ?? '1', 10));
  const trimmedQ = q.trim();

  const { notes: displayNotes, hasMore, error } = await getCachedPublicNotes(
    trimmedQ,
    branch,
    semester,
    type,
    sort,
    page
  );

  if (error) {
    return (
      <div className="col-span-full text-center py-10 text-red-500">
        Error loading notes: {error}
      </div>
    );
  }

  const hasFilters = !!(trimmedQ || branch || semester || type);

  if (displayNotes.length === 0) {
    return <EmptyState hasFilters={hasFilters} />;
  }

  return (
    <div className="space-y-6">
      {trimmedQ && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Highlighting matches for{' '}
          <span className="font-semibold text-gray-900 dark:text-white">&ldquo;{trimmedQ}&rdquo;</span>
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {displayNotes.map(note => (
          <NoteCard key={note.id} note={note} searchQuery={trimmedQ} />
        ))}
      </div>
      {hasMore && <LoadMoreButton currentPage={page} />}
    </div>
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 border-b border-gray-100 dark:border-gray-800">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] dark:opacity-[0.05]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              Free for all engineering students
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 dark:text-white">
              Your exam prep{' '}
              <span className="text-gradient">supercharged</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Browse and download notes &amp; question papers shared by students across all branches and semesters. Upload yours and help others ace their exams.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <div className="flex-1 max-w-md">
                <Suspense fallback={<div className="h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />}>
                  <SearchBar />
                </Suspense>
              </div>
              <Link
                href="/notes/upload"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl gradient-brand text-white font-semibold shadow-lg hover:shadow-xl hover:opacity-90 transition-all shrink-0"
              >
                <Upload className="h-4 w-4" />
                Upload Notes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Auth required toast area */}
      <Suspense fallback={null}>
        <AuthRequiredBanner searchParams={searchParams} />
      </Suspense>

      {/* Main content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar filters */}
          <aside className="lg:w-60 xl:w-72 shrink-0">
            <div className="lg:sticky lg:top-20">
              <Suspense fallback={<div className="card h-96 animate-pulse" />}>
                <FilterPanel />
              </Suspense>
            </div>
          </aside>

          {/* Notes grid */}
          <div className="flex-1 min-w-0">
            <Suspense
              fallback={
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => <NoteCardSkeleton key={i} />)}
                </div>
              }
            >
              <NotesList searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
