"use client";

import { getPartModelTrain, getParts } from "@/actions/parts";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

type Part = Awaited<ReturnType<typeof getParts>>[number];
type ModelTrain = Awaited<ReturnType<typeof getPartModelTrain>>;

type Cycle = { id: string; name: string };
type CycleImage = { id: string; url: string; fileName: string; isPlaceholder?: boolean };

const FRAMES = ["/frame_0000.jpg", "/frame_0004.jpg"];

const SAMPLE_CYCLE: Cycle = { id: "sample-001", name: "Cycle 001" };
const PLACEHOLDER_IMAGES: CycleImage[] = [
    { id: "ph-1", url: FRAMES[0], fileName: "", isPlaceholder: true },
    { id: "ph-2", url: FRAMES[1], fileName: "", isPlaceholder: true },
    { id: "ph-3", url: FRAMES[0], fileName: "", isPlaceholder: true },
];

function formatTrainTime(ms: number): string {
    const h = Math.floor(ms / 3_600_000);
    const m = Math.floor((ms % 3_600_000) / 60_000);
    const s = Math.floor((ms % 60_000) / 1_000);
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
}

function cfg(model: ModelTrain | undefined): Record<string, unknown> {
    const raw = model?.model_config;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    return raw as Record<string, unknown>;
}

// --- sub-components ---

function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="bg-base-300 flex min-w-28 shrink-0 flex-col gap-0.5 rounded-xl px-4 py-3">
            <span className="text-base-content/50 text-xs font-medium tracking-wide uppercase">{label}</span>
            <span className="text-base-content text-lg font-semibold tabular-nums">{value}</span>
        </div>
    );
}

function AddCycleRow({ onAdd }: { onAdd: (name: string) => void }) {
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState("");

    function submit() {
        const trimmed = value.trim();
        if (!trimmed) return;
        onAdd(trimmed);
        setValue("");
        setOpen(false);
    }

    if (!open) {
        return (
            <button
                onClick={() => setOpen(true)}
                className="btn btn-ghost btn-sm text-primary w-full justify-start gap-1"
            >
                + Add cycle
            </button>
        );
    }

    return (
        <div className="flex gap-1">
            <input
                autoFocus
                className="input input-sm input-bordered flex-1"
                placeholder="Cycle name"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") submit();
                    if (e.key === "Escape") {
                        setOpen(false);
                        setValue("");
                    }
                }}
            />
            <button className="btn btn-primary btn-sm" onClick={submit}>
                Add
            </button>
            <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                    setOpen(false);
                    setValue("");
                }}
            >
                ✕
            </button>
        </div>
    );
}

