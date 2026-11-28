import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
    getAdminOwner,
    getAdminOwnerDocument,
    getAdminOwners,
    reviewAdminOwner,
} from "../../services/allAPI.js";

function AdminOwners() {
    const [searchParams, setSearchParams] = useSearchParams();
    const status = searchParams.get("status") || "pending";
    const [owners, setOwners] = useState([]);
    const [selectedOwner, setSelectedOwner] = useState(null);
    const [correctionOwner, setCorrectionOwner] = useState(null);
    const [correctionReason, setCorrectionReason] = useState("");
    const [sendingCorrection, setSendingCorrection] = useState(false);
    const [documentAsset, setDocumentAsset] = useState(null);
    const [loadedStatus, setLoadedStatus] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;
        getAdminOwners(status).then((result) => {
            if (!active) return;
            if (!result?.data) {
                toast.error(result?.response?.data?.message || "Could not load owner requests.");
            } else {
                setOwners(result.data.owners || []);
            }
            setLoadedStatus(status);
        });
        return () => {
            active = false;
        };
    }, [status, refreshKey]);

    useEffect(() => {
        let active = true;
        let objectUrl = "";
        if (!selectedOwner?.verificationDocument?.uploadedAt) return undefined;

        getAdminOwnerDocument(selectedOwner._id).then((result) => {
            if (!active || !result?.data) return;
            objectUrl = URL.createObjectURL(result.data);
            setDocumentAsset({ ownerId: selectedOwner._id, url: objectUrl });
        });
        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [selectedOwner?._id, selectedOwner?.verificationDocument?.uploadedAt]);

    async function showDetails(userId) {
        if (selectedOwner?._id === userId) {
            setSelectedOwner(null);
            return;
        }
        const result = await getAdminOwner(userId);
        if (!result?.data?.owner) {
            toast.error(result?.response?.data?.message || "Could not load owner details.");
            return;
        }
        setSelectedOwner(result.data.owner);
    }

    async function review(userId, nextStatus, reason = "") {
        const result = await reviewAdminOwner(userId, nextStatus, reason);
        if (!result?.data?.owner) {
            toast.error(result?.response?.data?.message || "Could not update owner status.");
            return false;
        }
        toast.success(nextStatus === "correction_required" ? "Correction requested from owner." : `Owner ${nextStatus}.`);
        setSelectedOwner(null);
        setRefreshKey((current) => current + 1);
        return true;
    }

    async function sendCorrection(event) {
        event.preventDefault();
        const reason = correctionReason.trim();
        if (!reason) {
            toast.error("Enter a reason for the correction request.");
            return;
        }
        setSendingCorrection(true);
        const sent = await review(correctionOwner._id, "correction_required", reason);
        setSendingCorrection(false);
        if (sent) {
            setCorrectionOwner(null);
            setCorrectionReason("");
        }
    }

    function changeStatus(event) {
        const nextStatus = event.target.value;
        setSearchParams({ status: nextStatus });
    }

    return (
        <section>
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9a674e]">Admin review</p>
                    <h1 className="mt-2 text-3xl font-extrabold text-[#29231f]">Owner accounts</h1>
                    <p className="mt-2 text-[#756d65]">Verify owners before they can publish property listings.</p>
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
                        <option value="correction_required">Correction required</option>
                    </select>
                </label>
            </div>
            <div className="mt-6 space-y-4">
                {loadedStatus !== status ? (
                    <p className="rounded-2xl bg-[#fffaf5] p-6 text-[#756d65]">Loading owner requests…</p>
                ) : owners.length ? (
                    owners.map((owner) => (
                        <article className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-5 shadow-sm" key={owner._id}>
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-lg font-extrabold text-[#39312a]">{owner.name}</h2>
                                        <span className="rounded-full bg-[#f1e8dc] px-3 py-1 text-xs font-bold capitalize text-[#9b5b3d]">
                                            {owner.ownerStatus.replaceAll("_", " ")}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm text-[#756d65]">{owner.email}</p>
                                    <p className="mt-2 text-xs text-[#898078]">
                                        Registered{" "}
                                        {owner.createdAt
                                            ? new Date(owner.createdAt).toLocaleDateString()
                                            : "date unavailable"}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        className="rounded-lg border border-[#ded1c2] px-3 py-2 text-sm font-semibold text-[#9b5b3d]"
                                        onClick={() => showDetails(owner._id)}
                                        type="button"
                                    >
                                        {selectedOwner?._id === owner._id ? "Hide details" : "View"}
                                    </button>
                                    {["pending", "correction_required"].includes(status) && (
                                        <>
                                            <button
                                                className="rounded-lg bg-[#376b4e] px-3 py-2 text-sm font-bold text-white"
                                                onClick={() => review(owner._id, "approved")}
                                                type="button"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                className="rounded-lg bg-[#8d4d3c] px-3 py-2 text-sm font-bold text-white"
                                                onClick={() => review(owner._id, "rejected")}
                                                type="button"
                                            >
                                                Reject
                                            </button>
                                            <button
                                                className="rounded-lg border border-[#b8833f] bg-[#fff2d8] px-3 py-2 text-sm font-bold text-[#76521d]"
                                                onClick={() => {
                                                    setCorrectionOwner(owner);
                                                    setCorrectionReason("");
                                                }}
                                                type="button"
                                            >
                                                Request correction
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            {selectedOwner?._id === owner._id && (
                                <div className="mt-5 space-y-5 border-t border-[#ece3d9] pt-5">
                                    <div>
                                        <h3 className="font-extrabold text-[#39312a]">Owner information</h3>
                                        <div className="mt-2 grid gap-2 text-sm text-[#756d65] sm:grid-cols-2">
                                            <p><span className="font-bold text-[#39312a]">Name:</span> {selectedOwner.name}</p>
                                            <p><span className="font-bold text-[#39312a]">Email:</span> {selectedOwner.email}</p>
                                            <p><span className="font-bold text-[#39312a]">Account status:</span> {selectedOwner.ownerStatus.replaceAll("_", " ")}</p>
                                            <p><span className="font-bold text-[#39312a]">Registered:</span> {selectedOwner.createdAt ? new Date(selectedOwner.createdAt).toLocaleString() : "Unavailable"}</p>
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="rounded-xl border border-[#ece3d9] bg-white p-4">
                                            <h3 className="font-extrabold text-[#39312a]">Registered information</h3>
                                            <p className="mt-3 text-sm text-[#756d65]">
                                                <span className="font-bold text-[#39312a]">Name:</span> {selectedOwner.name || "Not provided"}
                                            </p>
                                            <p className="mt-2 text-sm text-[#756d65]">
                                                <span className="font-bold text-[#39312a]">Date of birth:</span> {selectedOwner.dateOfBirth || "Not provided"}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-[#ece3d9] bg-white p-4">
                                            <h3 className="font-extrabold text-[#39312a]">AI Extraction</h3>
                                            <p className="mt-1 text-xs text-[#898078]">Extraction status: {(selectedOwner.verificationAiStatus || "not submitted").replaceAll("_", " ")}</p>
                                            {selectedOwner.verificationDetails ? (
                                                <dl className="mt-3 space-y-2 text-sm text-[#756d65]">
                                                    <DataField label="Document type" value={selectedOwner.verificationDetails.documentType} />
                                                    <DataField label="Name" value={selectedOwner.verificationDetails.fullName} />
                                                    <DataField label="Date of birth" value={selectedOwner.verificationDetails.dateOfBirth} />
                                                    <DataField label="Address" value={selectedOwner.verificationDetails.address} />
                                                    <DataField label="Document number" value={selectedOwner.verificationDetails.documentNumber} />
                                                    <DataField label="Expiry date" value={selectedOwner.verificationDetails.expiryDate} />
                                                </dl>
                                            ) : (
                                                <p className="mt-3 text-sm text-[#756d65]">
                                                    {selectedOwner.verificationAiStatus === "unavailable" ? (
                                                        <>
                                                            <span className="block font-bold text-amber-800">⚠ Temporarily unavailable</span>
                                                            <span className="mt-1 block">The AI service could not extract the document details. Manual verification is available.</span>
                                                        </>
                                                    ) : selectedOwner.verificationAiStatus === "failed"
                                                      ? "AI extraction failed. Review the uploaded document manually."
                                                      : "No AI extracted information is available."}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-[#ece3d9] bg-white p-4">
                                        <h3 className="font-extrabold text-[#39312a]">AI comparison</h3>
                                        <p className="mt-1 text-xs text-[#898078]">A match means the visible information is consistent; it does not prove the document is genuine.</p>
                                        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                                            <MatchField label="Name match" result={selectedOwner.verificationComparison?.name?.match} />
                                            <MatchField label="Date of birth match" result={selectedOwner.verificationComparison?.dateOfBirth?.match} />
                                        </div>
                                        <p className="mt-3 text-sm font-bold text-[#39312a]">
                                            Information: {selectedOwner.verificationComparison?.summary || "No comparison available"}
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-[#ece3d9] bg-white p-4">
                                        <h3 className="font-extrabold text-[#39312a]">Identity document</h3>
                                        {documentAsset?.ownerId === selectedOwner._id ? (
                                            <img className="mt-3 max-h-[32rem] max-w-full rounded-lg border border-[#ece3d9] object-contain" src={documentAsset.url} alt={`Identity document for ${selectedOwner.name}`} />
                                        ) : (
                                            <p className="mt-2 text-sm text-[#756d65]">
                                                {selectedOwner.verificationDocument ? "Loading private document..." : "No identity document uploaded."}
                                            </p>
                                        )}
                                    </div>

                                    <p className="rounded-xl bg-[#f5eee6] p-4 text-sm font-semibold text-[#403832]">
                                        The admin makes the final owner approval, rejection, or correction decision. AI does not make this decision.
                                    </p>
                                </div>
                            )}
                        </article>
                    ))
                ) : (
                    <p className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 text-[#756d65]">
                        No {status} owner accounts.
                    </p>
                )}
            </div>
            {correctionOwner && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8" role="presentation">
                    <form
                        aria-labelledby="correction-dialog-title"
                        aria-modal="true"
                        className="w-full max-w-lg rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 shadow-2xl"
                        onSubmit={sendCorrection}
                        role="dialog"
                    >
                        <h2 className="text-xl font-extrabold text-[#29231f]" id="correction-dialog-title">
                            Request correction from {correctionOwner.name}
                        </h2>
                        <label className="mt-4 block text-sm font-bold text-[#403832]">
                            Reason <span className="text-[#c76b47]">*</span>
                            <textarea
                                autoFocus
                                className="mt-2 min-h-32 w-full rounded-xl border border-[#ded1c2] bg-white px-4 py-3 text-sm outline-none focus:border-[#a36345] focus:ring-4 focus:ring-[#a36345]/10"
                                maxLength={1000}
                                onChange={(event) => setCorrectionReason(event.target.value)}
                                placeholder="Explain what the owner needs to update."
                                required
                                value={correctionReason}
                            />
                            <span className="mt-1 block text-xs font-normal text-[#898078]">
                                {correctionReason.length}/1000 characters
                            </span>
                        </label>
                        <div className="mt-5 flex justify-end gap-3">
                            <button
                                className="rounded-lg border border-[#ded1c2] px-4 py-2.5 text-sm font-semibold text-[#756d65] disabled:opacity-60"
                                disabled={sendingCorrection}
                                onClick={() => setCorrectionOwner(null)}
                                type="button"
                            >
                                Cancel
                            </button>
                            <button
                                className="rounded-lg bg-[#9b5b3d] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                                disabled={sendingCorrection || !correctionReason.trim()}
                                type="submit"
                            >
                                {sendingCorrection ? "Sending..." : "Send correction request"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </section>
    );
}

function DataField({ label, value }) {
    return (
        <div>
            <dt className="font-bold text-[#39312a]">{label}:</dt>
            <dd className="break-words">{value || "Not clearly identified"}</dd>
        </div>
    );
}

function MatchField({ label, result }) {
    const text = result === true ? "Match" : result === false ? "Difference" : "Not comparable";
    const color = result === true ? "text-emerald-700" : result === false ? "text-amber-700" : "text-[#756d65]";
    return (
        <p className={color}>
            <span className="font-bold text-[#39312a]">{label}:</span> {text}
        </p>
    );
}

export default AdminOwners;
