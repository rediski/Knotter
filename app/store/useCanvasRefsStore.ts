import { create } from 'zustand';
import type { Position } from '@/_core/_/canvas.types';

type CanvasRefsStore = {
    canvasRef: { current: HTMLCanvasElement | null };

    mousePosition: { current: Position };
    dragStartMouse: { current: Position | null };
    lastMouseRef: { current: Position | null };
    isDragging: { current: boolean };
    isPanning: { current: boolean };
    isSpacePressed: { current: boolean };
    initialNodePositions: { current: Map<string, Position> };
};

export const useCanvasRefsStore = create<CanvasRefsStore>(() => ({
    canvasRef: { current: null },

    mousePosition: { current: { x: 0, y: 0 } },
    dragStartMouse: { current: null },
    lastMouseRef: { current: null },
    isDragging: { current: false },
    isPanning: { current: false },
    isSpacePressed: { current: false },
    initialNodePositions: { current: new Map() },
}));
