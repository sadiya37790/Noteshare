import { ImageResponse } from 'next/og';

export const alt = 'NoteShare – Engineering Notes & Question Papers';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 700,
            }}
          >
            N
          </div>
          <span style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            NoteShare
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '940px' }}>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '8px 18px',
              borderRadius: '999px',
              background: 'rgba(99, 102, 241, 0.25)',
              border: '1px solid rgba(165, 180, 252, 0.4)',
              color: '#c7d2fe',
              fontSize: '20px',
              fontWeight: 600,
            }}
          >
            Free for all engineering students
          </div>
          <div style={{ fontSize: '64px', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            Engineering Notes &amp; Question Papers
          </div>
          <div style={{ fontSize: '28px', color: '#cbd5e1', lineHeight: 1.4 }}>
            Browse, preview, and download exam-prep material across CSE, ECE, EEE, MECH, CIVIL &amp; IT.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '14px', fontSize: '20px', color: '#a5b4fc' }}>
          <span>CSE</span>
          <span>·</span>
          <span>ECE</span>
          <span>·</span>
          <span>EEE</span>
          <span>·</span>
          <span>MECH</span>
          <span>·</span>
          <span>CIVIL</span>
          <span>·</span>
          <span>IT</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
