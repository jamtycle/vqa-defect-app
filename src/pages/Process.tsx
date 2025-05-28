import { useContext, useEffect, useState } from "react";
import { AppContext } from "../contexts/AppProvider";
import { IoIosAdd } from "react-icons/io";
import moment from "moment";
import TimeElapsed from "../components/TimeElapsed";
import ProcessModal from "../modal/ProcessModal";
import { executeGQL, type GQLEdge } from "../api/Graphql";
import { TiMediaPause, TiMediaPlay, TiMediaStop } from "react-icons/ti";
import { TbScan } from "react-icons/tb";

interface ProcessEntity {
    nodeId: string;
    start_date: Date;
    name: string;
    images_processed: number;
    status: "Running" | "Paused" | "Stopped";
    part_id: string;
    camera_id: string;
}

interface ProcessImage {
    message: string;
    file: string;
    data: unknown;
    image: string;
}

export default function Process() {
    const app = useContext(AppContext);
    const [selectedProcess, setSelectedProcess] = useState<ProcessEntity | null>(null);
    const [activeProcesses, setActiveProcesses] = useState<GQLEdge<ProcessEntity>[]>();
    const [imagesProcessed, setImagesProcessed] = useState<ProcessImage[]>([]);
    const [lastDefectiveCount, setLastDefectiveCount] = useState<number | null>(null);

    useEffect(() => {
        app.setTitle("Processes");
    }, [app]);

    useEffect(() => {
        executeGQL<"processesCollection", ProcessEntity>({
            query: `query {
                        processesCollection {
                            edges {
                            node {
                                nodeId
                                start_date
                                name
                                images_processed
                                part_id
                                camera_id
                            }
                            cursor
                            }
                        }
                    }`,
        }).then((x) => setActiveProcesses(x.edges));
    }, []);

    return (
        <div className="absolute top-0 right-0 bottom-0 left-0 flex gap-3 p-3 select-none">
            <div className="relative flex size-full flex-col gap-2 overflow-auto lg:flex-row">
                <div className="bg-base-300 flex size-full max-h-1/3 basis-1/2 flex-col justify-between gap-4 rounded-2xl px-2 py-4 lg:max-h-screen">
                    <ul className="list rounded-box shadow-md">
                        {activeProcesses?.map((process, i) => (
                            <li
                                key={i}
                                className="list-row hover:bg-base-200 transition-all hover:cursor-pointer active:scale-95"
                                onClick={() => setSelectedProcess(process.node)}
                            >
                                <div>
                                    <p className="text-base font-bold">{process.node.name}</p>
                                    <div className="text-xs font-semibold uppercase opacity-60">
                                        {"Running for: "}
                                        <span className="t">
                                            <TimeElapsed startTime={moment(process.node.start_date)} />
                                        </span>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <div className="btn btn-primary btn-block mx-auto max-w-11/12">
                        <IoIosAdd className="size-7 min-h-7 min-w-7" />
                        Add New Process
                    </div>
                </div>
                <div className="divider lg:divider-horizontal m-0 w-full p-0"></div>
                <div className="bg-base-300 size-full rounded-2xl p-4 px-5">
                    {selectedProcess && (
                        <div className="flex size-full flex-col justify-between gap-5">
                            <div className="flex flex-col gap-4">
                                <div className="flex w-full items-end justify-between">
                                    <h6 className="text-2xl font-bold">{selectedProcess.name}</h6>
                                    <TimeElapsed startTime={moment(selectedProcess.start_date)} />
                                </div>
                                <div className="flex w-full justify-between">
                                    <div></div>
                                    <button className="btn btn-secondary btn-lg">
                                        <TbScan className="size-7" />
                                        Manual Scan
                                    </button>
                                </div>
                            </div>
                            <div className="shadow-base-100 border-base-100 size-full rounded-2xl border-2 shadow-2xl">
                                {!imagesProcessed.at(-1)?.message && (
                                    <div className="flex size-full flex-col items-center justify-center gap-5">
                                        <p className="w-full text-center text-lg font-bold uppercase">Waiting for new images</p>
                                        <span className="loading loading-ring w-64"></span>
                                    </div>
                                )}
                                {imagesProcessed.at(-1)?.message && (
                                    <img
                                        className="rounded-2xl object-contain"
                                        src={
                                            imagesProcessed.at(-1)?.message == "manual-scan"
                                                ? `${import.meta.env.VITE_API_URL}:8001/media/${selectedProcess.nodeId}/${imagesProcessed.at(-1)?.file}?size=original`
                                                : `data:image/png;base64,${imagesProcessed.at(-1)?.image}`
                                        }
                                    />
                                )}
                            </div>
                            <div className="mx-auto flex w-full justify-between gap-10">
                                <div>
                                    {selectedProcess.status === "Running" && (
                                        <>
                                            <button className="btn btn-primary btn-lg">
                                                <TiMediaPause className="size-7" />
                                                Pause
                                            </button>
                                        </>
                                    )}
                                    {selectedProcess.status === "Paused" && (
                                        <button className="btn btn-primary btn-lg">
                                            <TiMediaPlay className="size-7" />
                                            Play
                                        </button>
                                    )}
                                    <button className="btn btn-primary btn-lg">
                                        <TiMediaStop className="size-7" />
                                        Stop
                                    </button>
                                </div>
                                <div>
                                    <button className="btn btn-secondary btn-lg">Goto process history</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ProcessModal />
        </div>
    );
}
