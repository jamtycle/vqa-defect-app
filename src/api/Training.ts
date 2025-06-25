const uploadTrainingImages = async (_body: FormData) => {
    const res = await fetch(`${import.meta.env.VITE_TRAINING_API_URL}/train/upload`, {
        method: "POST",
        headers: { accept: "application/json" },
        body: _body,
    });
    const content = await res.json();
    if (!res.ok) throw content;
    return content;
};

const startTraining = async (_part_id: string) => {
    const res = await fetch(`${import.meta.env.VITE_TRAINING_API_URL}/train/perform?part_id=${_part_id}`, {
        method: "POST",
        headers: { accept: "application/json" },
    });
    const content = await res.json();
    return content;
};

export { uploadTrainingImages, startTraining };
