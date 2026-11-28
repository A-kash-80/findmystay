import { useCallback, useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation, useOutletContext } from "react-router-dom";
import UserHeader from "./user/components/UserHeader.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./user/pages/Home.jsx";
import AllProperties from "./user/pages/AllProperties.jsx";
import ViewProperty from "./user/pages/ViewProperty.jsx";
import Wishlist from "./user/pages/Wishlist.jsx";
import MyEnquiries from "./user/pages/MyEnquiries.jsx";
import Profile from "./user/pages/Profile.jsx";
import Auth from "./pages/Auth.jsx";
import PNF from "./pages/PNF.jsx";
import OwnerHeader from "./owner/components/OwnerHeader.jsx";
import Sidebar from "./owner/components/Sidebar.jsx";
import Dashboard from "./owner/pages/Dashboard.jsx";
import AddProperty from "./owner/pages/AddProperty.jsx";
import ManageProperties from "./owner/pages/ManageProperties.jsx";
import Enquiries from "./owner/pages/Enquiries.jsx";
import OwnerVerification from "./owner/pages/Verification.jsx";
import AdminLayout from "./admin/components/AdminLayout.jsx";
import AdminDashboard from "./admin/pages/AdminDashboard.jsx";
import AdminOwners from "./admin/pages/AdminOwners.jsx";
import AdminProperties from "./admin/pages/AdminProperties.jsx";
import { getStoredUser, getUserHomePath } from "./services/auth.js";
import { getCurrentUser } from "./services/allAPI.js";
import "./App.css";

function UserLayout() {
    return (
        <>
            <UserHeader />
            <Outlet />
            <Footer />
        </>
    );
}

function ProtectedRoute({ role }) {
    const user = getStoredUser();
    const location = useLocation();
    if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    if (role && user.role !== role) return <Navigate to={getUserHomePath(user)} replace />;
    return <Outlet />;
}

function OwnerLayout() {
    const location = useLocation();
    const [ownerUser, setOwnerUser] = useState(() => getStoredUser());
    const [ownerStatusLoadState, setOwnerStatusLoadState] = useState("loading");

    useEffect(() => {
        let active = true;
        getCurrentUser().then((result) => {
            if (!active) return;
            const currentUser = result?.data?.user;
            if (currentUser) {
                sessionStorage.setItem("user", JSON.stringify(currentUser));
                setOwnerUser(currentUser);
                setOwnerStatusLoadState("ready");
            } else {
                setOwnerStatusLoadState("unavailable");
            }
        }).catch(() => {
            if (active) setOwnerStatusLoadState("unavailable");
        });
        return () => {
            active = false;
        };
    }, []);

    const updateOwnerUser = useCallback((currentUser) => {
        if (!currentUser) return;
        sessionStorage.setItem("user", JSON.stringify(currentUser));
        setOwnerUser(currentUser);
        setOwnerStatusLoadState("ready");
    }, []);

    const user = ownerUser || getStoredUser();
    if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    if (user.role !== "owner") return <Navigate to={getUserHomePath(user)} replace />;
    if (ownerStatusLoadState === "loading") {
        return (
            <>
                <OwnerHeader />
                <main className="min-h-screen bg-[#f6f1e8] px-5 py-14 text-center text-[#756d65]">
                    Checking your owner verification status...
                </main>
            </>
        );
    }
    if (ownerStatusLoadState === "unavailable") {
        return (
            <>
                <OwnerHeader />
                <main className="min-h-screen bg-[#f6f1e8] px-5 py-14">
                    <div className="mx-auto max-w-3xl rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950" role="alert">
                        We could not confirm your owner verification status. Reload this page to try again.
                    </div>
                </main>
            </>
        );
    }
    const ownerStatus = user.ownerStatus || "pending";
    return (
        <>
            <OwnerHeader />
            {ownerStatus === "rejected" ? (
                <main className="min-h-screen bg-[#f6f1e8] px-5 py-14 lg:px-8">
                    <OwnerVerification status={ownerStatus} onOwnerUpdate={updateOwnerUser} />
                </main>
            ) : (
                <div className="min-h-screen bg-[#f6f1e8]">
                    <div className="grid min-h-screen lg:grid-cols-[240px_1fr]">
                        <Sidebar ownerStatus={ownerStatus} />
                        <main className="p-5 lg:p-10">
                            {ownerStatus !== "approved" && <OwnerVerification status={ownerStatus} onOwnerUpdate={updateOwnerUser} />}
                            <Outlet context={{ ownerUser: user, ownerStatus, updateOwnerUser }} />
                        </main>
                    </div>
                </div>
            )}
        </>
    );
}

function ApprovedOwnerRoute() {
    const { updateOwnerUser } = useOutletContext();
    const location = useLocation();
    const [gateStatus, setGateStatus] = useState("checking");

    useEffect(() => {
        let active = true;
        getCurrentUser().then((result) => {
            if (!active) return;
            const currentUser = result?.data?.user;
            if (!currentUser) {
                setGateStatus("unavailable");
                return;
            }
            updateOwnerUser(currentUser);
            setGateStatus(currentUser.role === "owner" && currentUser.ownerStatus === "approved" ? "approved" : "blocked");
        }).catch(() => {
            if (active) setGateStatus("unavailable");
        });
        return () => {
            active = false;
        };
    }, [updateOwnerUser]);

    if (gateStatus === "checking") {
        return <p className="rounded-xl bg-white p-5 text-sm text-[#756d65]">Checking your owner verification status...</p>;
    }
    if (gateStatus === "unavailable") {
        return (
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950" role="alert">
                We could not confirm your owner verification status. Reload this page to try again.
            </p>
        );
    }
    if (gateStatus === "blocked") {
        return <Navigate to="/owner" state={{ ownerApprovalRequired: true, attemptedPath: location.pathname }} replace />;
    }
    return <AddProperty />;
}

function App() {
    return (
        <Routes>
            <Route element={<UserLayout />}>
                <Route path="/" element={<Home />} />
                <Route element={<ProtectedRoute role="user" />}>
                    <Route path="/properties" element={<AllProperties />} />
                    <Route path="/properties/:propertyId" element={<ViewProperty />} />
                </Route>
                <Route element={<ProtectedRoute role="user" />}>
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/my-enquiries" element={<MyEnquiries />} />
                    <Route path="/profile" element={<Profile />} />
                </Route>
                <Route path="/login" element={<Auth mode="login" />} />
                <Route path="/register" element={<Auth mode="register" />} />
                <Route path="*" element={<PNF />} />
            </Route>
            <Route path="/owner" element={<OwnerLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="properties/new" element={<ApprovedOwnerRoute />} />
                <Route path="properties" element={<ManageProperties />} />
                <Route path="enquiries" element={<Enquiries />} />
                <Route path="profile" element={<Profile />} />
                <Route path="*" element={<PNF />} />
            </Route>
            <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="owners" element={<AdminOwners />} />
                <Route path="properties" element={<AdminProperties />} />
                <Route path="*" element={<PNF />} />
            </Route>
            <Route path="*" element={<PNF />} />
        </Routes>
    );
}

export default App;
