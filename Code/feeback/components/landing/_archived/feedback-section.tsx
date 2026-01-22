'use client';

import { FadeIn } from '@/components/ui/animations';
import { SectionTag } from '@/components/ui/section-tag';
import { TestimonialCard } from '@/components/ui/testimonial-card';
import { motion } from '@/lib/motion';

const TESTIMONIALS = [
    {
        name: 'Alex Chen',
        role: 'Day Trader',
        avatar: '👨‍💼',
        content: 'FeeBack saved me over $3,000 in trading fees last month. The automatic sync is a game-changer.',
        rating: 5
    },
    {
        name: 'Sarah Williams',
        role: 'Crypto Investor',
        avatar: '👩‍💻',
        content: 'Finally, a rebate platform that is actually transparent. I can see every rebate in real-time.',
        rating: 5
    },
    {
        name: 'Mike Rodriguez',
        role: 'Futures Trader',
        avatar: '👨‍🚀',
        content: 'The analytics dashboard helped me optimize my trading strategy. Rebates are just a bonus!',
        rating: 5
    }
];

export function FeedbackSection() {
    return (
        <section className="relative py-28 overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-lime-400/5 to-transparent" />
            <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />

            <div className="container mx-auto px-4 relative z-10">
                <FadeIn className="text-center mb-16">
                    <SectionTag variant="lime" className="mb-6">
                        TESTIMONIALS
                    </SectionTag>
                    <h2 className="text-5xl sm:text-6xl font-bold mb-6 tracking-tight">
                        Trusted by <span className="text-gradient">Thousands</span>
                    </h2>
                    <p className="text-xl sm:text-2xl text-muted max-w-3xl mx-auto leading-relaxed">
                        See what traders are saying about FeeBack
                    </p>
                </FadeIn>

                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {TESTIMONIALS.map((testimonial, index) => (
                        <motion.div
                            key={testimonial.name}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.15 }}
                        >
                            <TestimonialCard {...testimonial} />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
