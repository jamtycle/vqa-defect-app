"use client";

import { media_url, file_name_of } from "@/lib/media";
import type { LiveImage } from "@/stores/live";

type Props = {
    images: LiveImage[];
    threshold: number;
    current_index: number;
    onSelect: (_index: number) => void;
};

export default function HistoryStrip({ images, threshold, current_index, onSelect }: Props) {
    if (images.length === 0) return null;

    return (
        <div className="flex flex-col gap-2">
            <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">Capture history</span>
            <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((_image, _index) => {
                    const scored = typeof _image.confidence === "number";
                    const exceeded = scored && _image.confidence! >= threshold;
                    return (
                        <button
                            key={_image.image_path}
                            type="button"
                            onClick={() => onSelect(_index)}
                            className={[
                                "bg-base-300 flex w-32 shrink-0 flex-col gap-1.5 rounded-xl p-2 text-left transition-colors",
                                exceeded ? "ring-error ring-2" : "ring-1 ring-transparent",
                                _index === current_index ? "outline-primary outline-2" : "",
                            ].join(" ")}
                        >
                            <div className="aspect-square overflow-hidden rounded-lg">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={media_url(_image.image_path, "thumbnail")}
                                    alt={_image.image_path}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div className="flex flex-col gap-0.5 px-0.5">
                                <span className="truncate text-xs font-medium" title={_image.image_path}>
                                    {_index + 1} · {file_name_of(_image.image_path)}
                                </span>
                                <span
                                    className={`text-xs font-semibold tabular-nums ${
                                        exceeded ? "text-error" : "text-base-content/50"
                                    }`}
                                >
                                    {scored ? `${_image.confidence!.toFixed(3)} confidence` : "unscored"}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
