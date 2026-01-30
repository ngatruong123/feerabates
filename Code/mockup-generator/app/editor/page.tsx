"use client";

import React, { useEffect, useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { useSearchParams, useRouter } from "next/navigation";
import { useTemplateStore } from "@/store/useTemplateStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Save, UploadCloud, PenTool, MousePointer2 } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Template } from "@/types";

const CanvasStage = dynamic(() => import("@/components/canvas/CanvasStage"), {
    ssr: false,
    loading: () => <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-white/5 animate-pulse">Loading Editor...</div>
});

function EditorContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('id');
    const { getTemplate, addTemplate, updateTemplate } = useTemplateStore();

    const [activeTemplate, setActiveTemplate] = useState<Partial<Template>>({
        name: "Untitled Mockup",
        masks: [],
    });
    const [loading, setLoading] = useState(true);
    const [isDrawing, setIsDrawing] = useState(false);

    // Load existing data
    useEffect(() => {
        if (id) {
            const existing = getTemplate(id);
            if (existing) {
                setActiveTemplate(existing);
            } else {
                router.push('/dashboard');
            }
        }
        setLoading(false);
    }, [id, getTemplate, router]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (f) => {
            const result = f.target?.result as string;
            setActiveTemplate(prev => ({ ...prev, imageUrl: result }));
        };
        reader.readAsDataURL(file);
    };

    const handleSave = () => {
        if (!activeTemplate.imageUrl) return;

        if (id) {
            updateTemplate(id, activeTemplate as Template);
        } else {
            addTemplate({
                name: activeTemplate.name || "Untitled",
                imageUrl: activeTemplate.imageUrl!,
                masks: activeTemplate.masks || [],
            });
        }
        router.push('/templates');
    };

    if (loading) return null;

    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] gap-4">
            {/* Top Bar */}
            <GlassCard className="flex items-center justify-between p-3 rounded-lg min-h-[60px]">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <Input
                        value={activeTemplate.name}
                        onChange={(e) => setActiveTemplate(prev => ({ ...prev, name: e.target.value }))}
                        className="bg-transparent border-none text-lg font-semibold h-auto p-0 focus-visible:ring-0 w-[300px]"
                    />
                </div>
                <div className="flex items-center gap-2">
                    {!activeTemplate.imageUrl && (
                        <div className="relative">
                            <Button variant="outline">
                                <UploadCloud className="mr-2 h-4 w-4" /> Base Image
                            </Button>
                            <input
                                type="file"
                                accept="image/*"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleImageUpload}
                            />
                        </div>
                    )}
                    <Button onClick={handleSave} disabled={!activeTemplate.imageUrl}>
                        <Save className="mr-2 h-4 w-4" /> Save
                    </Button>
                </div>
            </GlassCard>

            {/* Main Workspace */}
            <div className="flex-1 flex gap-4 overflow-hidden">
                {/* Toolbar Left */}
                <GlassCard className="w-16 flex flex-col items-center gap-2 p-2">
                    <Button
                        variant={!isDrawing ? "default" : "ghost"}
                        size="icon"
                        onClick={() => setIsDrawing(false)}
                        title="Select Mode"
                    >
                        <MousePointer2 className="h-5 w-5" />
                    </Button>
                    <Button
                        variant={isDrawing ? "default" : "ghost"}
                        size="icon"
                        onClick={() => setIsDrawing(true)}
                        disabled={!activeTemplate.imageUrl}
                        title="Draw Mask (Polygon)"
                    >
                        <PenTool className="h-5 w-5" />
                    </Button>
                </GlassCard>

                {/* Canvas Area */}
                <div className="flex-1 bg-black/50 rounded-xl border border-white/5 overflow-hidden flex items-center justify-center relative">
                    {!activeTemplate.imageUrl ? (
                        <div className="text-center p-8 text-muted-foreground">
                            <UploadCloud className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>Upload a base image to start editing</p>
                        </div>
                    ) : (
                        <CanvasStage
                            imageUrl={activeTemplate.imageUrl!}
                            masks={activeTemplate.masks || []}
                            mode="edit"
                            isDrawing={isDrawing}
                            onMasksChange={(newMasks) => setActiveTemplate(prev => ({ ...prev, masks: newMasks }))}
                            onFinishDrawing={() => setIsDrawing(false)}
                        />
                    )}
                </div>

                {/* Properties Right */}
                <GlassCard className="w-64 p-4 flex flex-col gap-4">
                    <h3 className="text-sm font-semibold text-muted-foreground">Layers</h3>
                    <div className="flex-1 overflow-y-auto">
                        {activeTemplate.masks?.length === 0 && (
                            <p className="text-xs text-muted-foreground italic">No masks created.</p>
                        )}
                        {activeTemplate.masks?.map((mask, i) => (
                            <div key={mask.id} className="p-2 mb-2 rounded bg-white/5 border border-white/10 text-sm flex items-center justify-between group">
                                <span>Mask {i + 1}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive"
                                    onClick={() => {
                                        const newMasks = activeTemplate.masks?.filter(m => m.id !== mask.id);
                                        setActiveTemplate(prev => ({ ...prev, masks: newMasks }));
                                    }}
                                >
                                    <span className="sr-only">Delete</span>
                                    ×
                                </Button>
                            </div>
                        ))}
                    </div>
                    <div className="p-2 bg-blue-500/10 rounded border border-blue-500/20 text-xs text-blue-200">
                        <p className="font-semibold mb-1">Tip:</p>
                        {isDrawing ? "Click to add points. Double-click to close shape." : "Select a mask to edit or delete."}
                    </div>
                </GlassCard>
            </div>
        </div>
    );
}

export default function EditorPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <EditorContent />
        </Suspense>
    )
}
