'use client';

import { useState } from 'react';
import { FileText, Image as ImageIcon, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { isPdf, isImage, cn } from '@/lib/utils';

interface FilePreviewProps {
  fileUrls: string[];
  title: string;
}

export function FilePreview({ fileUrls, title }: FilePreviewProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = fileUrls[activeIdx];

  if (fileUrls.length === 0) return null;

  return (
    <div className="card overflow-hidden">
      {/* Tabs for multiple files */}
      {fileUrls.length > 1 && (
        <div className="flex overflow-x-auto border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 scrollbar-hide">
          {fileUrls.map((url, i) => (
            <button
              key={i}
              onClick={() => setActiveIdx(i)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors shrink-0',
                i === activeIdx
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-gray-900'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              )}
            >
              {isPdf(url)
                ? <FileText className="h-3.5 w-3.5 text-red-500" />
                : <ImageIcon className="h-3.5 w-3.5 text-blue-500" />}
              File {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Preview area */}
      <div className="relative bg-gray-100 dark:bg-gray-900">
        {isPdf(current) ? (
          <div className="relative">
            <iframe
              src={`${current}#toolbar=0&navpanes=0&scrollbar=0`}
              className="w-full h-[70vh] min-h-[400px]"
              title={`${title} – File ${activeIdx + 1}`}
            />
            <a
              href={current}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 shadow-sm transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Open in new tab
            </a>
          </div>
        ) : isImage(current) ? (
          <div className="relative flex items-center justify-center min-h-64 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current}
              alt={`${title} – Image ${activeIdx + 1}`}
              className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-sm"
            />
            {/* Image navigation */}
            {fileUrls.length > 1 && (
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-3 pointer-events-none">
                <button
                  onClick={() => setActiveIdx(i => Math.max(0, i - 1))}
                  disabled={activeIdx === 0}
                  className="pointer-events-auto p-2 rounded-full glass border border-gray-200 dark:border-gray-700 shadow text-gray-700 dark:text-gray-300 disabled:opacity-30 hover:bg-white dark:hover:bg-gray-800 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setActiveIdx(i => Math.min(fileUrls.length - 1, i + 1))}
                  disabled={activeIdx === fileUrls.length - 1}
                  className="pointer-events-auto p-2 rounded-full glass border border-gray-200 dark:border-gray-700 shadow text-gray-700 dark:text-gray-300 disabled:opacity-30 hover:bg-white dark:hover:bg-gray-800 transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 gap-2 text-gray-500 dark:text-gray-400">
            <FileText className="h-10 w-10" />
            <p className="text-sm">Preview not available</p>
            <a href={current} target="_blank" rel="noopener noreferrer"
               className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
              Open file
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
