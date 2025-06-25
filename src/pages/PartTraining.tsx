import { useContext, useEffect, useState } from "react";
import { AppContext } from "../contexts/AppProvider";
import { IoIosAdd } from "react-icons/io";
import { executeGQL, type GQLEdge, type GraphQLValue } from "../api/Graphql";

interface PartEntity {
    id: string;
    nodeId: string;
    part_name: string;
}

interface PartStatsEntity {
    "no-defective": number;
    defective: number;
}

export default function PartTraining() {
    const app = useContext(AppContext);

    const [selectedPart, setSelectedPart] = useState<PartEntity | null>(null);
    const [selectedPartStats, setSelectedPartStats] = useState<PartStatsEntity | null>(null);
    const [activeParts, setActiveParts] = useState<GQLEdge<PartEntity>[]>();

    useEffect(() => {
        app.setTitle("Part Training");
    }, [app]);

    useEffect(() => {
        executeGQL<"partsCollection", GraphQLValue<PartEntity>>({
            query: `query {
                        partsCollection {
                            edges {
                                node {
                                    id
                                    nodeId
                                    part_name
                                }
                                cursor
                            }
                        }
                    }`,
        }).then((x) => {
            console.log(x);
            setActiveParts(x.edges);
        });
    }, []);

    useEffect(() => {
        executeGQL<"partsCollection", string>({
            query: `query { brb_get_training_counts(_part_id: ${selectedPart?.id}) }`,
        }).then((x) => {
            console.log(x);
            setSelectedPartStats(JSON.parse(x));
        });
    }, [selectedPart]);

    function handleNewPart(): void {
        throw new Error("Function not implemented.");
    }

    return (
        <div className="absolute top-0 right-0 bottom-0 left-0 flex gap-3 p-3 select-none">
            <div className="relative flex size-full flex-col gap-2 overflow-auto lg:flex-row">
                <div className="bg-base-300 flex size-full max-h-1/3 basis-1/2 flex-col justify-between gap-4 rounded-2xl px-2 py-4 lg:max-h-screen">
                    <ul className="list rounded-box shadow-md">
                        {activeParts?.map((process, i) => (
                            <li
                                key={i}
                                className="list-row hover:bg-base-200 transition-all hover:cursor-pointer active:scale-95"
                                onClick={() => setSelectedPart(process.node)}
                            >
                                <div>
                                    <p className="text-base font-bold">{process.node.part_name}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <div className="btn btn-primary btn-block mx-auto max-w-11/12" onClick={handleNewPart}>
                        <IoIosAdd className="size-7 min-h-7 min-w-7" />
                        Add New Process
                    </div>
                </div>
                <div className="divider lg:divider-horizontal m-0 w-full p-0"></div>
                <div className="bg-base-300 size-full rounded-2xl p-4 px-5">
                    {selectedPart && (
                        <div className="flex size-full flex-col justify-between gap-5">
                            <div className="flex flex-col gap-4">
                                <div className="flex w-full items-end justify-between">
                                    <h6 className="text-2xl font-bold">{selectedPart.part_name}</h6>
                                </div>
                                <div className="flex w-full items-center justify-between">
                                    <div className="grid w-lg max-w-40 grid-cols-[1fr_fit-content(100px)] gap-x-3 gap-y-2">
                                        <p>Non Defective</p>
                                        <p className="text-right">{selectedPartStats && selectedPartStats["no-defective"]}</p>
                                        <p>Defective</p>
                                        <p className="text-right">{selectedPartStats?.defective}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="mx-auto flex w-full justify-between gap-10">
                                <div>
                                    <button className="btn btn-primary btn-lg">
                                        Pause
                                    </button>
                                </div>
                            </div>
                        </div>

                    )}
                </div>
            </div>

            {/* <ProcessModal /> */}
        </div>
    );
}
