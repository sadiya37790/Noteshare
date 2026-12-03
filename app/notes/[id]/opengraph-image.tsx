import { ImageResponse } from 'next/og';
import { createClient } from '@supabase/supabase-js';

export const alt = 'NoteShare Study Material';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function NoteOpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let title = 'Engineering Study Material';
  let subject = 'NoteShare';
  let badge = 'Notes';

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
  if (url.startsWith('https://') && !url.includes('placeholder') && key.length > 20) {
    const supabase = createClient(url, key);
    const { data: note } = await supabase
      .from('notes')
      .select('title, subject, branch, semester, type, exam_year')
      .eq('id', id)
      .eq('is_hidden', false)
      .maybeSingle();

    if (note) {
      title = note.title;
      subject = `${note.branch} · Sem ${note.semester} · ${note.subject}`;
      badge = note.type === 'paper'
        ? `Question Paper${note.exam_year ? ` · ${note.exam_year}` : ''}`
        : 'Study Notes';
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                fontWeight: 700,
              }}
            >
              N
            </div>
            <span style={{ fontSize: '28px', fontWeight: 700 }}>NoteShare</span>
          </div>
          <div
            style={{
              padding: '8px 20px',
              borderRadius: '999px',
              background: 'rgba(99, 102, 241, 0.28)',
              border: '1px solid rgba(165, 180, 252, 0.45)',
              color: '#e0e7ff',
              fontSize: '22px',
              fontWeight: 600,
            }}
          >
            {badge}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1020px' }}>
          <div style={{ fontSize: '54px', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
            {title.length > 78 ? `${title.slice(0, 75)}…` : title}
          </div>
          <div style={{ fontSize: '28px', color: '#c7d2fe' }}>{subject}</div>
        </div>

        <div style={{ fontSize: '20px', color: '#94a3b8' }}>
          Preview &amp; download free on NoteShare
        </div>
      </div>
    ),
    { ...size }
  );
}
