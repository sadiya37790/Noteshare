import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: noteId } = await params;
  const supabase = await createClient();

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from('bookmarks')
    .select('user_id')
    .eq('user_id', user.id)
    .eq('note_id', noteId)
    .maybeSingle();

  if (existing) {
    await supabase.from('bookmarks').delete()
      .eq('user_id', user.id).eq('note_id', noteId);
    return NextResponse.json({ bookmarked: false });
  } else {
    await supabase.from('bookmarks').insert({ user_id: user.id, note_id: noteId });
    return NextResponse.json({ bookmarked: true });
  }
}
