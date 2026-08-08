"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type PanelItem = {
    id: string;
    href: string;
    title: string;
    subtitle: string;
    badge: { label: string; tone: "success" | "ghost" } | null;
};

type Props = {
    title: string;
    add_label: string;
    add_modal_id: string;
    items: PanelItem[];
    empty: string;
    error?: string | null;
};

export default function ListPanel({ title, add_label, add_modal_id, items, empty, error }: Props) {
    const pathname = usePathname();

    return (
        <div className="bg-base-200 flex w-1/3 min-w-0 flex-col gap-3 rounded-2xl p-5">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{title}</h2>
                <label htmlFor={add_modal_id} className="btn btn-primary btn-sm">
                    {add_label}
                </label>
            </div>

            <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
                {error && (
                    <div role="alert" className="alert alert-error rounded-box">
                        <span>{error}</span>
                    </div>
                )}

                {!error && items.length === 0 && (
                    <div className="text-base-content/50 py-8 text-center text-sm">{empty}</div>
                )}

                {items.map((_item) => {
                    const active = pathname === _item.href;
                    return (
                        <Link
                            key={_item.id}
                            href={_item.href}
                            className={[
                                "rounded-box flex w-full items-center justify-between border px-4 py-3 text-left transition-colors",
                                active
                                    ? "border-primary bg-primary/10"
                                    : "border-base-300 bg-base-100 hover:border-primary/50 hover:bg-base-200",
                            ].join(" ")}
                        >
                            <div className="flex min-w-0 flex-col">
                                <span className="truncate font-medium">{_item.title}</span>
                                <span className="text-base-content/50 truncate text-xs">{_item.subtitle}</span>
                            </div>
                            {_item.badge && (
                                <div
                                    className={`badge badge-sm ml-2 shrink-0 ${
                                        _item.badge.tone === "success" ? "badge-success" : "badge-ghost"
                                    }`}
                                >
                                    {_item.badge.label}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
