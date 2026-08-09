"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { FaCogs, FaStream } from "react-icons/fa";
import { IoExtensionPuzzle } from "react-icons/io5";
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const SECTIONS = [
    { segment: "processes", label: "Processes", href: "/processes", Icon: FaCogs },
    { segment: "parts", label: "Parts", href: "/parts", Icon: IoExtensionPuzzle },
    { segment: "pipelines", label: "Pipelines", href: "/pipelines", Icon: FaStream },
];

const queryClient = new QueryClient();

type Props = { email: string | null; sign_out: () => Promise<void>; children: ReactNode };

export default function Shell({ email, sign_out, children }: Props) {
    const segment = useSelectedLayoutSegment();
    const current = SECTIONS.find((_section) => _section.segment === segment);

    return (
        <QueryClientProvider client={queryClient}>
            <div className="drawer lg:drawer-open">
                <input id="app-drawer" type="checkbox" className="drawer-toggle" />

                <div className="drawer-content flex h-screen min-w-0 flex-col">
                    <nav className="navbar bg-base-300 w-full shrink-0">
                        <label htmlFor="app-drawer" aria-label="open sidebar" className="btn btn-square btn-ghost">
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
                                <path d="M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" />
                                <path d="M9 4v16" />
                                <path d="M14 10l2 2l-2 2" />
                            </svg>
                        </label>
                        <span className="flex-1 px-4 text-base font-semibold">{current?.label ?? "App"}</span>
                        {email && (
                            <div className="flex items-center gap-2 pr-2">
                                <span className="text-base-content/50 hidden text-sm sm:inline">{email}</span>
                                <form action={sign_out}>
                                    <button type="submit" className="btn btn-ghost btn-sm">
                                        Sign out
                                    </button>
                                </form>
                            </div>
                        )}
                    </nav>

                    <div className="min-h-0 flex-1 p-4">{children}</div>
                </div>

                <div className="drawer-side is-drawer-close:overflow-visible z-20">
                    <label htmlFor="app-drawer" aria-label="close sidebar" className="drawer-overlay" />
                    <div className="bg-base-200 is-drawer-close:w-14 is-drawer-open:w-64 flex min-h-full flex-col items-start">
                        <ul className="menu w-full grow">
                            {SECTIONS.map(({ segment: _segment, label, href, Icon }) => (
                                <li key={_segment}>
                                    <Link
                                        href={href}
                                        data-tip={label}
                                        className={`is-drawer-close:tooltip is-drawer-close:tooltip-right ${
                                            segment === _segment ? "bg-primary/50 border-primary border" : ""
                                        }`}
                                    >
                                        <Icon className="my-1.5 inline-block size-4" />
                                        <span className="is-drawer-close:hidden">{label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </QueryClientProvider>
    );
}
