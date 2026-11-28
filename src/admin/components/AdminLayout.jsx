import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { clearSession, getStoredUser, getUserHomePath } from "../../services/auth.js";

const navClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? "bg-[#9b5b3d] text-white" : "text-[#e9d6c5] hover:bg-white/10 hover:text-white"}`;

function AdminLayout() {
    const user = getStoredUser();
    const location = useLocation();
    const navigate = useNavigate();
    if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    if (user.role !== "admin") return <Navigate to={getUserHomePath(user)} replace />;

    function logout() {
        clearSession();
        navigate("/login", { replace: true });
    }

    return (
        <div className="min-h-screen bg-[#f6f1e8]">
            <header className="bg-[#302b27] px-5 py-4 text-white shadow-sm lg:px-10">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
                    <Link className="text-lg font-extrabold" to="/admin">
                        FindMyStay <span className="rounded-full bg-[#9b5b3d] px-2 py-1 text-xs">Admin</span>
                    </Link>
                    <nav className="flex flex-wrap items-center gap-2" aria-label="Admin navigation">
                        <NavLink end className={navClass} to="/admin">
                            Dashboard
                        </NavLink>
                        <NavLink className={navClass} to="/admin/owners">
                            Owners
                        </NavLink>
                        <NavLink className={navClass} to="/admin/properties">
                            Properties
                        </NavLink>
                        <span className="hidden px-2 text-sm text-[#e9d6c5] sm:inline">Hi, {user.name.split(" ")[0]}</span>
                        <button
                            className="rounded-full border border-[#766b60] px-4 py-2 text-sm font-bold text-[#fffaf5] transition hover:border-[#c76b47] hover:bg-[#39312a]"
                            onClick={logout}
                            type="button"
                        >
                            Sign out
                        </button>
                    </nav>
                </div>
            </header>
            <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-10">
                <Outlet />
            </main>
        </div>
    );
}

export default AdminLayout;
