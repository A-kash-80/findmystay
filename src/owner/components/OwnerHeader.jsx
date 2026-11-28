import { Link, useNavigate } from "react-router-dom";
import { clearSession, getStoredUser } from "../../services/auth.js";
import ProfileAvatar from "../../components/ProfileAvatar.jsx";

function OwnerHeader() {
    const navigate = useNavigate();
    const user = getStoredUser();
    function logout() {
        clearSession();
        navigate("/login", { replace: true });
    }
    return (
        <header className="flex items-center justify-between border-b border-[#39312a] bg-[#302b27] px-5 py-4 shadow-sm lg:px-10">
            <Link className="text-lg font-extrabold text-[#fffaf5]" to="/owner">
                FindMyStay <span className="rounded-full bg-[#9b5b3d] px-2 py-1 text-xs text-white">Owner</span>
            </Link>
            <div className="flex items-center gap-4">
                <Link className="flex items-center gap-2 text-sm font-semibold text-[#f0b091]" to="/owner/profile" aria-label="My profile">
                    <ProfileAvatar className="h-9 w-9 rounded-full border border-[#ded1c2] object-cover" image={user?.profileImage} alt="" />
                    <span className="hidden sm:inline">My profile</span>
                </Link>
                <Link className="text-sm font-semibold text-[#e9d6c5] hover:text-white" to="/">
                    View guest site
                </Link>
                <button
                    onClick={logout}
                    className="rounded-full border border-[#766b60] px-4 py-2 text-sm font-bold text-[#fffaf5] transition hover:border-[#c76b47] hover:bg-[#39312a]"
                >
                    Sign out
                </button>
            </div>
        </header>
    );
}

export default OwnerHeader;
