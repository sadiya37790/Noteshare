import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ALLOWED_MIME_TYPES, ALLOWED_EXTENSIONS, MAX_FILE_SIZE_BYTES } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return diffMins <= 1 ? 'Just now' : `${diffMins}m ago`;
    }
    return `${diffHours}h ago`;
  }
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileExtension(filename: string): string {
  return filename.slice(filename.lastIndexOf('.')).toLowerCase();
}

export function isPdf(url: string): boolean {
  return url.toLowerCase().includes('.pdf');
}

export function isImage(url: string): boolean {
  return /\.(jpg|jpeg|png|webp|gif)$/i.test(url);
}

export function validateFile(file: File): string | null {
  const ext = getFileExtension(file.name);
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `File type not allowed. Accepted: ${ALLOWED_EXTENSIONS.join(', ')}`;
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return `Invalid MIME type: ${file.type}`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File too large. Max size is 10 MB (got ${formatFileSize(file.size)})`;
  }
  return null;
}

export function getStoragePath(userId: string, noteId: string, filename: string): string {
  const ext = getFileExtension(filename);
  const sanitized = filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 60);
  return `${userId}/${noteId}/${sanitized}`;
}

export function branchColor(branch: string): string {
  const map: Record<string, string> = {
    CSE:   'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
    ECE:   'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
    EEE:   'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
    MECH:  'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
    CIVIL: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
    IT:    'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
    Other: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  };
  return map[branch] ?? map.Other;
}
