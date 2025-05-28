import { createContext, useEffect, useRef, useState, type PropsWithChildren } from "react";
import { useLocation, useNavigate } from "react-router";

interface AppEntity {
    title: string;
    setTitle: React.Dispatch<React.SetStateAction<string>>;
}

const AppContext = createContext<AppEntity>({ title: "", setTitle: () => {} });

function AppProvider(props: PropsWithChildren) {
    const nav = useNavigate();
    const location = useLocation();
    const [title, setTitle] = useState<string>("");
    const onMount = useRef(false);

    useEffect(() => {
        if (onMount.current) return;
        onMount.current = true;
        
        const current_menu = localStorage.getItem("current_menu");
        if (!current_menu) return;
        nav(current_menu);
    }, [nav]);

    useEffect(() => {
        localStorage.setItem("current_menu", location.pathname);
    }, [location]);

    return <AppContext.Provider value={{ title, setTitle }}>{props.children}</AppContext.Provider>;
}

export { AppContext, AppProvider, type AppEntity };
