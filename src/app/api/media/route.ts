import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

const BUCKET = 'media-library';

async function ensureMediaBucket() {
  const supabase = getSupabaseAdmin();
  await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => {});
}

export async function GET(req: NextRequest) {
  try {
    const unsplashQuery = req.nextUrl.searchParams.get('unsplash');
    if (unsplashQuery) {
      const unsplashKey = process.env.UNSPLASH_ACCESS_KEY;
      if (!unsplashKey) {
        return NextResponse.json({ error: 'UNSPLASH_ACCESS_KEY not configured' }, { status: 500 });
      }
      const res = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(unsplashQuery)}&per_page=8&orientation=landscape`,
        { headers: { Authorization: `Client-ID ${unsplashKey}` } }
      );
      if (!res.ok) {
        return NextResponse.json({ error: 'Unsplash search failed' }, { status: 502 });
      }
      const data = await res.json();
      const photos = ((data.results || []) as Array<{ id: string; urls?: { regular?: string; small?: string }; alt_description?: string }>)
        .filter((p) => Boolean(p.urls?.regular))
        .map((p) => ({
          id: p.id,
          url: p.urls!.regular!,
          thumb: p.urls?.small || p.urls!.regular!,
          alt: p.alt_description || unsplashQuery,
        }));
      return NextResponse.json({ photos });
    }

    await ensureMediaBucket();
    const supabase = getSupabaseAdmin();
    const { data: files, error } = await supabase.storage.from(BUCKET).list('', {
      limit: 100,
      sortBy: { column: 'created_at', order: 'desc' },
    });

    if (error) {
      return NextResponse.json({ assets: [], error: error.message });
    }

    const assets = (files || [])
      .filter((f) => /\.(jpg|jpeg|png|webp|gif)$/i.test(f.name))
      .map((f) => {
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(f.name);
        return {
          name: f.name,
          url: pub.publicUrl,
          created_at: f.created_at,
        };
      });

    return NextResponse.json({ assets });
  } catch (err) {
    return NextResponse.json(
      { assets: [], error: err instanceof Error ? err.message : 'Failed to load media' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureMediaBucket();
    const supabase = getSupabaseAdmin();
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      if (!file) {
        return NextResponse.json({ error: 'No file provided' }, { status: 400 });
      }
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `upload-${Date.now()}.${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      const { error } = await supabase.storage.from(BUCKET).upload(fileName, buffer, {
        contentType: file.type || 'image/jpeg',
        upsert: true,
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
      return NextResponse.json({ asset: { name: fileName, url: pub.publicUrl } });
    }

    const body = await req.json();
    const unsplashUrl = String(body.unsplashUrl || '').trim();
    if (!unsplashUrl) {
      return NextResponse.json({ error: 'unsplashUrl is required' }, { status: 400 });
    }

    const imgRes = await fetch(unsplashUrl);
    if (!imgRes.ok) {
      return NextResponse.json({ error: 'Failed to download Unsplash image' }, { status: 502 });
    }
    const buffer = Buffer.from(await imgRes.arrayBuffer());
    const fileName = `unsplash-${Date.now()}.jpg`;

    const { error } = await supabase.storage.from(BUCKET).upload(fileName, buffer, {
      contentType: imgRes.headers.get('content-type') || 'image/jpeg',
      upsert: true,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
    return NextResponse.json({ asset: { name: fileName, url: pub.publicUrl } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const name = req.nextUrl.searchParams.get('name');
    if (!name) {
      return NextResponse.json({ error: 'File name is required' }, { status: 400 });
    }
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage.from(BUCKET).remove([name]);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Delete failed' },
      { status: 500 }
    );
  }
}
