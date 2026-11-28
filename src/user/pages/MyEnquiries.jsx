import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyEnquiries } from "../../services/allAPI.js";

function MyEnquiries() {
    const [enquiries, setEnquiries] = useState([]);
    useEffect(() => {
        getMyEnquiries().then((result) => result?.data && setEnquiries(result.data.enquiries || []));
    }, []);
    return (
        <main className="mx-auto min-h-[65vh] max-w-5xl px-5 py-12 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-[#9a674e]">Your account</p>
            <h1 className="mt-2 text-4xl font-extrabold text-[#29231f]">My enquiries</h1>
            <p className="mt-2 text-[#756d65]">Keep track of your conversations with property owners.</p>
            <div className="mt-8 space-y-4">
                {enquiries.length ? (
                    enquiries.map((enquiry) => (
                        <article
                            className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-5 shadow-sm sm:p-6"
                            key={enquiry._id}
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <Link
                                        className="text-lg font-extrabold text-[#39312a]"
                                        to={`/properties/${enquiry.property?._id}`}
                                    >
                                        {enquiry.property?.title || "Property"}
                                    </Link>
                                    <p className="mt-1 text-sm text-[#898078]">{enquiry.property?.location}</p>
                                </div>
                                <span className="rounded-full bg-[#f1e8dc] px-3 py-1 text-xs font-bold text-[#9b5b3d]">
                                    {enquiry.status === "responded" ? "Accepted" : enquiry.status === "closed" ? "Declined" : "Pending"}
                                </span>
                            </div>
                            <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#70675f]">{enquiry.message}</p>
                            {enquiry.status === "responded" && (
                                <div className="mt-4 rounded-xl border border-[#e9dfd3] bg-[#f8f3eb] p-4">
                                    <p className="text-sm font-bold text-[#39312a]">The owner accepted your enquiry.</p>
                                    {enquiry.property?.contactPhone ? (
                                        <a className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#302b27] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#211d1a]" href={`tel:${enquiry.property.contactPhone.replace(/[^\d+]/g, "")}`}>
                                            Call {enquiry.property.contactPhone}
                                        </a>
                                    ) : (
                                        <p className="mt-2 text-sm text-[#756d65]">Contact details are not available for this listing yet.</p>
                                    )}
                                </div>
                            )}
                            <p className="mt-4 text-xs text-[#8f877f]">
                                Sent {new Date(enquiry.createdAt).toLocaleDateString()}
                            </p>
                        </article>
                    ))
                ) : (
                    <div className="rounded-2xl bg-[#f1e8dc] px-6 py-12 text-center text-[#766b60]">
                        You have not sent any enquiries yet.{" "}
                        <Link className="font-bold underline" to="/properties">
                            Explore stays
                        </Link>
                    </div>
                )}
            </div>
        </main>
    );
}

export default MyEnquiries;
