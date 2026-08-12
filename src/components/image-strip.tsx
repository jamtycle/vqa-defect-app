"use client";

import { media_url } from "@/lib/media";
import { model_summary, parse_thermal_result, svdd_summary } from "@/lib/thermal-result";
import { verdict_tone, type Verdict } from "@/lib/verdict";
import ThermalPanel from "@/components/thermal-panel";
import SvddPanel from "@/components/svdd-panel";
import ThermalFrame from "@/components/thermal-frame";
import FrameStrip from "@/components/frame-strip";
import ResultSection from "@/components/result-section";
import ResultSummary from "@/components/result-summary";
import RawOutput from "@/components/raw-output";
import type { LiveImage } from "@/stores/live";

type Props = {
    images: LiveImage[];
    current_index: number;
    offsets?: number[];
};

const slot_label = (_offset: number) => (_offset === 0 ? "Latest cycle" : "Previous cycle");

const VerdictBadge = ({ verdict }: { verdict: Verdict }) => (
    <span className={`badge badge-xs ${verdict_tone[verdict]}`}>{verdict}</span>
);

const Details = ({ image }: { image: LiveImage }) => {
    const thermal = parse_thermal_result(image.raw_result);

    return (
        <div className="flex flex-col gap-3">
            {thermal && <ResultSummary result={thermal} />}

            {thermal && thermal.frame_paths.length > 0 && (
                <ResultSection title={`Source frames · ${thermal.frame_paths.length}`} open>
                    <FrameStrip result={thermal} />
                </ResultSection>
            )}

            {thermal &&
                Object.entries(thermal.models).map(([_code, _output]) => (
                    <ResultSection
                        key={_code}
                        title={_code}
                        badge={<VerdictBadge verdict={model_summary(_output).verdict} />}
                    >
                        <ThermalPanel model_code={_code} output={_output} />
                    </ResultSection>
                ))}

            {thermal &&
                Object.entries(thermal.svdd).map(([_code, _output]) => (
                    <ResultSection
                        key={_code}
                        title={`${_code} · ${_output.results.length} frames`}
                        badge={<VerdictBadge verdict={svdd_summary(_output).verdict} />}
                    >
                        <SvddPanel model_code={_code} result={_output} />
                    </ResultSection>
                ))}

            <RawOutput raw_result={image.raw_result} />
        </div>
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
                    <div className="max-w-3xl min-w-0 flex-1 overflow-x-auto">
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
