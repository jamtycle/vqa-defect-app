"use client";

import { getProcesses } from "@/actions/processes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

type Process = Awaited<ReturnType<typeof getProcesses>>[number];

const DEVIATION_THRESHOLD = 80;

const PLACEHOLDER_HISTORY = [
    { id: 1, cycle: "1 - Cycle XYZ", deviation: 12 },
    { id: 2, cycle: "2 - Cycle XYZ", deviation: 45 },
    { id: 3, cycle: "3 - Cycle XYZ", deviation: 83 },
    { id: 4, cycle: "4 - Cycle YZX", deviation: 91 },
    { id: 5, cycle: "5 - Cycle YZX", deviation: 67 },
    { id: 6, cycle: "6 - Cycle YZX", deviation: 22 },
    { id: 7, cycle: "7 - Cycle ZXY", deviation: 88 },
    { id: 8, cycle: "8 - Cycle ZYX", deviation: 5 },
];

function formatDate(iso: string) {
    return new Date(iso).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
}

function formatElapsed(startIso: string, now: Date) {
    const diff = Math.max(0, now.getTime() - new Date(startIso).getTime());
    const h = Math.floor(diff / 3_600_000);
    const m = Math.floor((diff % 3_600_000) / 60_000);
    const s = Math.floor((diff % 60_000) / 1_000);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function useLiveClock() {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);
    return now;
}

const FRAMES = ["/frame_0000.jpg", "/frame_0004.jpg"];

function ImagePlaceholder() {
    const [src] = useState(() => FRAMES[Math.floor(Math.random() * FRAMES.length)]);
    return (
        <div className="relative aspect-square w-full overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-full w-full object-cover" />
        </div>
    );
}

export default function Page() {
    const [selected, setSelected] = useState<Process | null>(null);
    const now = useLiveClock();

    const {
        data: processes,
        isPending,
        isError,
    } = useQuery({
        queryKey: ["processes"],
        queryFn: () => getProcesses(),
    });

    return (
        <div className="flex h-[calc(100vh-4rem)] gap-4">
            {/* Process list — 1/3 width */}
            <div className="bg-base-200 flex w-1/3 min-w-0 flex-col gap-3 rounded-2xl p-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Processes</h2>
                    <button className="btn btn-primary btn-sm">+ Add process</button>
                </div>

                <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
                    {isPending && (
                        <div className="flex justify-center py-8">
                            <span className="loading loading-spinner loading-md" />
                        </div>
                    )}

                    {isError && (
                        <div className="alert alert-error rounded-box">
                            <span>Failed to load processes.</span>
                        </div>
                    )}

                    {!isPending && !isError && processes?.length === 0 && (
                        <div className="text-base-content/50 py-8 text-center text-sm">
                            No processes yet. Add one to get started.
                        </div>
                    )}

                    {processes?.map((process) => {
                        const running = !process.end_datetime;
                        return (
                            <button
                                key={process.id}
                                onClick={() => setSelected(process)}
                                className={[
                                    "rounded-box flex w-full items-center justify-between border px-4 py-3 text-left transition-colors",
                                    selected?.id === process.id
                                        ? "border-primary bg-primary/10"
                                        : "border-base-300 bg-base-100 hover:border-primary/50 hover:bg-base-200",
                                ].join(" ")}
                            >
                                <div className="flex min-w-0 flex-col">
                                    <span className="truncate font-medium">{process.name ?? "Unnamed process"}</span>
                                    <span className="text-base-content/50 truncate text-xs">
                                        {formatDate(process.start_datetime)}
                                    </span>
                                </div>
                                <div
                                    className={`badge badge-sm ml-2 shrink-0 ${running ? "badge-success" : "badge-ghost"}`}
                                >
                                    {running ? "running" : "done"}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Monitor panel — takes remaining space */}
            <div className="border-base-300 bg-base-200 flex min-h-0 flex-1 flex-col gap-4 rounded-2xl border p-5">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Monitor</h2>
                    <div className="flex items-center gap-2">
                        {selected && (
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
                                    {formatElapsed(selected.start_datetime, now)}
                                </span>
                                <span className="text-base-content/40 text-xs">
                                    {new Date(selected.start_datetime).toLocaleDateString(undefined, {
                                        dateStyle: "medium",
                                    })}
                                </span>
                            </div>
                        )}
                        <div className="bg-base-300 rounded-box flex items-center gap-2 px-3 py-1.5">
                            <span className="bg-success h-2 w-2 animate-pulse rounded-full" />
                            <span className="font-mono text-sm tabular-nums">
                                {now.toLocaleTimeString(undefined, {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit",
                                })}
                            </span>
                            <span className="text-base-content/40 text-xs">
                                {now.toLocaleDateString(undefined, { dateStyle: "medium" })}
                            </span>
                        </div>
                    </div>
                </div>

                {selected ? (
                    <>
                        {/* Current cycle images */}
                        <div className="grid min-h-0 flex-1 grid-cols-3 gap-4">
                            <div className="flex flex-col gap-2">
                                <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                                    Latest capture
                                </span>
                                <ImagePlaceholder />
                            </div>
                            <div className="flex flex-col gap-2">
                                <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                                    Previous cycle
                                </span>
                                <ImagePlaceholder />
                            </div>
                            <div className="flex flex-col gap-2">
                                <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                                    2 cycles ago
                                </span>
                                <ImagePlaceholder />
                            </div>
                        </div>

                        {/* History strip */}
                        <div className="flex flex-col gap-2">
                            <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                                Cycle history
                            </span>
                            <div className="flex gap-3 overflow-x-auto pb-1">
                                {PLACEHOLDER_HISTORY.map((item) => {
                                    const exceeded = item.deviation >= DEVIATION_THRESHOLD;
                                    return (
                                        <div
                                            key={item.id}
                                            className={[
                                                "bg-base-300 flex w-32 shrink-0 flex-col gap-1.5 rounded-xl p-2 transition-colors",
                                                exceeded ? "ring-error ring-2" : "ring-1 ring-transparent",
                                            ].join(" ")}
                                        >
                                            <div className="aspect-square overflow-hidden rounded-lg">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={FRAMES[item.id % FRAMES.length]}
                                                    alt=""
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-0.5 px-0.5">
                                                <span className="truncate text-xs font-medium">{item.cycle}</span>
                                                <span
                                                    className={`text-xs font-semibold ${exceeded ? "text-error" : "text-base-content/50"}`}
                                                >
                                                    {item.deviation}% deviation
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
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
                                d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3"
                            />
                        </svg>
                        <span className="text-base-content/40 text-sm">Select a process to start monitoring</span>
                    </div>
                )}
            </div>
        </div>
    );
}
