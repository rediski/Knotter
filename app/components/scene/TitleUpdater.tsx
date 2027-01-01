'use client';

import { useEffect } from 'react';

import { useItemsStore } from '@/store/useItemsStore';

export function TitleUpdater() {
    const currentSceneId = useItemsStore((state) => state.currentSceneId);
    const scenes = useItemsStore((state) => state.scenes);

    useEffect(() => {
        const scene = currentSceneId ? scenes[currentSceneId] : null;

        if (scene?.name) document.title = `${scene.name}`;
    }, [currentSceneId, scenes]);

    return null;
}
