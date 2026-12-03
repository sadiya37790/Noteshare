import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  User2, Upload, Bookmark, Download, ThumbsUp,
  FileText, GraduationCap, Calendar, AlertTriangle, Plus
} from 'lucide-react';
import { DeleteNoteButton } from '@/components/profile/DeleteNoteButton';
import { formatDate } from '@/lib/utils';
import { BRANCH_LABELS } from '@/lib/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Profile – NoteShare',
  description: 'Manage your uploaded notes and saved bookmarks on NoteShare.',
  openGraph: {
    title: 'My Profile – NoteShare',
    description: 'Manage your uploaded notes and saved bookmarks on NoteShare.',
    type: 'website',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'NoteShare' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'My Profile – NoteShare',
    description: 'Manage your uploaded notes and saved bookmarks on NoteShare.',
    images: ['/opengraph-image'],
  },
};

interface SearchProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function ProfilePage({ searchParams }: SearchProps) {
  const { tab = 'uploads' } = await searchParams;
  const supabase = await createClient();

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) redirect('/?auth=required');

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('name, avatar_url, created_at')
    .eq('id', user.id)
    .single();

  // Fetch uploads (owner can see their own hidden notes)
  const { data: myUploads } = await supabase
    .from('notes')
    .select('id, title, subject, branch, semester, type, exam_year, is_hidden, helpful_count, download_count, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  // Fetch saved notes
  const { data: savedRows } = await supabase
    .from('bookmarks')
    .select(`
      note_id,
      notes (
        id, title, subject, branch, semester, type, exam_year,
        is_hidden, helpful_count, download_count, created_at,
        profiles ( name )
      )
    `)
    .eq('user_id', user.id)
    .order('note_id', { ascending: false });

  interface SavedNoteItem {
    id: string;
    title: string;
    subject: string;
    branch: string;
    semester: number;
    type: string;
    exam_year: number | null;
    is_hidden: boolean;
    helpful_count: number;
    download_count: number;
    created_at: string;
    profiles: { name: string | null } | { name: string | null }[] | null;
  }

  const savedNotes = (savedRows ?? [])
    .map(r => (Array.isArray(r.notes) ? r.notes[0] : r.notes) as SavedNoteItem | null)
    .filter((n): n is SavedNoteItem => Boolean(n) && !n!.is_hidden); // Don't show saved notes that are now hidden

  const displayName = profile?.name ?? user.email?.split('@')[0] ?? 'Student';

  const tabs = [
    { key: 'uploads', label: 'My Uploads', icon: Upload, count: myUploads?.length ?? 0 },
    { key: 'saved', label: 'Saved Notes', icon: Bookmark, count: savedNotes.length },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-8">
      {/* Profile header */}
      <div className="card p-6">
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt={displayName}
              className="h-16 w-16 rounded-full object-cover ring-2 ring-indigo-500/30"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <User2 className="h-8 w-8 text-white" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">{displayName}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
            {profile?.created_at && (
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Joined {formatDate(profile.created_at)}
              </p>
            )}
          </div>
          <Link href="/notes/upload" className="btn-primary flex items-center gap-2 shrink-0">
            <Plus className="h-4 w-4" /> Upload
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100 dark:border-gray-800">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{myUploads?.length ?? 0}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Uploads</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {myUploads?.reduce((s, n) => s + (n.helpful_count ?? 0), 0) ?? 0}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Helpful votes</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {myUploads?.reduce((s, n) => s + (n.download_count ?? 0), 0) ?? 0}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Downloads</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div>
        <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6">
          {tabs.map(t => (
            <Link
              key={t.key}
              href={`/profile?tab=${t.key}`}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                tab === t.key
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                {t.count}
              </span>
            </Link>
          ))}
        </div>

        {/* My Uploads */}
        {tab === 'uploads' && (
          <div className="space-y-3">
            {!myUploads?.length ? (
              <div className="card p-10 text-center space-y-3">
                <Upload className="h-10 w-10 text-gray-300 dark:text-gray-700 mx-auto" />
                <p className="text-gray-500 dark:text-gray-400 font-medium">No uploads yet</p>
                <Link href="/notes/upload" className="btn-primary inline-flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Share your first note
                </Link>
              </div>
            ) : (
              myUploads.map(note => (
                <div key={note.id} className="card p-4 hover:shadow-lg transition-all">
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 p-2 rounded-lg shrink-0 ${
                      note.type === 'paper'
                        ? 'bg-purple-100 dark:bg-purple-900/40'
                        : 'bg-indigo-100 dark:bg-indigo-900/40'
                    }`}>
                      <FileText className={`h-4 w-4 ${note.type === 'paper' ? 'text-purple-600 dark:text-purple-400' : 'text-indigo-600 dark:text-indigo-400'}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/notes/${note.id}`}
                              className="font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 truncate block max-w-xs"
                            >
                              {note.title}
                            </Link>
                            {note.is_hidden && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 shrink-0">
                                <AlertTriangle className="h-3 w-3" /> Hidden due to reports
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-0.5">
                            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                            {BRANCH_LABELS[note.branch as keyof typeof BRANCH_LABELS] ?? note.branch} · Sem {note.semester} · {note.subject}
                          </p>
                        </div>
                        <DeleteNoteButton noteId={note.id} noteTitle={note.title} />
                      </div>

                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400 dark:text-gray-500">
                        <span className="flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" />{note.helpful_count}</span>
                        <span className="flex items-center gap-1"><Download className="h-3.5 w-3.5" />{note.download_count}</span>
                        <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatDate(note.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Saved Notes */}
        {tab === 'saved' && (
          <div className="space-y-3">
            {!savedNotes.length ? (
              <div className="card p-10 text-center space-y-3">
                <Bookmark className="h-10 w-10 text-gray-300 dark:text-gray-700 mx-auto" />
                <p className="text-gray-500 dark:text-gray-400 font-medium">No saved notes yet</p>
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Bookmark notes from the detail page to find them here.
                </p>
                <Link href="/" className="btn-secondary inline-flex items-center gap-2">
                  Browse notes
                </Link>
              </div>
            ) : (
              savedNotes.map(note => (
                <div key={note.id} className="card p-4 hover:shadow-lg transition-all">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 p-2 rounded-lg shrink-0 bg-amber-100 dark:bg-amber-900/40">
                      <Bookmark className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/notes/${note.id}`}
                        className="font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 truncate block"
                      >
                        {note.title}
                      </Link>
                      <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-0.5">
                        <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                        {BRANCH_LABELS[note.branch as keyof typeof BRANCH_LABELS] ?? note.branch} · Sem {note.semester} · {note.subject}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        by {(Array.isArray(note.profiles) ? note.profiles[0]?.name : note.profiles?.name) ?? 'Anonymous'}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400 dark:text-gray-500">
                        <span className="flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" />{note.helpful_count}</span>
                        <span className="flex items-center gap-1"><Download className="h-3.5 w-3.5" />{note.download_count}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
