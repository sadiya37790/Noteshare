'use client';

import { Search, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [value, setValue] = useState(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputId = useId();

  useEffect(() => {
    setValue(urlQuery);
  }, [urlQuery]);

  const submit = useCallback((query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    const params = new URLSearchParams(searchParams.toString());
    if (query.trim()) {
      params.set('q', query.trim());
    } else {
      params.delete('q');
    }
    params.delete('page');
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : '/');
  }, [router, searchParams]);

  const handleChange = (next: string) => {
    setValue(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      submit(next);
    }, 350);
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return (
    <form
      role="search"
      aria-label="Search engineering notes and question papers"
      onSubmit={e => { e.preventDefault(); submit(value); }}
      className="relative w-full"
    >
      <label htmlFor={inputId} className="sr-only">
        Search notes by title, subject, or unit
      </label>
      <div className="relative group flex items-center">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none" />
        <input
          id={inputId}
          ref={inputRef}
          type="search"
          name="q"
          value={value}
          onChange={e => handleChange(e.target.value)}
          placeholder="Search by title, subject, or file name…"
          aria-label="Search notes by title, subject, unit, or file name"
          className="w-full pl-11 pr-24 py-3.5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm hover:shadow-md transition-all text-sm sm:text-base"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => { setValue(''); submit(''); inputRef.current?.focus(); }}
            className="absolute right-20 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-medium transition-colors"
        >
          Search
        </button>
      </div>
    </form>
  );
}
