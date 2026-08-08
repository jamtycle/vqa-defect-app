import { notFound } from "next/navigation";
import { ApiError, error_message, request } from "@/lib/api-server";
import { process_detail_schema } from "@/lib/schemas";
import { stop_process } from "@/app/(app)/processes/actions";
import LiveView from "@/app/(app)/processes/[process_id]/live-view";

type Props = { params: Promise<{ process_id: string }>; searchParams: Promise<{ error?: string }> };

export default async function ProcessDetailPage({ params, searchParams }: Props) {
    const { process_id } = await params;
    const { error } = await searchParams;

    let detail;
    try {
        detail = await request(`/processes/${process_id}`, process_detail_schema);
    } catch (_error) {
        if (_error instanceof ApiError && _error.status === 404) notFound();
        return (
            <div role="alert" className="alert alert-error rounded-box">
                <span>{error_message(_error)}</span>
            </div>
        );
    }

    const running = detail.end_datetime === null;

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            {error && (
                <div role="alert" className="alert alert-error rounded-box">
                    <span>{error}</span>
                </div>
            )}

            <LiveView
                process_id={detail.id}
                name={detail.name ?? detail.id}
                start_datetime={detail.start_datetime}
                running={running}
                images_processed={detail.images_processed}
                stop_form={
                    running ? (
                        <form action={stop_process}>
                            <input type="hidden" name="process_id" value={detail.id} />
                            <input type="hidden" name="return_to" value={`/processes/${detail.id}`} />
                            <button type="submit" className="btn btn-sm btn-warning btn-outline">
                                Stop
                            </button>
                        </form>
                    ) : null
                }
            />
        </div>
    );
}
