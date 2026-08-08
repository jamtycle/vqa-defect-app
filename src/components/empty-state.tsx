import type { ReactNode } from "react";

export default function EmptyState({ icon, message }: { icon: ReactNode; message: string }) {
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-2">
            <span className="text-base-content/20 [&>svg]:h-16 [&>svg]:w-16">{icon}</span>
            <span className="text-base-content/40 text-sm">{message}</span>
        </div>
    );
}
