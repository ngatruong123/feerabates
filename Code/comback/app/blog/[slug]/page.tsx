import { notFound } from 'next/navigation';
import { BLOG_POSTS, getRelatedPosts } from '@/lib/data/blog-posts';
import { ReadingProgressBar } from '@/components/blog/reading-progress-bar';
import { TableOfContents } from '@/components/blog/table-of-contents';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { EXCHANGES } from '@/lib/data/exchanges';
import { Calendar, Clock, Share2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export async function generateStaticParams() {
    return BLOG_POSTS.map(post => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const post = BLOG_POSTS.find(p => p.slug === slug);

    if (!post) {
        return {
            title: 'Post Not Found | FeeBack Blog',
        };
    }

    return {
        title: `${post.title} | FeeBack Blog`,
        description: post.excerpt,
        openGraph: {
            title: post.title,
            description: post.excerpt,
            type: 'article',
            publishedTime: post.publishedAt,
            tags: post.tags,
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.excerpt,
        },
    };
}

export default async function BlogPostPage({ params }: PageProps) {
    const { slug } = await params;
    const post = BLOG_POSTS.find(p => p.slug === slug);

    if (!post) {
        notFound();
    }

    const relatedPosts = getRelatedPosts(post.slug);
    const topExchanges = Object.values(EXCHANGES).slice(0, 3);

    return (
        <div className="min-h-screen">
            <ReadingProgressBar />

            <div className="container mx-auto px-4 py-12">
                <div className="max-w-7xl mx-auto">
                    {/* Breadcrumb */}
                    <nav className="flex items-center gap-2 text-sm text-muted mb-8">
                        <Link href="/blog" className="hover:text-lime-400 transition-colors">
                            Blog
                        </Link>
                        <span>/</span>
                        <span className="text-foreground line-clamp-1">{post.title}</span>
                    </nav>

                    <div className="grid lg:grid-cols-[250px_1fr_300px] gap-8">
                        {/* Left Sidebar - TOC */}
                        <TableOfContents content={post.content} />

                        {/* Main Content */}
                        <article className="max-w-3xl">
                            {/* Header */}
                            <header className="mb-8">
                                <Badge className="bg-cyan-400/20 text-cyan-400 border-cyan-400/30 mb-4">
                                    {post.category}
                                </Badge>

                                <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
                                    {post.title}
                                </h1>

                                <div className="flex flex-wrap items-center gap-4 text-sm text-muted mb-6">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        <span>{new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" />
                                        <span>{post.readingTime} min read</span>
                                    </div>
                                    <button className="flex items-center gap-2 hover:text-lime-400 transition-colors ml-auto">
                                        <Share2 className="w-4 h-4" />
                                        <span>Share</span>
                                    </button>
                                </div>
                            </header>

                            {/* Content */}
                            <div className="prose prose-invert prose-lg max-w-none">
                                <GlassCard className="p-8 mb-8">
                                    {/* Render markdown as HTML (simplified - in production use MDX or markdown parser) */}
                                    <div className="space-y-6">
                                        {(() => {
                                            let headingCounter = 0;
                                            return post.content.split('\n\n').map((paragraph, i) => {
                                                if (paragraph.startsWith('# ')) {
                                                    const id = `heading-${headingCounter++}`;
                                                    return <h1 key={i} id={id} className="text-3xl font-bold mb-4">{paragraph.slice(2)}</h1>;
                                                } else if (paragraph.startsWith('## ')) {
                                                    const id = `heading-${headingCounter++}`;
                                                    return <h2 key={i} id={id} className="text-2xl font-bold mb-3 mt-8">{paragraph.slice(3)}</h2>;
                                                } else if (paragraph.startsWith('### ')) {
                                                    const id = `heading-${headingCounter++}`;
                                                    return <h3 key={i} id={id} className="text-xl font-bold mb-2 mt-6">{paragraph.slice(4)}</h3>;
                                                } else if (paragraph.match(/^\d+\./)) {
                                                    const items = paragraph.split('\n').filter(line => line.match(/^\d+\./));
                                                    return (
                                                        <ol key={i} className="list-decimal list-inside space-y-2 ml-4">
                                                            {items.map((item, j) => (
                                                                <li key={j} className="text-muted">{item.replace(/^\d+\.\s*/, '')}</li>
                                                            ))}
                                                        </ol>
                                                    );
                                                } else if (paragraph.startsWith('- ')) {
                                                    const items = paragraph.split('\n');
                                                    return (
                                                        <ul key={i} className="space-y-2">
                                                            {items.map((item, j) => (
                                                                <li key={j} className="flex gap-3">
                                                                    <div className="w-2 h-2 rounded-full bg-lime-400 shrink-0 mt-2" />
                                                                    <span className="text-muted">{item.slice(2)}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    );
                                                } else if (paragraph.trim()) {
                                                    return <p key={i} className="text-muted leading-relaxed">{paragraph}</p>;
                                                }
                                                return null;
                                            });
                                        })()}
                                    </div>
                                </GlassCard>
                            </div>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-white/10">
                                {post.tags.map(tag => (
                                    <Badge key={tag} className="bg-white/5 border-white/10">
                                        #{tag}
                                    </Badge>
                                ))}
                            </div>

                            {/* Related Posts */}
                            {relatedPosts.length > 0 && (
                                <section className="mt-12 pt-12 border-t border-white/10">
                                    <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {relatedPosts.map(related => (
                                            <Link key={related.slug} href={`/blog/${related.slug}`}>
                                                <GlassCard className="p-6 hover:border-lime-400/30 transition-all group">
                                                    <Badge className="bg-cyan-400/20 text-cyan-400 border-cyan-400/30 mb-3">
                                                        {related.category}
                                                    </Badge>
                                                    <h3 className="font-bold mb-2 group-hover:text-lime-400 transition-colors line-clamp-2">
                                                        {related.title}
                                                    </h3>
                                                    <p className="text-sm text-muted line-clamp-2 mb-3">{related.excerpt}</p>
                                                    <div className="flex items-center gap-2 text-xs text-muted">
                                                        <Clock className="w-3 h-3" />
                                                        <span>{related.readingTime} min</span>
                                                        <ArrowRight className="w-4 h-4 ml-auto text-lime-400" />
                                                    </div>
                                                </GlassCard>
                                            </Link>
                                        ))}
                                    </div>
                                </section>
                            )}
                        </article>

                        {/* Right Sidebar - Recommendations */}
                        <aside className="space-y-6 hidden lg:block">
                            {/* Top Exchanges */}
                            <GlassCard className="p-6">
                                <h3 className="font-bold mb-4">Top Exchanges</h3>
                                <div className="space-y-4">
                                    {topExchanges.map(exchange => (
                                        <Link key={exchange.slug} href={`/exchanges/${exchange.slug}`}>
                                            <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group">
                                                <ExchangeLogo slug={exchange.slug} className="w-10 h-10" />
                                                <div className="flex-1">
                                                    <div className="font-semibold text-sm group-hover:text-lime-400 transition-colors">
                                                        {exchange.name}
                                                    </div>
                                                    <div className="text-xs text-lime-400">
                                                        {(exchange.rebateRate * 100).toFixed(0)}% rebate
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </GlassCard>

                            {/* CTA */}
                            <GlassCard className="p-6 border-lime-400/20 text-center">
                                <h3 className="font-bold mb-2">Start Earning Rebates</h3>
                                <p className="text-sm text-muted mb-4">
                                    Get up to 50% cashback on trading fees
                                </p>
                                <Link href="/register">
                                    <Button className="w-full btn-neon-gradient">
                                        Sign Up Free
                                    </Button>
                                </Link>
                            </GlassCard>
                        </aside>
                    </div>
                </div>
            </div>
        </div>
    );
}
