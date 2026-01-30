import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Input } from '@/components/ui/input';
// Components removed during optimization:
// import { Select } from '@/components/ui/select';
// import { Tooltip, TooltipProvider } from '@/components/ui/tooltip';
import { Accordion } from '@/components/ui/accordion';
import { CheckCircle } from 'lucide-react';

export default function TestPage() {
    return (
        <div className="min-h-screen p-8 space-y-12">
            <div className="max-w-4xl mx-auto space-y-12">

                {/* Header */}
                <div className="text-center space-y-4">
                    <h1 className="text-4xl font-bold text-gradient">
                        UI Components Test
                    </h1>
                    <p className="text-muted">
                        Testing all glassmorphism components
                    </p>
                </div>

                {/* Glass Cards */}
                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Glass Cards</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        <GlassCard className="p-6">
                            <h3 className="font-bold mb-2">Default Card</h3>
                            <p className="text-sm text-muted">
                                Base glassmorphism effect
                            </p>
                        </GlassCard>
                        <GlassCard variant="highlight" className="p-6">
                            <h3 className="font-bold mb-2">Highlight Card</h3>
                            <p className="text-sm text-muted">
                                Cyan accent variant
                            </p>
                        </GlassCard>
                        <GlassCard variant="success" className="p-6">
                            <h3 className="font-bold mb-2">Success Card</h3>
                            <p className="text-sm text-muted">
                                Green accent variant
                            </p>
                        </GlassCard>
                        <GlassCard variant="warning" className="p-6">
                            <h3 className="font-bold mb-2">Warning Card</h3>
                            <p className="text-sm text-muted">
                                Orange accent variant
                            </p>
                        </GlassCard>
                    </div>
                </section>

                {/* Buttons */}
                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Buttons</h2>
                    <div className="flex flex-wrap gap-4">
                        <Button>Primary Button</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="danger">Danger</Button>
                        <Button size="sm">Small</Button>
                        <Button size="lg">Large</Button>
                    </div>
                </section>

                {/* Badges */}
                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Badges</h2>
                    <div className="flex flex-wrap gap-2">
                        <Badge>Default</Badge>
                        <Badge variant="success">Success</Badge>
                        <Badge variant="warning">Warning</Badge>
                        <Badge variant="danger">Danger</Badge>
                    </div>
                </section>

                {/* Animated Counter */}
                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Animated Counter</h2>
                    <GlassCard className="p-6 text-center">
                        <div className="text-sm text-muted mb-2">Total Rebates</div>
                        <AnimatedCounter
                            value={1234.56}
                            prefix="$"
                            className="text-4xl text-emerald-400"
                        />
                    </GlassCard>
                </section>

                {/* Form Inputs */}
                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Form Inputs</h2>
                    <div className="space-y-4 max-w-md">
                        <Input placeholder="Email address" type="email" />
                        <Input placeholder="With error" error="This field is required" />
                        {/* Select component removed during optimization */}
                        {/* <Select
                                options={[
                                    { value: 'binance', label: 'Binance' },
                                    { value: 'okx', label: 'OKX' },
                                    { value: 'bybit', label: 'Bybit' },
                                ]}
                            /> */}
                    </div>
                </section>

                {/* Tooltip - Component removed during optimization */}
                {/* <section className="space-y-4">
                        <h2 className="text-2xl font-bold">Tooltip</h2>
                        <Tooltip content="This is a helpful tooltip">
                            <Button>Hover me</Button>
                        </Tooltip>
                    </section> */}

                {/* Accordion */}
                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Accordion (FAQ)</h2>
                    <Accordion
                        items={[
                            {
                                value: 'item-1',
                                trigger: 'What is crypto rebate?',
                                content: 'A crypto rebate is a percentage of your trading fees that gets returned to you automatically after each trade.',
                            },
                            {
                                value: 'item-2',
                                trigger: 'How much can I save?',
                                content: 'You can get 40-50% of your trading fees back depending on the exchange.',
                            },
                            {
                                value: 'item-3',
                                trigger: 'Is it safe?',
                                content: 'Yes! We only use read-only API keys and never have custody of your funds.',
                            },
                        ]}
                    />
                </section>

                {/* Feature List */}
                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Feature List</h2>
                    <ul className="space-y-3">
                        {[
                            'Track rebates from 7+ exchanges',
                            'Real-time analytics dashboard',
                            'Automatic sync',
                            '100% free forever',
                        ].map((feature, i) => (
                            <li key={i} className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                                </div>
                                <span className="text-muted">{feature}</span>
                            </li>
                        ))}
                    </ul>
                </section>

            </div>
        </div>
    );
}
