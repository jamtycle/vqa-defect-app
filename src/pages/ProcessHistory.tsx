import { useContext, useEffect } from "react";
import { AppContext } from "../contexts/AppProvider";

export default function ProcessHistory() {
    const app = useContext(AppContext);

    useEffect(() => {
        app.setTitle("Process History");
    }, [app]);

    return <></>;
}
