import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy & Terms – NoteShare',
  description:
    'Privacy Policy, copyright removal process, Supabase data storage disclosure, and Terms of Use for NoteShare.',
  openGraph: {
    title: 'Privacy Policy & Terms – NoteShare',
    description:
      'Privacy Policy, copyright removal process, Supabase data storage disclosure, and Terms of Use for NoteShare.',
    type: 'website',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'NoteShare' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy & Terms – NoteShare',
    description:
      'Privacy Policy, copyright removal process, and Terms of Use for NoteShare.',
    images: ['/opengraph-image'],
  },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-6">
      <div className="card p-6 sm:p-8 space-y-6">
        <div className="space-y-2 border-b border-gray-100 dark:border-gray-800 pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Privacy Policy &amp; Terms of Use
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Last updated: December 2026
          </p>
        </div>

        <section className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            1. Information We Collect &amp; Storage with Supabase
          </h2>
          <p>
            Browsing and downloading notes do not require an account. When you sign in with Google,
            we receive your basic profile information (name, email address, and avatar URL). A
            signed-in user&apos;s authentication session, profile details, uploaded notes metadata,
            votes, bookmarks, reports, and uploaded study files are stored and processed using{' '}
            <strong className="font-medium text-gray-900 dark:text-white">Supabase</strong>{' '}
            (Supabase Auth, Postgres database, and Storage).
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            2. How We Use Information
          </h2>
          <p>
            Your name and profile picture are shown alongside notes and question papers you choose
            to upload. Your email address is used strictly for authentication and account
            management and is never sold or shared with third-party advertisers.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            3. User Content &amp; Deletion
          </h2>
          <p>
            You can delete any notes or files you have uploaded at any time from your{' '}
            <Link href="/profile" className="text-indigo-600 dark:text-indigo-400 hover:underline">
              Profile
            </Link>{' '}
            page, which permanently removes both the database record and the stored files.
          </p>
        </section>

        <section className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            4. Report or Request Removal of Copyrighted Content
          </h2>
          <p>
            Logged-in users can report any note directly from its detail page using{' '}
            <strong className="font-medium text-gray-900 dark:text-white">
              Report → Copyright violation
            </strong>{' '}
            (notes with 3 or more unique reports are automatically hidden from listings). To
            request immediate removal of copyrighted content or ask privacy questions, email us at{' '}
            <a
              href="mailto:shaiksadiya2302@gmail.com?subject=NoteShare%20Content%20Removal%20%2F%20Privacy"
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
            >
              shaiksadiya2302@gmail.com
            </a>{' '}
            with the note URL.
          </p>
        </section>

        <section id="terms" className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed pt-4 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            5. Terms of Use
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="font-medium text-gray-900 dark:text-white">Content Ownership:</strong>{' '}
              Uploaders must own the material they upload or have permission and the legal right to
              share it publicly for educational use.
            </li>
            <li>
              <strong className="font-medium text-gray-900 dark:text-white">Acceptable Use:</strong>{' '}
              Do not upload spam, malware, misleading materials, or copyrighted textbooks/exams
              without authorization.
            </li>
            <li>
              <strong className="font-medium text-gray-900 dark:text-white">Moderation:</strong>{' '}
              Content reported by the community or found in violation of copyright may be hidden or
              removed without prior notice.
            </li>
          </ul>
        </section>

        <section className="space-y-1 text-sm text-gray-600 dark:text-gray-300 leading-relaxed pt-2 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">6. Contact</h2>
          <p>
            Questions, feedback, or takedown requests:{' '}
            <a
              href="mailto:shaiksadiya2302@gmail.com"
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
            >
              shaiksadiya2302@gmail.com
            </a>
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
