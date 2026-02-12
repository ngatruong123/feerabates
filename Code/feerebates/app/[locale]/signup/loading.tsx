export default function SignupLoading() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-black">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-lime-400/5 via-black to-cyan-400/5" />

            {/* Main Container Skeleton */}
            <div className="relative w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
                {/* Left Side - Form Skeleton */}
                <div className="relative p-8 md:p-12 rounded-2xl bg-black/95 backdrop-blur-xl border border-white/10">
                    {/* Logo */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2 animate-pulse">
                            <div className="w-10 h-10 rounded-xl bg-lime-400/20" />
                            <div className="h-6 w-32 bg-lime-400/20 rounded" />
                        </div>
                    </div>

                    {/* Title */}
                    <div className="mb-8 space-y-2 animate-pulse">
                        <div className="h-10 w-48 bg-white/10 rounded" />
                        <div className="h-4 w-64 bg-white/5 rounded" />
                    </div>

                    {/* Form Fields Skeleton */}
                    <div className="space-y-6 animate-pulse">
                        {/* Name fields */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <div className="h-4 w-16 bg-white/10 rounded" />
                                <div className="h-12 bg-white/5 rounded-lg" />
                            </div>
                            <div className="space-y-2">
                                <div className="h-4 w-16 bg-white/10 rounded" />
                                <div className="h-12 bg-white/5 rounded-lg" />
                            </div>
                        </div>
                        {/* Email */}
                        <div className="space-y-2">
                            <div className="h-4 w-20 bg-white/10 rounded" />
                            <div className="h-12 bg-white/5 rounded-lg" />
                        </div>
                        {/* Warning */}
                        <div className="h-16 bg-yellow-400/10 rounded-lg" />
                        {/* Phone */}
                        <div className="space-y-2">
                            <div className="h-4 w-24 bg-white/10 rounded" />
                            <div className="h-12 bg-white/5 rounded-lg" />
                        </div>
                        {/* Button */}
                        <div className="h-12 bg-lime-400/20 rounded-lg" />
                    </div>
                </div>

                {/* Right Side - Visual Skeleton */}
                <div className="hidden lg:flex flex-col items-center justify-center space-y-8 animate-pulse">
                    <div className="w-64 h-64 rounded-full bg-lime-400/10 border-2 border-lime-400/20" />
                    <div className="space-y-4 w-full max-w-md">
                        <div className="h-8 bg-white/10 rounded mx-auto w-3/4" />
                        <div className="h-6 bg-white/5 rounded mx-auto w-2/3" />
                    </div>
                </div>
            </div>
        </div>
    );
}