function ImageGrid({ images, onAdd }: { images: CycleImage[]; onAdd: (imgs: CycleImage[]) => void }) {
    const inputRef = useRef<HTMLInputElement>(null);

    function handleFiles(files: FileList | null) {
        if (!files) return;
        const added: CycleImage[] = Array.from(files).map((f) => ({
            id: crypto.randomUUID(),
            url: URL.createObjectURL(f),
            fileName: f.name,
        }));
        onAdd(added);
    }

    const uploadedCount = images.filter((i) => !i.isPlaceholder).length;

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                    Images
                    {uploadedCount > 0 && (
                        <span className="text-base-content/40 ml-1">({uploadedCount})</span>
                    )}
                </span>
                <button className="btn btn-primary btn-xs" onClick={() => inputRef.current?.click()}>
                    + Add image
                </button>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                />
            </div>

            {images.length === 0 ? (
                <button
                    onClick={() => inputRef.current?.click()}
                    className="border-base-300 text-base-content/30 hover:border-primary/40 hover:text-primary/50 flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed transition-colors"
                >
                    <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                        />
                    </svg>
                    <span className="text-sm">Drop images here or click to upload</span>
                </button>
            ) : (
                <div className="grid grid-cols-3 gap-2">
                    {images.map((img) =>
                        img.isPlaceholder ? (
                            <div key={img.id} className="aspect-square overflow-hidden rounded-lg">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={img.url} alt="" className="h-full w-full object-cover" />
                            </div>
                        ) : (
                            <div key={img.id} className="group relative aspect-square overflow-hidden rounded-lg">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={img.url} alt={img.fileName} className="h-full w-full object-cover" />
                                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/50 to-transparent p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                                    <span className="truncate text-xs text-white">{img.fileName}</span>
                                </div>
                            </div>
                        )
                    )}
                    <button
                        onClick={() => inputRef.current?.click()}
                        className="border-base-300 text-base-content/30 hover:border-primary/40 hover:text-primary/50 flex aspect-square items-center justify-center rounded-lg border-2 border-dashed transition-colors"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
}

function PartDetail({ part }: { part: Part }) {
    const [activeTab, setActiveTab] = useState<"cycles" | "training">("cycles");
    const [cycles, setCycles] = useState<Cycle[]>([SAMPLE_CYCLE]);
    const [selectedCycle, setSelectedCycle] = useState<Cycle | null>(SAMPLE_CYCLE);
    const [imagesByCycle, setImagesByCycle] = useState<Record<string, CycleImage[]>>({
        [SAMPLE_CYCLE.id]: [...PLACEHOLDER_IMAGES],
    });

    const [epochs, setEpochs] = useState(50);
    const [learningRate, setLearningRate] = useState(0.001);
    const [batchSize, setBatchSize] = useState(32);
    const [isTraining, setIsTraining] = useState(false);
    const [trainStarted, setTrainStarted] = useState(false);

    const { data: modelTrain } = useQuery({
        queryKey: ["model_train", part.default_model_id],
        queryFn: () => getPartModelTrain(part.default_model_id),
    });

    const modelCfg = cfg(modelTrain);

    useEffect(() => {
        if (!modelTrain) return;
        const c = cfg(modelTrain);
        if (c.epochs != null) setEpochs(Number(c.epochs));
        if (c.learning_rate != null) setLearningRate(Number(c.learning_rate));
        if (c.batch_size != null) setBatchSize(Number(c.batch_size));
    }, [modelTrain]);

    function addCycle(name: string) {
        const c = { id: crypto.randomUUID(), name };
        setCycles((prev) => [...prev, c]);
        setSelectedCycle(c);
    }

    function addImages(cycleId: string, imgs: CycleImage[]) {
        setImagesByCycle((prev) => ({
            ...prev,
            [cycleId]: [...(prev[cycleId] ?? []).filter((i) => !i.isPlaceholder), ...imgs],
        }));
    }

    async function handleStartTraining() {
        setIsTraining(true);
        setTrainStarted(false);
        // Placeholder — training API call goes here
        await new Promise((r) => setTimeout(r, 1500));
        setIsTraining(false);
        setTrainStarted(true);
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            {/* Part header */}
            <div className="flex items-center gap-3">
                <div className="flex min-w-0 flex-col">
                    <h2 className="truncate text-lg font-semibold">{part.part_name}</h2>
                    <span className="text-base-content/40 truncate font-mono text-xs">{part.id}</span>
                </div>
                <div className={`badge badge-sm ml-auto shrink-0 ${part.enable ? "badge-success" : "badge-ghost"}`}>
                    {part.enable ? "active" : "off"}
                </div>
            </div>

            {/* Stat cards */}
            <div className="flex gap-3 overflow-x-auto pb-1">
                <StatCard
                    label="Accuracy"
                    value={modelCfg.accuracy != null ? `${Number(modelCfg.accuracy).toFixed(1)}%` : "—"}
                />
                <StatCard
                    label="Train time"
                    value={modelTrain ? formatTrainTime(modelTrain.total_train_time_ms) : "—"}
                />
                <StatCard label="Epochs" value={modelCfg.epochs != null ? String(modelCfg.epochs) : "—"} />
                <StatCard
                    label="Learning rate"
                    value={modelCfg.learning_rate != null ? String(modelCfg.learning_rate) : "—"}
                />
                <StatCard
                    label="Batch size"
                    value={modelCfg.batch_size != null ? String(modelCfg.batch_size) : "—"}
                />
            </div>

            {/* Tabs */}
            <div role="tablist" className="tabs tabs-box w-fit">
                <button
                    role="tab"
                    className={`tab ${activeTab === "cycles" ? "tab-active" : ""}`}
                    onClick={() => setActiveTab("cycles")}
                >
                    Cycles
                </button>
                <button
                    role="tab"
                    className={`tab ${activeTab === "training" ? "tab-active" : ""}`}
                    onClick={() => setActiveTab("training")}
                >
                    Training
                </button>
            </div>

            {/* Tab content */}
            <div className="min-h-0 flex-1 overflow-y-auto">
                {activeTab === "cycles" ? (
                    <div className="flex min-h-full gap-4">
                        {/* Cycles sidebar */}
                        <div className="bg-base-300 flex w-44 shrink-0 flex-col gap-1 rounded-xl p-3">
                            <span className="text-base-content/60 mb-1 px-1 text-xs font-medium tracking-wide uppercase">
                                Cycles
                            </span>

                            {cycles.map((c) => {
                                const uploaded = (imagesByCycle[c.id] ?? []).filter((i) => !i.isPlaceholder).length;
                                return (
                                    <button
                                        key={c.id}
                                        onClick={() => setSelectedCycle(c)}
                                        className={[
                                            "rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
                                            selectedCycle?.id === c.id
                                                ? "bg-primary text-primary-content font-medium"
                                                : "hover:bg-base-200 text-base-content",
                                        ].join(" ")}
                                    >
                                        <span className="block truncate">{c.name}</span>
                                        <span
                                            className={`text-xs ${selectedCycle?.id === c.id ? "text-primary-content/60" : "text-base-content/40"}`}
                                        >
                                            {uploaded} image{uploaded !== 1 ? "s" : ""}
                                        </span>
                                    </button>
                                );
                            })}

                            <div className="mt-auto pt-2">
                                <AddCycleRow onAdd={addCycle} />
                            </div>
                        </div>

                        {/* Image area */}
                        <div className="flex flex-1 flex-col">
                            {selectedCycle ? (
                                <ImageGrid
                                    images={imagesByCycle[selectedCycle.id] ?? []}
                                    onAdd={(imgs) => addImages(selectedCycle.id, imgs)}
                                />
                            ) : (
                                <div className="flex flex-1 flex-col items-center justify-center gap-2">
                                    <span className="text-base-content/40 text-sm">
                                        Select a cycle to view images
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    /* Training tab */
                    <div className="flex max-w-md flex-col gap-5">
                        {trainStarted && (
                            <div className="alert alert-success rounded-box">
                                <span>Training started successfully.</span>
                            </div>
                        )}

                        <div className="flex flex-col gap-1.5">
                            <label className="text-base-content/70 text-sm font-medium">Epochs</label>
                            <input
                                type="number"
                                className="input input-bordered w-full"
                                value={epochs}
                                min={1}
                                onChange={(e) => setEpochs(Number(e.target.value))}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-base-content/70 text-sm font-medium">Learning rate</label>
                            <input
                                type="number"
                                className="input input-bordered w-full"
                                value={learningRate}
                                step={0.0001}
                                min={0}
                                onChange={(e) => setLearningRate(Number(e.target.value))}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-base-content/70 text-sm font-medium">Batch size</label>
                            <input
                                type="number"
                                className="input input-bordered w-full"
                                value={batchSize}
                                min={1}
                                onChange={(e) => setBatchSize(Number(e.target.value))}
                            />
                        </div>

                        <button
                            className="btn btn-primary mt-2"
                            onClick={handleStartTraining}
                            disabled={isTraining}
                        >
                            {isTraining ? (
                                <>
                                    <span className="loading loading-spinner loading-sm" />
                                    Training…
                                </>
                            ) : (
                                "Start training"
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// --- page ---

export default function Page() {
    const [selected, setSelected] = useState<Part | null>(null);

    const {
        data: parts,
        isPending,
        isError,
    } = useQuery({
        queryKey: ["parts"],
        queryFn: () => getParts(),
    });

    return (
        <div className="flex h-[calc(100vh-4rem)] gap-4">
            {/* Parts list */}
            <div className="bg-base-200 flex w-1/3 min-w-0 flex-col gap-3 rounded-2xl p-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Parts</h2>
                    <button className="btn btn-primary btn-sm">+ Add part</button>
                </div>

                <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
                    {isPending && (
                        <div className="flex justify-center py-8">
                            <span className="loading loading-spinner loading-md" />
                        </div>
                    )}

                    {isError && (
                        <div className="alert alert-error rounded-box">
                            <span>Failed to load parts.</span>
                        </div>
                    )}

                    {!isPending && !isError && parts?.length === 0 && (
                        <div className="text-base-content/50 py-8 text-center text-sm">
                            No parts yet. Add one to get started.
                        </div>
                    )}

                    {parts?.map((part) => (
                        <button
                            key={part.id}
                            onClick={() => setSelected(part)}
                            className={[
                                "rounded-box flex w-full items-center justify-between border px-4 py-3 text-left transition-colors",
                                selected?.id === part.id
                                    ? "border-primary bg-primary/10"
                                    : "border-base-300 bg-base-100 hover:border-primary/50 hover:bg-base-200",
                            ].join(" ")}
                        >
                            <div className="flex min-w-0 flex-col">
                                <span className="truncate font-medium">{part.part_name}</span>
                                <span className="text-base-content/50 truncate text-xs">{part.id}</span>
                            </div>
                            <div
                                className={`badge badge-sm ml-2 shrink-0 ${part.enable ? "badge-success" : "badge-ghost"}`}
                            >
                                {part.enable ? "active" : "off"}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Detail panel */}
            <div className="border-base-300 bg-base-200 flex min-h-0 flex-1 flex-col rounded-2xl border p-5">
                {selected ? (
                    <PartDetail key={selected.id} part={selected} />
                ) : (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2">
                        <svg
                            className="text-base-content/20 h-16 w-16"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1}
                                d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z"
                            />
                        </svg>
                        <span className="text-base-content/40 text-sm">Select a part to manage its cycles</span>
                    </div>
                )}
            </div>
        </div>
    );
}
