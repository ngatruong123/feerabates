'use client';

import { Accordion, AccordionItem } from '@/components/ui/accordion';
import { SectionTag } from '@/components/ui/section-tag';
import { Button } from '@/components/ui/button';
import { FadeIn } from '@/components/ui/animations';
import { motion } from '@/lib/motion';
import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

// FAQ_DATA is dynamically created inside FaqSection component from translations

export function FaqSection() {
    const t = useTranslations('landing.faq');

    // Load FAQ items from translations
    const faqItems = t.raw('items') as Array<{ question: string; answer: string }>;

    const FAQ_DATA: AccordionItem[] = faqItems.map((item, index) => ({
        value: `faq-${index + 1}`,
        trigger: item.question,
        content: item.answer
    }));

    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-transparent via-purple-400/5 to-transparent py-24">
            {/* Background Decorative Text */}
            <motion.div
                className="absolute text-[160px] font-bold text-lime-400 opacity-[0.03] right-10 top-20 select-none pointer-events-none leading-none hidden lg:block"
                animate={{ opacity: [0.02, 0.05, 0.02] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                FAQ
            </motion.div>

            {/* Floating Gradient Orbs */}
            <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

            <div className="container mx-auto px-4 relative z-10">
                {/* Split Layout: Left 40% Info, Right 60% Accordion */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 max-w-7xl mx-auto">
                    {/* Left Column - Sticky Info */}
                    <FadeIn className="lg:col-span-2 lg:sticky lg:top-24 lg:self-start">
                        <SectionTag variant="lime" className="mb-6">
                            FAQ
                        </SectionTag>

                        <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-foreground leading-tight">
                            {t('title')}
                        </h2>

                        <p className="text-lg text-muted leading-relaxed mb-8">
                            {t('subtitle')}
                        </p>

                        {/* Contact Button with Icon */}
                        <div className="relative inline-block group">
                            <motion.div
                                className="absolute -inset-2 bg-gradient-to-r from-cyan-400/20 to-lime-400/20 rounded-xl blur-lg opacity-0 group-hover:opacity-100 pointer-events-none"
                                animate={{
                                    opacity: [0.3, 0.5, 0.3]
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                            />
                            <Button
                                size="lg"
                                href="/contact"
                                className="btn-neon-gradient"
                            >
                                <MessageCircle className="w-5 h-5 mr-2" />
                                {t('contactSupport')}
                            </Button>
                        </div>
                    </FadeIn>

                    {/* Right Column - Accordion */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="lg:col-span-3"
                    >
                        <Accordion items={FAQ_DATA.map(item => ({
                            ...item,
                            trigger: <span className="text-base">{item.trigger}</span>
                        }))} />
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
