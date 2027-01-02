import React from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { listBlogPosts } from '@/lib/blog-store';

interface BlogPost {
  id: string;
  title: string;
  slug?: string;
  tag: string;
  excerpt?: string;
  content?: string;
  cover_image?: string | null;
  cover_image_alt?: string | null;
  created_at?: string;
}

const FALLBACK_POSTS: BlogPost[] = [
  { id: '1', title: 'EazeGames – Europe’s #1 Real Money Skill Gaming Platform', tag: 'Platform' },
  { id: '2', title: 'How to Win More in Solitaire & Solitaire Blitz', tag: 'Strategy' },
  { id: '3', title: 'Skill Rummy: Mastering Tile Restructures & Multipliers', tag: 'Guide' },
  { id: '4', title: '8 Ball Pool: Cue Control & Spin Fundamentals', tag: 'Strategy' },
  { id: '5', title: 'One Tap: Improving Reaction Time & Bullseye Precision', tag: 'Tips' },
];

async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const data = await listBlogPosts(false);
    if (!data || data.length === 0) {
      return FALLBACK_POSTS;
    }
    return data as BlogPost[];
  } catch {
    return FALLBACK_POSTS;
  }
}

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="max-w-3xl mx-auto px-3 py-5 space-y-5">
      <h1 className="text-2xl font-black flex items-center gap-2">
        <BookOpen className="w-6 h-6 text-[#FFD400]" />
        <span>EazeGames Blog</span>
      </h1>
      <div className="space-y-4">
        {posts.map((p) => (
          <article
            key={p.id}
            className="bg-[#2B5D8C] border border-white/15 rounded-2xl overflow-hidden"
          >
            {p.cover_image && (
              <img
                src={p.cover_image}
                alt={p.cover_image_alt || p.title}
                className="w-full h-48 object-cover"
              />
            )}
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase bg-[#FFD400] text-[#1A365D] px-2 py-0.5 rounded-full">
                  {p.tag}
                </span>
                {p.created_at && (
                  <span className="text-[11px] text-white/60">
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                )}
              </div>
              <h2 className="font-bold text-base pt-0.5">{p.title}</h2>
              {p.excerpt && <p className="text-xs text-white/80 leading-relaxed">{p.excerpt}</p>}
              {p.content && (
                <div className="text-xs text-white/75 whitespace-pre-line leading-relaxed pt-1 border-t border-white/10">
                  {p.content.slice(0, 600)}
                  {p.content.length > 600 ? '...' : ''}
                </div>
              )}
              <Link href="/" className="text-xs text-[#FFD400] hover:underline inline-block pt-1">
                Play now →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
