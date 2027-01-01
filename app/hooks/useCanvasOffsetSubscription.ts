import { useCanvasStore } from '@/store/useCanvasStore';

export const useCanvasOffsetSubscription = () => {
    useCanvasStore((state) => state.offset);
};
