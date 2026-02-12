'use client';

import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AccordionItem {
    value: string;
    trigger: React.ReactNode;
    content: React.ReactNode;
}

export interface AccordionProps {
    items: AccordionItem[];
    type?: 'single' | 'multiple';
    defaultValue?: string | string[];
    className?: string;
}

export function Accordion({ items, type = 'single', defaultValue, className }: AccordionProps) {
    const rootClassName = cn('space-y-3', className);

    const renderItems = (
        <>
            {items.map((item) => (
                <AccordionPrimitive.Item
                    key={item.value}
                    value={item.value}
                    className="bg-white/5 border border-white/10 rounded-lg overflow-hidden"
                >
                    <AccordionPrimitive.Header>
                        <AccordionPrimitive.Trigger
                            className={cn(
                                'flex w-full items-center justify-between px-6 py-4',
                                'text-left font-medium transition-colors',
                                'hover:bg-white/5',
                                '[&[data-state=open]>svg]:rotate-180'
                            )}
                        >
                            {item.trigger}
                            <ChevronDown className="h-5 w-5 text-muted transition-transform duration-200" />
                        </AccordionPrimitive.Trigger>
                    </AccordionPrimitive.Header>
                    <AccordionPrimitive.Content
                        className={cn(
                            'overflow-hidden text-sm text-muted',
                            'data-[state=closed]:animate-accordion-up',
                            'data-[state=open]:animate-accordion-down'
                        )}
                    >
                        <div className="px-6 pb-4 pt-0">
                            {item.content}
                        </div>
                    </AccordionPrimitive.Content>
                </AccordionPrimitive.Item>
            ))}
        </>
    );

    if (type === 'multiple') {
        return (
            <AccordionPrimitive.Root
                type="multiple"
                defaultValue={defaultValue as string[] | undefined}
                className={rootClassName}
            >
                {renderItems}
            </AccordionPrimitive.Root>
        );
    }

    return (
        <AccordionPrimitive.Root
            type="single"
            collapsible
            defaultValue={defaultValue as string | undefined}
            className={rootClassName}
        >
            {renderItems}
        </AccordionPrimitive.Root>
    );
}
