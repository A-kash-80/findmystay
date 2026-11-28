import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getAdminDashboard } from "../../services/allAPI.js";

const cards = [
    { key: "pendingOwners", label: "Pending owners", to: "/admin/owners?status=pending" },
    { key: "approvedOwners", label: "Approved owners", to: "/admin/owners?status=approved" },
    { key: "pendingProperties", label: "Pending properties", to: "/admin/properties?status=pending" },
    { key: "approvedProperties", label: "Approved properties", to: "/admin/properties?status=approved" },
];

function AdminDashboard() {
    const [counts, setCounts] = useState(null);

    useEffect(() => {
        getAdminDashboard().then((result) => {
            if (result?.data?.counts) setCounts(result.data.counts);
            else toast.error(result?.response?.data?.message || "Could not load the admin dashboard.");
        });
    }, []);

    return (
        <section>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9a674e]">Admin dashboard</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#29231f]">Verification overview</h1>
            <p className="mt-2 text-[#756d65]">Review owner accounts and property listings before they go live.</p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                    <Link
                        className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        key={card.key}
                        to={card.to}
                    >
                        <p className="text-sm font-semibold text-[#756d65]">{card.label}</p>
                        <p className="mt-3 text-4xl font-extrabold text-[#302b27]">{counts?.[card.key] ?? "—"}</p>
                        <span className="mt-4 inline-block text-sm font-bold text-[#9b5b3d]">View queue →</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export default AdminDashboard;
