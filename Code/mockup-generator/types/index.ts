export interface Point {
    x: number;
    y: number;
}

export interface MaskData {
    id: string;
    type: 'polygon';
    points: Point[];
}

export interface Template {
    id: string;
    name: string;
    imageUrl: string; // The base mockup image (Object URL or base64)
    masks: MaskData[];
    thumbnailUrl?: string;
    createdAt: number;
    updatedAt: number;
}

export interface Asset {
    id: string;
    name: string;
    url: string;
    type: 'pattern' | 'logo';
}

export interface EditorState {
    activeTemplateId: string | null;
    zoom: number;
    tool: 'select' | 'draw' | 'move';
}
