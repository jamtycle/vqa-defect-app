"use client";

import { media_url } from "@/lib/media";
import type { LiveImage } from "@/stores/live";

type Props = {
    images: LiveImage[];
    current_index: number;
    offsets?: number[];
};

const slot_label = (_offset: number) => {
    if (_offset === 0) return "Latest capture";
    if (_offset === -1) return "Previous cycle";
    if (_offset < 0) return `${Math.abs(_offset)} cycles ago`;
    return `${_offset} cycle ahead`;
};

export default function ImageStrip({ images, current_index, offsets = [-2, -1, 0] }: Props) {
    const ordered = [...offsets].sort((_a, _b) => _a - _b);

    return (
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${ordered.length}, minmax(0, 1fr))` }}>
            {ordered.map((_offset) => {
                const image = images[current_index + _offset];
                return (
                    <figure key={_offset} className="flex flex-col gap-2">
                        <figcaption className="flex items-center justify-between gap-2">
                            <span
                                className={`truncate text-xs font-medium tracking-wide uppercase ${
                                    _offset === 0 ? "text-primary" : "text-base-content/60"
                                }`}
                            >
                                {slot_label(_offset)}
                            </span>
                            {typeof image?.confidence === "number" && (
                                <span className="font-mono text-xs tabular-nums">{image.confidence.toFixed(3)}</span>
                            )}
                        </figcaption>

                        {image ? (
                            <>
                                <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={media_url(image.image_path, "min")}
                                        alt={image.image_path}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <details className="text-xs">
                                    <summary className="text-base-content/50 cursor-pointer">raw_result</summary>
                                    <pre className="bg-base-300 mt-1 max-h-48 overflow-auto rounded-lg p-2">
                                        {JSON.stringify(image.raw_result ?? null, null, 2)}
                                    </pre>
                                </details>
                            </>
                        ) : (
                            <div className="border-base-300 text-base-content/30 flex aspect-square w-full items-center justify-center rounded-xl border-2 border-dashed text-sm">
                                empty
                            </div>
                        )}
                    </figure>
                );
            })}
        </div>
    );
}
