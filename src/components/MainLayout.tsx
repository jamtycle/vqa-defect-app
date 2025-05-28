import Header from "./Header";
import SideMenu from "./SideMenu";
import { Outlet } from "react-router";
import { AppProvider } from "../contexts/AppProvider";

export default function MainLayout() {
    return (
        <div className="drawer bg-base-200 min-h-screen">
            <AppProvider>
                <input id="my-drawer" type="checkbox" className="drawer-toggle" />
                <div className="drawer-content bg-base-100 flex max-h-screen flex-col">
                    <Header />
                    <main className="relative size-full flex-auto grow">
                        <Outlet />
                    </main>
                </div>
                <SideMenu />
            </AppProvider>
        </div>
    );
}
