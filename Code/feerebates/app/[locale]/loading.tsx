export default function Loading() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-black">
            <div className="text-center space-y-4">
                {/* Logo */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center shadow-lg shadow-lime-400/50 animate-pulse">
                        <span className="text-black font-bold text-2xl">F</span>
                    </div>
                    <span className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-lime-400">
                        FeeRebates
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
