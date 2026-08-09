import EmptyState from "@/components/empty-state";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function PipelinesPage({ searchParams }: Props) {
    const { error } = await searchParams;

    return (
        <>
            {error && (
                <div role="alert" className="alert alert-error rounded-box mb-4">
                    <span>{error}</span>
                </div>
            )}
            <EmptyState
                icon={
                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21M6.75 5.25h10.5a1.5 1.5 0 011.5 1.5v10.5a1.5 1.5 0 01-1.5 1.5H6.75a1.5 1.5 0 01-1.5-1.5V6.75a1.5 1.5 0 011.5-1.5z"
                        />
                    </svg>
                }
                message="Select a pipeline to manage its steps"
            />
        </>
    );
}
