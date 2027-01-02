import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

interface GeneratedBlog {
  title: string;
  excerpt: string;
  content: string;
  imageQuery: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const topic = String(body.topic || '').trim();
    const tag = String(body.tag || 'Guide').trim();
    const tone = String(body.tone || 'engaging and informative').trim();
    const autoPublish = Boolean(body.autoPublish);

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not configured' }, { status: 500 });
    }

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are an expert gaming & skill-earning blog writer for EazeGames. Return ONLY valid JSON with keys: "title" (string), "excerpt" (1-2 sentences string), "content" (well-structured multi-paragraph article string, 400-700 words), and "imageQuery" (2-4 word Unsplash search query string).',
          },
          {
            role: 'user',
            content: `Write a ${tone} blog post for category "${tag}" about: ${topic}`,
          },
        ],
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      return NextResponse.json(
        { error: `Groq API error (${groqRes.status}): ${errText}` },
        { status: 502 }
      );
    }

    const groqData = await groqRes.json();
    const rawContent = groqData.choices?.[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json({ error: 'Empty response from Groq' }, { status: 502 });
    }

    const generated: GeneratedBlog = JSON.parse(rawContent);

    // Fetch 5 cover image options from Unsplash
    let coverImage: string | null = null;
    let coverImageAlt: string | null = generated.title;
    let coverImages: Array<{ url: string; alt: string }> = [];
    const unsplashKey = process.env.UNSPLASH_ACCESS_KEY;

    if (unsplashKey) {
      const query = encodeURIComponent(generated.imageQuery || topic);
      const unsplashRes = await fetch(
        `https://api.unsplash.com/search/photos?query=${query}&per_page=5&orientation=landscape`,
        {
          headers: {
            Authorization: `Client-ID ${unsplashKey}`,
          },
        }
      );
      if (unsplashRes.ok) {
        const unsplashData = await unsplashRes.json();
        const results = (unsplashData.results || []) as Array<{
          urls?: { regular?: string };
          alt_description?: string;
        }>;
        coverImages = results
          .filter((p) => Boolean(p.urls?.regular))
          .map((p) => ({
            url: p.urls!.regular!,
            alt: p.alt_description || generated.title,
          }));
        if (coverImages.length > 0) {
          coverImage = coverImages[0].url;
          coverImageAlt = coverImages[0].alt;
        }
      }
    }

    let savedPost = null;
    if (autoPublish) {
      const baseSlug = generated.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60);
      const slug = `${baseSlug || 'post'}-${Date.now().toString(36)}`;

      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('blog_posts')
        .insert({
          title: generated.title,
          slug,
          tag,
          excerpt: generated.excerpt,
          content: generated.content,
          cover_image: coverImage,
          cover_image_alt: coverImageAlt,
          published: true,
          author_email: 'admin@eazegames.com',
        })
        .select()
        .single();

      if (error) {
        return NextResponse.json({
          generated: {
            ...generated,
            tag,
            cover_image: coverImage,
            cover_image_alt: coverImageAlt,
          },
          saveError: error.message,
        });
      }
      savedPost = data;
    }

    return NextResponse.json({
      generated: {
        ...generated,
        tag,
        cover_image: coverImage,
        cover_image_alt: coverImageAlt,
        cover_images: coverImages,
      },
      savedPost,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'AI blog generation failed' },
      { status: 500 }
    );
  }
}
