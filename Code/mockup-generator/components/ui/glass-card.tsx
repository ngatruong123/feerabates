import { cn } from "@/lib/utils";
import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    gradient?: boolean;
}

export function GlassCard({ children, className, gradient = false, ...props }: GlassCardProps) {
    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-xl border border-white/5 bg-white/5 p-6 backdrop-blur-2xl transition-all duration-300 hover:border-white/10 hover:bg-white/10",
                gradient && "after:absolute after:inset-0 after:z-[-1] after:bg-gradient-to-br after:from-primary/10 after:via-transparent after:to-transparent after:opacity-0 hover:after:opacity-100 after:transition-opacity",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}
