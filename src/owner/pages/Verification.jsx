import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
    getCurrentUser,
    getMyVerificationStatus,
    submitOwnerVerificationDocument,
} from "../../services/allAPI.js";

function Verification({ status, onOwnerUpdate }) {
    const [currentStatus, setCurrentStatus] = useState(status);
    const [refreshing, setRefreshing] = useState(false);
    const [verification, setVerification] = useState({
        documentSubmitted: false,
        aiStatus: "not_submitted",
        correctionReason: "",
    });
    const [documentFile, setDocumentFile] = useState(null);
    const [uploadStage, setUploadStage] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        let active = true;
        getMyVerificationStatus().then((result) => {
            if (active && result?.data) {
                setVerification(result.data);
                setCurrentStatus(result.data.ownerStatus || status);
            }
        });
        return () => {
            active = false;
        };
    }, [status]);

    async function refreshStatus() {
        setRefreshing(true);
        const result = await getCurrentUser();
        setRefreshing(false);
        if (!result?.data?.user) {
            toast.error(result?.response?.data?.message || "Could not refresh your owner status.");
            return;
        }
        sessionStorage.setItem("user", JSON.stringify(result.data.user));
        onOwnerUpdate?.(result.data.user);
        const nextStatus = result.data.user.ownerStatus || "approved";
        setCurrentStatus(nextStatus);
        const verificationResult = await getMyVerificationStatus();
        if (verificationResult?.data) setVerification(verificationResult.data);
        if (nextStatus === "approved" && nextStatus !== currentStatus) {
            toast.success("Your owner account is approved.");
            navigate("/owner/properties", { replace: true });
        } else if (nextStatus === "correction_required") {
            toast.info("An administrator requested an updated identity document.");
        } else if (nextStatus === "rejected") {
            toast.info("Your owner account is still rejected.");
        } else {
            toast.info("Your owner verification is still pending.");
        }
    }

    async function submitDocument(event) {
        event.preventDefault();
        if (!documentFile) {
            toast.error("Choose a JPEG, PNG, or WebP image first.");
            return;
        }

        const formData = new FormData();
        formData.append("identityDocument", documentFile);
        setUploadStage("Uploading identity document...");
        const result = await submitOwnerVerificationDocument(formData, (progress) => {
            if (progress.total && progress.loaded >= progress.total) setUploadStage("Analyzing document...");
        });
        setUploadStage("");

        if (result?.response || !result?.data) {
            toast.error(result?.response?.data?.message || "Could not upload your identity document.");
            return;
        }

        setVerification((current) => ({
            ...current,
            documentSubmitted: true,
            documentUploadedAt: new Date().toISOString(),
            aiStatus: result.data.aiStatus || "failed",
            correctionReason: "",
        }));
        setCurrentStatus("pending");
        const storedUser = JSON.parse(sessionStorage.getItem("user") || "{}");
        const updatedUser = { ...storedUser, ownerStatus: "pending" };
        sessionStorage.setItem("user", JSON.stringify(updatedUser));
        onOwnerUpdate?.(updatedUser);
        setDocumentFile(null);
        event.target.reset();
        if (result.data.aiStatus === "completed") {
            toast.success("Document uploaded and information extracted for admin review.");
        } else if (result.data.aiStatus === "unavailable") {
            toast.info("Document uploaded. AI is temporarily unavailable; an admin can review it manually.");
        } else {
            toast.info("Document uploaded. AI extraction was unavailable; an admin can review it manually.");
        }
    }

    const rejected = currentStatus === "rejected";
    const correctionRequested = currentStatus === "correction_required";
    return (
        <section className="mx-auto max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9a674e]">Owner verification</p>
            <div className="mt-4 rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 shadow-sm sm:p-8">
                <h1 className="text-3xl font-extrabold text-[#29231f]">
                    {rejected
                        ? "Owner account not approved"
                        : correctionRequested
                          ? "An updated identity document is needed"
                          : "Your owner account is waiting for admin verification."}
                </h1>
                <p className="mt-3 leading-7 text-[#756d65]">
                    {rejected
                        ? "Your owner verification was rejected. You cannot add properties unless an administrator approves your owner account. Contact FindMyStay support if you need help with this decision."
                        : correctionRequested
                          ? "Please upload a clearer or updated identity document. Your request will return to the pending review queue; an administrator will make the final decision."
                          : "Upload an identity document for admin review. Gemini may extract visible information to assist the admin, but it never approves or rejects your account."}
                </p>
                <p className="mt-3 text-sm font-bold text-[#403832]" role="status">
                    Verification Status: {currentStatus.replaceAll("_", " ")}
                </p>
                {correctionRequested && (
                    <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950" role="alert">
                        <p className="font-extrabold">Owner verification correction required</p>
                        <p className="mt-2 font-bold">Reason:</p>
                        <p className="mt-1 whitespace-pre-wrap">{verification.correctionReason || "Please update your identity document and resubmit it for review."}</p>
                        <p className="mt-2">Update the document below and resubmit your verification.</p>
                    </div>
                )}
                {!rejected && (
                    <div className="mt-6 rounded-xl border border-[#ece3d9] bg-white/70 p-4 text-sm text-[#756d65]">
                        <p className="font-bold text-[#39312a]">Document status</p>
                        <p className="mt-1">
                            {verification.documentSubmitted ? "Document uploaded successfully." : "No identity document has been submitted yet."}
                        </p>
                        {verification.documentSubmitted && (
                            <p className="mt-1">
                                {verification.aiStatus === "completed"
                                    ? "AI extraction is ready for the admin to review."
                                    : verification.aiStatus === "processing"
                                      ? "AI extraction is being processed."
                                      : verification.aiStatus === "unavailable"
                                        ? "AI is temporarily unavailable. An admin can review your document manually."
                                      : verification.aiStatus === "failed"
                                        ? "AI extraction could not be completed. An admin can still review your document manually."
                                        : "The document is available for admin review."}
                            </p>
                        )}
                    </div>
                )}
                {!rejected && (
                    <form className="mt-5 rounded-xl border border-[#ece3d9] p-4" onSubmit={submitDocument}>
                        <label className="block text-sm font-semibold text-[#403832]">
                            {verification.documentSubmitted ? "Replace identity document" : "Identity document"}
                            <input
                                className="mt-2 block w-full rounded-lg border border-[#ded1c2] bg-white px-3 py-2 text-sm"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(event) => setDocumentFile(event.target.files?.[0] || null)}
                            />
                            <span className="mt-1 block text-xs font-normal text-[#756d65]">
                                JPEG, PNG, or WebP; up to 5 MB. Only the admin can view the uploaded document.
                            </span>
                        </label>
                        <button
                            className="mt-4 rounded-lg bg-[#9b5b3d] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                            type="submit"
                            disabled={Boolean(uploadStage)}
                        >
                            {uploadStage || (verification.documentSubmitted ? "Upload replacement" : "Submit document")}
                        </button>
                    </form>
                )}
                <button
                    className="mt-6 block rounded-xl bg-[#302b27] px-5 py-3 text-sm font-bold text-white hover:bg-[#211d1a] disabled:opacity-60"
                    type="button"
                    onClick={refreshStatus}
                    disabled={refreshing}
                >
                    {refreshing ? "Checking status..." : "Refresh verification status"}
                </button>
            </div>
        </section>
    );
}

export default Verification;
