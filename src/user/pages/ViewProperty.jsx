import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { createEnquiry, getProperty } from "../../services/allAPI.js";

function ViewProperty() {
    const { propertyId } = useParams();
    const [property, setProperty] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let active = true;
        getProperty(propertyId)
            .then((result) => active && result?.data && setProperty(result.data.property))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [propertyId]);

    async function sendEnquiry(event) {
        event.preventDefault();
        const result = await createEnquiry(propertyId, { message });
        if (result?.data) {
            toast.success("Your enquiry has been sent.");
            setMessage("");
        } else toast.error(result?.response?.data?.message || "Could not send your enquiry.");
    }

    if (loading) return <main className="page-shell text-[#756d65]">Loading property…</main>;
    if (!property)
        return (
            <main className="page-shell">
                <h1>Stay not found</h1>
                <Link className="text-[#302b27]" to="/properties">
                    Browse available stays
                </Link>
            </main>
        );
    const galleryImages = property.images?.length
        ? property.images.map((image) => `${import.meta.env.VITE_UPLOADS_URL || "https://findmystay-server.onrender.com"}${image}`)
        : ["https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1400&q=85"];
    return (
        <main className="mx-auto max-w-6xl px-5 py-12 lg:px-8">
            <Link className="text-sm font-bold text-[#766b60]" to="/properties">
                ← All properties
            </Link>
            <div className="mt-5 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
                <div className="grid grid-cols-2 gap-3 self-start">
                    {galleryImages.map((image, index) => (
                        <img
                            className={`w-full rounded-2xl object-cover ${index === 0 ? "col-span-2 h-[320px] sm:h-[420px]" : "h-36 sm:h-48"}`}
                            key={`${image}-${index}`}
                            src={image}
                            alt={`${property.title} photo ${index + 1}`}
                            loading={index === 0 ? "eager" : "lazy"}
                        />
                    ))}
                </div>
                <section className="rounded-3xl border border-[#e9dfd3] bg-[#fffaf5] p-6 shadow-sm sm:p-8">
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9a674e]">Available stay</p>
                    <h1 className="mt-2 text-3xl font-extrabold text-[#29231f]">{property.title}</h1>
                    <p className="mt-3 text-[#756d65]">{property.location}</p>
                    <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#e9dfd3] bg-[#fffaf5] p-3">
                        <span
                            className="grid size-10 place-items-center rounded-full bg-[#f1e8dc] text-sm font-extrabold uppercase text-[#9b5b3d]"
                            aria-hidden="true"
                        >
                            {property.owner?.name?.charAt(0) || "O"}
                        </span>
                        <span>
                            <span className="block text-[11px] font-bold uppercase tracking-wide text-[#9a674e]">
                                Hosted by
                            </span>
                            <span className="mt-0.5 block font-bold text-[#39312a]">
                                {property.owner?.name || "Property owner"}
                            </span>
                        </span>
                    </div>
                    {property.mapUrl && (
                        <a
                            className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[#9b5b3d] underline decoration-[#d9c8b8] underline-offset-4 hover:text-[#302b27]"
                            href={property.mapUrl}
                            target="_blank"
                            rel="noreferrer"
                        >
                            View location on map <span aria-hidden="true">↗</span>
                        </a>
                    )}
                    <p className="mt-2 text-sm font-semibold text-[#9a674e]">
                        {property.availableFrom && new Date(property.availableFrom).getTime() > Date.now()
                            ? `Available from ${new Date(property.availableFrom).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`
                            : "Available now"}
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#f4ede4] p-4">
                            <p className="text-xs font-bold uppercase tracking-wide text-[#9a674e]">Room size</p>
                            <p className="mt-1 text-lg font-extrabold text-[#39312a]">
                                {property.bhk ? `${property.bhk} BHK` : "Not specified"}
                            </p>
                        </div>
                        <div className="rounded-xl bg-[#f4ede4] p-4">
                            <p className="text-xs font-bold uppercase tracking-wide text-[#9a674e]">Guest capacity</p>
                            <p className="mt-1 text-lg font-extrabold text-[#39312a]">
                                {property.capacity ? `Up to ${property.capacity}` : "Not specified"}
                            </p>
                            <p className="text-xs text-[#746a60]">people</p>
                        </div>
                    </div>
                    <p className="mt-6 text-2xl font-extrabold text-[#633d2e]">
                        ₹{Number(property.price).toLocaleString("en-IN")}{" "}
                        <span className="text-sm font-medium text-[#8f877f]">/ month</span>
                    </p>
                    <p className="mt-6 whitespace-pre-line leading-7 text-[#70675f]">{property.description}</p>
                    {!!property.amenities?.length && (
                        <>
                            <h2 className="mt-7 font-bold text-[#39312a]">Amenities</h2>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {property.amenities.map((item) => (
                                    <span
                                        className="rounded-full bg-[#f1e8dc] px-3 py-1.5 text-sm text-[#9b5b3d]"
                                        key={item}
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </>
                    )}
                    <form onSubmit={sendEnquiry} className="mt-8 border-t border-[#ece3d9] pt-6">
                        <p className="mb-4 text-sm text-[#756d65]">
                            Send an enquiry to the owner. If they accept it, their phone number will appear in My Enquiries.
                        </p>
                        <label className="text-sm font-bold text-[#39312a]">
                            Ask the owner about this stay
                            <textarea
                                required
                                minLength={5}
                                maxLength={3000}
                                rows={3}
                                className="mt-2 w-full rounded-xl border border-[#ded1c2] p-3 font-normal outline-none focus:border-[#a36345]"
                                placeholder="Tell the owner what you would like to know…"
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                            />
                        </label>
                        <button className="mt-3 w-full rounded-xl bg-[#302b27] px-5 py-3 font-bold text-white hover:bg-[#211d1a]">
                            Send enquiry
                        </button>
                    </form>
                </section>
            </div>
        </main>
    );
}

export default ViewProperty;
