import { api_url } from "@/lib/env";

export type MediaSize = "default" | "thumbnail" | "min" | "original";

export const media_url = (_image_path: string, _size: MediaSize = "thumbnail") =>
    `${api_url}/media/${_image_path}?size=${_size}`;

export const live_socket_url = (_process_id: string) =>
    `${api_url.replace(/^http/, "ws")}/processes/${_process_id}/live`;

export const file_name_of = (_image_path: string) => _image_path.split("/").pop() ?? _image_path;
