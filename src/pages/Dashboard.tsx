import { useContext, useEffect } from "react";
import { AppContext } from "../contexts/AppProvider";

export default function Dashboard() {
    const app = useContext(AppContext);

    useEffect(() => {
        app.setTitle("Dashboard");
    }, [app]);

    return <></>;
}
