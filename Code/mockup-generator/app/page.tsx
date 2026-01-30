import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Plus, Upload, LayoutTemplate } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Hero Section / Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard gradient className="flex flex-col justify-between h-40">
          <div>
            <span className="text-sm font-medium text-muted-foreground">Total Revenue</span>
            <div className="text-4xl font-bold mt-2 text-foreground">$128.4k</div>
          </div>
          <div className="flex items-center text-emerald-400 text-sm">
            <ArrowUpRight className="mr-1 h-4 w-4" />
            +12% from last month
          </div>
        </GlassCard>
        <GlassCard gradient className="flex flex-col justify-between h-40">
          <div>
            <span className="text-sm font-medium text-muted-foreground">Active Projects</span>
            <div className="text-4xl font-bold mt-2 text-foreground">12</div>
          </div>
          <div className="flex items-center text-emerald-400 text-sm">
            <ArrowUpRight className="mr-1 h-4 w-4" />
            +3 new this week
          </div>
        </GlassCard>
        <GlassCard gradient className="flex flex-col justify-between h-40">
          <div>
            <span className="text-sm font-medium text-muted-foreground">Generated Assets</span>
            <div className="text-4xl font-bold mt-2 text-foreground">1.2k</div>
          </div>
          <div className="w-full bg-white/10 h-1 mt-4 rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[70%]" />
          </div>
        </GlassCard>
      </div>

      {/* Main Action Hub */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <GlassCard className="col-span-2 row-span-2 flex flex-col items-center justify-center border-dashed border-2 border-white/10 bg-transparent hover:bg-white/5 transition-colors gap-4">
          <div className="p-4 rounded-full bg-primary/10 text-primary mb-2">
            <Plus className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-semibold">Create New Mockup</h3>
          <p className="text-muted-foreground text-center max-w-md">Start a new project by uploading base mockups or selecting from your templates.</p>
          <div className="flex gap-4 mt-4">
            <Button size="lg" className="rounded-full shadow-lg shadow-primary/20" asChild>
              <Link href="/editor">
                Start Creation
              </Link>
            </Button>
          </div>
        </GlassCard>

        {/* Quick Lists */}
        <GlassCard className="p-0 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-white/5 bg-white/5 font-medium flex items-center gap-2">
            <LayoutTemplate className="h-4 w-4 text-purple-400" /> Recent Templates
          </div>
          <div className="flex-1 p-4 flex items-center justify-center text-muted-foreground text-sm italic">
            No templates saved yet.
          </div>
        </GlassCard>
        <GlassCard className="p-0 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-white/5 bg-white/5 font-medium flex items-center gap-2">
            <Upload className="h-4 w-4 text-blue-400" /> Recent Uploads
          </div>
          <div className="flex-1 p-4 flex items-center justify-center text-muted-foreground text-sm italic">
            No assets uploaded.
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
