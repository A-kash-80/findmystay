import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { clearSession, getStoredUser } from "../../services/auth.js";
import ProfileAvatar from "../../components/ProfileAvatar.jsx";

const navClass = ({ isActive }) => `nav-link${isActive ? " is-active" : ""}`;
function UserHeader() {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const user = getStoredUser();
    function logout() { clearSession(); navigate("/", { replace: true }); }

    return (
        <header className="site-header">
            <div className="header-inner">
                <Link className="brand" to="/" aria-label="FindMyStay home">
                    <span className="brand-mark" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                            <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
                        </svg>
                    </span>
                    <span>FindMy<span className="brand-light">Stay</span></span>
                </Link>
                <button
                    className="menu-toggle"
                    type="button"
                    aria-label={menuOpen ? "Close navigation" : "Open navigation"}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <span /><span /><span />
                </button>
                <div className={`header-menu${menuOpen ? " is-open" : ""}`}>
                    <nav className="main-nav" aria-label="Main navigation">
                        <NavLink end to="/" className={navClass} onClick={() => setMenuOpen(false)}>Home</NavLink>
                        {user?.role === "admin" ? (
                            <NavLink to="/admin" className={navClass} onClick={() => setMenuOpen(false)}>Admin dashboard</NavLink>
                        ) : (
                            <>
                                <NavLink to="/properties" className={navClass} onClick={() => setMenuOpen(false)}>Explore</NavLink>
                                <NavLink to="/wishlist" className={navClass} onClick={() => setMenuOpen(false)}>Wishlist</NavLink>
                                <NavLink to="/my-enquiries" className={navClass} onClick={() => setMenuOpen(false)}>My enquiries</NavLink>
                            </>
                        )}
                    </nav>
                    <div className="header-actions">
                        {user ? <>{user.role !== "admin" && <Link className="sign-in-link inline-flex items-center gap-2" to="/profile" onClick={() => setMenuOpen(false)} aria-label="My profile">
                            <ProfileAvatar className="h-9 w-9 rounded-full border border-[#ded1c2] object-cover" image={user.profileImage} alt="" />
                            <span>My profile</span>
                        </Link>}<span className="text-sm font-semibold text-[#766b60]">Hi, {user.name.split(" ")[0]}</span><button className="sign-in-link border-0 bg-transparent" onClick={logout}>Sign out</button></> : <><Link className="sign-in-link" to="/login" state={{ from: location.pathname }} onClick={() => setMenuOpen(false)}>Sign in</Link><Link className="join-button" to="/register" onClick={() => setMenuOpen(false)}>Join now</Link></>}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default UserHeader;
