"use client";

import { useEffect, useRef, useState } from "react";
import { error_message, post_json, request } from "@/lib/api-client";
import { train_job_schema, type AiModel, type TrainJob } from "@/lib/schemas";
import { format_date } from "@/lib/format";

type Props = { part_id: string; models: AiModel[]; initial_jobs: TrainJob[]; initial_error: string | null };

const active = (_job: TrainJob) => _job.status === "queued" || _job.status === "running";

export default function Training({ part_id, models, initial_jobs, initial_error }: Props) {
    const [jobs, setJobs] = useState<TrainJob[]>(initial_jobs);
    const [error, setError] = useState<string | null>(initial_error);
    const [model_id, setModelId] = useState(models[0]?.id ?? "");
    const [use_bulk, setUseBulk] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const jobs_ref = useRef(jobs);
    jobs_ref.current = jobs;

    useEffect(() => {
        const poll = async () => {
            const pending = jobs_ref.current.filter(active);
            if (pending.length === 0) return;
            const updates = await Promise.all(
                pending.map((_job) =>
                    request(`/parts/${part_id}/train/${_job.train_id}`, train_job_schema).catch(() => null),
                ),
            );
            setJobs((_current) =>
                _current.map((_job) => updates.find((_update) => _update?.train_id === _job.train_id) ?? _job),
            );
        };
        const id = setInterval(() => void poll(), 3000);
        return () => clearInterval(id);
    }, [part_id]);

    const on_submit = async (_event: React.FormEvent<HTMLFormElement>) => {
        _event.preventDefault();
        if (!model_id) return;
        const form_data = new FormData(_event.currentTarget);
        setSubmitting(true);
        try {
            const payload = use_bulk
                ? { model_id, bulk_sample_prefix: String(form_data.get("bulk_sample_prefix") ?? "").trim() }
                : { model_id, sample_prefix: `part-samples/${part_id}/` };
            const job = await post_json(`/parts/${part_id}/train`, train_job_schema, payload);
            setJobs((_current) => [job, ..._current]);
            setError(null);
        } catch (_error) {
            setError(error_message(_error));
        }
        setSubmitting(false);
    };

    return (
        <div className="flex max-w-2xl flex-col gap-5">
            <p className="text-base-content/60 text-sm">
                Trains a part-specific model from this part&apos;s samples. Runs in the API process, one at a time.
                The <code>models</code> storage bucket must hold the base model&apos;s artifact for this to succeed.
            </p>

            <form onSubmit={on_submit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-base-content/70 text-sm font-medium">Base model</label>
                    <select
                        value={model_id}
                        onChange={(_event) => setModelId(_event.target.value)}
                        required
                        className="select w-full"
                    >
                        <option value="" disabled>
                            Select a base model
                        </option>
                        {models.map((_model) => (
                            <option key={_model.id} value={_model.id}>
                                {_model.model_name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <label className="text-base-content/70 text-sm font-medium">Sample source</label>
                    <div className="flex flex-col gap-2">
                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="radio"
                                name="source"
                                className="radio radio-sm"
                                checked={!use_bulk}
                                onChange={() => setUseBulk(false)}
                            />
                            This part&apos;s samples
                        </label>
                        {!use_bulk && (
                            <input
                                readOnly
                                value={`part-samples/${part_id}/`}
                                className="input input-bordered ml-6 w-[calc(100%-1.5rem)] font-mono"
                            />
                        )}

                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="radio"
                                name="source"
                                className="radio radio-sm"
                                checked={use_bulk}
                                onChange={() => setUseBulk(true)}
                            />
                            Bulk prefix
                        </label>
                        {use_bulk && (
                            <input
                                name="bulk_sample_prefix"
                                required
                                placeholder="bulk-samples/…/"
                                className="input input-bordered ml-6 w-[calc(100%-1.5rem)] font-mono"
                            />
                        )}
                    </div>
                </div>
                <button type="submit" className="btn btn-primary mt-2 self-start" disabled={submitting || !model_id}>
                    {submitting ? "Starting…" : "Start training"}
                </button>
            </form>

            <div className="border-base-300 flex flex-col gap-2 border-t pt-4">
                <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                    Job history
                </span>
                {jobs.length === 0 ? (
                    <span className="text-base-content/50 py-4 text-sm">No training jobs yet.</span>
                ) : (
                    <ul className="flex flex-col gap-2">
                        {jobs.map((_job) => (
                            <li key={_job.train_id} className="bg-base-300 rounded-box flex flex-col gap-1 p-3 text-sm">
                                <div className="flex items-center justify-between gap-2">
                                    <code className="text-primary truncate font-mono text-xs">{_job.train_id}</code>
                                    <span
                                        className={`badge badge-sm ${
                                            _job.status === "done"
                                                ? "badge-success"
                                                : _job.status === "failed"
                                                  ? "badge-error"
                                                  : "badge-info"
                                        }`}
                                    >
                                        {_job.status}
                                    </span>
                                </div>
                                <span className="text-base-content/50 text-xs">
                                    started {format_date(_job.created_at)}
                                </span>
                                {_job.model_train_id && (
                                    <span className="font-mono text-xs">
                                        model_train_id: <code>{_job.model_train_id}</code>
                                    </span>
                                )}
                                {_job.error && <span className="text-error text-xs">{_job.error}</span>}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {error && (
                <div role="alert" className="alert alert-error fixed inset-x-4 bottom-4 z-50 shadow-lg sm:inset-x-auto sm:right-4 sm:max-w-md">
                    <span>{error}</span>
                    <button type="button" onClick={() => setError(null)} className="btn btn-sm btn-ghost">
                        Dismiss
                    </button>
                </div>
            )}
        </div>
    );
}
