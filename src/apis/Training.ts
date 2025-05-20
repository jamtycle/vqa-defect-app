import { url } from "./lib";

const uploadTrainingImages = async (_body: FormData) => {
    const res = await fetch(`${url}/train/upload`, {
        method: "POST",
        headers: { accept: "application/json" },
        body: _body,
    });
    const content = await res.json();
    if (!res.ok) throw content;
    return content;
};

const startTraining = async (_part_id: string) => {
    const res = await fetch(`${url}/train/perform?part_id=${_part_id}`, {
        method: "POST",
        headers: { accept: "application/json" },
    });
    const content = await res.json();
    return content;
};

export { uploadTrainingImages, startTraining };
