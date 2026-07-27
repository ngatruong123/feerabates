import { LogoIcon } from '@/components/ui/logo';

export default function Loading() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-black">
            <div className="text-center space-y-4">
                {/* Logo */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    <LogoIcon size="lg" className="animate-pulse" />
                    <span className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-lime-400">
                        Trading Heist
                    </span>
                </div>

                {/* Loading spinner */}
                <div className="flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-lime-400/30 border-t-lime-400 rounded-full animate-spin"></div>
                </div>

                <p className="text-muted text-sm animate-pulse">Loading...</p>
            </div>
        </div>
    );
}
