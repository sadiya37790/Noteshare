'use client';

import { useState } from 'react';
import { Flag, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { REPORT_REASONS } from '@/lib/types';

interface ReportModalProps {
  noteId: string;
  isLoggedIn: boolean;
}

export function ReportModal({ noteId, isLoggedIn }: ReportModalProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submit = async () => {
    if (!reason) return;
    setLoading(true);
    const res = await fetch(`/api/notes/${noteId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    setLoading(false);
    if (res.ok) {
      setSubmitted(true);
      toast.success('Report submitted. Thank you!');
      setTimeout(() => setOpen(false), 1500);
    } else {
      const data = await res.json();
      toast.error(data.error || 'Failed to submit report');
    }
  };

  const handleOpen = () => {
    if (!isLoggedIn) {
      toast.error('Sign in to report notes');
      return;
    }
    setOpen(true);
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 font-semibold text-sm text-gray-500 dark:text-gray-400 hover:border-red-300 dark:hover:border-red-700 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
      >
        <Flag className="h-4 w-4" />
        Report
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 w-full max-w-sm animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">Report this note</h3>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitted ? (
              <div className="p-6 text-center text-green-600 dark:text-green-400 font-medium">
                ✓ Report received!
              </div>
            ) : (
              <div className="p-5 space-y-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">Why are you reporting this note?</p>
                <div className="space-y-2">
                  {REPORT_REASONS.map(r => (
                    <label key={r.value} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="reason"
                        value={r.value}
                        checked={reason === r.value}
                        onChange={() => setReason(r.value)}
                        className="accent-indigo-600"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{r.label}</span>
                    </label>
                  ))}
                </div>
                <button
                  onClick={submit}
                  disabled={!reason || loading}
                  className="btn-primary w-full mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : 'Submit Report'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
