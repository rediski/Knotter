'use client';

import { memo } from 'react';

import type { Node } from '@/_core/_/canvas.types';

interface NodeTooltipProps {
    node: Node;
    isSelected: boolean;
}

export const NodeTooltip = memo(function NodeTooltip({ node, isSelected }: NodeTooltipProps) {
    return (
        <div
            className={`
                absolute left-1/2 bottom-full
                flex flex-col gap-px px-3 py-1 border rounded-xl text-white text-xs whitespace-nowrap
                cursor-default select-none pointer-events-none
            `}
            style={{
                transform: 'translateX(-50%) translateY(-12px)',
                backgroundColor: node.color ?? 'var(--foreground)',
                borderColor: node.color ?? 'var(--foreground)',
                color: node.color !== null ? '#ededed' : 'var(--background)',
            }}
        >
            <h2 className="text-base">{node.name}</h2>

            <div
                className={`
                    absolute top-full left-1/2 -translate-x-1/2 border-6 border-transparent
                    ${isSelected ? 'border-t-bg-accent' : 'border-t-foreground'}
                `}
                style={{ borderTopColor: node.color ?? 'var(--foreground)' }}
            />
        </div>
    );
});
