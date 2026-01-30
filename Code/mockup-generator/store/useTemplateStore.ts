import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Template, Asset } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface TemplateStore {
    templates: Template[];
    assets: Asset[];

    // Template CRUD
    addTemplate: (template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>) => void;
    updateTemplate: (id: string, updates: Partial<Template>) => void;
    deleteTemplate: (id: string) => void;
    getTemplate: (id: string) => Template | undefined;

    // Asset CRUD
    addAsset: (asset: Omit<Asset, 'id'>) => void;
    deleteAsset: (id: string) => void;
}

export const useTemplateStore = create<TemplateStore>()(
    persist(
        (set, get) => ({
            templates: [],
            assets: [],

            addTemplate: (template) =>
                set((state) => ({
                    templates: [
                        ...state.templates,
                        {
                            ...template,
                            id: uuidv4(),
                            createdAt: Date.now(),
                            updatedAt: Date.now(),
                        },
                    ],
                })),

            updateTemplate: (id, updates) =>
                set((state) => ({
                    templates: state.templates.map((t) =>
                        t.id === id ? { ...t, ...updates, updatedAt: Date.now() } : t
                    )
                })),

            deleteTemplate: (id) =>
                set((state) => ({
                    templates: state.templates.filter((t) => t.id !== id),
                })),

            getTemplate: (id) => get().templates.find((t) => t.id === id),

            addAsset: (asset) =>
                set((state) => ({
                    assets: [...state.assets, { ...asset, id: uuidv4() }],
                })),

            deleteAsset: (id) =>
                set((state) => ({
                    assets: state.assets.filter((a) => a.id !== id),
                })),
        }),
        {
            name: 'mockup-storage',
        }
    )
);
