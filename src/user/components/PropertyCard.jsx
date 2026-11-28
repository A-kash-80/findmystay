import { useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";
import { addToWishlist, getWishlist, removeFromWishlist } from "../../services/allAPI.js";

const fallbackImage = "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=85";
const imageSources = (property) => {
    const images = property.images?.length ? property.images : [property.image];
    return images
        .filter(Boolean)
        .map((image) =>
            image.startsWith("/") ? `${import.meta.env.VITE_UPLOADS_URL || "https://findmystay-server.onrender.com"}${image}` : image,
        );
};

function PropertyCard({ property, isSaved = false, onWishlistChange, compareSelected = false, onCompareToggle }) {
    const [saved, setSaved] = useState(isSaved);
    const id = property._id || property.id;
    const images = imageSources(property);
    const [activeImage, setActiveImage] = useState(0);
    const amenities = property.amenities || property.facilities || [];
    const availabilityLabel =
        property.isAvailable === false
            ? "Currently full"
            : property.availableFrom && new Date(property.availableFrom).getTime() > Date.now()
              ? `Available ${new Date(property.availableFrom).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
              : "Available now";

    async function toggleSaved() {
        if (!sessionStorage.getItem("token")) return toast.info("Sign in to save a stay.");
        const currentWishlist = await getWishlist();
        if (!currentWishlist?.data) return toast.error("Could not load your wishlist.");
        const alreadySaved = currentWishlist.data.properties.some((item) => (item._id || item) === id);
        const result = alreadySaved ? await removeFromWishlist(id) : await addToWishlist(id);
        if (result?.data) {
            setSaved(!alreadySaved);
            onWishlistChange?.(id, !alreadySaved);
        } else toast.error(result?.response?.data?.message || "Could not update your wishlist.");
    }

    return (
        <article className="group overflow-hidden rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] shadow-[0_10px_30px_rgba(48,43,39,.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(48,43,39,.16)]">
            <div className="relative h-56 overflow-hidden bg-[#f1e8dc]">
                <Link to={`/properties/${id}`} aria-label={`View ${property.title}`}>
                    <img
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        src={images[activeImage] || fallbackImage}
                        alt={`${property.title} photo ${activeImage + 1}`}
                        loading="lazy"
                    />
                </Link>
                {images.length > 1 && (
                    <>
                        <button
                            className="absolute left-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-[#fffaf5]/90 text-lg text-[#302b27] shadow"
                            type="button"
                            aria-label="Previous property photo"
                            onClick={() => setActiveImage((current) => (current - 1 + images.length) % images.length)}
                        >
                            ‹
                        </button>
                        <button
                            className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-[#fffaf5]/90 text-lg text-[#302b27] shadow"
                            type="button"
                            aria-label="Next property photo"
                            onClick={() => setActiveImage((current) => (current + 1) % images.length)}
                        >
                            ›
                        </button>
                        <span className="absolute bottom-4 right-4 rounded-full bg-[#211d1a]/80 px-2.5 py-1 text-xs font-semibold text-white">
                            {activeImage + 1} / {images.length}
                        </span>
                    </>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-[#fffaf5]/95 px-3 py-1.5 text-xs font-bold text-[#9b5b3d] shadow-sm">
                    {property.type || "PG / Hostel"}
                </span>
                <span className="absolute bottom-4 left-4 rounded-full bg-[#211d1a]/90 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur">
                    {availabilityLabel}
                </span>
                <button
                    className={`absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-[#fffaf5]/95 ${saved ? "text-rose-500" : "text-[#766b60]"}`}
                    type="button"
                    aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                    aria-pressed={saved}
                    onClick={toggleSaved}
                >
                    <FontAwesomeIcon icon={faHeart} />
                </button>
            </div>
            <div className="p-5">
                <h2 className="truncate text-lg font-extrabold text-[#39312a]">{property.title}</h2>
                <p className="mt-2 flex items-center gap-2 text-sm text-[#898078]">
                    <FontAwesomeIcon className="text-[#9a674e]" icon={faLocationDot} />
                    {property.location}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-[#746a60]">
                    {property.bhk && <span className="rounded-full bg-[#f4ede4] px-3 py-1.5">{property.bhk} BHK</span>}
                    {property.capacity && (
                        <span className="rounded-full bg-[#f4ede4] px-3 py-1.5">Up to {property.capacity} people</span>
                    )}
                </div>
                <div className="mt-4 flex min-h-7 flex-wrap gap-2">
                    {amenities.slice(0, 4).map((item) => (
                        <span className="rounded-md bg-[#f4ede4] px-2 py-1 text-xs text-[#746a60]" key={item}>
                            {item}
                        </span>
                    ))}
                </div>
                {onCompareToggle && (
                    <button
                        className={`mt-3 rounded-lg border px-3 py-2 text-xs font-bold transition ${compareSelected ? "border-[#9b5b3d] bg-[#f1e8dc] text-[#82482f]" : "border-[#ded1c2] text-[#766b60] hover:bg-[#f8f3eb]"}`}
                        type="button"
                        aria-pressed={compareSelected}
                        onClick={() => onCompareToggle(property)}
                    >
                        {compareSelected ? "✓ Added to compare" : "+ Compare stay"}
                    </button>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-[#eee7de] pt-4">
                    <p className="font-extrabold text-[#633d2e]">
                        ₹{Number(property.price || 0).toLocaleString("en-IN")}{" "}
                        <span className="text-xs font-normal text-[#8f877f]">/ month</span>
                    </p>
                    <Link className="text-sm font-bold text-[#9b5b3d]" to={`/properties/${id}`}>
                        View details <span className="text-[#c76b47]">→</span>
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default PropertyCard;
