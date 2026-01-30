'use client';

import { usePathname, useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from '@/lib/motion';
import { cn } from '@/lib/utils';

const LANGUAGES = [
    {
        code: 'vi',
        name: 'Tiếng Việt',
        nameShort: 'VI',
        flag: '🇻🇳',
        gradient: 'from-red-500/20 to-yellow-500/20'
    },
    {
        code: 'en',
        name: 'English',
        nameShort: 'EN',
        flag: '🇺🇸',
        gradient: 'from-blue-500/20 to-red-500/20'
    }
];

export function LanguageSwitcher() {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const [isOpen, setIsOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    // Get current locale from params or default to 'vi'
    const currentLocale = (params?.locale as string) || 'vi';
    const currentLanguage = LANGUAGES.find(lang => lang.code === currentLocale)!;

    const switchLanguage = (newLocale: string) => {
        setIsOpen(false);

        // Use next-intl's router.replace with current pathname and params
        // @ts-ignore - next-intl types don't expose locale parameter properly
        router.replace(
            // @ts-ignore
            { pathname, params },
            { locale: newLocale }
        );
    };

    return (
        <div className="relative">
            {/* Trigger Button */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                onHoverStart={() => setIsHovered(true)}
                onHoverEnd={() => setIsHovered(false)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                    "relative flex items-center gap-2 px-4 py-2.5 rounded-xl",
                    "border transition-all duration-300 overflow-hidden group",
                    isOpen || isHovered
                        ? "border-lime-400/40 bg-lime-400/5"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                )}
                aria-label="Select language"
            >
                {/* Background Glow on Hover */}
                <div className={cn(
                    "absolute inset-0 bg-gradient-to-r from-lime-400/10 to-cyan-400/10 opacity-0 transition-opacity duration-300",
                    (isOpen || isHovered) && "opacity-100"
                )} />

                {/* Globe Icon with Spin Animation */}
                {/* <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <Globe className={cn(
                        "w-4 h-4 transition-colors duration-300",
                        isOpen || isHovered ? "text-lime-400" : "text-muted"
                    )} />
                </motion.div> */}

                {/* Flag & Language Name */}
                <div className="relative flex items-center gap-2">
                    <span className="text-xl">{currentLanguage.flag}</span>
                    <span className="hidden sm:inline text-sm font-medium">
                        {currentLanguage.nameShort}
                    </span>
                </div>

                {/* Chevron */}
                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <ChevronDown className="w-3.5 h-3.5 text-muted" />
                </motion.div>
            </motion.button>

            {/* Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 z-40"
                            onClick={() => setIsOpen(false)}
                        />

                        {/* Dropdown Panel */}
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className={cn(
                                "absolute right-0 top-full mt-3 z-50",
                                "min-w-[220px] p-2 rounded-2xl",
                                "bg-black/95 backdrop-blur-2xl",
                                "border border-white/10",
                                "shadow-2xl shadow-lime-400/5"
                            )}
                        >
                            {/* Dropdown Header */}
                            <div className="px-3 py-2 mb-1">
                                <p className="text-xs font-semibold text-muted uppercase tracking-wider">
                                    Select Language
                                </p>
                            </div>

                            {/* Language Options */}
                            <div className="space-y-1">
                                {LANGUAGES.map((language) => {
                                    const isActive = currentLocale === language.code;

                                    return (
                                        <motion.button
                                            key={language.code}
                                            onClick={() => switchLanguage(language.code)}
                                            whileHover={{ x: 4 }}
                                            whileTap={{ scale: 0.98 }}
                                            className={cn(
                                                "w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl",
                                                "transition-all duration-200 group relative overflow-hidden",
                                                isActive
                                                    ? "bg-gradient-to-r from-lime-400/10 to-lime-400/5 border border-lime-400/20"
                                                    : "hover:bg-white/5 border border-transparent"
                                            )}
                                        >
                                            {/* Gradient Background */}
                                            {isActive && (
                                                <div className={cn(
                                                    "absolute inset-0 bg-gradient-to-r opacity-10",
                                                    language.gradient
                                                )} />
                                            )}

                                            {/* Language Info */}
                                            <div className="flex items-center gap-3 relative">
                                                <span className="text-2xl">{language.flag}</span>
                                                <div className="flex flex-col items-start">
                                                    <span className={cn(
                                                        "text-sm font-semibold transition-colors",
                                                        isActive ? "text-lime-400" : "text-foreground group-hover:text-lime-400"
                                                    )}>
                                                        {language.name}
                                                    </span>
                                                    <span className="text-xs text-muted">
                                                        {language.nameShort}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Check Icon for Active Language */}
                                            {isActive && (
                                                <motion.div
                                                    initial={{ scale: 0, rotate: -180 }}
                                                    animate={{ scale: 1, rotate: 0 }}
                                                    transition={{ type: "spring", bounce: 0.5 }}
                                                    className="relative"
                                                >
                                                    <div className="w-6 h-6 rounded-full bg-lime-400/20 flex items-center justify-center">
                                                        <Check className="w-3.5 h-3.5 text-lime-400" strokeWidth={3} />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {/* Footer Hint */}
                            <div className="mt-2 pt-2 border-t border-white/5">
                                <p className="text-xs text-muted text-center px-2">
                                    Language preference is saved automatically
                                </p>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
