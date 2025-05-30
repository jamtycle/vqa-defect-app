import { useEffect, useState } from "react";
import { CgClose } from "react-icons/cg";
import { executeGQL, type GQLEdge } from "../api/Graphql";

export default function ProcessModal() {
    const [cameraList, setCameraList] = useState<GQLEdge[]>([]);
    const [camera, setCamera] = useState<string>("");

    const [partList, setPartList] = useState<GQLEdge[]>([]);
    const [part, setPart] = useState<string>("");

    useEffect(() => {
        executeGQL<"partsCollection">({
            query: `query {
                        partsCollection {
                            edges {
                                node {
                                    nodeId
                                    part_name
                                    active
                                }
                            cursor
                            }
                        }
                    }`,
        }).then((x) => setPartList(x.edges));

        executeGQL<"camerasCollection">({
            query: `query {
                        camerasCollection {
                            edges {
                            node {
                                nodeId
                                camera_name
                                camera_serial
                                active
                            }
                            cursor
                            }
                        }
                    }`,
        }).then((x) => setCameraList(x.edges));
    }, []);

    function handleClose(): void {
        setCamera("");
        setPart("");
    }

    function hanldeStartNewProcess(): void {
        throw new Error("Function not implemented.");
    }

    return (
        <dialog id="new_process" className="modal" onClose={handleClose}>
            <div className="modal-box">
                <form method="dialog">
                    <button className="btn btn-sm btn-circle btn-ghost absolute top-2 right-2">
                        <CgClose className="size-5" />
                    </button>
                </form>
                <div className="flex flex-col gap-5">
                    <h3 className="text-2xl font-bold">Start New Process</h3>
                    <div>
                        <fieldset className="fieldset">
                            <legend className="fieldset-legend">Cameras</legend>
                            <select
                                // defaultValue="Pick a Camera"
                                value={camera}
                                className={`select w-full ${camera ? "select-primary" : ""}`}
                                onChange={(e) => setCamera(e.currentTarget.value)}
                            >
                                <option value="" disabled={true}>
                                    Pick a Camera
                                </option>
                                {cameraList.map((x, i) => (
                                    <option key={i} value={x.node.camera_serial as string}>
                                        {x.node.camera_name as string}
                                    </option>
                                ))}
                            </select>
                        </fieldset>
                        <fieldset className="fieldset">
                            <legend className="fieldset-legend">Parts</legend>
                            <select
                                // defaultValue="Pick a Part"
                                value={part}
                                className={`select w-full ${part ? "select-primary" : ""}`}
                                onChange={(e) => setPart(e.currentTarget.value)}
                            >
                                <option value="" disabled={true}>
                                    Pick a Part
                                </option>
                                {partList.map((x, i) => (
                                    <option key={i} value={x.node.nodeId as string}>
                                        {x.node.part_name as string}
                                    </option>
                                ))}
                            </select>
                        </fieldset>
                    </div>
                    <button className="btn btn-block btn-lg btn-primary" onClick={hanldeStartNewProcess}>
                        Start Process
                    </button>
                </div>
            </div>
            <form method="dialog" className="modal-backdrop">
                <button>close</button>
            </form>
        </dialog>
    );
}
