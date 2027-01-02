import { NextRequest, NextResponse } from 'next/server';
import { createBlogPost, deleteBlogPost, listBlogPosts } from '@/lib/blog-store';

export async function GET(req: NextRequest) {
  try {
    const includeAll = req.nextUrl.searchParams.get('all') === 'true';
    const posts = await listBlogPosts(includeAll);
    return NextResponse.json({ posts, tableMissing: false });
  } catch (err) {
    return NextResponse.json(
      { posts: [], error: err instanceof Error ? err.message : 'Failed to load blog posts' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || '').trim();
    const content = String(body.content || '').trim();
    const tag = String(body.tag || 'Guide').trim();
    const excerpt = String(body.excerpt || '').trim();
    const cover_image = body.cover_image ? String(body.cover_image) : null;
    const cover_image_alt = body.cover_image_alt ? String(body.cover_image_alt) : null;
    const published = body.published !== false;
    const author_email = body.author_email ? String(body.author_email) : 'admin@eazegames.com';

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const post = await createBlogPost({
      title,
      tag,
      excerpt,
      content,
      cover_image,
      cover_image_alt,
      published,
      author_email,
    });

    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create blog post' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Post id is required' }, { status: 400 });
    }

    await deleteBlogPost(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete blog post' },
      { status: 500 }
    );
  }
}
