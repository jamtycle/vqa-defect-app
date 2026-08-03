"use client";

import { IoExtensionPuzzle } from "react-icons/io5";
import { FaCogs } from "react-icons/fa";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import QueryProvider from "./query-provider";

const SEGMENT_LABELS: Record<string, string> = {
    processes: "Processes",
    parts: "Parts",
};

export default function Layout({ children }: LayoutProps<"/">) {
    const segment = useSelectedLayoutSegment();
    const currentLabel = (segment && SEGMENT_LABELS[segment]) ?? "App";

    return (
        <div className="drawer lg:drawer-open">
            <input id="my-drawer-4" type="checkbox" className="drawer-toggle" />
            <div className="drawer-content">
                <nav className="navbar bg-base-300 w-full">
                    <label htmlFor="my-drawer-4" aria-label="open sidebar" className="btn btn-square btn-ghost">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            strokeWidth="2"
                            fill="none"
                            stroke="currentColor"
                            className="my-1.5 inline-block size-4"
                        >
                            <path d="M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"></path>
                            <path d="M9 4v16"></path>
                            <path d="M14 10l2 2l-2 2"></path>
                        </svg>
                    </label>
                    <span className="px-4 text-base font-semibold">{currentLabel}</span>
                </nav>

                <QueryProvider>
                    <div className="p-4">{children}</div>
                </QueryProvider>
            </div>

            <div className="drawer-side is-drawer-close:overflow-visible">
                <label htmlFor="my-drawer-4" aria-label="close sidebar" className="drawer-overlay"></label>
                <div className="bg-base-200 is-drawer-close:w-14 is-drawer-open:w-64 flex min-h-full flex-col items-start">
                    <ul className="menu w-full grow">
                        <li>
                            <Link
                                className={`is-drawer-close:tooltip is-drawer-close:tooltip-right ${segment === "processes" ? "bg-primary/50 border-primary border" : ""}`}
                                data-tip="Processes"
                                href="/app/processes"
                            >
                                <FaCogs className="my-1.5 inline-block size-4" />
                                <span className="is-drawer-close:hidden">Processes</span>
                            </Link>
                        </li>
                        <li>
                            <Link
                                className={`is-drawer-close:tooltip is-drawer-close:tooltip-right ${segment === "parts" ? "bg-primary/50 border-primary border" : ""}`}
                                data-tip="Parts"
                                href="/app/parts"
                            >
                                <IoExtensionPuzzle className="my-1.5 inline-block size-4" />
                                <span className="is-drawer-close:hidden">Parts</span>
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
