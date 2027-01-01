'use client';

import { memo, useRef, type RefObject } from 'react';

import { NODE_SIZE } from '@/_core/_/canvas.constants';

import { EdgeRenderer } from '@/_core/Edge/EdgeRenderer';
import { NodeRenderer } from '@/_core/Node/NodeRenderer';
import { NodeTooltip } from '@/_core/Node/NodeTooltip';
import { NodeParameters } from '@/_core/Node/NodeParameters';

import { useCanvasStore } from '@/store/useCanvasStore';
import { useItemsStore } from '@/store/useItemsStore';

import { useCanvasOffsetSubscription } from '@/hooks/useCanvasOffsetSubscription';

import { getNodes } from '@/utils/nodes/getNodes';
import { getScreenCoords } from '@/utils/canvas/getScreenCoords';

export const Node = memo(function Node({
    containerRef,
    isNodePage = false,
    nodeId: forcedNodeId = null,
}: {
    containerRef: RefObject<HTMLDivElement | null>;
    isNodePage?: boolean;
    nodeId?: string | null;
}) {
    const nodeRef = useRef<HTMLDivElement>(null);

    const zoomLevel = useCanvasStore((state) => state.zoomLevel);
    const tooltipMode = useCanvasStore((state) => state.tooltipMode);

    useCanvasOffsetSubscription();

    const scene = useItemsStore((state) => (state.currentSceneId ? state.scenes[state.currentSceneId] : null));

    const selectedItemIds = useItemsStore((state) => state.selectedItemIds);
    const hoveredNodeId = useItemsStore((state) => state.hoveredNodeId);

    const isSelecting = useItemsStore((state) => state.selectionStart !== null);

    const items = scene?.items ?? [];
    const nodes = getNodes(items);

    const displayedNodes = isNodePage && forcedNodeId ? nodes.filter((node) => node.id === forcedNodeId) : nodes;

    return (
        <div ref={nodeRef} className="absolute inset-0 select-none">
            {!isNodePage && <EdgeRenderer containerRef={containerRef} />}

            {displayedNodes.map((node) => {
                const position = isNodePage ? { x: 0, y: 0 } : node.position;

                const { x: screenX, y: screenY } = getScreenCoords(position.x, position.y, containerRef);

                const isHovered = hoveredNodeId === node.id;
                const isSelected = selectedItemIds.includes(node.id);

                const hasDuplicatePosition = nodes.some(
                    (other) =>
                        other.id !== node.id && other.position.x === node.position.x && other.position.y === node.position.y,
                );

                const shouldShowTooltip = Boolean(
                    !isNodePage && node.name && (tooltipMode === 'always' || (tooltipMode === 'hover' && isHovered)),
                );

                return (
                    <div
                        key={node.id}
                        className={`absolute ${!isSelecting ? 'pointer-events-auto' : 'pointer-events-none'}`}
                        data-node-id={node.id}
                        style={{
                            left: `${screenX}px`,
                            top: `${screenY}px`,
                            transform: `translate(-50%, -50%) scale(${zoomLevel})`,
                            transformOrigin: 'center',
                        }}
                    >
                        <NodeRenderer node={node} isNodePage={isNodePage} hasDuplicatePosition={hasDuplicatePosition} />

                        {shouldShowTooltip && <NodeTooltip node={node} isSelected={isSelected} />}
                    </div>
                );
            })}

            {isNodePage &&
                forcedNodeId &&
                (() => {
                    const openedNode = nodes.find((item) => item.id === forcedNodeId && item.kind === 'node');
                    if (!openedNode) return null;

                    const { x: centerX, y: centerY } = getScreenCoords(0, 0, containerRef);

                    const parametersSpacing = 40;
                    const nodeHalfSize = (NODE_SIZE / 2) * zoomLevel;
                    const parametersY = centerY + nodeHalfSize + parametersSpacing;

                    return (
                        <div
                            key={`parameters-${openedNode.id}`}
                            className="absolute pointer-events-auto"
                            style={{
                                left: `${centerX}px`,
                                top: `${parametersY}px`,
                                transform: `translateX(-50%) scale(${zoomLevel * 0.5})`,
                                transformOrigin: 'top center',
                                zIndex: 10,
                            }}
                        >
                            <NodeParameters nodeParameters={openedNode.parameters} nodeId={openedNode.id} />
                        </div>
                    );
                })()}
        </div>
    );
});
