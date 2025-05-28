import { useContext, useEffect } from "react";
import { AppContext } from "../contexts/AppProvider";

export default function DailyReport() {
    const app = useContext(AppContext);

    useEffect(() => {
        app.setTitle("Daily Report");
    }, [app]);

    return <></>;
}
