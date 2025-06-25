const manualScan = async (_process_id: string, _body: FormData) => {
    const res = await fetch(`${import.meta.env.VITE_CLIENT_API_URL}/process/detect/${_process_id}`, {
        method: "POST",
        headers: { accept: "application/json" },
        body: _body,
    });
    const content = await res.json();
    if (!res.ok) throw content;
    return content;
};

export { manualScan };
