import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { getAdminProperties, getAdminProperty, reviewAdminProperty } from "../../services/allAPI.js";

const uploadsBase = import.meta.env.VITE_UPLOADS_URL || "https://findmystay-server.onrender.com";
const imageUrl = (image) => (image?.startsWith("/") ? `${uploadsBase}${image}` : image);

function AdminProperties() {
    const [searchParams, setSearchParams] = useSearchParams();
    const status = searchParams.get("status") || "pending";
    const [properties, setProperties] = useState([]);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [rejectingProperty, setRejectingProperty] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [sendingRejection, setSendingRejection] = useState(false);
    const [loadedStatus, setLoadedStatus] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;
        getAdminProperties(status).then((result) => {
            if (!active) return;
            if (!result?.data) {
                toast.error(result?.response?.data?.message || "Could not load property requests.");
            } else {
                setProperties(result.data.properties || []);
            }
            setLoadedStatus(status);
        });
        return () => {
            active = false;
        };
    }, [status, refreshKey]);

    async function showDetails(propertyId) {
        if (selectedProperty?._id === propertyId) {
            setSelectedProperty(null);
            return;
        }
        const result = await getAdminProperty(propertyId);
        if (!result?.data?.property) {
            toast.error(result?.response?.data?.message || "Could not load property details.");
            return;
        }
        setSelectedProperty(result.data.property);
    }

    async function review(propertyId, nextStatus, reason = "") {
        const result = await reviewAdminProperty(propertyId, nextStatus, reason);
        if (!result?.data?.property) {
            toast.error(result?.response?.data?.message || "Could not update property status.");
            return false;
        }
        toast.success(`Property ${nextStatus}.`);
        setSelectedProperty(null);
        setRefreshKey((current) => current + 1);
        return true;
    }

    async function submitRejection(event) {
        event.preventDefault();
        const reason = rejectionReason.trim();
        if (!reason) {
            toast.error("Enter a rejection reason.");
            return;
        }
        setSendingRejection(true);
        const saved = await review(rejectingProperty._id, "rejected", reason);
        setSendingRejection(false);
        if (saved) {
            setRejectingProperty(null);
            setRejectionReason("");
        }
    }

    function changeStatus(event) {
        setSearchParams({ status: event.target.value });
    }

    return (
        <section>
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9a674e]">Admin review</p>
                    <h1 className="mt-2 text-3xl font-extrabold text-[#29231f]">Property listings</h1>
                    <p className="mt-2 text-[#756d65]">Approve listings before they appear in customer search.</p>
                </div>
                <label className="text-sm font-semibold text-[#403832]">
                    Status
                    <select
                        className="ml-3 rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3"
                        onChange={changeStatus}
                        value={status}
                    >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </label>
            </div>
            <div className="mt-6 space-y-4">
                {loadedStatus !== status ? (
                    <p className="rounded-2xl bg-[#fffaf5] p-6 text-[#756d65]">Loading property requests…</p>
                ) : properties.length ? (
                    properties.map((property) => (
                        <article
                            className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-5 shadow-sm"
                            key={property._id}
                        >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row">
                                <div className="flex gap-4">
                                    {property.images?.[0] && (
                                        <img
                                            className="h-24 w-28 rounded-xl object-cover"
                                            src={imageUrl(property.images[0])}
                                            alt={`${property.title} listing`}
                                        />
                                    )}
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-lg font-extrabold text-[#39312a]">{property.title}</h2>
                                            <span className="rounded-full bg-[#f1e8dc] px-3 py-1 text-xs font-bold capitalize text-[#9b5b3d]">
                                                {property.status}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-sm text-[#756d65]">
                                            {property.location} · {property.type || "PG"}
                                        </p>
                                        <p className="mt-1 text-sm text-[#756d65]">
                                            Owner: {property.owner?.name || "Unknown"} (
                                            {property.owner?.email || "no email"})
                                        </p>
                                        <p className="mt-1 line-clamp-2 max-w-3xl text-sm text-[#898078]">
                                            {property.description}
                                        </p>
                                        {property.status === "rejected" && property.rejectionReason && (
                                            <p className="mt-2 max-w-3xl text-sm text-rose-800">
                                                <span className="font-bold">Rejection reason:</span> {property.rejectionReason}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex shrink-0 flex-wrap items-start gap-2">
                                    <button
                                        className="rounded-lg border border-[#ded1c2] px-3 py-2 text-sm font-semibold text-[#9b5b3d]"
                                        onClick={() => showDetails(property._id)}
                                        type="button"
                                    >
                                        {selectedProperty?._id === property._id ? "Hide details" : "View"}
                                    </button>
                                    {status === "pending" && (
                                        <>
                                            <button
                                                className="rounded-lg bg-[#376b4e] px-3 py-2 text-sm font-bold text-white"
                                                onClick={() => review(property._id, "approved")}
                                                type="button"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                className="rounded-lg bg-[#8d4d3c] px-3 py-2 text-sm font-bold text-white"
                                                onClick={() => {
                                                    setRejectingProperty(property);
                                                    setRejectionReason("");
                                                }}
                                                type="button"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            {selectedProperty?._id === property._id && (
                                <div className="mt-5 border-t border-[#ece3d9] pt-4">
                                    <div className="grid gap-2 text-sm text-[#756d65] sm:grid-cols-2">
                                        <p>
                                            <span className="font-bold text-[#39312a]">Owner:</span>{" "}
                                            {selectedProperty.owner?.name} ({selectedProperty.owner?.email})
                                        </p>
                                        <p>
                                            <span className="font-bold text-[#39312a]">Location:</span>{" "}
                                            {selectedProperty.location}
                                        </p>
                                        <p>
                                            <span className="font-bold text-[#39312a]">House / Villa Number:</span>{" "}
                                            {selectedProperty.houseNumber || "Not provided"}
                                        </p>
                                        <p>
                                            <span className="font-bold text-[#39312a]">Ward Number:</span>{" "}
                                            {selectedProperty.wardNumber || "Not provided"}
                                        </p>
                                        <p>
                                            <span className="font-bold text-[#39312a]">Monthly price:</span> ₹
                                            {Number(selectedProperty.price || 0).toLocaleString("en-IN")}
                                        </p>
                                        <p>
                                            <span className="font-bold text-[#39312a]">Type:</span>{" "}
                                            {selectedProperty.type || "PG"}
                                        </p>
                                        <p>
                                            <span className="font-bold text-[#39312a]">Contact phone:</span>{" "}
                                            {selectedProperty.contactPhone || "Not provided"}
                                        </p>
                                        <p>
                                            <span className="font-bold text-[#39312a]">Room and capacity:</span>{" "}
                                            {selectedProperty.bhk || "—"} BHK · {selectedProperty.capacity || "—"} guests
                                        </p>
                                        {selectedProperty.mapUrl && (
                                            <p className="sm:col-span-2">
                                                <span className="font-bold text-[#39312a]">Map:</span>{" "}
                                                <a
                                                    className="text-[#9b5b3d] underline"
                                                    href={selectedProperty.mapUrl}
                                                    rel="noreferrer"
                                                    target="_blank"
                                                >
                                                    Open property map
                                                </a>
                                            </p>
                                        )}
                                        <p className="sm:col-span-2">
                                            <span className="font-bold text-[#39312a]">Details:</span>{" "}
                                            {selectedProperty.description}
                                        </p>
                                        <p className="sm:col-span-2">
                                            <span className="font-bold text-[#39312a]">Amenities:</span>{" "}
                                            {(selectedProperty.amenities || []).join(", ") || "None listed"}
                                        </p>
                                    </div>
                                    {!!selectedProperty.images?.length && (
                                        <div className="mt-4 flex flex-wrap gap-3">
                                            {selectedProperty.images.map((image) => (
                                                <img
                                                    className="h-24 w-32 rounded-xl object-cover"
                                                    key={image}
                                                    src={imageUrl(image)}
                                                    alt={`${selectedProperty.title} listing`}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </article>
                    ))
                ) : (
                    <p className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 text-[#756d65]">
                        No {status} property requests.
                    </p>
                )}
            </div>
            {rejectingProperty && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8" role="presentation">
                    <form
                        aria-labelledby="property-rejection-title"
                        aria-modal="true"
                        className="w-full max-w-lg rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 shadow-2xl"
                        onSubmit={submitRejection}
                        role="dialog"
                    >
                        <h2 className="text-xl font-extrabold text-[#29231f]" id="property-rejection-title">
                            Reject {rejectingProperty.title}
                        </h2>
                        <label className="mt-4 block text-sm font-bold text-[#403832]">
                            Rejection reason <span className="text-[#c76b47">*</span>
                            <textarea
                                autoFocus
                                className="mt-2 min-h-28 w-full rounded-xl border border-[#ded1c2] bg-white px-4 py-3 text-sm outline-none focus:border-[#a36345] focus:ring-4 focus:ring-[#a36345]/10"
                                maxLength={1000}
                                onChange={(event) => setRejectionReason(event.target.value)}
                                placeholder="Explain why this property was rejected."
                                required
                                value={rejectionReason}
                            />
                            <span className="mt-1 block text-xs font-normal text-[#898078]">
                                {rejectionReason.length}/1000 characters
                            </span>
                        </label>
                        <div className="mt-5 flex justify-end gap-3">
                            <button
                                className="rounded-lg border border-[#ded1c2] px-4 py-2.5 text-sm font-semibold text-[#756d65] disabled:opacity-60"
                                disabled={sendingRejection}
                                onClick={() => setRejectingProperty(null)}
                                type="button"
                            >
                                Cancel
                            </button>
                            <button
                                className="rounded-lg bg-[#8d4d3c] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                                disabled={sendingRejection || !rejectionReason.trim()}
                                type="submit"
                            >
                                {sendingRejection ? "Rejecting..." : "Confirm rejection"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </section>
    );
}

export default AdminProperties;
