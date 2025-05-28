import { useContext, useEffect } from "react";
import { AppContext } from "../contexts/AppProvider";

export default function ManageUsers() {
    const app = useContext(AppContext);

    useEffect(() => {
        app.setTitle("Manage Users");
    }, [app]);

    return <></>;
}
