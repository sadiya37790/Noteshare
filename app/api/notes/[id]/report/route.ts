import { NextResponse, type NextRequest } from 'next/server';
import { revalidateTag } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { REPORT_REASONS } from '@/lib/types';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: noteId } = await params;
  const supabase = await createClient();

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { reason } = body;

  const validReasons = REPORT_REASONS.map(r => r.value);
  if (!validReasons.includes(reason)) {
    return NextResponse.json({ error: 'Invalid reason' }, { status: 400 });
  }

  // Insert report (unique constraint on user_id + note_id prevents double-reporting)
  const { error: insertErr } = await supabase.from('reports').insert({
    user_id: user.id,
    note_id: noteId,
    reason,
  });

  if (insertErr) {
    if (insertErr.code === '23505') { // unique_violation
      return NextResponse.json({ error: 'You already reported this note' }, { status: 409 });
    }
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  // DB trigger auto_hide_on_reports handles hiding at 3 reports
  revalidateTag('notes', 'max');
  return NextResponse.json({ success: true });
}
