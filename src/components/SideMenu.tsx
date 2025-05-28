import { useContext } from "react";
import { FiLogOut } from "react-icons/fi";
import { NavLink } from "react-router";
import { AuthContext } from "../contexts/AuthProvider";
import { RiDashboard3Line } from "react-icons/ri";
import { TbHistoryToggle } from "react-icons/tb";
import { MdOutlineAssessment, MdOutlinePsychology } from "react-icons/md";
import { LuBrainCog, LuFileKey, LuUserRoundCog } from "react-icons/lu";

export default function SideMenu() {
    const { logout } = useContext(AuthContext);

    return (
        <aside className="drawer z-10 overflow-hidden select-none">
            <label htmlFor="my-drawer" className="drawer-overlay" />
            <nav className="bg-base-200 flex max-h-screen min-h-screen w-80 flex-col justify-between gap-2 overflow-y-auto px-3 py-6">
                <div className="flex flex-col gap-5">
                    <div className="mx-4 flex flex-col items-start gap-2 font-black uppercase">
                        <h2 className="text-primary text-3xl">AI Deals</h2>
                        <h3 className="text-secondary text-sm">Surface Defect Detection</h3>
                    </div>
                    <div className="mx-4 flex flex-col gap-2">
                        <div className="text-primary text-xl font-black uppercase">Main</div>
                        <ul className="menu w-full gap-2">
                            <li className="min-w-full">
                                <NavLink className={({ isActive }) => `py-3 text-lg font-bold ${isActive ? "menu-active" : ""}`} to="/dashboard" end>
                                    <RiDashboard3Line className="size-7" />
                                    Dashboard
                                </NavLink>
                            </li>
                        </ul>
                    </div>
                    <div className="mx-4 flex flex-col gap-2">
                        <div className="text-primary text-xl font-black uppercase">Analysis</div>
                        <ul className="menu w-full gap-2">
                            <li className="min-w-full">
                                <NavLink className={({ isActive }) => `py-3 text-lg font-bold ${isActive ? "menu-active" : ""}`} to="/processes" end>
                                    <LuBrainCog className="size-7" />
                                    Processes
                                </NavLink>
                            </li>
                            <li className="min-w-full">
                                <NavLink
                                    className={({ isActive }) => `py-3 text-lg font-bold ${isActive ? "menu-active" : ""}`}
                                    to="/process-history"
                                    end
                                >
                                    <TbHistoryToggle className="size-7" />
                                    Process History
                                </NavLink>
                            </li>
                            <li className="min-w-full">
                                <NavLink
                                    className={({ isActive }) => `py-3 text-lg font-bold ${isActive ? "menu-active" : ""}`}
                                    to="/part-training"
                                    end
                                >
                                    <MdOutlinePsychology className="size-7" />
                                    Part Training
                                </NavLink>
                            </li>
                        </ul>
                    </div>
                    <div className="mx-4 flex flex-col gap-2">
                        <div className="text-primary text-xl font-black uppercase">Reports</div>
                        <ul className="menu w-full gap-2">
                            <li className="min-w-full">
                                <NavLink
                                    className={({ isActive }) => `py-3 text-lg font-bold ${isActive ? "menu-active" : ""}`}
                                    to="/daily-report"
                                    end
                                >
                                    <MdOutlineAssessment className="size-7" />
                                    Daily Report
                                </NavLink>
                            </li>
                        </ul>
                    </div>
                    <div className="mx-4 flex flex-col gap-2">
                        <div className="text-primary text-xl font-black uppercase">Audit</div>
                        <ul className="menu w-full gap-2">
                            <li className="min-w-full">
                                <NavLink
                                    className={({ isActive }) => `py-3 text-lg font-bold ${isActive ? "menu-active" : ""}`}
                                    to="/manage-users"
                                    end
                                >
                                    <LuUserRoundCog className="size-7" />
                                    Manage Users
                                </NavLink>
                            </li>
                            {/* <BsGear className="size-7" /> */}
                            <li className="min-w-full">
                                <NavLink className={({ isActive }) => `py-3 text-lg font-bold ${isActive ? "menu-active" : ""}`} to="/access-log" end>
                                    <LuFileKey className="size-7" />
                                    Access Log
                                </NavLink>
                            </li>
                        </ul>
                    </div>
                </div>
                <div>
                    <button className="btn btn-accent btn-block" onClick={logout}>
                        <FiLogOut />
                        Log out
                    </button>
                </div>
            </nav>
        </aside>
    );
}
