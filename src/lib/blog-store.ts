import { getSupabaseAdmin } from './supabase';

export interface BlogPostRecord {
  id: string;
  title: string;
  slug: string;
  tag: string;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  cover_image_alt?: string | null;
  published: boolean;
  author_email?: string;
  created_at: string;
  updated_at?: string;
}

const BUCKET = 'blog-posts';

async function ensureBucket() {
  const supabase = getSupabaseAdmin();
  await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => {});
}

export async function listBlogPosts(includeAll = false): Promise<BlogPostRecord[]> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('blog_posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (!includeAll) {
    query = query.eq('published', true);
  }

  const { data, error } = await query;
  if (!error && data) {
    return data as BlogPostRecord[];
  }

  // Fallback to Supabase Storage bucket
  await ensureBucket();
  const { data: files } = await supabase.storage.from(BUCKET).list('', { limit: 100 });
  if (!files || files.length === 0) return [];

  const posts: BlogPostRecord[] = [];
  for (const file of files) {
    if (!file.name.endsWith('.json')) continue;
    const { data: blob } = await supabase.storage.from(BUCKET).download(file.name);
    if (!blob) continue;
    try {
      const parsed = JSON.parse(await blob.text()) as BlogPostRecord;
      if (includeAll || parsed.published) {
        posts.push(parsed);
      }
    } catch {
      // skip invalid json
    }
  }

  return posts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function createBlogPost(input: {
  title: string;
  tag: string;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  cover_image_alt?: string | null;
  published?: boolean;
  author_email?: string;
}): Promise<BlogPostRecord> {
  const supabase = getSupabaseAdmin();
  const now = new Date().toISOString();
  const baseSlug = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  const slug = `${baseSlug || 'post'}-${Date.now().toString(36)}`;

  const { data, error } = await supabase
    .from('blog_posts')
    .insert({
      title: input.title,
      slug,
      tag: input.tag,
      excerpt: input.excerpt,
      content: input.content,
      cover_image: input.cover_image ?? null,
      cover_image_alt: input.cover_image_alt ?? null,
      published: input.published !== false,
      author_email: input.author_email ?? 'admin@eazegames.com',
    })
    .select()
    .single();

  if (!error && data) {
    return data as BlogPostRecord;
  }

  // Fallback to Supabase Storage bucket
  await ensureBucket();
  const id = crypto.randomUUID();
  const record: BlogPostRecord = {
    id,
    title: input.title,
    slug,
    tag: input.tag,
    excerpt: input.excerpt,
    content: input.content,
    cover_image: input.cover_image ?? null,
    cover_image_alt: input.cover_image_alt ?? null,
    published: input.published !== false,
    author_email: input.author_email ?? 'admin@eazegames.com',
    created_at: now,
    updated_at: now,
  };

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(`${id}.json`, JSON.stringify(record), {
      contentType: 'application/json',
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  return record;
}

export async function deleteBlogPost(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('blog_posts').delete().eq('id', id);
  if (!error) return;

  await supabase.storage.from(BUCKET).remove([`${id}.json`]);
}
