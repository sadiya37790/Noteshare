'use client';

import { useState, useCallback, useId } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  Upload, FileText, Image as ImageIcon, X, AlertCircle,
  Loader2, CheckCircle2, ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import { BRANCHES, SEMESTERS, ALLOWED_EXTENSIONS, MAX_FILE_SIZE_BYTES } from '@/lib/types';
import type { Branch, NoteType, UploadFormData } from '@/lib/types';
import { validateFile, getStoragePath, formatFileSize } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface FileWithError {
  file: File;
  error?: string;
  uploading?: boolean;
  done?: boolean;
}

export function UploadForm() {
  const router = useRouter();
  const supabase = createClient();
  const formId = useId();

  const [form, setForm] = useState<UploadFormData>({
    title: '',
    description: '',
    branch: 'CSE',
    semester: 1,
    subject: '',
    unit: '',
    type: 'notes',
    exam_year: '',
    agreed_to_rights: false,
  });

  const [files, setFiles] = useState<FileWithError[]>([]);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const addFiles = useCallback((incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const withErrors: FileWithError[] = arr.map(file => ({
      file,
      error: validateFile(file) ?? undefined,
    }));
    setFiles(prev => {
      const existing = new Set(prev.map(f => f.file.name + f.file.size));
      return [...prev, ...withErrors.filter(f => !existing.has(f.file.name + f.file.size))];
    });
  }, []);

  const removeFile = (idx: number) =>
    setFiles(prev => prev.filter((_, i) => i !== idx));

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim()) return toast.error('Title is required');
    if (!form.subject.trim()) return toast.error('Subject is required');
    if (files.length === 0) return toast.error('Add at least one file');
    if (files.some(f => f.error)) return toast.error('Fix file errors before submitting');
    if (!form.agreed_to_rights) return toast.error('You must agree to the content rights checkbox');

    setSubmitting(true);

    try {
      const { data: { user }, error: authErr } = await supabase.auth.getUser();
      if (authErr || !user) {
        toast.error('Please sign in first');
        setSubmitting(false);
        return;
      }

      // Generate note ID client-side so we can build the storage path
      const noteId = crypto.randomUUID();
      const uploadedUrls: string[] = [];

      // Upload each file directly to Supabase Storage
      for (let i = 0; i < files.length; i++) {
        const { file } = files[i];
        setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, uploading: true } : f));

        const path = getStoragePath(user.id, noteId, file.name);
        const { error: uploadErr } = await supabase.storage
          .from('notes')
          .upload(path, file, { contentType: file.type, upsert: false });

        if (uploadErr) {
          setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, uploading: false, error: uploadErr.message } : f));
          toast.error(`Failed to upload ${file.name}: ${uploadErr.message}`);
          setSubmitting(false);
          return;
        }

        const { data: urlData } = supabase.storage.from('notes').getPublicUrl(path);
        uploadedUrls.push(urlData.publicUrl);
        setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, uploading: false, done: true } : f));
      }

      // Insert note record via API route with metadata only
      const payload = {
        id: noteId,
        title: form.title.trim(),
        description: form.description.trim() || null,
        branch: form.branch,
        semester: form.semester,
        subject: form.subject.trim(),
        unit: form.unit.trim() || null,
        type: form.type,
        exam_year: form.type === 'paper' && form.exam_year ? parseInt(form.exam_year, 10) : null,
        file_urls: uploadedUrls,
      };

      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) {
        toast.error(result.error ?? 'Failed to save note');
        setSubmitting(false);
        return;
      }

      toast.success('Notes uploaded successfully! 🎉');
      router.push(`/notes/${noteId}`);
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  const set = (key: keyof UploadFormData) => (value: string | number | boolean) =>
    setForm(prev => ({ ...prev, [key]: value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Type toggle */}
      <div className="card p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <span className="text-indigo-500">01</span> Content type
        </h2>
        <div className="flex gap-3">
          {(['notes', 'paper'] as NoteType[]).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => set('type')(t)}
              className={cn(
                'flex-1 py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all',
                form.type === t
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              {t === 'notes' ? '📚 Study Notes' : '📝 Question Paper'}
            </button>
          ))}
        </div>
      </div>

      {/* Basic info */}
      <div className="card p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <span className="text-indigo-500">02</span> Details
        </h2>

        <div className="space-y-1">
          <label htmlFor={`${formId}-title`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id={`${formId}-title`}
            type="text"
            value={form.title}
            onChange={e => set('title')(e.target.value)}
            placeholder="e.g. Data Structures Unit 3 – Trees"
            maxLength={120}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor={`${formId}-desc`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Description <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea
            id={`${formId}-desc`}
            value={form.description}
            onChange={e => set('description')(e.target.value)}
            rows={3}
            placeholder="What's covered? Any helpful context?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor={`${formId}-branch`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Branch <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id={`${formId}-branch`}
                value={form.branch}
                onChange={e => set('branch')(e.target.value as Branch)}
                required
                className="w-full appearance-none px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm pr-8"
              >
                {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor={`${formId}-sem`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Semester <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id={`${formId}-sem`}
                value={form.semester}
                onChange={e => set('semester')(parseInt(e.target.value, 10))}
                required
                className="w-full appearance-none px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm pr-8"
              >
                {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor={`${formId}-subject`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Subject <span className="text-red-500">*</span>
          </label>
          <input
            id={`${formId}-subject`}
            type="text"
            value={form.subject}
            onChange={e => set('subject')(e.target.value)}
            placeholder="e.g. Data Structures and Algorithms"
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor={`${formId}-unit`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Unit / Topic <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            id={`${formId}-unit`}
            type="text"
            value={form.unit}
            onChange={e => set('unit')(e.target.value)}
            placeholder="e.g. Unit 3 – Trees and Graphs"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>

        {form.type === 'paper' && (
          <div className="space-y-1">
            <label htmlFor={`${formId}-year`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Exam Year <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              id={`${formId}-year`}
              type="number"
              value={form.exam_year}
              onChange={e => set('exam_year')(e.target.value)}
              placeholder={`e.g. ${new Date().getFullYear() - 1}`}
              min={2000}
              max={new Date().getFullYear()}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
        )}
      </div>

      {/* File upload */}
      <div className="card p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <span className="text-indigo-500">03</span> Files
          <span className="text-xs font-normal text-gray-500 dark:text-gray-400">PDF, JPG, PNG · max 10 MB each</span>
        </h2>

        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer',
            dragging
              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
              : 'border-gray-300 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-gray-50 dark:hover:bg-gray-800/50'
          )}
        >
          <input
            id={`${formId}-file`}
            type="file"
            accept={ALLOWED_EXTENSIONS.join(',')}
            multiple
            onChange={e => e.target.files && addFiles(e.target.files)}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center gap-2">
            <div className="h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
              <Upload className="h-6 w-6 text-indigo-500" />
            </div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {dragging ? 'Drop files here' : 'Drag & drop or click to select'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Supports PDF, JPG, PNG · Multiple files allowed
            </p>
          </div>
        </div>

        {/* File list */}
        {files.length > 0 && (
          <ul className="space-y-2">
            {files.map((fw, i) => (
              <li
                key={`${fw.file.name}-${i}`}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl border text-sm',
                  fw.error
                    ? 'border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-900/10'
                    : fw.done
                    ? 'border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-900/10'
                    : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'
                )}
              >
                {fw.file.type === 'application/pdf'
                  ? <FileText className="h-4 w-4 text-red-500 shrink-0" />
                  : <ImageIcon className="h-4 w-4 text-blue-500 shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium text-gray-800 dark:text-gray-200">{fw.file.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatFileSize(fw.file.size)}</p>
                  {fw.error && (
                    <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1 mt-0.5">
                      <AlertCircle className="h-3 w-3" />{fw.error}
                    </p>
                  )}
                </div>
                <div className="shrink-0">
                  {fw.uploading && <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />}
                  {fw.done && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                  {!fw.uploading && !fw.done && (
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="p-0.5 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Rights checkbox */}
      <div className="card p-5">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            id={`${formId}-rights`}
            type="checkbox"
            checked={form.agreed_to_rights}
            onChange={e => set('agreed_to_rights')(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            <span className="font-medium">I confirm</span> that I own this content or have the right to share it, and that it does not infringe any copyright or intellectual property rights.
          </span>
        </label>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting || !form.agreed_to_rights}
        className={cn(
          'w-full py-4 rounded-2xl font-semibold text-white text-sm transition-all',
          submitting || !form.agreed_to_rights
            ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed text-gray-500 dark:text-gray-400'
            : 'gradient-brand shadow-lg hover:shadow-xl hover:opacity-90 active:scale-[0.99]'
        )}
      >
        {submitting ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Uploading…
          </span>
        ) : (
          'Upload Notes'
        )}
      </button>
    </form>
  );
}
