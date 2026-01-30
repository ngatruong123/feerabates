"use client";

import { useTemplateStore } from "@/store/useTemplateStore";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { MoreVertical, Pencil, Trash2, Edit3, Plus } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";

export default function TemplateLibrary() {
    const { templates, deleteTemplate } = useTemplateStore();

    if (templates.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <div className="p-6 rounded-full bg-white/5 border border-white/10 mb-4">
                    <LayoutGridIcon className="h-10 w-10 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold">No Templates Yet</h2>
                <p className="text-muted-foreground">Start by creating your first mockup template.</p>
                <Button asChild size="lg" className="mt-4">
                    <Link href="/editor">
                        <Plus className="mr-2 h-4 w-4" /> Create New
                    </Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="p-4">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold tracking-tight">My Templates</h1>
                <Button asChild>
                    <Link href="/editor">
                        <Plus className="mr-2 h-4 w-4" /> New Template
                    </Link>
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {templates.map((template) => (
                    <GlassCard key={template.id} className="p-0 group flex flex-col h-full hover:border-primary/50 transition-colors">
                        {/* Thumbnail */}
                        <div className="relative aspect-[4/3] w-full bg-black/20">
                            {template.imageUrl ? (
                                <Image
                                    src={template.imageUrl}
                                    alt={template.name}
                                    fill
                                    className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-muted-foreground">
                                    No Preview
                                </div>
                            )}

                            {/* Overlay Actions */}
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full bg-black/50 hover:bg-black/70 border-none text-white backdrop-blur-md">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem asChild>
                                            <Link href={`/editor?id=${template.id}`}>
                                                <Edit3 className="mr-2 h-4 w-4" /> Edit
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <Pencil className="mr-2 h-4 w-4" /> Rename
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => deleteTemplate(template.id)}>
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>

                        {/* Info */}
                        <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                                <h3 className="font-semibold text-lg truncate">{template.name}</h3>
                                <p className="text-xs text-muted-foreground">
                                    Updated {format(template.updatedAt, 'MMM d, yyyy')}
                                </p>
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                                <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">
                                    {template.masks.length} Masks
                                </span>
                            </div>
                        </div>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
}

function LayoutGridIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
        </svg>
    )
}
