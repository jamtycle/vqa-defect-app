import { media_url, file_name_of } from "@/lib/media";
import { frame_rows, type ThermalResult } from "@/lib/thermal-result";
import { verdict_text } from "@/lib/verdict";
import ThermalFrame from "@/components/thermal-frame";

type Props = { result: ThermalResult };

export default function FrameStrip({ result }: Props) {
    const rows = frame_rows(result);

    return (
        <ol className="flex gap-2 overflow-x-auto pb-1">
            {rows.map((_row) => (
                <li key={_row.path} className="flex w-28 shrink-0 flex-col gap-1">
                    <div className="aspect-square w-full overflow-hidden rounded-lg" title={file_name_of(_row.path)}>
                        <ThermalFrame
                            src={media_url(_row.path, "thumbnail")}
                            alt={file_name_of(_row.path)}
                            className="h-full w-full object-cover"
                        />
                    </div>

                    <span className="font-mono text-[10px] font-semibold">image {_row.index + 1}</span>

                    <div className="flex flex-col gap-0.5">
                        {_row.verdicts.map((_entry) => (
                            <span key={_entry.code} className="font-mono text-[10px] leading-tight">
                                <span className="text-base-content/50">{_entry.code} </span>
                                <span
                                    className={_entry.verdict ? verdict_text[_entry.verdict] : "text-base-content/30"}
                                >
                                    ({_entry.verdict ?? "-"})
                                </span>
                            </span>
                        ))}
                    </div>
                </li>
            ))}
        </ol>
    );
}
