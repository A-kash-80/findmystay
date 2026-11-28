import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import PropertyCard from "../components/PropertyCard.jsx";
import { getAllProperties } from "../../services/allAPI.js";

const localDate = new Date();
localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
const today = localDate.toISOString().slice(0, 10);
const readFilters = (params) => ({
    location: params.get("location") || "",
    type: params.get("type") || "",
    budget: params.get("budget") || "",
    moveInDate: params.get("moveInDate") || "",
    bhk: params.get("bhk") || "",
    minCapacity: params.get("minCapacity") || "",
});

function AllProperties() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [filters, setFilters] = useState(() => readFilters(searchParams));
    const [appliedFilters, setAppliedFilters] = useState(() => readFilters(searchParams));
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mapOpen, setMapOpen] = useState(false);
    const [sortBy, setSortBy] = useState("recommended");
    const [compareProperties, setCompareProperties] = useState([]);
    const [compareOpen, setCompareOpen] = useState(false);

    useEffect(() => {
        let active = true;
        setLoading(true);
        getAllProperties(appliedFilters)
            .then((result) => {
                if (active && result?.data) setProperties(result.data.properties || []);
            })
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [appliedFilters]);

    const visibleProperties = properties.filter(
        (property) => !appliedFilters.budget || Number(property.price) <= Number(appliedFilters.budget),
    );
    const sortedProperties = [...visibleProperties].sort((a, b) => {
        if (sortBy === "price-low") return Number(a.price) - Number(b.price);
        if (sortBy === "price-high") return Number(b.price) - Number(a.price);
        if (sortBy === "capacity") return Number(b.capacity || 0) - Number(a.capacity || 0);
        if (sortBy === "newest") return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        return 0;
    });
    const mapLocation = appliedFilters.location.trim();
    const hasMapLocation = Boolean(mapLocation);
    const mapQuery = encodeURIComponent(mapLocation);
    const nearbySearches = [
        { label: "Public transport", query: `metro and bus stations near ${mapLocation}` },
        { label: "Colleges & universities", query: `colleges and universities near ${mapLocation}` },
        { label: "Groceries & essentials", query: `grocery stores and markets near ${mapLocation}` },
    ];

    function submitSearch(event) {
        event.preventDefault();
        setAppliedFilters({ ...filters });
        if (!filters.location.trim()) setMapOpen(false);
        setSearchParams(new URLSearchParams(Object.entries(filters).filter(([, value]) => value)));
    }

    function clearFilters() {
        const empty = { location: "", type: "", budget: "", moveInDate: "", bhk: "", minCapacity: "" };
        setFilters(empty);
        setAppliedFilters(empty);
        setMapOpen(false);
        setSearchParams({});
    }

    function toggleCompare(property) {
        const propertyId = property._id || property.id;
        const alreadySelected = compareProperties.some((item) => (item._id || item.id) === propertyId);
        if (alreadySelected) {
            setCompareProperties((current) => current.filter((item) => (item._id || item.id) !== propertyId));
        } else if (compareProperties.length >= 3) {
            toast.info("Compare up to 3 stays at a time.");
        } else setCompareProperties((current) => [...current, property]);
    }

    return (
        <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-[#9a674e]">Find your next place</p>
            <div className="mt-2">
                <h1 className="text-4xl font-extrabold tracking-tight text-[#29231f]">All properties</h1>
                <p className="mt-2 text-[#756d65]">Comfortable PGs and hostels, chosen for everyday living.</p>
            </div>
            <form
                onSubmit={submitSearch}
                className="mt-8 grid gap-3 rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-[1.25fr_145px_165px_165px_120px_145px_auto]"
            >
                <label className="text-xs font-bold uppercase tracking-wide text-[#746a60]">
                    Location
                    <input
                        className="mt-2 block w-full rounded-xl border border-[#ded1c2] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#a36345]"
                        placeholder="City or neighbourhood"
                        value={filters.location}
                        onChange={(event) => setFilters({ ...filters, location: event.target.value })}
                    />
                </label>
                <label className="text-xs font-bold uppercase tracking-wide text-[#746a60]">
                    Stay type
                    <select
                        className="mt-2 block w-full rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#a36345]"
                        value={filters.type}
                        onChange={(event) => setFilters({ ...filters, type: event.target.value })}
                    >
                        <option value="">Any type</option>
                        <option>PG</option>
                        <option>Hostel</option>
                        <option>Co-living</option>
                    </select>
                </label>
                <label className="text-xs font-bold uppercase tracking-wide text-[#746a60]">
                    Monthly budget
                    <select
                        className="mt-2 block w-full rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#a36345]"
                        value={filters.budget}
                        onChange={(event) => setFilters({ ...filters, budget: event.target.value })}
                    >
                        <option value="">Any budget</option>
                        <option value="5000">Up to ₹5,000</option>
                        <option value="10000">Up to ₹10,000</option>
                        <option value="15000">Up to ₹15,000</option>
                    </select>
                </label>
                <label className="text-xs font-bold uppercase tracking-wide text-[#746a60]">
                    Move-in by
                    <input
                        className="mt-2 block w-full rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#a36345]"
                        type="date"
                        min={today}
                        value={filters.moveInDate}
                        onChange={(event) => setFilters({ ...filters, moveInDate: event.target.value })}
                    />
                </label>
                <label className="text-xs font-bold uppercase tracking-wide text-[#746a60]">
                    BHK
                    <select
                        className="mt-2 block w-full rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#a36345]"
                        value={filters.bhk}
                        onChange={(event) => setFilters({ ...filters, bhk: event.target.value })}
                    >
                        <option value="">Any</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((count) => (
                            <option value={count} key={count}>
                                {count} BHK
                            </option>
                        ))}
                    </select>
                </label>
                <label className="text-xs font-bold uppercase tracking-wide text-[#746a60]">
                    People staying
                    <select
                        className="mt-2 block w-full rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3 text-sm font-normal normal-case outline-none focus:border-[#a36345]"
                        value={filters.minCapacity}
                        onChange={(event) => setFilters({ ...filters, minCapacity: event.target.value })}
                    >
                        <option value="">Any capacity</option>
                        {[1, 2, 3, 4, 5, 6].map((count) => (
                            <option value={count} key={count}>
                                {count}+ people
                            </option>
                        ))}
                    </select>
                </label>
                <button className="self-end rounded-xl bg-[#302b27] px-6 py-3 font-bold text-white hover:bg-[#211d1a]">
                    Search stays
                </button>
            </form>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#756d65]">
                    {appliedFilters.moveInDate
                        ? `Showing stays available by ${new Date(`${appliedFilters.moveInDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`
                        : "Browse available stays and explore the neighbourhood."}
                </p>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="rounded-lg px-3 py-2 text-sm font-semibold text-[#766b60] hover:bg-[#f1e8dc]"
                    >
                        Clear filters
                    </button>
                    {hasMapLocation && (
                        <button
                            type="button"
                            onClick={() => setMapOpen(!mapOpen)}
                            className="rounded-lg border border-[#ded1c2] bg-[#fffaf5] px-4 py-2 text-sm font-bold text-[#9b5b3d] hover:bg-[#f4ede4]"
                            aria-expanded={mapOpen}
                        >
                            {mapOpen ? "Hide map" : "Explore map"}
                        </button>
                    )}
                </div>
            </div>
            {mapOpen && hasMapLocation && (
                <section
                    className="mt-4 overflow-hidden rounded-2xl border border-[#ece3d9] bg-[#fffaf5] shadow-sm"
                    aria-label="Map and nearby places"
                >
                    <div className="grid lg:grid-cols-[1.6fr_1fr]">
                        <iframe
                            className="h-72 w-full border-0 lg:h-[380px]"
                            title={`Map of ${mapLocation}`}
                            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                        <div className="p-5 sm:p-7">
                            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#9a674e]">Explore the area</p>
                            <h2 className="mt-2 text-xl font-extrabold text-[#29231f]">
                                What's nearby{" "}
                                {appliedFilters.location ? `in ${appliedFilters.location}` : "your next stay"}?
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-[#756d65]">
                                Open a nearby-place search in Maps to check everyday essentials around this area.
                            </p>
                            <div className="mt-5 space-y-2">
                                {nearbySearches.map((place) => (
                                    <a
                                        key={place.label}
                                        className="flex items-center justify-between rounded-xl border border-[#ece3d9] px-4 py-3 text-sm font-semibold text-[#9b5b3d] transition hover:border-[#d9c8b8] hover:bg-[#f8f3eb]"
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.query)}`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {place.label}
                                        <span aria-hidden="true" className="text-[#c76b47]">
                                            <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.7">
                                                <path d="M11 3h6v6M17 3l-8 8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M15 11v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" strokeLinecap="round" />
                                            </svg>
                                        </span>
                                    </a>
                                ))}
                            </div>
                            <p className="mt-4 text-xs text-[#8f877f]">
                                Map and nearby searches are provided by Google Maps.
                            </p>
                        </div>
                    </div>
                </section>
            )}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm font-semibold text-[#756d65]">{visibleProperties.length} stays found</p>
                <label className="flex items-center gap-3 text-sm font-semibold text-[#746a60]">
                    Sort by
                    <select
                        className="rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-2.5 text-sm text-[#302b27] outline-none focus:border-[#a36345]"
                        value={sortBy}
                        onChange={(event) => setSortBy(event.target.value)}
                    >
                        <option value="recommended">Recommended</option>
                        <option value="price-low">Price: low to high</option>
                        <option value="price-high">Price: high to low</option>
                        <option value="capacity">Most capacity</option>
                        <option value="newest">Recently added</option>
                    </select>
                </label>
            </div>
            {compareProperties.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-4 shadow-sm">
                    <p className="text-sm font-semibold text-[#403832]">
                        {compareProperties.length} of 3 stays selected to compare
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <button
                            className="rounded-lg px-3 py-2 text-sm font-semibold text-[#766b60] hover:bg-[#f1e8dc]"
                            type="button"
                            onClick={() => setCompareProperties([])}
                        >
                            Clear selection
                        </button>
                        <button
                            className="rounded-lg bg-[#302b27] px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                            type="button"
                            disabled={compareProperties.length < 2}
                            onClick={() => setCompareOpen(true)}
                        >
                            Compare stays
                        </button>
                    </div>
                </div>
            )}
            {loading ? (
                <p className="py-16 text-center text-[#756d65]">Finding stays...</p>
            ) : sortedProperties.length ? (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {sortedProperties.map((property) => (
                        <PropertyCard
                            key={property._id}
                            property={property}
                            compareSelected={compareProperties.some(
                                (item) => (item._id || item.id) === (property._id || property.id),
                            )}
                            onCompareToggle={toggleCompare}
                        />
                    ))}
                </div>
            ) : (
                <div className="mt-8 rounded-2xl bg-[#f1e8dc] px-6 py-12 text-center text-[#766b60]">
                    No stays match these filters yet. Try a different location, move-in date, or budget.
                </div>
            )}
            {compareOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#211d1a]/55 p-4"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setCompareOpen(false);
                    }}
                >
                    <section
                        className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-[#fffaf5] shadow-2xl"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="compare-title"
                    >
                        <div className="flex items-center justify-between border-b border-[#e9dfd3] px-5 py-4 sm:px-7">
                            <div>
                                <h2 id="compare-title" className="text-xl font-extrabold text-[#29231f]">
                                    Compare stays
                                </h2>
                                <p className="mt-1 text-sm text-[#756d65]">Review the details side by side.</p>
                            </div>
                            <button
                                className="rounded-lg border border-[#ded1c2] px-3 py-2 text-sm font-semibold text-[#766b60]"
                                type="button"
                                onClick={() => setCompareOpen(false)}
                            >
                                Close
                            </button>
                        </div>
                        <div className="overflow-auto p-5 sm:p-7">
                            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                                <thead>
                                    <tr>
                                        <th className="w-36 border-b border-[#e9dfd3] p-3 text-[#766b60]">Stay</th>
                                        {compareProperties.map((property) => (
                                            <th className="border-b border-[#e9dfd3] p-3" key={property._id || property.id}>
                                                <div className="flex items-start justify-between gap-3">
                                                    <span className="font-extrabold text-[#39312a]">{property.title}</span>
                                                    <button
                                                        className="text-xs font-semibold text-[#9b5b3d] underline"
                                                        type="button"
                                                        onClick={() => toggleCompare(property)}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="bg-[#f8f3eb]">
                                        <th className="p-3 font-semibold text-[#766b60]">Monthly price</th>
                                        {compareProperties.map((property) => (
                                            <td
                                                className="p-3 font-extrabold text-[#633d2e]"
                                                key={property._id || property.id}
                                            >
                                                ₹{Number(property.price || 0).toLocaleString("en-IN")}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <th className="p-3 font-semibold text-[#766b60]">Location</th>
                                        {compareProperties.map((property) => (
                                            <td className="p-3 text-[#403832]" key={property._id || property.id}>
                                                {property.location}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="bg-[#f8f3eb]">
                                        <th className="p-3 font-semibold text-[#766b60]">Stay type</th>
                                        {compareProperties.map((property) => (
                                            <td className="p-3 text-[#403832]" key={property._id || property.id}>
                                                {property.type || "PG"}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <th className="p-3 font-semibold text-[#766b60]">Room size</th>
                                        {compareProperties.map((property) => (
                                            <td className="p-3 text-[#403832]" key={property._id || property.id}>
                                                {property.bhk ? `${property.bhk} BHK` : "Not specified"}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="bg-[#f8f3eb]">
                                        <th className="p-3 font-semibold text-[#766b60]">Capacity</th>
                                        {compareProperties.map((property) => (
                                            <td className="p-3 text-[#403832]" key={property._id || property.id}>
                                                {property.capacity ? `Up to ${property.capacity} people` : "Not specified"}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <th className="p-3 font-semibold text-[#766b60]">Availability</th>
                                        {compareProperties.map((property) => (
                                            <td className="p-3 text-[#403832]" key={property._id || property.id}>
                                                {property.isAvailable === false
                                                    ? "Currently full"
                                                    : property.availableFrom &&
                                                        new Date(property.availableFrom).getTime() > Date.now()
                                                      ? `From ${new Date(property.availableFrom).toLocaleDateString("en-IN")}`
                                                      : "Available now"}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="bg-[#f8f3eb]">
                                        <th className="p-3 font-semibold text-[#766b60]">Amenities</th>
                                        {compareProperties.map((property) => (
                                            <td className="p-3 text-[#403832]" key={property._id || property.id}>
                                                {(property.amenities || []).join(", ") || "Not listed"}
                                            </td>
                                        ))}
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
}

export default AllProperties;
