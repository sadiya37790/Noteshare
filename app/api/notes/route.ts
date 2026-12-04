import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      id, title, description, branch, semester,
      subject, unit, type, exam_year, file_urls,
    } = body;

    // Basic field validation
    if (!id || !title?.trim() || !branch || !semester || !subject?.trim() || !file_urls?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate file_urls count
    if (!Array.isArray(file_urls) || file_urls.length === 0 || file_urls.length > 10) {
      return NextResponse.json({ error: 'Invalid file_urls' }, { status: 400 });
    }

    // Server-side validation: check each file in storage
    for (const url of file_urls) {
      // Extract path from public URL
      // Public URL format: https://<project>.supabase.co/storage/v1/object/public/notes/<path>
      const pathMatch = url.match(/\/storage\/v1\/object\/public\/notes\/(.+)$/);
      if (!pathMatch) {
        return NextResponse.json({ error: `Invalid file URL: ${url}` }, { status: 400 });
      }
      const filePath = decodeURIComponent(pathMatch[1]);

      // Verify the file belongs to this user
      if (!filePath.startsWith(`${user.id}/`)) {
        return NextResponse.json({ error: 'File path ownership mismatch' }, { status: 403 });
      }

      // Fetch object metadata from storage to validate type + size
      const { data: objects, error: listErr } = await supabase.storage
        .from('notes')
        .list(filePath.substring(0, filePath.lastIndexOf('/')), {
          search: filePath.substring(filePath.lastIndexOf('/') + 1),
        });

      if (listErr) {
        return NextResponse.json({ error: `Storage lookup failed: ${listErr.message}` }, { status: 500 });
      }

      const obj = objects?.find(o => filePath.endsWith(o.name));
      if (!obj) {
        return NextResponse.json({ error: `File not found in storage: ${filePath}` }, { status: 400 });
      }

      const meta = obj.metadata as { size?: number; mimetype?: string } | null;
      if (meta?.size && meta.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json({ error: `File too large: ${obj.name}` }, { status: 400 });
      }
      if (meta?.mimetype && !ALLOWED_MIME_TYPES.includes(meta.mimetype)) {
        return NextResponse.json({ error: `Invalid file type: ${meta.mimetype}` }, { status: 400 });
      }
    }

    // Insert note record
    const { error: insertErr } = await supabase.from('notes').insert({
      id,
      user_id: user.id,
      title: title.trim(),
      description: description?.trim() || null,
      branch,
      semester: parseInt(semester, 10),
      subject: subject.trim(),
      unit: unit?.trim() || null,
      type,
      exam_year: exam_year || null,
      file_urls,
      is_hidden: false,
    });

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    revalidateTag('notes', 'max');
    revalidatePath('/');
    return NextResponse.json({ id }, { status: 201 });
  } catch (err) {
    console.error('/api/notes POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
