'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { BLOG_POSTS } from '@/lib/data/blog-posts';
import { BLOG_POSTS_VI } from '@/lib/data/blog-posts-vi';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

export default function BlogPage() {
    const t = useTranslations('blog');
    const params = useParams();
    const locale = params.locale as string;

    // Select posts based on locale
    const posts = locale === 'vi' ? BLOG_POSTS_VI : BLOG_POSTS;

    // Memoize category extraction
    const categories = useMemo(() =>
        Array.from(new Set(posts.map(p => p.category))),
        [posts]
    );

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent overflow-hidden">
                {/* Background Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                    <span className="text-[120px] lg:text-[200px] font-black tracking-tighter">
                        BLOG
                    </span>
                </div>

                <div className="relative container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center space-y-6">
                        <SectionTag>{t('tag')}</SectionTag>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                            {t('title')}{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                {t('titleHighlight')}
                            </span>
                        </h1>

                        <p className="text-xl sm:text-2xl text-muted leading-relaxed">
                            {t('subtitle')}
                        </p>
                    </div>
                </div>
            </section>

            {/* Categories Filter */}
            <section className="py-8">
                <div className="container mx-auto px-4">
                    <div className="flex flex-wrap justify-center gap-3">
                        <Badge className="bg-lime-400/20 text-lime-400 border-lime-400/30 cursor-pointer hover:bg-lime-400/30 transition-colors">
                            {t('allPosts')}
                        </Badge>
                        {categories.map(category => (
                            <Badge
                                key={category}
                                className="bg-white/5 border-white/10 cursor-pointer hover:border-lime-400/30 transition-colors"
                            >
                                {category}
                            </Badge>
                        ))}
                    </div>
                </div>
            </section>

            {/* Blog Grid */}
            <section className="py-12 pb-24">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                        {posts.map(post => (
                            <BlogCard key={post.slug} post={post} />
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}

function BlogCard({ post }: { post: typeof BLOG_POSTS[0] | typeof BLOG_POSTS_VI[0] }) {
    const t = useTranslations('blog');
    return (
        <Link href={`/blog/${post.slug}`}>
            <GlassCard className="overflow-hidden hover:border-lime-400/30 transition-all group h-full flex flex-col">
                {/* Thumbnail */}
                <div className="relative h-48 bg-gradient-to-br from-purple-500/20 to-cyan-500/20 overflow-hidden">
                    {/* Placeholder gradient - replace with real image */}
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-lime-500/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-6xl opacity-10">📊</span>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                    {/* Category Badge */}
                    <Badge className="bg-cyan-400/20 text-cyan-400 border-cyan-400/30 w-fit mb-3">
                        {post.category}
                    </Badge>

                    {/* Title */}
                    <h3 className="text-xl font-bold mb-2 group-hover:text-lime-400 transition-colors line-clamp-2">
                        {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-muted text-sm mb-4 line-clamp-3 flex-1">
                        {post.excerpt}
                    </p>

                    {/* Meta */}
                    <div className="flex items-center gap-4 text-xs text-muted pt-4 border-t border-white/10">
                        <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{post.readingTime} {t('minRead')}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 ml-auto text-lime-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>
            </GlassCard>
        </Link>
    );
}
