"use client";

import { media_url } from "@/lib/media";
import { parse_thermal_result } from "@/lib/thermal-result";
import ThermalPanel from "@/components/thermal-panel";
import ThermalFrame from "@/components/thermal-frame";
import type { LiveImage } from "@/stores/live";

type Props = {
    images: LiveImage[];
    current_index: number;
    offsets?: number[];
};

const slot_label = (_offset: number) => (_offset === 0 ? "Latest cycle" : "Previous cycle");

const Details = ({ image }: { image: LiveImage }) => {
    const thermal = parse_thermal_result(image.raw_result);
    return thermal ? (
        <ThermalPanel result={thermal} />
    ) : (
        <details className="text-xs">
            <summary className="text-base-content/50 cursor-pointer">raw_result</summary>
            <pre className="bg-base-300 mt-1 max-h-48 overflow-auto rounded-lg p-2">
                {JSON.stringify(image.raw_result ?? null, null, 2)}
            </pre>
        </details>
    );
};

export default function ImageStrip({ images, current_index, offsets = [-1, 0] }: Props) {
    const ordered = [...offsets].sort((_a, _b) => _a - _b);

    if (ordered.length === 1) {
        const image = images[current_index + ordered[0]];
        return (
            <div className="flex flex-col gap-4 lg:flex-row">
                <figure className="flex w-full flex-col gap-2 lg:max-w-sm lg:shrink-0">
                    <figcaption className="flex items-center justify-between gap-2">
                        <span className="text-primary truncate text-xs font-medium tracking-wide uppercase">
                            {slot_label(ordered[0])}
                        </span>
                        {typeof image?.confidence === "number" && (
                            <span className="font-mono text-xs tabular-nums">{image.confidence.toFixed(3)}</span>
                        )}
                    </figcaption>
                    {image ? (
                        <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                            <ThermalFrame
                                key={image.image_path}
                                src={media_url(image.image_path, "min")}
                                alt={image.image_path}
                                className="h-full w-full object-cover"
                            />
                        </div>
                    ) : (
                        <div className="border-base-300 text-base-content/30 flex aspect-square w-full items-center justify-center rounded-xl border-2 border-dashed text-sm">
                            empty
                        </div>
                    )}
                </figure>

                {image && (
                    <div className="min-w-0 max-w-3xl flex-1 overflow-x-auto">
                        <Details image={image} />
                    </div>
                )}
            </div>
        );
    }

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
                                    <ThermalFrame
                                        key={image.image_path}
                                        src={media_url(image.image_path, "min")}
                                        alt={image.image_path}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <Details image={image} />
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
