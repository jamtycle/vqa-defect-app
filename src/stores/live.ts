import { create } from "zustand";

export type LiveImage = {
    image_path: string;
    confidence: number | null;
    raw_result: unknown;
    source: string | null;
    created_at: string | null;
};

export type SocketState = "connecting" | "open" | "closed" | "stopped" | "error";

type LiveStore = {
    images: LiveImage[];
    socket_state: SocketState;
    error: string | null;
    set_socket_state: (_state: SocketState) => void;
    set_error: (_message: string | null) => void;
    push_result: (_image: LiveImage) => void;
    merge_backfill: (_images: LiveImage[]) => void;
    reset: () => void;
};

const merge_by_path = (_existing: LiveImage[], _incoming: LiveImage[]) => {
    const by_path = new Map(_existing.map((_image) => [_image.image_path, _image]));
    for (const image of _incoming) by_path.set(image.image_path, { ...by_path.get(image.image_path), ...image });
    return [...by_path.values()];
};

export const useLiveStore = create<LiveStore>((set) => ({
    images: [],
    socket_state: "connecting",
    error: null,
    set_socket_state: (_state) => set({ socket_state: _state }),
    set_error: (_message) => set({ error: _message }),
    push_result: (_image) =>
        set((_state) =>
            _state.images.some((_existing) => _existing.image_path === _image.image_path)
                ? { images: merge_by_path(_state.images, [_image]) }
                : { images: [..._state.images, _image] },
        ),
    merge_backfill: (_images) => set((_state) => ({ images: merge_by_path(_images, _state.images) })),
    reset: () => set({ images: [], socket_state: "connecting", error: null }),
}));
