import { NavLink } from "react-router-dom";

function Sidebar({ ownerStatus }) {
    const navClass = ({ isActive }) =>
        `rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? "bg-[#302b27] text-white" : "text-[#766b60] hover:bg-[#f4ede4]"}`;
    return (
        <aside
            className="border-b border-[#e9dfd3] bg-[#fffaf5] p-4 lg:min-h-[calc(100vh-73px)] lg:border-b-0 lg:border-r lg:p-5"
            aria-label="Owner navigation"
        >
            <nav className="flex gap-2 overflow-x-auto lg:flex-col">
                <NavLink className={navClass} end to="/owner">
                    Dashboard
                </NavLink>
                {ownerStatus === "approved" && (
                    <NavLink className={navClass} to="/owner/properties/new">
                        Add property
                    </NavLink>
                )}
                <NavLink className={navClass} to="/owner/properties">
                    Manage properties
                </NavLink>
                <NavLink className={navClass} to="/owner/enquiries">
                    Enquiries
                </NavLink>
                <NavLink className={navClass} to="/owner/profile">
                    My profile
                </NavLink>
            </nav>
        </aside>
    );
}

export default Sidebar;
