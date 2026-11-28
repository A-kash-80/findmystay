import { useEffect, useState } from "react";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import { getOwnerEnquiries, getOwnerProperties } from "../../services/allAPI.js";

function Dashboard() {
    const { ownerUser } = useOutletContext();
    const location = useLocation();
    const [propertyCount, setPropertyCount] = useState(0);
    const [rejectedProperties, setRejectedProperties] = useState([]);
    const [enquiryCount, setEnquiryCount] = useState(0);
    useEffect(() => {
        getOwnerProperties().then((result) => {
            if (!result?.data) return;
            const properties = result.data.properties || [];
            setPropertyCount(properties.length);
            setRejectedProperties(properties.filter((property) => property.status === "rejected" && property.rejectionReason));
        });
        getOwnerEnquiries().then(
            (result) =>
                result?.data && setEnquiryCount(result.data.enquiries?.filter((item) => item.status === "new").length || 0),
        );
    }, []);
    const ownerStatus = ownerUser?.ownerStatus || "pending";
    const ownerApproved = ownerStatus === "approved";
    return (
        <section className="mx-auto max-w-5xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9a674e]">Owner portal</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#29231f]">Welcome, {ownerUser?.name || "owner"}</h1>
            <p className="mt-2 text-[#756d65]">Manage your listings and respond to enquiries from future residents.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <article className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 shadow-sm">
                    <p className="text-sm font-semibold text-[#756d65]">Your properties</p>
                    <p className="mt-2 text-4xl font-extrabold text-[#302b27]">{propertyCount}</p>
                    <Link className="mt-4 inline-block text-sm font-bold text-[#9b5b3d]" to="/owner/properties">
                        Manage listings →
                    </Link>
                </article>
                <article className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 shadow-sm">
                    <p className="text-sm font-semibold text-[#756d65]">New enquiries</p>
                    <p className="mt-2 text-4xl font-extrabold text-[#302b27]">{enquiryCount}</p>
                    <Link className="mt-4 inline-block text-sm font-bold text-[#9b5b3d]" to="/owner/enquiries">
                        View enquiries →
                    </Link>
                </article>
            </div>
            {rejectedProperties.map((property) => (
                <article className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-950" key={property._id}>
                    <h2 className="font-extrabold">❌ Property Rejected</h2>
                    <p className="mt-1 text-sm font-semibold">{property.title}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm">
                        <span className="font-bold">Reason:</span> {property.rejectionReason}
                    </p>
                    <Link className="mt-3 inline-block text-sm font-bold underline" to="/owner/properties">
                        View property
                    </Link>
                </article>
            ))}
            {ownerApproved ? (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-7 text-emerald-950">
                    <h2 className="text-xl font-extrabold">✓ Owner Verified</h2>
                    <p className="mt-2 text-sm">Your owner account has been verified by the administrator. You can now add and manage your properties.</p>
                    <Link
                        className="mt-5 inline-flex rounded-full bg-[#302b27] px-5 py-3 text-sm font-bold text-white"
                        to="/owner/properties/new"
                    >
                        Add a property
                    </Link>
                </div>
            ) : (
                <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-7 text-amber-950" role="status">
                    <h2 className="text-xl font-extrabold">Owner Verification</h2>
                    <p className="mt-2 text-sm font-bold">Status: {ownerStatus.replaceAll("_", " ")}</p>
                    <p className="mt-2 text-sm">You can add properties after your owner verification is approved.</p>
                    {location.state?.ownerApprovalRequired && (
                        <p className="mt-3 text-sm font-bold">Owner verification must be approved before adding a property.</p>
                    )}
                </div>
            )}
        </section>
    );
}

export default Dashboard;
