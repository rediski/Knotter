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

const plural = (n: number, one: string, few: string, many: string): string => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
};

const formatNames = (names: string[]): string => {
    if (names.length === 1) return `«${names[0]}»`;
    if (names.length === 2) return `«${names[0]}» и «${names[1]}»`;
    return `«${names[0]}», «${names[1]}» и ещё ${names.length - 2}`;
};

const getActionText = (action: CanvasAction): string => {
    const names = action.items.map((item) => item.name);
    const count = names.length;
    const objects = plural(count, 'объект', 'объекта', 'объектов');

    switch (action.type) {
        case 'ADD_ITEMS':
            return count === 1
                ? `Добавлен объект ${formatNames(names)}`
                : `Добавлено ${count} ${objects}: ${formatNames(names)}`;
        case 'DELETE_ITEMS':
            return count === 1
                ? `Удалён объект ${formatNames(names)}`
                : `Удалено ${count} ${objects}: ${formatNames(names)}`;
        case 'PASTE_ITEMS':
            return count === 1
                ? `Вставлен объект ${formatNames(names)}`
                : `Вставлено ${count} ${objects}: ${formatNames(names)}`;
        case 'CHANGE_ITEMS':
            return count === 1
                ? `Изменён объект ${formatNames(names)}`
                : `Изменено ${count} ${objects}: ${formatNames(names)}`;
    }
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

    const getActionInfo = (action: CanvasAction): { icon: ReactNode } => {
        const actionMap: Record<CanvasAction['type'], { icon: ReactNode }> = {
            ADD_ITEMS: {
                icon: <Plus className="w-4 h-4" />,
            },
            DELETE_ITEMS: {
                icon: <Trash2 className="w-4 h-4" />,
            },
            PASTE_ITEMS: {
                icon: <ClipboardPaste className="w-4 h-4" />,
            },
            CHANGE_ITEMS: {
                icon: <Pencil className="w-4 h-4" />,
            },
        };

        return actionMap[action.type];
    };

    const getFullActionText = (action: CanvasAction): string => {
        const names = action.items.map((item) => item.name).join(', ');
        return `${getActionText(action)} — ${names}`;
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
                        const actionText = getActionText(action);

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
                                        <span>{actionInfo.icon}</span>

                                        <div
                                            className={`border-l h-5 
                                                ${isCurrent ? 'border-border-accent' : 'border-depth-4'}
                                            `}
                                        />

                                        <span
                                            className={`
                                                font-medium truncate
                                                ${action.type === 'DELETE_ITEMS' ? 'line-through opacity-70' : ''}
                                            `}
                                            title={getFullActionText(action)}
                                        >
                                            {actionText}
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
