import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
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

  // Check if already voted
  const { data: existing } = await supabase
    .from('votes')
    .select('user_id')
    .eq('user_id', user.id)
    .eq('note_id', noteId)
    .maybeSingle();

  if (existing) {
    // Toggle off — delete vote
    await supabase.from('votes').delete()
      .eq('user_id', user.id).eq('note_id', noteId);
    revalidateTag('notes', 'max');
    return NextResponse.json({ voted: false });
  } else {
    // Toggle on — insert vote
    await supabase.from('votes').insert({ user_id: user.id, note_id: noteId });
    revalidateTag('notes', 'max');
    return NextResponse.json({ voted: true });
  }
}
