"use client";

import { useEffect, useRef, useState } from "react";
import { green_to_red } from "@/lib/colormap";

type Props = { src: string; alt: string; className?: string };

export default function ThermalFrame({ src, alt, className }: Props) {
    const canvas_ref = useRef<HTMLCanvasElement>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const image = new Image();
        image.crossOrigin = "anonymous";

        image.onload = () => {
            if (cancelled) return;
            const canvas = canvas_ref.current;
            const ctx = canvas?.getContext("2d");
            if (!canvas || !ctx) return;

            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(image, 0, 0);

            try {
                const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = frame.data;

                let min = 255;
                let max = 0;
                for (let i = 0; i < data.length; i += 4) {
                    if (data[i] < min) min = data[i];
                    if (data[i] > max) max = data[i];
                }
                const range = max - min || 1;

                for (let i = 0; i < data.length; i += 4) {
                    const [r, g, b] = green_to_red((data[i] - min) / range);
                    data[i] = r;
                    data[i + 1] = g;
                    data[i + 2] = b;
                }
                ctx.putImageData(frame, 0, 0);
            } catch {
                if (!cancelled) setFailed(true);
            }
        };
        image.onerror = () => {
            if (!cancelled) setFailed(true);
        };
        image.src = src;

        return () => {
            cancelled = true;
        };
    }, [src]);

    if (failed) {
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={src} alt={alt} className={className} style={{ imageRendering: "pixelated" }} />;
    }

    return (
        <canvas
            ref={canvas_ref}
            role="img"
            aria-label={alt}
            className={className}
            style={{ imageRendering: "pixelated" }}
        />
    );
}
