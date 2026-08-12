"use client";

import { useRef, useState } from "react";
import { error_message, request } from "@/lib/api-client";
import { sample_list_schema, sample_upload_schema, unknown_response_schema, type Sample } from "@/lib/schemas";

type Props = { part_id: string; initial: Sample[]; initial_error: string | null };
type PreviewableSample = Sample & { signed_url: string };

const DISPLAY_LIMIT = 50;

export default function Samples({ part_id, initial, initial_error }: Props) {
    const [samples, setSamples] = useState<Sample[]>(initial);
    const [error, setError] = useState<string | null>(initial_error);
    const [busy, setBusy] = useState(false);
    const input_ref = useRef<HTMLInputElement>(null);

    const previewable = samples.filter((_sample): _sample is PreviewableSample => _sample.signed_url !== null);
    const visible = previewable.slice(0, DISPLAY_LIMIT);

    const refresh = async () => {
        try {
            const page = await request(`/parts/${part_id}/samples`, sample_list_schema);
            setSamples(page.items);
        } catch (_error) {
            setError(error_message(_error));
        }
    };

    const on_upload = async (_event: React.FormEvent<HTMLFormElement>) => {
        _event.preventDefault();
        const files = Array.from(input_ref.current?.files ?? []);
        if (files.length === 0) return;

        const form_data = new FormData();
        for (const file of files) form_data.append("files", file);

        setBusy(true);
        try {
            const result = await request(`/parts/${part_id}/samples`, sample_upload_schema, {
                method: "POST",
                body: form_data,
            });
            if (input_ref.current) input_ref.current.value = "";
            setError(
                result.failed.length > 0 ? result.failed.map((_f) => `${_f.file_name}: ${_f.error}`).join("; ") : null,
            );
            await refresh();
        } catch (_error) {
            setError(error_message(_error));
        }
        setBusy(false);
    };

    const on_remove = async (_file_name: string) => {
        setBusy(true);
        try {
            await request(`/parts/${part_id}/samples/${encodeURIComponent(_file_name)}`, unknown_response_schema, {
                method: "DELETE",
            });
            setError(null);
        } catch (_error) {
            setError(error_message(_error));
        }
        await refresh();
        setBusy(false);
    };

    return (
        <div className="flex flex-col gap-3">
            <p className="text-sm opacity-70">
                Stored in the private <code>part-samples</code> bucket under <code>{part_id}/</code>, owned by the
                backend. There is no sample table. The path is the record.
            </p>

            {error && (
                <div role="alert" className="alert alert-error">
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={on_upload} className="flex items-center justify-between gap-2">
                <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                    Images
                    {previewable.length > 0 && (
                        <span className="text-base-content/40 ml-1">
                            (
                            {visible.length < previewable.length
                                ? `showing ${visible.length} of ${previewable.length}`
                                : previewable.length}
                            )
                        </span>
                    )}
                </span>
                <div className="flex items-center gap-2">
                    <input
                        ref={input_ref}
                        type="file"
                        name="files"
                        multiple
                        accept="image/*"
                        className="file-input file-input-xs"
                    />
                    <button type="submit" className="btn btn-primary btn-xs" disabled={busy}>
                        {busy ? "Working…" : "+ Add image"}
                    </button>
                </div>
            </form>

            {visible.length === 0 ? (
                <div className="border-base-300 text-base-content/30 flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed">
                    <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                        />
                    </svg>
                    <span className="text-sm">Choose files above to upload samples</span>
                </div>
            ) : (
                <ul className="grid grid-cols-3 gap-2">
                    {visible.map((_sample) => (
                        <li
                            key={_sample.sample_path}
                            className="group relative aspect-square overflow-hidden rounded-lg"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={_sample.signed_url}
                                alt={_sample.file_name}
                                className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 flex items-end justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                                <span className="truncate text-xs text-white" title={_sample.file_name}>
                                    {_sample.file_name}
                                </span>
                                <button
                                    type="button"
                                    className="btn btn-xs btn-error shrink-0"
                                    disabled={busy}
                                    onClick={() => void on_remove(_sample.file_name)}
                                >
                                    ✕
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
