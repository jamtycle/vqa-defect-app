import { z } from "zod";
import { api_url } from "@/lib/env";

export class ApiError extends Error {
    readonly status: number;

    constructor(_status: number, _message: string) {
        super(_message);
        this.name = "ApiError";
        this.status = _status;
    }
}

const message_body = z.object({ message: z.string() });
const detail_body = z.object({
    detail: z.array(z.object({ loc: z.array(z.union([z.string(), z.number()])).optional(), msg: z.string() })),
});

const normalize_error = async (_response: Response) => {
    let body: unknown = null;
    try {
        body = await _response.json();
    } catch {
        return new ApiError(_response.status, `${_response.status} ${_response.statusText}`);
    }

    const flat = message_body.safeParse(body);
    if (flat.success) return new ApiError(_response.status, flat.data.message);

    const detail = detail_body.safeParse(body);
    if (detail.success) {
        const lines = detail.data.detail.map((_issue) => {
            const path = _issue.loc?.filter((_segment) => _segment !== "body").join(".");
            return path ? `${path}: ${_issue.msg}` : _issue.msg;
        });
        return new ApiError(_response.status, lines.join("; "));
    }

    return new ApiError(_response.status, `${_response.status} ${_response.statusText}`);
};

export const request = async <T>(
    _path: string,
    _schema: z.ZodType<T>,
    _init?: RequestInit,
    _token?: string | null,
): Promise<T> => {
    const headers = new Headers(_init?.headers);
    if (_token) headers.set("Authorization", `Bearer ${_token}`);

    let response: Response;
    try {
        response = await fetch(`${api_url}${_path}`, { cache: "no-store", ..._init, headers });
    } catch {
        throw new ApiError(0, `Cannot reach the backend at ${api_url}. Is it running?`);
    }

    if (!response.ok) throw await normalize_error(response);

    const raw_text = await response.text();
    let body: unknown = null;
    if (raw_text !== "") {
        try {
            body = JSON.parse(raw_text);
        } catch {
            throw new ApiError(response.status, `Non-JSON response from ${_path}.`);
        }
    }

    const parsed = _schema.safeParse(body);
    if (!parsed.success) {
        const lines = z.prettifyError(parsed.error).split("\n");
        const shown = lines.slice(0, 6).join("\n");
        const rest = lines.length > 6 ? `\n… and ${lines.length - 6} more` : "";
        throw new ApiError(response.status, `Unexpected response shape from ${_path}: ${shown}${rest}`);
    }
    return parsed.data;
};

export const post_json = <T>(_path: string, _schema: z.ZodType<T>, _body: unknown, _token?: string | null) =>
    request(
        _path,
        _schema,
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(_body) },
        _token,
    );

export const patch_json = <T>(_path: string, _schema: z.ZodType<T>, _body: unknown, _token?: string | null) =>
    request(
        _path,
        _schema,
        { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(_body) },
        _token,
    );

export const put_json = <T>(_path: string, _schema: z.ZodType<T>, _body: unknown, _token?: string | null) =>
    request(
        _path,
        _schema,
        { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(_body) },
        _token,
    );

export const error_message = (_error: unknown) =>
    _error instanceof ApiError || _error instanceof Error ? _error.message : "Unexpected error.";
