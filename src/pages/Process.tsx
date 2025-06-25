import moment from "moment";
import { TbScan } from "react-icons/tb";
import { IoIosAdd } from "react-icons/io";
import ProcessModal from "../modal/ProcessModal";
import TimeElapsed from "../components/TimeElapsed";
import { AppContext } from "../contexts/AppProvider";
import { createRef, useContext, useEffect, useState, type ChangeEvent } from "react";
import { TiMediaPause, TiMediaPlay, TiMediaStop } from "react-icons/ti";
import { executeGQL, type GQLEdge, type GraphQLValue } from "../api/Graphql";

interface ProcessEntity {
    id: string;
    nodeId: string;
    start_date: Date;
    name: string;
    images_processed: number;
    status: "Running" | "Paused" | "Stopped";
    part_id: string;
    camera_id: string;
}

interface ImagesSummary {
    "no-defective": number;
    defective: number;
}

interface ProcessImage {
    message?: string;
    file?: string;
    data?: unknown;
    image?: string;
    image_ref?: string;
    label?: string;
    confidence?: number;
    model?: string;
}

export default function Process() {
    const fileInput = createRef<HTMLInputElement>();

    const app = useContext(AppContext);

    const [selectedProcess, setSelectedProcess] = useState<ProcessEntity | null>(null);
    const [activeProcesses, setActiveProcesses] = useState<GQLEdge<ProcessEntity>[]>();

    const [processSummary, setProcessSummary] = useState<ImagesSummary>({ "no-defective": 0, defective: 0 });
    const [processImages, setProcessImages] = useState<GQLEdge<ProcessImage>[]>([]);

    useEffect(() => {
        app.setTitle("Processes");
    }, [app]);

    useEffect(() => {
        executeGQL<"processesCollection", GraphQLValue<ProcessEntity>>({
            query: `query {
                        processesCollection {
                            edges {
                            node {
                                id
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
        }).then((x) => {
            console.log(x);
            setActiveProcesses(x.edges);
        });
    }, []);

    useEffect(() => {
        if (!selectedProcess) return;

        executeGQL<"brb_get_process_images", string>({
            query: `query {
                        brb_get_process_images(_process_id: ${selectedProcess.id})
                    }`,
        }).then((x) => setProcessSummary(x ? JSON.parse(x) : { "no-defective": 0, defective: 0 }));

        executeGQL<"process_imagesCollection", GraphQLValue<ProcessImage>>({
            query: `query {
                        process_imagesCollection(filter: {
                            process_id: {
                            eq: ${selectedProcess.id}
                            }
                        }) {
                            edges {
                            node {
                                img_ref
                                label
                                confidence
                                model        
                            }
                            }
                        }
                    }`,
        }).then((x) => setProcessImages(x.edges));
    }, [selectedProcess]);

    function handleNewProcess(): void {
        const modal = document.getElementById("new_process") as HTMLDialogElement;
        if (!modal) return;
        modal.showModal();
    }

    function handleManualScan(): void {
        if (!fileInput.current) return;
        fileInput.current.click();
    }

    function handleManualScanInput(event: ChangeEvent<HTMLInputElement>): void {
        const files = event.currentTarget.files;
        if (!files || !files.item(0)) return;

        const image = files.item(0);
        // TODO: send image to server for scan.
        console.log(image);
    }

    function handleGotoProcessHistory(): void {
        throw new Error("Function needs to be implemented in the future.");
    }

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
                    <div className="btn btn-primary btn-block mx-auto max-w-11/12" onClick={handleNewProcess}>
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
                                <div className="flex w-full items-center justify-between">
                                    <div className="grid w-lg max-w-40 grid-cols-[1fr_fit-content(100px)] gap-x-3 gap-y-2">
                                        <p>Non Defective</p>
                                        <p className="text-right">{processSummary["no-defective"]}</p>
                                        <p>Defective</p>
                                        <p className="text-right">{processSummary.defective}</p>
                                    </div>
                                    <input
                                        type="file"
                                        className="hidden"
                                        ref={fileInput}
                                        accept="image/png, image/jpeg"
                                        onChange={handleManualScanInput}
                                    />
                                    <button className="btn btn-secondary btn-lg" onClick={handleManualScan}>
                                        <TbScan className="size-7" />
                                        Manual Scan
                                    </button>
                                </div>
                            </div>
                            <div className="shadow-base-100 border-base-100 size-full rounded-2xl border-2 shadow-2xl">
                                {!processImages.at(-1)?.node.message && (
                                    <div className="flex size-full flex-col items-center justify-center gap-5">
                                        <p className="w-full text-center text-lg font-bold uppercase">Waiting for new images</p>
                                        <span className="loading loading-ring w-64"></span>
                                    </div>
                                )}
                                {processImages.at(-1)?.node.message && (
                                    <img
                                        className="rounded-2xl object-contain"
                                        src={
                                            processImages.at(-1)?.node.message == "manual-scan"
                                                ? `${import.meta.env.VITE_CLIENT_API_URL}/media/${selectedProcess.nodeId}/${processImages.at(-1)?.node.file}?size=original`
                                                : `data:image/png;base64,${processImages.at(-1)?.node.image}`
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
                                    <button className="btn btn-secondary btn-lg" onClick={handleGotoProcessHistory}>
                                        Goto process history
                                    </button>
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
