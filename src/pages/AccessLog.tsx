import { useContext, useEffect } from "react";
import { AppContext } from "../contexts/AppProvider";

export default function AccessLog() {
    const app = useContext(AppContext);

    useEffect(() => {
        app.setTitle("Access Log");
    }, [app]);

    return <></>;
}
