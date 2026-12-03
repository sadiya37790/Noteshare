'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { createClient } from '@/lib/supabase/client';

interface DownloadButtonProps {
  noteId: string;
  fileUrls: string[];
  title: string;
}

export function DownloadButton({ noteId, fileUrls, title }: DownloadButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // Increment download count via SECURITY DEFINER RPC (anon-callable)
      const supabase = createClient();
      await supabase.rpc('increment_download_count', { p_note_id: noteId });

      // Download each file
      for (let i = 0; i < fileUrls.length; i++) {
        const url = fileUrls[i];
        const ext = url.split('?')[0].split('.').pop() ?? 'file';
        const filename = fileUrls.length > 1
          ? `${title.replace(/[^a-z0-9]/gi, '_')}_${i + 1}.${ext}`
          : `${title.replace(/[^a-z0-9]/gi, '_')}.${ext}`;

        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        // Small delay between multiple files
        if (i < fileUrls.length - 1) await new Promise(r => setTimeout(r, 300));
      }

      toast.success(fileUrls.length > 1 ? `Downloading ${fileUrls.length} files…` : 'Downloading…');
    } catch {
      toast.error('Download failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="btn-primary flex items-center gap-2 disabled:opacity-70"
    >
      {loading
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : <Download className="h-4 w-4" />}
      {fileUrls.length > 1 ? `Download all (${fileUrls.length})` : 'Download'}
    </button>
  );
}
