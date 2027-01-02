'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  FileText,
  Sparkles,
  Image as ImageIcon,
  Settings,
  Smartphone,
  Globe,
  ExternalLink,
  LogOut,
  Plus,
  Search,
  Trash2,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  Star,
  PauseCircle,
  Link2,
  Upload,
  Copy,
  Pencil,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { GameConfig, PlatformSettings } from '@/lib/types';

type Section = 'dashboard' | 'all-blogs' | 'new-blog' | 'media' | 'settings' | 'all-apps';

interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  tag: string;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  cover_image_alt?: string | null;
  published: boolean;
  created_at: string;
}

export default function AdminPanelPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  const [section, setSection] = useState<Section>('dashboard');
  const [search, setSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [appCategoryFilter, setAppCategoryFilter] = useState<string>('all');

  const [games, setGames] = useState<GameConfig[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>({
    siteName: 'EazeGames',
    welcomeBonusMaxEur: 30,
    platformFeePercent: 16.6,
    maintenanceMode: false,
    announcementText: 'Welcome to EazeGames',
    totalPrizesAwardedEur: 0,
    whatsappLink: '',
    telegramLink: '',
    referralCodes: [],
    customLinks: [],
    defaultAuthor: 'EazeGames Editorial Desk',
    postsPerPage: 9,
    blogMetaDescription: 'Read verified EazeGames game guides, skill strategies, and responsible gaming resources.',
    responsibleGamingNotice: '18+ Only. Real-money skill games involve financial risk. Play responsibly and within your personal limits.',
    enableToc: true,
    enableFaqJsonLd: true,
    allowBlogIndexing: true,
    blogCategories: [],
    blogTags: [],
  });
  const [blogPosts, setBlogPosts] = useState<BlogPostItem[]>([]);
  const [blogTableMissing, setBlogTableMissing] = useState(false);

  // Add / Edit App modal state
  const [showAddApp, setShowAddApp] = useState(false);
  const [newAppName, setNewAppName] = useState('');
  const [newAppSlug, setNewAppSlug] = useState('');
  const [newAppCategory, setNewAppCategory] = useState('Cards');
  const [appError, setAppError] = useState('');
  const [editingApp, setEditingApp] = useState<GameConfig | null>(null);

  // AI Blog Generator state
  const [aiTopic, setAiTopic] = useState('');
  const [aiTag, setAiTag] = useState('Guide');
  const [aiTone, setAiTone] = useState('engaging and informative');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftExcerpt, setDraftExcerpt] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftCoverImage, setDraftCoverImage] = useState('');
  const [draftCoverAlt, setDraftCoverAlt] = useState('');
  const [draftCoverImages, setDraftCoverImages] = useState<Array<{ url: string; alt: string }>>([]);
  const [publishing, setPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState('');

  // Links & Referrals state
  const [newRefCode, setNewRefCode] = useState('');
  const [newRefLabel, setNewRefLabel] = useState('');
  const [newRefBonus, setNewRefBonus] = useState('5');
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newTagName, setNewTagName] = useState('');

  // Admin Security & Profile state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [displayName, setDisplayName] = useState('Site Administrator');
  const [editEmail, setEditEmail] = useState('admin@eazegames.com');
  const [profileMsg, setProfileMsg] = useState('');

  // Media Library & Unsplash state
  const [mediaAssets, setMediaAssets] = useState<Array<{ name: string; url: string; created_at?: string }>>([]);
  const [mediaFilter, setMediaFilter] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string>('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [unsplashQuery, setUnsplashQuery] = useState('');
  const [unsplashResults, setUnsplashResults] = useState<Array<{ id: string; url: string; thumb: string; alt: string }>>([]);
  const [searchingUnsplash, setSearchingUnsplash] = useState(false);
  const [savingUnsplashId, setSavingUnsplashId] = useState<string | null>(null);

  const loadMediaAssets = async () => {
    try {
      const res = await fetch('/api/media', { cache: 'no-store' });
      const d = await res.json();
      setMediaAssets(d.assets || []);
    } catch {
      // ignore
    }
  };

  const loadData = async () => {
    try {
      const res = await fetch('/api/admin', { cache: 'no-store' });
      const d = await res.json();
      if (d.games) setGames(d.games);
      if (d.settings) setSettings(d.settings);
    } catch {
      // ignore
    }
  };

  const loadBlogPosts = async () => {
    try {
      const res = await fetch('/api/blog?all=true', { cache: 'no-store' });
      const d = await res.json();
      setBlogPosts(d.posts || []);
      setBlogTableMissing(Boolean(d.tableMissing));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      const isAdmin =
        user?.app_metadata?.role === 'admin' ||
        user?.user_metadata?.role === 'admin' ||
        user?.email === 'admin@eazegames.com';
      if (user && isAdmin) {
        const email = user.email ?? 'admin@eazegames.com';
        setAdminEmail(email);
        setEditEmail(email);
        loadData();
        loadBlogPosts();
        loadMediaAssets();
      }
      setAuthLoading(false);
    };
    checkSession();
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    setLoginSubmitting(false);

    if (error) {
      setLoginError(error.message);
      return;
    }

    const user = data.user;
    const isAdmin =
      user?.app_metadata?.role === 'admin' ||
      user?.user_metadata?.role === 'admin' ||
      user?.email === 'admin@eazegames.com';
    if (!isAdmin) {
      await supabase.auth.signOut();
      setLoginError('Access denied: this account does not have admin privileges.');
      return;
    }

    setAdminEmail(user?.email ?? loginEmail.trim());
    loadData();
    loadBlogPosts();
    loadMediaAssets();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setAdminEmail(null);
  };

  const postAdmin = async (payload: Record<string, unknown>) => {
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    await loadData();
  };

  const handleGenerateAiBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setAiError('');
    setPublishMessage('');
    setAiGenerating(true);
    try {
      const res = await fetch('/api/ai-blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: aiTopic, tag: aiTag, tone: aiTone }),
      });
      const d = await res.json();
      if (!res.ok) {
        setAiError(d.error || 'Failed to generate blog post');
      } else if (d.generated) {
        setDraftTitle(d.generated.title || '');
        setDraftExcerpt(d.generated.excerpt || '');
        setDraftContent(d.generated.content || '');
        setDraftCoverImage(d.generated.cover_image || '');
        setDraftCoverAlt(d.generated.cover_image_alt || '');
        setDraftCoverImages(d.generated.cover_images || []);
      }
    } catch {
      setAiError('Network error while generating blog post');
    } finally {
      setAiGenerating(false);
    }
  };

  const handlePublishBlog = async () => {
    if (!draftTitle.trim() || !draftContent.trim()) return;
    setPublishing(true);
    setPublishMessage('');
    setAiError('');
    try {
      const res = await fetch('/api/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draftTitle,
          tag: aiTag,
          excerpt: draftExcerpt,
          content: draftContent,
          cover_image: draftCoverImage || null,
          cover_image_alt: draftCoverAlt || draftTitle,
          published: true,
          author_email: adminEmail || 'admin@eazegames.com',
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setAiError(d.error || 'Failed to publish blog post');
      } else {
        setPublishMessage('Blog post published to Supabase!');
        setDraftTitle('');
        setDraftExcerpt('');
        setDraftContent('');
        setDraftCoverImage('');
        setDraftCoverAlt('');
        setAiTopic('');
        await loadBlogPosts();
      }
    } catch {
      setAiError('Network error while publishing');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    await fetch(`/api/blog?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadBlogPosts();
  };

  const handleAddApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppError('');
    if (!newAppName.trim()) {
      setAppError('App name is required.');
      return;
    }
    const slug = (newAppSlug || newAppName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'addGame',
        name: newAppName.trim(),
        slug,
        category: newAppCategory,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setAppError(d.error || 'Failed to add app');
      return;
    }
    await loadData();
    setNewAppName('');
    setNewAppSlug('');
    setShowAddApp(false);
  };

  const handleEditApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp) return;
    await postAdmin({
      action: 'editGame',
      slug: editingApp.slug,
      name: editingApp.name,
      category: editingApp.category,
    });
    setEditingApp(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!adminEmail) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4">
        <form
          onSubmit={handleAdminLogin}
          className="w-full max-w-sm bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base">EazeGames CMS</h1>
              <p className="text-[11px] text-slate-500">BLOG & APP CMS LOGIN</p>
            </div>
          </div>
          {loginError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg p-2.5">
              {loginError}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="admin@eazegames.com"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Password</label>
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={loginSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm py-2.5 rounded-xl disabled:opacity-60"
          >
            {loginSubmitting ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
          <Link href="/" className="block text-center text-xs text-slate-500 hover:text-slate-800 pt-1">
            ← Back to Website
          </Link>
        </form>
      </div>
    );
  }

  const activeAppsCount = games.filter((g) => g.enabled).length;
  const inactiveAppsCount = games.length - activeAppsCount;
  const categories = Array.from(new Set(games.map((g) => g.category)));

  const filteredApps = games.filter((g) => {
    const matchesSearch =
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.slug.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      appStatusFilter === 'all' ||
      (appStatusFilter === 'active' && g.enabled) ||
      (appStatusFilter === 'inactive' && !g.enabled);
    const matchesCat = appCategoryFilter === 'all' || g.category === appCategoryFilter;
    return matchesSearch && matchesStatus && matchesCat;
  });

  const filteredBlogs = blogPosts.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.tag.toLowerCase().includes(search.toLowerCase())
  );

  const filteredMediaAssets = mediaAssets.filter((a) =>
    a.name.toLowerCase().includes(mediaFilter.toLowerCase())
  );

  const handleUploadMedia = async () => {
    if (!uploadFile) return;
    setUploadingMedia(true);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      if (res.ok) {
        setUploadFile(null);
        setUploadPreview('');
        await loadMediaAssets();
      }
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSearchUnsplash = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unsplashQuery.trim()) return;
    setSearchingUnsplash(true);
    try {
      const res = await fetch(`/api/media?unsplash=${encodeURIComponent(unsplashQuery.trim())}`);
      const d = await res.json();
      setUnsplashResults(d.photos || []);
    } finally {
      setSearchingUnsplash(false);
    }
  };

  const handleSaveUnsplash = async (photo: { id: string; url: string }) => {
    setSavingUnsplashId(photo.id);
    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ unsplashUrl: photo.url }),
      });
      if (res.ok) {
        await loadMediaAssets();
      }
    } finally {
      setSavingUnsplashId(null);
    }
  };

  const handleDeleteMedia = async (name: string) => {
    await fetch(`/api/media?name=${encodeURIComponent(name)}`, { method: 'DELETE' });
    await loadMediaAssets();
  };

  const sectionTitle: Record<Section, string> = {
    dashboard: 'Dashboard',
    'all-blogs': 'All Blogs',
    'new-blog': 'New Blog (AI)',
    media: 'Media Library',
    settings: 'Settings & Profile',
    'all-apps': 'App Manager',
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand */}
          <div className="px-4 py-4 border-b border-slate-100 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm">
              EZ
            </div>
            <div>
              <div className="font-bold text-sm leading-tight">EazeGames</div>
              <div className="text-[10px] font-semibold text-slate-400 tracking-wider">
                BLOG & APP CMS
              </div>
            </div>
          </div>

          {/* Management */}
          <div className="p-3 space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Management
            </div>
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'all-blogs', label: 'All Blogs', icon: FileText },
              { id: 'new-blog', label: 'New Blog (AI)', icon: Sparkles, badge: 'AI' },
              { id: 'media', label: 'Media Library', icon: ImageIcon },
              { id: 'settings', label: 'Settings & Profile', icon: Settings },
              { id: 'all-apps', label: 'All Apps', icon: Smartphone },
            ].map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id as Section)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="text-[10px] font-bold bg-indigo-950 text-white px-1.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="px-3 pt-4 pb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Live Portal
            </div>
            <Link
              href="/blog"
              target="_blank"
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <span className="flex items-center gap-2.5">
                <Globe className="w-4 h-4" /> Public Blog
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              href="/"
              target="_blank"
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <span className="flex items-center gap-2.5">
                <ExternalLink className="w-4 h-4" /> View Website
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom User */}
        <div className="p-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
              S
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">Site Administrator</div>
              <div className="text-[10px] text-slate-400 truncate">{adminEmail}</div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign Out"
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between gap-4">
          <div className="text-sm font-medium text-slate-500">
            Admin <span className="mx-1">&gt;</span>{' '}
            <span className="text-slate-900 font-semibold">{sectionTitle[section]}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="bg-slate-100 border border-slate-200 rounded-full pl-9 pr-4 py-1.5 text-xs w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {section === 'all-apps' ? (
              <button
                onClick={() => setShowAddApp(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add App
              </button>
            ) : (
              <button
                onClick={() => setSection('new-blog')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> New Blog (AI)
              </button>
            )}
          </div>
        </header>

        {/* Body */}
        <main className="p-6 space-y-6 flex-1 overflow-y-auto">
          {blogTableMissing && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3.5">
              <strong>Supabase table missing:</strong> Run <code>supabase/schema.sql</code> in your Supabase SQL Editor to create <code>public.blog_posts</code>.
            </div>
          )}

          {/* DASHBOARD */}
          {section === 'dashboard' && (
            <div className="space-y-6">
              {/* Welcome Banner */}
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold">Welcome back, Site Administrator</h1>
                  <p className="text-xs text-indigo-100 mt-1">
                    Manage EazeGames blogs, AI content generation, media assets, apps, and referral links.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSection('new-blog')}
                    className="bg-white text-indigo-700 font-semibold text-xs px-4 py-2 rounded-full flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Generate AI Blog
                  </button>
                  <button
                    onClick={() => setSection('all-apps')}
                    className="bg-indigo-500/40 hover:bg-indigo-500/60 text-white font-semibold text-xs px-4 py-2 rounded-full flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Manage Apps
                  </button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'TOTAL BLOGS', value: blogPosts.length, icon: FileText, color: 'text-indigo-600 bg-indigo-50' },
                  { label: 'TOTAL APPS', value: games.length, icon: Smartphone, color: 'text-emerald-600 bg-emerald-50' },
                  { label: 'ACTIVE APPS', value: activeAppsCount, icon: CheckCircle2, color: 'text-amber-600 bg-amber-50' },
                  { label: 'MEDIA ASSETS', value: mediaAssets.length, icon: ImageIcon, color: 'text-rose-600 bg-rose-50' },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${kpi.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{kpi.value}</div>
                        <div className="text-[11px] font-semibold text-slate-400">{kpi.label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Blog Posts */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-sm">Recent Blog Posts</h2>
                    <button onClick={() => setSection('all-blogs')} className="text-xs text-indigo-600 font-semibold">
                      View all
                    </button>
                  </div>
                  {blogPosts.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4">No blog posts yet. Generate one with AI!</p>
                  ) : (
                    blogPosts.slice(0, 5).map((p) => (
                      <div key={p.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                        <div className="min-w-0">
                          <div className="font-medium truncate">{p.title}</div>
                          <div className="text-[11px] text-slate-400">{new Date(p.created_at).toLocaleDateString()}</div>
                        </div>
                        <span className="bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-full text-[10px] shrink-0 ml-2">
                          {p.tag}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Quick Actions & Links Summary */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-sm">Quick Actions & Portal</h2>
                    <button onClick={() => setSection('settings')} className="text-xs text-indigo-600 font-semibold">
                      Settings
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setSection('new-blog')}
                      className="p-3 rounded-xl border border-slate-200 hover:border-indigo-300 text-left space-y-1"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <div className="text-xs font-semibold">Generate AI Blog</div>
                    </button>
                    <button
                      onClick={() => setSection('all-apps')}
                      className="p-3 rounded-xl border border-slate-200 hover:border-indigo-300 text-left space-y-1"
                    >
                      <Smartphone className="w-4 h-4 text-emerald-600" />
                      <div className="text-xs font-semibold">Manage Apps ({games.length})</div>
                    </button>
                    <button
                      onClick={() => setSection('settings')}
                      className="p-3 rounded-xl border border-slate-200 hover:border-indigo-300 text-left space-y-1"
                    >
                      <Link2 className="w-4 h-4 text-amber-600" />
                      <div className="text-xs font-semibold">
                        Referrals ({settings?.referralCodes?.length ?? 0}) & Links
                      </div>
                    </button>
                    <button
                      onClick={() => setSection('media')}
                      className="p-3 rounded-xl border border-slate-200 hover:border-indigo-300 text-left space-y-1"
                    >
                      <ImageIcon className="w-4 h-4 text-rose-600" />
                      <div className="text-xs font-semibold">Media Library ({mediaAssets.length})</div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ALL BLOGS */}
          {section === 'all-blogs' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">All Blogs ({filteredBlogs.length})</h2>
                <button
                  onClick={() => setSection('new-blog')}
                  className="bg-indigo-600 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full"
                >
                  + New Blog (AI)
                </button>
              </div>
              {filteredBlogs.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  No blog posts found. Create one using New Blog (AI).
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredBlogs.map((post) => (
                    <div key={post.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {post.cover_image && (
                          <img src={post.cover_image} alt={post.title} className="w-14 h-10 object-cover rounded-lg" />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">{post.title}</div>
                          <div className="text-xs text-slate-400">
                            {post.tag} • {new Date(post.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteBlog(post.id)}
                        className="text-rose-500 hover:text-rose-700 p-2"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* NEW BLOG (AI) */}
          {section === 'new-blog' && (
            <div className="grid lg:grid-cols-2 gap-6">
              <form
                onSubmit={handleGenerateAiBlog}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <h2 className="font-bold text-base">AI Blog Generator (Groq + Unsplash)</h2>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Blog Topic</label>
                  <input
                    required
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g. Top 5 Solitaire Blitz Tips to Win Cash Tournaments"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[
                      'Top 5 Solitaire Blitz Tips to Win Cash Tournaments',
                      'Skill Rummy Strategy: Mastering Tile Restructures',
                      '8 Ball Pool: Cue Control & Spin Fundamentals',
                      'How to Earn Real Money Playing Skill Games Online',
                      'One Tap Reaction Speed & Bullseye Precision Guide',
                    ].map((topicOpt) => (
                      <button
                        key={topicOpt}
                        type="button"
                        onClick={() => setAiTopic(topicOpt)}
                        className="text-[11px] bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 px-2.5 py-1 rounded-full border border-slate-200 transition"
                      >
                        {topicOpt}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Category Tag</label>
                    <select
                      value={aiTag}
                      onChange={(e) => setAiTag(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="Guide">Guide</option>
                      <option value="Strategy">Strategy</option>
                      <option value="Platform">Platform</option>
                      <option value="Tips">Tips</option>
                      <option value="News">News</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Tone</label>
                    <select
                      value={aiTone}
                      onChange={(e) => setAiTone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="engaging and informative">Engaging & Informative</option>
                      <option value="professional and analytical">Professional</option>
                      <option value="casual and fun">Casual & Fun</option>
                    </select>
                  </div>
                </div>
                {aiError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl p-2.5">
                    {aiError}
                  </div>
                )}
                {publishMessage && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl p-2.5">
                    {publishMessage}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={aiGenerating}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-full flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {aiGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Generating with Groq & Unsplash...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Generate Blog Draft
                    </>
                  )}
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <h2 className="font-bold text-base">Draft Preview & Publish</h2>
                {draftCoverImage && (
                  <img
                    src={draftCoverImage}
                    alt={draftCoverAlt || draftTitle}
                    className="w-full h-40 object-cover rounded-xl border border-slate-200"
                  />
                )}
                {draftCoverImages.length > 0 && (
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                      Choose Cover Image ({draftCoverImages.length} Unsplash options)
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {draftCoverImages.map((img, idx) => (
                        <button
                          key={`${img.url}-${idx}`}
                          type="button"
                          onClick={() => {
                            setDraftCoverImage(img.url);
                            setDraftCoverAlt(img.alt);
                          }}
                          className={`rounded-lg overflow-hidden border-2 transition ${
                            draftCoverImage === img.url ? 'border-indigo-600' : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img src={img.url} alt={img.alt} className="w-full h-12 object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Title</label>
                  <input
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="Generated title..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Excerpt</label>
                  <input
                    value={draftExcerpt}
                    onChange={(e) => setDraftExcerpt(e.target.value)}
                    placeholder="Short summary..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Content</label>
                  <textarea
                    rows={6}
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    placeholder="Generated article content..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={handlePublishBlog}
                  disabled={publishing || !draftTitle.trim() || !draftContent.trim()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-5 py-2.5 rounded-full disabled:opacity-50"
                >
                  {publishing ? 'Publishing...' : 'Publish to Supabase Blog'}
                </button>
              </div>
            </div>
          )}

          {/* MEDIA LIBRARY */}
          {section === 'media' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold">Media Library & Unsplash</h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload JPG/PNG/WEBP images with preview, or import Unsplash photos permanently into Supabase Storage.
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Upload from Device */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <Upload className="w-4 h-4 text-indigo-600" />
                    <span>Upload from Device</span>
                  </div>
                  <label className="block border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-8 text-center cursor-pointer transition">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setUploadFile(f);
                        setUploadPreview(f ? URL.createObjectURL(f) : '');
                      }}
                    />
                    <ImageIcon className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
                    <div className="text-xs font-semibold text-slate-700">
                      {uploadFile ? uploadFile.name : 'Select JPG, JPEG, PNG, or WEBP'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">Max 10MB • Preview before upload</div>
                  </label>
                  {uploadPreview && (
                    <div className="space-y-3">
                      <img src={uploadPreview} alt="Preview" className="w-full h-40 object-cover rounded-xl border border-slate-200" />
                      <button
                        type="button"
                        onClick={handleUploadMedia}
                        disabled={uploadingMedia}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 py-2 rounded-full disabled:opacity-60"
                      >
                        {uploadingMedia ? 'Uploading...' : 'Upload to Supabase Storage'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Search Unsplash & Save Permanently */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>Search Unsplash & Save Permanently</span>
                  </div>
                  <form onSubmit={handleSearchUnsplash} className="flex gap-2">
                    <input
                      value={unsplashQuery}
                      onChange={(e) => setUnsplashQuery(e.target.value)}
                      placeholder="playing cards strategy"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={searchingUnsplash}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl disabled:opacity-60"
                    >
                      {searchingUnsplash ? 'Searching...' : 'Search'}
                    </button>
                  </form>
                  {unsplashResults.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pt-1">
                      {unsplashResults.map((p) => (
                        <div key={p.id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex flex-col">
                          <img src={p.thumb} alt={p.alt} className="w-full h-20 object-cover" />
                          <button
                            type="button"
                            onClick={() => handleSaveUnsplash(p)}
                            disabled={savingUnsplashId === p.id}
                            className="text-[11px] font-semibold bg-white hover:bg-indigo-50 text-indigo-600 py-1.5 border-t border-slate-200"
                          >
                            {savingUnsplashId === p.id ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Stored Media Assets */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-bold text-base">Stored Media Assets ({filteredMediaAssets.length})</h2>
                  <div className="flex items-center gap-2">
                    <input
                      value={mediaFilter}
                      onChange={(e) => setMediaFilter(e.target.value)}
                      placeholder="Filter media..."
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
                {filteredMediaAssets.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    No stored media assets yet. Upload an image or save one from Unsplash above.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredMediaAssets.map((asset) => (
                      <div key={asset.name} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                        <img src={asset.url} alt={asset.name} className="w-full h-32 object-cover" />
                        <div className="p-2.5 flex items-center justify-between gap-2 bg-white">
                          <span className="text-[11px] font-medium truncate">{asset.name}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => navigator.clipboard.writeText(asset.url)}
                              title="Copy URL"
                              className="p-1 text-slate-500 hover:text-indigo-600"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMedia(asset.name)}
                              title="Delete"
                              className="p-1 text-slate-500 hover:text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ALL APPS */}
          {section === 'all-apps' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'TOTAL APPS', value: games.length, icon: Smartphone, color: 'text-indigo-600 bg-indigo-50' },
                  { label: 'ACTIVE APPS', value: activeAppsCount, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
                  { label: 'FEATURED', value: Math.min(games.length, 4), icon: Star, color: 'text-amber-600 bg-amber-50' },
                  { label: 'INACTIVE', value: inactiveAppsCount, icon: PauseCircle, color: 'text-rose-600 bg-rose-50' },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${kpi.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{kpi.value}</div>
                        <div className="text-[11px] font-semibold text-slate-400">{kpi.label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <select
                    value={appStatusFilter}
                    onChange={(e) => setAppStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <select
                    value={appCategoryFilter}
                    onChange={(e) => setAppCategoryFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-xs text-slate-400">
                  {filteredApps.length} of {games.length} apps shown
                </span>
              </div>

              {filteredApps.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-16 text-center space-y-1">
                  <div className="font-semibold text-sm text-slate-700">No apps found</div>
                  <div className="text-xs text-slate-400">Add your first app to get started</div>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredApps.map((g) => (
                    <div key={g.slug} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-sm truncate">{g.name}</div>
                        <div className="text-xs text-slate-400 truncate">
                          {g.category} • /{g.slug}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => postAdmin({ action: 'toggleGame', slug: g.slug })}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                            g.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {g.enabled ? 'Active' : 'Inactive'}
                        </button>
                        <button
                          onClick={() => setEditingApp(g)}
                          title="Edit App"
                          className="p-1.5 text-slate-400 hover:text-indigo-600"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => postAdmin({ action: 'deleteGame', slug: g.slug })}
                          title="Delete App"
                          className="p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {showAddApp && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
                  <form
                    onSubmit={handleAddApp}
                    className="bg-white rounded-2xl p-5 w-full max-w-sm space-y-3 shadow-xl"
                  >
                    <h3 className="font-bold text-base">Add New App</h3>
                    {appError && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg p-2">
                        {appError}
                      </div>
                    )}
                    <input
                      required
                      value={newAppName}
                      onChange={(e) => setNewAppName(e.target.value)}
                      placeholder="App Name"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                      value={newAppSlug}
                      onChange={(e) => setNewAppSlug(e.target.value)}
                      placeholder="Slug (optional)"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                      required
                      value={newAppCategory}
                      onChange={(e) => setNewAppCategory(e.target.value)}
                      placeholder="Category"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => { setShowAddApp(false); setAppError(''); }}
                        className="px-4 py-2 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-semibold"
                      >
                        Save App
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {editingApp && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
                  <form
                    onSubmit={handleEditApp}
                    className="bg-white rounded-2xl p-5 w-full max-w-sm space-y-3 shadow-xl"
                  >
                    <h3 className="font-bold text-base">Edit App</h3>
                    <input
                      required
                      value={editingApp.name}
                      onChange={(e) => setEditingApp({ ...editingApp, name: e.target.value })}
                      placeholder="App Name"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                      required
                      value={editingApp.category}
                      onChange={(e) => setEditingApp({ ...editingApp, category: e.target.value as GameConfig['category'] })}
                      placeholder="Category"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingApp(null)}
                        className="px-4 py-2 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-semibold"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* SETTINGS & PROFILE */}
          {section === 'settings' && settings && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold">Settings, Categories & Admin Security</h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage blog SEO defaults, categories, tags, admin profile, and password security.
                </p>
              </div>

              {/* Change Admin Password & Admin Profile */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h2 className="font-bold text-sm">Change Admin Password</h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      New Password (16+ chars, A-Z, a-z, 0-9)
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  {passwordMsg && <div className="text-xs text-indigo-600 font-medium">{passwordMsg}</div>}
                  <button
                    type="button"
                    onClick={async () => {
                      setPasswordMsg('');
                      if (!newPassword || newPassword !== confirmPassword) {
                        setPasswordMsg('Passwords do not match.');
                        return;
                      }
                      const { error } = await supabase.auth.updateUser({ password: newPassword });
                      if (error) {
                        setPasswordMsg(error.message);
                      } else {
                        setPasswordMsg('Password updated successfully!');
                        setCurrentPassword('');
                        setNewPassword('');
                        setConfirmPassword('');
                      }
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl"
                  >
                    Update Password
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h2 className="font-bold text-sm">Admin Profile</h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Admin ID</label>
                    <input
                      readOnly
                      value="siteadmin"
                      className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Display Name</label>
                    <input
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Admin Email</label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  {profileMsg && <div className="text-xs text-emerald-600 font-medium">{profileMsg}</div>}
                  <button
                    type="button"
                    onClick={async () => {
                      setProfileMsg('');
                      const payload: { data: { username: string }; email?: string } = {
                        data: { username: displayName },
                      };
                      if (editEmail.trim() && editEmail.trim() !== adminEmail) {
                        payload.email = editEmail.trim();
                      }
                      const { error } = await supabase.auth.updateUser(payload);
                      setProfileMsg(error ? error.message : 'Profile & email updated!');
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-5 py-2.5 rounded-xl"
                  >
                    Save Profile
                  </button>
                </div>
              </div>

              {/* Blog & SEO Settings */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 font-bold text-base">
                  <Globe className="w-4 h-4 text-indigo-600" />
                  <span>Blog & SEO Settings</span>
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Site Name</label>
                    <input
                      value={settings.siteName || 'EazeGames'}
                      onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Default Author</label>
                    <input
                      value={settings.defaultAuthor || 'EazeGames Editorial Desk'}
                      onChange={(e) => setSettings({ ...settings, defaultAuthor: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Posts Per Page</label>
                    <input
                      type="number"
                      value={settings.postsPerPage ?? 9}
                      onChange={(e) => setSettings({ ...settings, postsPerPage: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Default Blog Meta Description</label>
                  <textarea
                    rows={2}
                    value={settings.blogMetaDescription || 'Read verified EazeGames game guides, skill strategies, and responsible gaming resources.'}
                    onChange={(e) => setSettings({ ...settings, blogMetaDescription: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Responsible Gaming Notice (18+)</label>
                  <textarea
                    rows={2}
                    value={settings.responsibleGamingNotice || '18+ Only. Real-money skill games involve financial risk. Play responsibly and within your personal limits.'}
                    onChange={(e) => setSettings({ ...settings, responsibleGamingNotice: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-5 text-xs font-medium text-slate-700">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.enableToc ?? true}
                      onChange={(e) => setSettings({ ...settings, enableToc: e.target.checked })}
                      className="rounded text-indigo-600"
                    />
                    Enable Table of Contents
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.enableFaqJsonLd ?? true}
                      onChange={(e) => setSettings({ ...settings, enableFaqJsonLd: e.target.checked })}
                      className="rounded text-indigo-600"
                    />
                    Enable FAQ JSON-LD
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.allowBlogIndexing ?? true}
                      onChange={(e) => setSettings({ ...settings, allowBlogIndexing: e.target.checked })}
                      className="rounded text-indigo-600"
                    />
                    Allow Search Indexing on /blog
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => postAdmin({ action: 'updateSettings', settings })}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl"
                >
                  Save Blog Settings
                </button>
              </div>

              {/* Categories & Tags */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Categories */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <h3 className="font-bold text-sm">Categories ({(settings.blogCategories || []).length})</h3>
                  <div className="flex gap-2">
                    <input
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="New category name"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newCatName.trim()) return;
                        const slug = newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
                        const updated = {
                          ...settings,
                          blogCategories: [
                            ...(settings.blogCategories || []),
                            { name: newCatName.trim(), slug, description: newCatDesc.trim() },
                          ],
                        };
                        setSettings(updated);
                        postAdmin({ action: 'updateSettings', settings: updated });
                        setNewCatName('');
                        setNewCatDesc('');
                      }}
                      className="bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-xl shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                  <input
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Category description (optional)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <div className="space-y-2 pt-1">
                    {(settings.blogCategories || []).map((c, idx) => (
                      <div key={`${c.slug}-${idx}`} className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs">
                        <div>
                          <div className="font-semibold">{c.name}</div>
                          <div className="text-[11px] text-slate-400">/blog/category/{c.slug}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = {
                              ...settings,
                              blogCategories: (settings.blogCategories || []).filter((_, i) => i !== idx),
                            };
                            setSettings(updated);
                            postAdmin({ action: 'updateSettings', settings: updated });
                          }}
                          className="text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <h3 className="font-bold text-sm">Tags ({(settings.blogTags || []).length})</h3>
                  <div className="flex gap-2">
                    <input
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      placeholder="New tag name"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newTagName.trim()) return;
                        const updated = {
                          ...settings,
                          blogTags: [...(settings.blogTags || []), newTagName.trim()],
                        };
                        setSettings(updated);
                        postAdmin({ action: 'updateSettings', settings: updated });
                        setNewTagName('');
                      }}
                      className="bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-xl shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(settings.blogTags || []).map((t, idx) => (
                      <span
                        key={`${t}-${idx}`}
                        className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs font-medium px-2.5 py-1 rounded-full"
                      >
                        #{t}
                        <button
                          type="button"
                          onClick={() => {
                            const updated = {
                              ...settings,
                              blogTags: (settings.blogTags || []).filter((_, i) => i !== idx),
                            };
                            setSettings(updated);
                            postAdmin({ action: 'updateSettings', settings: updated });
                          }}
                          className="text-rose-500 hover:text-rose-700 font-bold"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 max-w-2xl">
                <h2 className="font-bold text-base">Social & Community Links</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">WhatsApp Link</label>
                    <input
                      value={settings.whatsappLink || ''}
                      onChange={(e) => setSettings({ ...settings, whatsappLink: e.target.value })}
                      placeholder="https://wa.me/..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Telegram Link</label>
                    <input
                      value={settings.telegramLink || ''}
                      onChange={(e) => setSettings({ ...settings, telegramLink: e.target.value })}
                      placeholder="https://t.me/..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => postAdmin({ action: 'updateSettings', settings })}
                  className="bg-indigo-600 text-white font-semibold text-xs px-5 py-2 rounded-full"
                >
                  Save Social Links
                </button>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Referral Codes */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <h3 className="font-bold text-sm">Referral Codes</h3>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={newRefCode}
                      onChange={(e) => setNewRefCode(e.target.value.toUpperCase())}
                      placeholder="CODE2027"
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                    />
                    <input
                      value={newRefLabel}
                      onChange={(e) => setNewRefLabel(e.target.value)}
                      placeholder="Label"
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={newRefBonus}
                      onChange={(e) => setNewRefBonus(e.target.value)}
                      placeholder="Bonus €"
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newRefCode.trim()) return;
                      const updated = {
                        ...settings,
                        referralCodes: [
                          ...(settings.referralCodes || []),
                          {
                            code: newRefCode.trim(),
                            label: newRefLabel.trim() || 'Promo',
                            bonusEur: Number(newRefBonus) || 0,
                          },
                        ],
                      };
                      setSettings(updated);
                      postAdmin({ action: 'updateSettings', settings: updated });
                      setNewRefCode('');
                      setNewRefLabel('');
                    }}
                    className="bg-emerald-600 text-white font-semibold text-xs px-4 py-2 rounded-full inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Referral Code
                  </button>
                  <div className="space-y-2 pt-2">
                    {(settings.referralCodes || []).map((r, idx) => (
                      <div key={`${r.code}-${idx}`} className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs">
                        <span>
                          <strong className="text-indigo-600">{r.code}</strong> ({r.label} • €{r.bonusEur})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = {
                              ...settings,
                              referralCodes: (settings.referralCodes || []).filter((_, i) => i !== idx),
                            };
                            setSettings(updated);
                            postAdmin({ action: 'updateSettings', settings: updated });
                          }}
                          className="text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custom Links */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <h3 className="font-bold text-sm">Custom Links</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={newLinkLabel}
                      onChange={(e) => setNewLinkLabel(e.target.value)}
                      placeholder="Link Label"
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                    />
                    <input
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      placeholder="https://..."
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newLinkLabel.trim() || !newLinkUrl.trim()) return;
                      const updated = {
                        ...settings,
                        customLinks: [
                          ...(settings.customLinks || []),
                          { label: newLinkLabel.trim(), url: newLinkUrl.trim() },
                        ],
                      };
                      setSettings(updated);
                      postAdmin({ action: 'updateSettings', settings: updated });
                      setNewLinkLabel('');
                      setNewLinkUrl('');
                    }}
                    className="bg-emerald-600 text-white font-semibold text-xs px-4 py-2 rounded-full inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Link
                  </button>
                  <div className="space-y-2 pt-2">
                    {(settings.customLinks || []).map((l, idx) => (
                      <div key={`${l.url}-${idx}`} className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs">
                        <span className="truncate">
                          <strong>{l.label}</strong> — {l.url}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = {
                              ...settings,
                              customLinks: (settings.customLinks || []).filter((_, i) => i !== idx),
                            };
                            setSettings(updated);
                            postAdmin({ action: 'updateSettings', settings: updated });
                          }}
                          className="text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
