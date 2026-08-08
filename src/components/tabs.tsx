import Link from "next/link";

export type Tab = { key: string; label: string };

export default function Tabs({ base, current, tabs }: { base: string; current: string; tabs: Tab[] }) {
    return (
        <div role="tablist" className="tabs tabs-box w-fit">
            {tabs.map((_tab) => (
                <Link
                    key={_tab.key}
                    role="tab"
                    href={`${base}?tab=${_tab.key}`}
                    className={`tab ${current === _tab.key ? "tab-active" : ""}`}
                >
                    {_tab.label}
                </Link>
            ))}
        </div>
    );
}
