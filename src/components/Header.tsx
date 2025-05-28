import { useContext } from "react";
import { AppContext } from "../contexts/AppProvider";

export default function Header() {
    const { title } = useContext(AppContext);

    return (
        <header className="navbar bg-base-200 col-span-12 flex items-center gap-2 px-3 lg:gap-4 lg:px-5">
            <div className="grow">
                <h1 className="text-xl lg:text-2xl">{title}</h1>
            </div>
            <div className="hidden h-full xl:flex"></div>
        </header>
    );
}
