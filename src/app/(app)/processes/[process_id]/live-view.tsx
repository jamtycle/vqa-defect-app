"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { error_message, request } from "@/lib/api-client";
import { live_socket_url } from "@/lib/media";
import { format_elapsed } from "@/lib/format";
import { live_frame_schema, process_image_list_schema, upload_result_schema } from "@/lib/schemas";
import { useLiveStore, type LiveImage } from "@/stores/live";
import ImageStrip from "@/components/image-strip";
import LiveCharts from "@/components/live-charts";
import HistoryStrip from "@/components/history-strip";

const strip_modes: Record<string, number[]> = {
    "prev · prev · current": [-2, -1, 0],
    "prev · current · next": [-1, 0, 1],
};

type Props = {
    process_id: string;
    name: string;
    start_datetime: string;
    running: boolean;
    images_processed: number;
    stop_form: ReactNode;
};

const subscribe_clock = (_callback: () => void) => {
    const id = setInterval(_callback, 1000);
    return () => clearInterval(id);
};

const useLiveClock = () => {
    const seconds = useSyncExternalStore(
        subscribe_clock,
        () => Math.floor(Date.now() / 1000),
        () => null,
    );
    return seconds === null ? null : new Date(seconds * 1000);
};

export default function LiveView({ process_id, name, start_datetime, running, stop_form }: Props) {
    const images = useLiveStore((_state) => _state.images);
    const socket_state = useLiveStore((_state) => _state.socket_state);
    const socket_error = useLiveStore((_state) => _state.error);

    const [cursor, setCursor] = useState<number | null>(null);
    const [mode, setMode] = useState<string>("prev · prev · current");
    const [threshold, setThreshold] = useState(0.5);
    const [uploading, setUploading] = useState(false);
    const [upload_error, setUploadError] = useState<string | null>(null);
    const [failed, setFailed] = useState<{ file_name: string; error: string }[]>([]);
    const input_ref = useRef<HTMLInputElement>(null);
    const now = useLiveClock();

    useEffect(() => {
        const store = useLiveStore.getState();
        store.reset();

        let cancelled = false;
        let stopped = false;
        let socket: WebSocket | null = null;
        let attempt = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const backfill = async () => {
            try {
                const page = await request(`/processes/${process_id}/images?limit=200`, process_image_list_schema);
                if (cancelled) return;
                const ordered = [...page.items].reverse().map<LiveImage>((_row) => ({
                    image_path: _row.image_path,
                    confidence: _row.confidence,
                    raw_result: _row.raw_result,
                    source: null,
                    created_at: _row.created_at ?? null,
                }));
                useLiveStore.getState().merge_backfill(ordered);
            } catch (_error) {
                if (!cancelled) useLiveStore.getState().set_error(error_message(_error));
            }
        };

        const connect = () => {
            if (cancelled) return;
            useLiveStore.getState().set_socket_state("connecting");
            socket = new WebSocket(live_socket_url(process_id));

            socket.onopen = () => {
                attempt = 0;
                useLiveStore.getState().set_socket_state("open");
            };

            socket.onmessage = (_event: MessageEvent<string>) => {
                let payload: unknown;
                try {
                    payload = JSON.parse(_event.data);
                } catch {
                    return;
                }
                const parsed = live_frame_schema.safeParse(payload);
                if (!parsed.success) return;
                const frame = parsed.data;

                if (frame.type === "ready") {
                    if (frame.images_processed > 0) void backfill();
                } else if (frame.type === "result") {
                    useLiveStore.getState().push_result({
                        image_path: frame.image_path,
                        confidence: frame.confidence,
                        raw_result: frame.raw_result,
                        source: frame.source,
                        created_at: new Date().toISOString(),
                    });
                } else if (frame.type === "stopped") {
                    stopped = true;
                    useLiveStore.getState().set_socket_state("stopped");
                }
            };

            socket.onclose = (_event: CloseEvent) => {
                if (cancelled) return;
                if (_event.code === 4404) {
                    useLiveStore.getState().set_error("This process does not exist. Not retrying.");
                    useLiveStore.getState().set_socket_state("error");
                    return;
                }
                if (stopped) {
                    useLiveStore.getState().set_socket_state("stopped");
                    return;
                }
                attempt += 1;
                useLiveStore.getState().set_socket_state("closed");
                timer = setTimeout(connect, Math.min(30000, 1000 * 2 ** (attempt - 1)));
            };
        };

        connect();

        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
            if (socket) {
                socket.onopen = null;
                socket.onmessage = null;
                socket.onclose = null;
                socket.onerror = null;
                socket.close();
            }
        };
    }, [process_id]);

    const on_upload = async (_event: React.FormEvent<HTMLFormElement>) => {
        _event.preventDefault();
        const files = Array.from(input_ref.current?.files ?? []);
        if (files.length === 0) return;

        const form_data = new FormData();
        for (const file of files) form_data.append("files", file);

        setUploading(true);
        setUploadError(null);
        setFailed([]);
        try {
            const result = await request(`/processes/${process_id}/images`, upload_result_schema, {
                method: "POST",
                body: form_data,
            });
            setFailed(result.failed);
            if (input_ref.current) input_ref.current.value = "";
        } catch (_error) {
            setUploadError(error_message(_error));
        }
        setUploading(false);
    };

    const last_index = images.length - 1;
    const current_index = cursor === null ? last_index : Math.min(cursor, last_index);
    const offsets = strip_modes[mode];

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col">
                    <h2 className="truncate text-lg font-semibold">{name}</h2>
                    <span className="text-base-content/40 truncate font-mono text-xs">{process_id}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="bg-base-300 rounded-box flex items-center gap-2 px-3 py-1.5">
                        <svg
                            className="text-base-content/40 h-3.5 w-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
                            />
                        </svg>
                        <span className="font-mono text-sm tabular-nums">
                            {now ? format_elapsed(start_datetime, now) : "--:--:--"}
                        </span>
                    </div>
                    <div className="bg-base-300 rounded-box flex items-center gap-2 px-3 py-1.5">
                        <span
                            className={`h-2 w-2 rounded-full ${
                                socket_state === "open" ? "bg-success animate-pulse" : "bg-base-content/30"
                            }`}
                        />
                        <span className="font-mono text-sm tabular-nums">
                            {now ? now.toLocaleTimeString(undefined, { hour12: false }) : "--:--:--"}
                        </span>
                    </div>
                    <div className={`badge badge-sm ${running ? "badge-success" : "badge-ghost"}`}>
                        {running ? "running" : "finished"}
                    </div>
                    {stop_form}
                </div>
            </div>

            {socket_error && (
                <div role="alert" className="alert alert-error rounded-box">
                    <span>{socket_error}</span>
                </div>
            )}

            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="flex flex-col gap-5">
                    <form onSubmit={on_upload} className="flex flex-wrap items-center gap-2">
                        <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                            Upload
                        </span>
                        <input
                            ref={input_ref}
                            type="file"
                            name="files"
                            multiple
                            accept="image/*"
                            className="file-input file-input-sm"
                        />
                        <button type="submit" className="btn btn-sm btn-primary" disabled={uploading}>
                            {uploading ? "Scoring…" : "Upload and score"}
                        </button>
                        <span className="text-base-content/40 text-xs">
                            The first upload compiles the model and can take a while.
                        </span>
                    </form>

                    {upload_error && (
                        <div role="alert" className="alert alert-error rounded-box">
                            <span>{upload_error}</span>
                        </div>
                    )}

                    {failed.length > 0 && (
                        <div role="alert" className="alert alert-warning rounded-box">
                            <ul>
                                {failed.map((_item) => (
                                    <li key={_item.file_name}>
                                        <code>{_item.file_name}</code>: {_item.error}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                                Frames · {images.length} captured
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                                <select
                                    value={mode}
                                    onChange={(_event) => setMode(_event.target.value)}
                                    className="select select-xs"
                                >
                                    {Object.keys(strip_modes).map((_key) => (
                                        <option key={_key} value={_key}>
                                            {_key}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className="btn btn-xs"
                                    disabled={images.length === 0 || current_index <= 0}
                                    onClick={() => setCursor(Math.max(0, current_index - 1))}
                                >
                                    Prev
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-xs"
                                    disabled={images.length === 0 || current_index >= last_index}
                                    onClick={() => setCursor(Math.min(last_index, current_index + 1))}
                                >
                                    Next
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-xs btn-outline"
                                    disabled={cursor === null}
                                    onClick={() => setCursor(null)}
                                >
                                    Follow live
                                </button>
                            </div>
                        </div>

                        {images.length === 0 ? (
                            <div className="border-base-300 text-base-content/30 flex aspect-video w-full items-center justify-center rounded-xl border-2 border-dashed text-sm">
                                No frames yet
                            </div>
                        ) : (
                            <ImageStrip images={images} current_index={current_index} offsets={offsets} />
                        )}
                    </div>

                    <HistoryStrip
                        images={images}
                        threshold={threshold}
                        current_index={current_index}
                        onSelect={setCursor}
                    />

                    <div className="flex flex-col gap-2">
                        <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                            Statistics
                        </span>
                        <LiveCharts images={images} threshold={threshold} onThresholdChange={setThreshold} />
                    </div>
                </div>
            </div>
        </>
    );
}
