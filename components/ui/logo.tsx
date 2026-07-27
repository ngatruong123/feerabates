import { cn } from '@/lib/utils';

interface LogoIconProps {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
}

const sizeMap = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-14 h-14 text-xl',
};

export function LogoIcon({ size = 'sm', className }: LogoIconProps) {
    return (
        <div className={cn(
            'rounded-xl bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center shadow-lg shadow-lime-400/50',
            sizeMap[size],
            className,
        )}>
            <svg viewBox="0 0 40 40" fill="none" className="w-[60%] h-[60%]">
                {/* Crosshair / Target - represents "heist" precision */}
                <circle cx="20" cy="20" r="14" stroke="black" strokeWidth="2.5" fill="none" />
                <circle cx="20" cy="20" r="6" stroke="black" strokeWidth="2" fill="none" />
                <line x1="20" y1="2" x2="20" y2="10" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="20" y1="30" x2="20" y2="38" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="2" y1="20" x2="10" y2="20" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="30" y1="20" x2="38" y2="20" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
                {/* Arrow trending up - represents "trading" */}
                <path d="M12 26L18 18L23 22L30 13" stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M25 13H30V18" stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </div>
    );
}
