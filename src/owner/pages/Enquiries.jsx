import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getOwnerEnquiries, updateEnquiryStatus } from "../../services/allAPI.js";

function Enquiries() {
    const [enquiries, setEnquiries] = useState([]);
    const load = () => getOwnerEnquiries().then((result) => result?.data && setEnquiries(result.data.enquiries || []));
    useEffect(() => {
        load();
    }, []);
    async function update(id, status) {
        const result = await updateEnquiryStatus(id, { status });
        if (!result?.data) return toast.error("Could not update this enquiry.");
        toast.success(status === "responded" ? "Enquiry accepted." : "Enquiry closed.");
        load();
    }
    return (
        <section className="mx-auto max-w-5xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9a674e]">Owner portal</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#29231f]">Guest enquiries</h1>
            <p className="mt-2 text-[#756d65]">Read questions about your listings and update their status.</p>
            <div className="mt-7 space-y-4">
                {enquiries.length ? (
                    enquiries.map((enquiry) => (
                        <article
                            className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-5 shadow-sm sm:p-6"
                            key={enquiry._id}
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 className="font-extrabold text-[#39312a]">
                                        {enquiry.property?.title || "Your property"}
                                    </h2>
                                    <p className="mt-1 text-sm text-[#898078]">
                                        From {enquiry.user?.name || "Guest"} · {enquiry.user?.email}
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#f1e8dc] px-3 py-1 text-xs font-bold capitalize text-[#9b5b3d]">
                                    {enquiry.status}
                                </span>
                            </div>
                            <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#70675f]">{enquiry.message}</p>
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                                <p className="text-xs text-[#898078]">{new Date(enquiry.createdAt).toLocaleDateString()}</p>
                                {enquiry.status === "new" && (
                                    <div className="flex gap-2">
                                        <button
                                            className="rounded-lg bg-[#302b27] px-4 py-2 text-sm font-bold text-white"
                                            onClick={() => update(enquiry._id, "responded")}
                                        >
                                            Accept
                                        </button>
                                        <button
                                            className="rounded-lg border border-[#f5e2d5] px-4 py-2 text-sm font-bold text-[#9b5b3d]"
                                            onClick={() => update(enquiry._id, "closed")}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        </article>
                    ))
                ) : (
                    <div className="rounded-2xl bg-[#f1e8dc] px-6 py-12 text-center text-[#766b60]">
                        New guest enquiries will appear here.
                    </div>
                )}
            </div>
        </section>
    );
}

export default Enquiries;
