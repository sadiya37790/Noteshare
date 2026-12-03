import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy – NoteShare',
  description: 'Privacy Policy for NoteShare engineering study notes platform.',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-6">
      <div className="card p-6 sm:p-8 space-y-5">
        <div className="space-y-2 border-b border-gray-100 dark:border-gray-800 pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Privacy Policy
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Last updated: December 2026
          </p>
        </div>

        <section className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">1. Information We Collect</h2>
          <p>
            When you sign in to NoteShare using Google, we receive your basic profile information
            (name, email address, and profile picture) via Supabase Authentication to identify your
            uploads, bookmarks, and helpful votes.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">2. How We Use Information</h2>
          <p>
            Your name and avatar are displayed alongside notes and question papers you choose to upload.
            Your email is used strictly for authentication and account identification and is never sold
            or shared with third-party advertisers.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">3. User Content &amp; Deletion</h2>
          <p>
            You can delete any notes or files you have uploaded at any time from your{' '}
            <Link href="/profile" className="text-indigo-600 dark:text-indigo-400 hover:underline">
              Profile
            </Link>{' '}
            page, which permanently removes both the database record and stored files.
          </p>
        </section>

        <div className="pt-2">
          <Link
            href="/"
            className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            ← Back to NoteShare
          </Link>
        </div>
      </div>
    </div>
  );
}
