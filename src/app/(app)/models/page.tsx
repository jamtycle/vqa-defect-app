import EmptyState from "@/components/empty-state";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function ModelsPage({ searchParams }: Props) {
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
                            d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3"
                        />
                    </svg>
                }
                message="Select a model to manage its trained artifacts"
            />
        </>
    );
}
