import type { ReactNode } from 'react';
import type { CanvasAction } from '@/_core/_/history.types';

import { EmptyState } from '@/components/UI/EmptyState';

import { useItemsStore } from '@/store/useItemsStore';

import { restoreCanvasFromHistory } from '@/utils/scene/restoreCanvasFromHistory';
import { formatTimestamp } from '@/utils/date/formatTimestamp';
import { formatDateLabel } from '@/utils/date/formatDateLabel';

import { Pencil, Trash2, Plus, ClipboardPaste } from 'lucide-react';

const isYesterday = (timestamp: number): boolean => {
    const date = new Date(timestamp);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    return (
        date.getFullYear() === yesterday.getFullYear() &&
        date.getMonth() === yesterday.getMonth() &&
        date.getDate() === yesterday.getDate()
    );
};

const getDateLabel = (timestamp: number): string => {
    if (isYesterday(timestamp)) return 'Вчера';
    return formatDateLabel(timestamp);
};

export const History = () => {
    const scenes = useItemsStore((state) => state.scenes);
    const currentSceneId = useItemsStore((state) => state.currentSceneId);
    const setScenes = useItemsStore((state) => state.setScenes);

    const currentScene = currentSceneId ? scenes[currentSceneId] : null;

    if (!currentScene) {
        return (
            <div className="flex flex-col gap-1 p-1 w-full h-full text-sm overflow-auto">
                <EmptyState message="Нет активной сцены" />
            </div>
        );
    }

    const { history, historyPosition } = currentScene;

    const handleHistoryClick = (index: number) => {
        if (!currentSceneId) return;

        const updatedScene = {
            ...currentScene,
            historyPosition: index,
        };

        setScenes({
            ...scenes,
            [currentSceneId]: updatedScene,
        });

        const actionsUpToIndex = history.slice(0, index + 1);
        restoreCanvasFromHistory(actionsUpToIndex);
    };

    const getActionInfo = (action: CanvasAction): { icon: ReactNode; label: string } => {
        const actionMap: Record<CanvasAction['type'], { icon: ReactNode; label: string }> = {
            ADD_ITEMS: {
                icon: <Plus className="w-4 h-4" />,
                label: 'Добавлено',
            },
            DELETE_ITEMS: {
                icon: <Trash2 className="w-4 h-4" />,
                label: 'Удалено',
            },
            PASTE_ITEMS: {
                icon: <ClipboardPaste className="w-4 h-4" />,
                label: 'Вставлено',
            },
            CHANGE_ITEMS: {
                icon: <Pencil className="w-4 h-4" />,
                label: 'Изменено',
            },
        };

        return actionMap[action.type];
    };

    const getItemNames = (action: CanvasAction): string => {
        switch (action.type) {
            case 'ADD_ITEMS':
            case 'PASTE_ITEMS':
            case 'CHANGE_ITEMS':
            case 'DELETE_ITEMS':
                return action.items.map((item) => item.name).join(', ');
            default:
                return '';
        }
    };

    const sortedHistory = [...history].sort((a, b) => {
        const timestampA = a.timestamp || 0;
        const timestampB = b.timestamp || 0;
        return timestampB - timestampA;
    });

    const groupedHistory: { date: string; items: CanvasAction[]; indices: number[] }[] = [];

    sortedHistory.forEach((action) => {
        if (!action.timestamp) return;

        const originalIndex = history.indexOf(action);
        const dateLabel = getDateLabel(action.timestamp);
        const lastGroup = groupedHistory[groupedHistory.length - 1];

        if (lastGroup && lastGroup.date === dateLabel) {
            lastGroup.items.push(action);
            lastGroup.indices.push(originalIndex);

            return;
        }

        groupedHistory.push({
            date: dateLabel,
            items: [action],
            indices: [originalIndex],
        });
    });

    return (
        <div className="flex flex-col gap-1 p-1 w-full h-full text-sm overflow-auto">
            {groupedHistory.length === 0 && <EmptyState message="История пуста" />}

            {groupedHistory.map((group, groupIndex) => (
                <div key={groupIndex} className="flex flex-col gap-1">
                    {group.items.map((action, index) => {
                        const originalIndex = group.indices[index];
                        const isCurrent = originalIndex === historyPosition;
                        const isInFuture = originalIndex > historyPosition;
                        const isFirstOfDay = index === 0;

                        const actionInfo = getActionInfo(action);
                        const itemNames = getItemNames(action);

                        const timeString = action.timestamp ? formatTimestamp(action.timestamp) : '--:--';

                        return (
                            <div
                                key={originalIndex}
                                onClick={() => handleHistoryClick(originalIndex)}
                                className={`
                                    group px-3 py-2 border rounded-md cursor-pointer
                                    ${
                                        isCurrent
                                            ? 'bg-bg-accent text-text-accent border-border-accent'
                                            : 'bg-depth-2 border-depth-4 hover:bg-depth-3'
                                    }
                                    ${isInFuture ? 'opacity-50' : ''}
                                `}
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className={`${isCurrent ? 'text-text-accent' : 'text-foreground'}`}>
                                            {actionInfo.icon}
                                        </span>

                                        <div
                                            className={`border-l h-5 
                                                ${isCurrent ? 'border-border-accent' : 'border-depth-4'}
                                            `}
                                        />

                                        <span className="font-medium truncate tabular-nums">
                                            {actionInfo.label}: [{itemNames}]
                                        </span>
                                    </div>

                                    <span
                                        className={`
                                            text-xs tabular-nums whitespace-nowrap shrink-0
                                            ${isCurrent ? 'text-text-accent' : 'text-foreground/70'}
                                        `}
                                    >
                                        {isFirstOfDay && (
                                            <span className={isCurrent ? 'text-text-accent' : 'text-foreground/70'}>
                                                {group.date},{' '}
                                            </span>
                                        )}

                                        {timeString}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
};
