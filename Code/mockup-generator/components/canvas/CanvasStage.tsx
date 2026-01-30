"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as fabric from 'fabric'; // Fabric v6
import { MaskData, Point } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface CanvasStageProps {
    imageUrl: string | null;
    masks: MaskData[];
    mode: 'view' | 'edit';
    onMasksChange?: (masks: MaskData[]) => void;
    isDrawing?: boolean; // New prop to toggle drawing mode
    onFinishDrawing?: () => void;
}

export default function CanvasStage({
    imageUrl,
    masks,
    mode,
    onMasksChange,
    isDrawing = false,
    onFinishDrawing
}: CanvasStageProps) {
    const canvasEl = useRef<HTMLCanvasElement>(null);
    const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const drawingPoints = useRef<Point[]>([]);
    const activeLine = useRef<fabric.Line | null>(null);
    const activeShape = useRef<fabric.Polygon | null>(null); // Visual feedback

    // Init Canvas
    useEffect(() => {
        if (!canvasEl.current || !containerRef.current) return;

        const newCanvas = new fabric.Canvas(canvasEl.current, {
            selection: mode === 'edit',
            backgroundColor: '#1a1a1a',
        });

        setCanvas(newCanvas);

        const resizeObserver = new ResizeObserver(() => {
            if (!containerRef.current || !newCanvas) return;
            const { width, height } = containerRef.current.getBoundingClientRect();
            newCanvas.setDimensions({ width, height });
            // In a real app, we would recalculate zoom/pan here
        });

        resizeObserver.observe(containerRef.current);

        return () => {
            newCanvas.dispose();
            resizeObserver.disconnect();
        };
    }, []);

    // Sync Masks from Prop -> Canvas
    useEffect(() => {
        if (!canvas) return;

        // Clear existing masks (objects with custom type 'mask')
        const objects = canvas.getObjects();
        objects.forEach(obj => {
            // @ts-ignore
            if (obj.id && obj.id.startsWith('mask_')) {
                canvas.remove(obj);
            }
        });

        // Add masks
        masks.forEach(mask => {
            const polygon = new fabric.Polygon(mask.points, {
                fill: 'rgba(99, 102, 241, 0.3)', // Indigo-500 transparent
                stroke: '#6366f1',
                strokeWidth: 2,
                hasControls: true,
                hasBorders: true,
                cornerColor: 'white',
                transparentCorners: false,
                cornerSize: 8,
                selectable: mode === 'edit' && !isDrawing,
                objectCaching: false,
            });
            // @ts-ignore
            polygon.id = `mask_${mask.id}`;

            canvas.add(polygon);
        });

        canvas.requestRenderAll();
    }, [canvas, masks, mode, isDrawing]);


    // Load Image
    useEffect(() => {
        if (!canvas || !imageUrl) return;

        fabric.Image.fromURL(imageUrl).then((img) => {
            // Clear previous background
            // We iterate to find if there is a background image already? 
            // Note: canvas.clear() wipes everything. We should preserve masks if feasible, 
            // but typically image change = new template.
            // For now, let's assume image change implies reset.
            const objs = canvas.getObjects();
            objs.forEach(o => {
                // @ts-ignore
                if (!o.id?.startsWith('mask_')) canvas.remove(o);
            });

            canvas.backgroundColor = '#1a1a1a';

            // Scale image to fit canvas contain
            const canvasWidth = canvas.getWidth();
            const canvasHeight = canvas.getHeight();

            const scale = Math.min(
                canvasWidth / img.width!,
                canvasHeight / img.height!
            );

            img.scale(scale);

            // Center image
            img.set({
                left: (canvasWidth - img.width! * scale) / 2,
                top: (canvasHeight - img.height! * scale) / 2,
                selectable: false,
                evented: false,
            });

            // Send to back
            canvas.add(img);
            canvas.sendObjectToBack(img);
            canvas.requestRenderAll();
        });
    }, [canvas, imageUrl]);

    // Drawing Logic Handlers
    useEffect(() => {
        if (!canvas) return;

        if (isDrawing) {
            canvas.defaultCursor = 'crosshair';
            canvas.selection = false;
            // Disable selection of existing objects
            canvas.forEachObject(o => o.selectable = false);
        } else {
            canvas.defaultCursor = 'default';
            canvas.selection = true;
            canvas.forEachObject(o => {
                // @ts-ignore
                if (o.id && o.id.startsWith('mask_')) o.selectable = true;
            });
        }

        const handleMouseDown = (opt: any) => {
            if (!isDrawing) return;
            const pointer = opt.scenePoint;
            const points = drawingPoints.current;

            points.push({ x: pointer.x, y: pointer.y });

            // Draw point visual
            const circle = new fabric.Circle({
                radius: 4,
                fill: '#ffffff',
                left: pointer.x,
                top: pointer.y,
                selectable: false,
                originX: 'center',
                originY: 'center',
                evented: false,
            });
            canvas.add(circle);

            if (points.length > 1) {
                // Draw line from prev to current
                const start = points[points.length - 2];
                const line = new fabric.Line([start.x, start.y, pointer.x, pointer.y], {
                    strokeWidth: 2,
                    fill: '#6366f1',
                    stroke: '#6366f1',
                    selectable: false,
                    evented: false,
                });
                canvas.add(line);
            }
        };

        const handleDoubleClick = (opt: any) => {
            if (!isDrawing) return;
            const points = drawingPoints.current;
            if (points.length < 3) return; // Need at least triangle

            // Close the shape
            const newMask: MaskData = {
                id: uuidv4(),
                type: 'polygon',
                points: points,
            };

            if (onMasksChange) {
                onMasksChange([...masks, newMask]);
            }

            // Reset
            drawingPoints.current = [];

            // Clear temp drawing helpers (circles and lines)
            // Since we re-render masks from prop in the other effect, we just need to report the change
            // But we should clean up the temp circles manually to avoid flicker before re-render
            // Actually, let's just trigger the callback and rely on useEffect sync.

            if (onFinishDrawing) onFinishDrawing();
        };

        canvas.on('mouse:down', handleMouseDown);
        canvas.on('mouse:dblclick', handleDoubleClick);

        return () => {
            canvas.off('mouse:down', handleMouseDown);
            canvas.off('mouse:dblclick', handleDoubleClick);
        };
    }, [canvas, isDrawing, masks]); // Dependencies

    return (
        <div ref={containerRef} className="w-full h-full bg-black/50 relative overflow-hidden rounded-lg border border-white/10">
            <canvas ref={canvasEl} className="w-full h-full" />
        </div>
    );
}
