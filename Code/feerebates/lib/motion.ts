/**
 * Optimized Framer Motion wrapper
 * Uses LazyMotion to reduce bundle size by ~30KB
 * Only loads animation features when needed
 */
import { LazyMotion, domAnimation, m } from 'framer-motion';

// Re-export for convenience
export { m as motion, LazyMotion, domAnimation };

// Export hooks and utilities
export {
    useInView,
    useAnimation,
    AnimatePresence
} from 'framer-motion';

// Export types
export type { Variants, Transition } from 'framer-motion';
