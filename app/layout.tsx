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

export const metadata: Metadata = {
  title: 'NoteShare – Engineering Notes & Question Papers',
  description:
    'Upload, browse, and download exam-preparation notes and question papers shared by engineering students across all branches and semesters.',
  keywords: ['engineering notes', 'question papers', 'exam preparation', 'CSE', 'ECE', 'study material'],
  openGraph: {
    title: 'NoteShare – Engineering Notes & Question Papers',
    description: 'Your community hub for engineering study material.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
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
