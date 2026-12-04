import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from 'react-hot-toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://noteshare-iota.vercel.app');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'NoteShare – Engineering Notes & Question Papers',
  description:
    'Upload, browse, and download exam-preparation notes and question papers shared by engineering students across all branches and semesters.',
  keywords: ['engineering notes', 'question papers', 'exam preparation', 'CSE', 'ECE', 'study material'],
  openGraph: {
    title: 'NoteShare – Engineering Notes & Question Papers',
    description:
      'Browse and download exam-preparation notes and previous year question papers shared by engineering students.',
    siteName: 'NoteShare',
    url: '/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NoteShare – Engineering Notes & Question Papers',
    description:
      'Browse and download exam-preparation notes and previous year question papers shared by engineering students.',
  },
};

const preconnectOrigin =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL.startsWith('https://') &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
    ? process.env.NEXT_PUBLIC_SUPABASE_URL
    : null;

const themeInitScript = `(function(){try{var t=localStorage.getItem('theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {preconnectOrigin && <link rel="preconnect" href={preconnectOrigin} crossOrigin="anonymous" />}
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>
          <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: 'dark:bg-gray-800 dark:text-white',
              style: { borderRadius: '12px', fontFamily: 'var(--font-inter)' },
              duration: 3500,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
