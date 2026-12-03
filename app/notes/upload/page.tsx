import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { UploadForm } from '@/components/upload/UploadForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Upload Notes – NoteShare',
  description: 'Share your study notes and question papers with engineering students.',
  openGraph: {
    title: 'Upload Notes – NoteShare',
    description: 'Share your study notes and question papers with engineering students.',
    type: 'website',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'NoteShare' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Upload Notes – NoteShare',
    description: 'Share your study notes and question papers with engineering students.',
    images: ['/opengraph-image'],
  },
};

export default async function UploadPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/?auth=required');

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> Back to browse
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Upload Notes</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Share your study material with the community. Files upload directly to secure storage.
        </p>
      </div>
      <UploadForm />
    </div>
  );
}
