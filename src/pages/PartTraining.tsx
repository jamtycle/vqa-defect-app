import { useContext, useEffect } from "react";
import { AppContext } from "../contexts/AppProvider";

export default function PartTraining() {
    const app = useContext(AppContext);

    useEffect(() => {
        app.setTitle("Part Training");
    }, [app]);

    return <></>;
}
