'use client';

import { useParams } from 'next/navigation';
import { useMemo } from 'react';
import { BLOG_POSTS } from '@/lib/data/blog-posts';
import { BLOG_POSTS_VI } from '@/lib/data/blog-posts-vi';
import { Link } from '@/i18n/routing';
import { ArrowLeft, Calendar, Clock, Share2, User, ArrowRight, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';

// Custom components for ReactMarkdown
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const MarkdownComponents: any = {
    h1: ({ children }: { children: React.ReactNode }) => (
        <h1 className="text-3xl sm:text-4xl font-bold text-white mt-10 mb-6 leading-tight tracking-tight">
            {children}
        </h1>
    ),
    h2: ({ children }: { children: React.ReactNode }) => (
        <h2 className="text-2xl sm:text-3xl font-bold text-white mt-12 mb-5 pb-4 border-b border-lime-400/20 flex items-center gap-3">
            <span className="w-1 h-8 bg-gradient-to-b from-lime-400 to-cyan-400 rounded-full" />
            {children}
        </h2>
    ),
    h3: ({ children }: { children: React.ReactNode }) => (
        <h3 className="text-xl sm:text-2xl font-semibold text-lime-400 mt-10 mb-4">
            {children}
        </h3>
    ),
    h4: ({ children }: { children: React.ReactNode }) => (
        <h4 className="text-lg font-semibold text-cyan-400 mt-8 mb-3">
            {children}
        </h4>
    ),
    p: ({ children }: { children: React.ReactNode }) => (
        <p className="text-gray-300 text-lg leading-relaxed mb-6">
            {children}
        </p>
    ),
    ul: ({ children }: { children: React.ReactNode }) => (
        <ul className="my-6 space-y-3 pl-2">
            {children}
        </ul>
    ),
    ol: ({ children }: { children: React.ReactNode }) => (
        <ol className="my-6 space-y-3 pl-2 list-decimal list-inside marker:text-lime-400 marker:font-semibold">
            {children}
        </ol>
    ),
    li: ({ children }: { children: React.ReactNode }) => (
        <li className="text-gray-300 text-lg leading-relaxed flex items-start gap-3">
            <span className="w-2 h-2 rounded-full bg-lime-400 mt-3 flex-shrink-0" />
            <span>{children}</span>
        </li>
    ),
    blockquote: ({ children }: { children: React.ReactNode }) => (
        <blockquote className="my-8 pl-6 py-4 border-l-4 border-lime-400 bg-gradient-to-r from-lime-400/10 to-transparent rounded-r-xl">
            <div className="text-lg text-gray-200 italic">
                {children}
            </div>
        </blockquote>
    ),
    strong: ({ children }: { children: React.ReactNode }) => (
        <strong className="font-semibold text-white">{children}</strong>
    ),
    em: ({ children }: { children: React.ReactNode }) => (
        <em className="italic text-cyan-300">{children}</em>
    ),
    a: ({ href, children }: { href?: string; children: React.ReactNode }) => (
        <a
            href={href}
            className="text-cyan-400 hover:text-lime-400 underline underline-offset-4 decoration-cyan-400/30 hover:decoration-lime-400 transition-colors font-medium"
            target="_blank"
            rel="noopener noreferrer"
        >
            {children}
        </a>
    ),
    code: ({ children, className }: { children: React.ReactNode; className?: string }) => {
        // Check if it's an inline code or code block
        const isCodeBlock = className?.includes('language-');
        if (isCodeBlock) {
            return (
                <code className={`${className} block`}>
                    {children}
                </code>
            );
        }
        return (
            <code className="px-2 py-1 text-cyan-400 bg-black/50 rounded-md text-base font-mono border border-white/10">
                {children}
            </code>
        );
    },
    pre: ({ children }: { children: React.ReactNode }) => (
        <pre className="my-8 p-6 bg-black/60 border border-white/10 rounded-2xl overflow-x-auto text-sm">
            {children}
        </pre>
    ),
    hr: () => (
        <hr className="my-12 border-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    ),
    table: ({ children }: { children: React.ReactNode }) => (
        <div className="my-8 overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left">
                {children}
            </table>
        </div>
    ),
    thead: ({ children }: { children: React.ReactNode }) => (
        <thead className="bg-white/5 border-b border-white/10">
            {children}
        </thead>
    ),
    th: ({ children }: { children: React.ReactNode }) => (
        <th className="px-6 py-4 text-lime-400 font-semibold text-sm uppercase tracking-wider">
            {children}
        </th>
    ),
    td: ({ children }: { children: React.ReactNode }) => (
        <td className="px-6 py-4 text-gray-300 border-b border-white/5">
            {children}
        </td>
    ),
};

export default function BlogPostPage() {
    const params = useParams();
    const slug = params.slug as string;
    const locale = params.locale as string;
    const t = useTranslations('blog');

    // Select posts based on locale
    const allPosts = locale === 'vi' ? BLOG_POSTS_VI : BLOG_POSTS;

    const post = useMemo(() =>
        allPosts.find(p => p.slug === slug),
        [slug, allPosts]
    );

    // Related posts (same category, excluding current)
    const relatedPosts = useMemo(() =>
        allPosts.filter(p => p.category === post?.category && p.slug !== slug).slice(0, 2),
        [post, slug, allPosts]
    );

    // Get all other posts if no related in same category
    const otherPosts = useMemo(() => {
        if (relatedPosts.length >= 2) return relatedPosts;
        return allPosts.filter(p => p.slug !== slug).slice(0, 2);
    }, [relatedPosts, slug, allPosts]);

    if (!post) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <GlassCard className="p-12 text-center max-w-md">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-500/20 to-orange-500/20 flex items-center justify-center">
                        <BookOpen className="w-10 h-10 text-red-400" />
                    </div>
                    <h1 className="text-3xl font-bold mb-3">Article Not Found</h1>
                    <p className="text-muted mb-6">The blog post you're looking for doesn't exist or has been moved.</p>
                    <Link href="/blog">
                        <Button className="gap-2">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Blog
                        </Button>
                    </Link>
                </GlassCard>
            </div>
        );
    }

    const handleShare = async () => {
        if (navigator.share) {
            await navigator.share({
                title: post.title,
                text: post.excerpt,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
        }
    };

    return (
        <div className="min-h-screen">
            {/* Hero Header */}
            <section className="relative pt-8 pb-16 overflow-hidden">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-gradient-to-b from-lime-400/5 via-cyan-400/5 to-transparent pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-radial from-lime-400/10 to-transparent blur-3xl pointer-events-none" />

                <div className="container relative mx-auto px-4">
                    {/* Navigation */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between mb-12"
                    >
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-2 text-muted hover:text-lime-400 transition-colors group"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            <span className="font-medium">{t('backToBlog') || 'All Articles'}</span>
                        </Link>

                        <button
                            onClick={handleShare}
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:border-lime-400/30 hover:bg-white/10 transition-all text-sm"
                        >
                            <Share2 className="w-4 h-4" />
                            <span>Share</span>
                        </button>
                    </motion.div>

                    {/* Article Header */}
                    <div className="max-w-3xl mx-auto text-center">
                        {/* Category */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <Badge className="bg-gradient-to-r from-lime-400/20 to-cyan-400/20 text-lime-400 border-lime-400/30 px-4 py-1.5 text-sm font-medium mb-6">
                                {post.category}
                            </Badge>
                        </motion.div>

                        {/* Title */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-6 leading-tight"
                        >
                            {post.title}
                        </motion.h1>

                        {/* Excerpt */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="text-lg sm:text-xl text-muted leading-relaxed mb-8"
                        >
                            {post.excerpt}
                        </motion.p>

                        {/* Meta Info */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted"
                        >
                            {/* Author */}
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-lime-400 to-cyan-400 flex items-center justify-center">
                                    <User className="w-5 h-5 text-black" />
                                </div>
                                <div className="text-left">
                                    <p className="font-semibold text-white">{post.author.name}</p>
                                    <p className="text-xs">Author</p>
                                </div>
                            </div>

                            <div className="w-px h-8 bg-white/10 hidden sm:block" />

                            {/* Date */}
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-lime-400" />
                                <span>{new Date(post.publishedAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                })}</span>
                            </div>

                            {/* Reading Time */}
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-cyan-400" />
                                <span>{post.readingTime} min read</span>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Article Content */}
            <section className="py-8 pb-16">
                <div className="container mx-auto px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="max-w-3xl mx-auto"
                    >
                        {/* Content Card */}
                        <GlassCard className="p-6 sm:p-10 lg:p-14">
                            <article>
                                <ReactMarkdown components={MarkdownComponents}>
                                    {post.content}
                                </ReactMarkdown>
                            </article>
                        </GlassCard>

                        {/* Tags */}
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <span className="text-sm text-muted font-medium">Tags:</span>
                            {post.tags.map(tag => (
                                <Badge
                                    key={tag}
                                    className="bg-white/5 border-white/10 hover:border-lime-400/30 transition-colors cursor-pointer"
                                >
                                    #{tag}
                                </Badge>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Related Posts */}
            {otherPosts.length > 0 && (
                <section className="py-16 bg-gradient-to-b from-transparent via-lime-400/5 to-transparent">
                    <div className="container mx-auto px-4">
                        <div className="max-w-5xl mx-auto">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-bold">
                                    {t('relatedPosts') || 'Continue Reading'}
                                </h2>
                                <Link
                                    href="/blog"
                                    className="text-sm text-lime-400 hover:text-lime-300 transition-colors flex items-center gap-1"
                                >
                                    View all
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                {otherPosts.map((relatedPost, index) => (
                                    <motion.div
                                        key={relatedPost.slug}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <Link href={`/blog/${relatedPost.slug}`}>
                                            <GlassCard className="p-6 h-full hover:border-lime-400/30 transition-all group">
                                                <div className="flex items-start gap-4">
                                                    {/* Thumbnail placeholder */}
                                                    <div className="flex-shrink-0 w-24 h-24 rounded-xl bg-gradient-to-br from-lime-400/20 to-cyan-400/20 flex items-center justify-center">
                                                        <BookOpen className="w-8 h-8 text-lime-400/50" />
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <Badge className="bg-cyan-400/20 text-cyan-400 border-cyan-400/30 text-xs mb-2">
                                                            {relatedPost.category}
                                                        </Badge>
                                                        <h3 className="font-bold mb-2 group-hover:text-lime-400 transition-colors line-clamp-2">
                                                            {relatedPost.title}
                                                        </h3>
                                                        <div className="flex items-center gap-3 text-xs text-muted">
                                                            <span>{relatedPost.readingTime} min read</span>
                                                            <span>•</span>
                                                            <span>{new Date(relatedPost.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                                        </div>
                                                    </div>

                                                    <ArrowRight className="w-5 h-5 text-muted group-hover:text-lime-400 group-hover:translate-x-1 transition-all flex-shrink-0" />
                                                </div>
                                            </GlassCard>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* CTA Section */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <GlassCard className="max-w-4xl mx-auto p-8 sm:p-12 text-center relative overflow-hidden">
                        {/* Background decoration */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-radial from-lime-400/10 to-transparent blur-3xl pointer-events-none" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-radial from-cyan-400/10 to-transparent blur-3xl pointer-events-none" />

                        <div className="relative">
                            <Badge className="bg-lime-400/20 text-lime-400 border-lime-400/30 mb-4">
                                START SAVING TODAY
                            </Badge>
                            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                                Ready to Earn Rebates on Every Trade?
                            </h2>
                            <p className="text-muted mb-8 max-w-xl mx-auto">
                                Join thousands of traders already earning up to 50% of their trading fees back.
                                Setup takes less than 2 minutes.
                            </p>
                            <div className="flex flex-wrap justify-center gap-4">
                                <Link href="/signup">
                                    <Button className="px-8">
                                        Create Free Account
                                    </Button>
                                </Link>
                                <Link href="/how-it-works">
                                    <Button variant="outline" className="px-8">
                                        Learn How It Works
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </GlassCard>
                </div>
            </section>
        </div>
    );
}
