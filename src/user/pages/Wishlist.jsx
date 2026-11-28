import { useEffect, useState } from "react";
import PropertyCard from "../components/PropertyCard.jsx";
import { getWishlist } from "../../services/allAPI.js";
import { Link } from "react-router-dom";

function Wishlist() {
    const [properties, setProperties] = useState([]);
    useEffect(() => {
        getWishlist().then((result) => result?.data && setProperties(result.data.properties || []));
    }, []);
    return (
        <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-[#9a674e]">Your account</p>
            <h1 className="mt-2 text-4xl font-extrabold text-[#29231f]">Saved stays</h1>
            <p className="mt-2 text-[#756d65]">The places you have saved for later.</p>
            {properties.length ? (
                <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {properties.map((property) => (
                        <PropertyCard
                            key={property._id}
                            property={property}
                            isSaved
                            onWishlistChange={(id, saved) =>
                                !saved && setProperties((current) => current.filter((item) => item._id !== id))
                            }
                        />
                    ))}
                </div>
            ) : (
                <div className="mt-8 overflow-hidden rounded-3xl border border-[#e9dfd3] bg-gradient-to-br from-[#efe3d3] via-[#fffaf5] to-[#f5e2d5] px-6 py-14 text-center shadow-sm">
                    <span
                        className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#302b27] text-2xl text-white shadow-lg shadow-[#302b27]/20"
                        aria-hidden="true"
                    >
                        ♡
                    </span>
                    <h2 className="mt-5 text-xl font-extrabold text-[#29231f]">Your next favourite might be out there</h2>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#756d65]">
                        Tap the heart on any stay to keep it close. Your shortlist will be waiting here when you come back.
                    </p>
                    <Link
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#302b27] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#302b27]/15 transition hover:-translate-y-0.5 hover:bg-[#211d1a]"
                        to="/properties"
                    >
                        Explore stays <span className="text-[#f0b091]">→</span>
                    </Link>
                </div>
            )}
        </main>
    );
}

export default Wishlist;
