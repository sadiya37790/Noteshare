import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Fetch the note to verify ownership and get file_urls
  const { data: note, error: fetchErr } = await supabase
    .from('notes')
    .select('id, user_id, file_urls')
    .eq('id', id)
    .single();

  if (fetchErr || !note) {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });
  }

  if (note.user_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Delete files from storage
  const paths = (note.file_urls as string[]).map(url => {
    const match = url.match(/\/storage\/v1\/object\/public\/notes\/(.+)$/);
    return match ? decodeURIComponent(match[1]) : null;
  }).filter(Boolean) as string[];

  if (paths.length > 0) {
    await supabase.storage.from('notes').remove(paths);
  }

  // Delete DB record (cascade deletes votes, bookmarks, reports)
  const { error: deleteErr } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (deleteErr) {
    return NextResponse.json({ error: deleteErr.message }, { status: 500 });
  }

  revalidateTag('notes', 'max');
  revalidatePath('/');
  revalidatePath(`/notes/${id}`);
  return NextResponse.json({ success: true });
}
