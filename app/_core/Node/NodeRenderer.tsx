'use client';

import { memo } from 'react';

import type { Node } from '@/_core/_/canvas.types';

import { getShape } from '@/utils/nodes/getShape';
import { NODE_SIZE } from '@/_core/_/canvas.constants';

import { useItemsStore } from '@/store/useItemsStore';

export const NodeRenderer = memo(function NodeRenderer({
    node,
    isNodePage,
    hasDuplicatePosition,
}: {
    node: Node;
    isNodePage: boolean;
    hasDuplicatePosition: boolean;
}) {
    const isSelected = useItemsStore((state) => state.selectedItemIds.includes(node.id));
    const isHovered = useItemsStore((state) => state.hoveredNodeId === node.id);
    const tempEdge = useItemsStore((state) => state.tempEdge);

    const Icon = getShape(node.shapeType).icon;
    const isPoint = node.shapeType === 'point';

    const isHoveredWithTempEdge = isHovered && tempEdge != null && tempEdge !== node.id;

    const borderClass = (() => {
        if (hasDuplicatePosition) return 'border-red';
        if (isHoveredWithTempEdge) return 'border-green';
        return 'border-accent';
    })();

    return (
        <div
            className="relative w-full h-full flex items-center justify-center"
            onMouseEnter={() => useItemsStore.getState().setHoveredNodeId(node.id)}
            onMouseLeave={() => useItemsStore.getState().setHoveredNodeId(null)}
        >
            {(isSelected || hasDuplicatePosition || isHoveredWithTempEdge) && (
                <div
                    className={`
                        absolute flex items-center justify-center z-[-1] border-2 border-dashed rounded-xs p-5.5
                        ${borderClass}
                    `}
                />
            )}

            <Icon
                className={`
                    w-max fill-depth-1
                    ${isNodePage ? 'hover:cursor-pointer' : 'hover:cursor-move active:cursor-grabbing'}
                    ${isPoint ? 'stroke-[2px]' : 'stroke-[1.5px]'}
                `}
                style={{ color: node.color ?? 'var(--foreground)' }}
                size={NODE_SIZE}
            />
        </div>
    );
});
