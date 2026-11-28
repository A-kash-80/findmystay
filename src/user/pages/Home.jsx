import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PropertyCard from "../components/PropertyCard.jsx";
import { getAllProperties } from "../../services/allAPI.js";

const locations = [
    { name: "Kozhikode", count: "120+ stays", image: "photo-1518005020951-eccb494ad742" },
    { name: "Kochi", count: "95+ stays", image: "photo-1519501025264-65ba15a82390" },
    { name: "Bengaluru", count: "240+ stays", image: "photo-1564013799919-ab600027ffc6" },
    { name: "Chennai", count: "160+ stays", image: "photo-1511818966892-d7d671e672a2" },
];
const localDateString = () => {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 10);
};

function imageUrl(id, width = 900) {
    return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
}

function Home() {
    const [search, setSearch] = useState({ location: "", type: "", budget: "", moveInDate: "", bhk: "", minCapacity: "" });
    const [featured, setFeatured] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        getAllProperties().then((result) => result?.data && setFeatured((result.data.properties || []).slice(0, 3)));
    }, []);

    function submitSearch(event) {
        event.preventDefault();
        const params = new URLSearchParams(Object.entries(search).filter(([, value]) => value));
        navigate(`/properties${params.size ? `?${params}` : ""}`);
    }

    return (
        <main>
            <section className="home-hero section-wrap">
                <div className="hero-copy">
                    <p className="eyebrow">
                        <span className="eyebrow-dot" /> FIND YOUR PERFECT STAY
                    </p>
                    <h1>
                        Comfortable PGs and hostels <span>that feel like home.</span>
                    </h1>
                    <p className="hero-description">
                        Find a place that fits your life, your budget, and the way you want to live.
                    </p>
                    <Link className="primary-button" to="/properties">
                        Explore properties <span aria-hidden="true">→</span>
                    </Link>
                    <div className="hero-trust">
                        <div className="avatar-stack">
                            <i>R</i>
                            <i>A</i>
                            <i>M</i>
                        </div>
                        <span>
                            <strong>1,200+</strong> happy residents found their stay
                        </span>
                    </div>
                </div>
                <div className="hero-visual">
                    <img
                        src={imageUrl("photo-1600210492486-724fe5c67fb0", 1400)}
                        alt="Bright, welcoming shared accommodation lounge"
                    />
                    <div className="hero-photo-note">
                        <span className="note-icon">⌂</span>
                        <div>
                            <strong>A place to feel at home</strong>
                            <small>Thoughtful stays, made simple</small>
                        </div>
                    </div>
                    <div className="hero-rating">
                        <span>★</span>
                        <strong>4.9</strong>
                        <small>resident rating</small>
                    </div>
                </div>
            </section>

            <section className="search-section section-wrap" aria-label="Search accommodation">
                <form className="stay-search" onSubmit={submitSearch}>
                    <label className="search-field">
                        <span className="search-icon">⌖</span>
                        <span className="field-content">
                            <strong>Where</strong>
                            <input
                                aria-label="Location"
                                placeholder="City or neighbourhood"
                                value={search.location}
                                onChange={(event) => setSearch({ ...search, location: event.target.value })}
                            />
                        </span>
                    </label>
                    <label className="search-field">
                        <span className="search-icon">⌂</span>
                        <span className="field-content">
                            <strong>Stay type</strong>
                            <select
                                aria-label="Accommodation type"
                                value={search.type}
                                onChange={(event) => setSearch({ ...search, type: event.target.value })}
                            >
                                <option value="">Any type</option>
                                <option>PG</option>
                                <option>Hostel</option>
                                <option>Co-living</option>
                            </select>
                        </span>
                    </label>
                    <label className="search-field">
                        <span className="search-icon">₹</span>
                        <span className="field-content">
                            <strong>Monthly budget</strong>
                            <select
                                aria-label="Monthly budget"
                                value={search.budget}
                                onChange={(event) => setSearch({ ...search, budget: event.target.value })}
                            >
                                <option value="">Any budget</option>
                                <option value="5000">Under ₹5,000</option>
                                <option value="10000">Under ₹10,000</option>
                                <option value="15000">Under ₹15,000</option>
                            </select>
                        </span>
                    </label>
                    <label className="search-field">
                        <span className="search-icon" aria-hidden="true">▦</span>
                        <span className="field-content">
                            <strong>Move-in by</strong>
                            <input
                                aria-label="Move-in date"
                                type="date"
                                min={localDateString()}
                                value={search.moveInDate}
                                onChange={(event) => setSearch({ ...search, moveInDate: event.target.value })}
                            />
                        </span>
                    </label>
                    <label className="search-field">
                        <span className="search-icon" aria-hidden="true">⌂</span>
                        <span className="field-content">
                            <strong>Bedrooms</strong>
                            <select aria-label="BHK" value={search.bhk} onChange={(event) => setSearch({ ...search, bhk: event.target.value })}>
                                <option value="">Any BHK</option>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((count) => <option value={count} key={count}>{count} BHK</option>)}
                            </select>
                        </span>
                    </label>
                    <label className="search-field">
                        <span className="search-icon" aria-hidden="true">♙</span>
                        <span className="field-content">
                            <strong>People staying</strong>
                            <select aria-label="Minimum guest capacity" value={search.minCapacity} onChange={(event) => setSearch({ ...search, minCapacity: event.target.value })}>
                                <option value="">Any capacity</option>
                                {[1, 2, 3, 4, 5, 6].map((count) => <option value={count} key={count}>{count}+ people</option>)}
                            </select>
                        </span>
                    </label>
                    <button className="search-button" type="submit">
                        <span aria-hidden="true">⌕</span> Search stays
                    </button>
                </form>
            </section>

            <section className="content-section section-wrap">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">PLACES TO CALL HOME</p>
                        <h2>Popular destinations</h2>
                        <p>Find your next stay in the cities you love.</p>
                    </div>
                    <Link className="text-link" to="/properties">
                        Explore all cities <span>→</span>
                    </Link>
                </div>
                <div className="location-grid">
                    {locations.map((location) => (
                        <Link
                            to={`/properties?location=${encodeURIComponent(location.name)}`}
                            className="location-card"
                            key={location.name}
                        >
                            <img src={imageUrl(location.image, 720)} alt="" loading="lazy" />
                            <span className="location-overlay" />
                            <span className="location-copy">
                                <strong>{location.name}</strong>
                                <small>{location.count}</small>
                            </span>
                            <span className="location-arrow">↗</span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="content-section featured-section">
                <div className="section-wrap">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">HANDPICKED FOR YOU</p>
                            <h2>Stays worth staying for</h2>
                            <p>Comfort, community, and a little more room to be you.</p>
                        </div>
                        <Link className="text-link" to="/properties">
                            View all stays <span>→</span>
                        </Link>
                    </div>
                    {featured.length ? <div className="property-grid featured-grid">
                        {featured.map((property) => <PropertyCard key={property._id} property={property} />)}
                    </div> : <p className="rounded-2xl bg-[#fffaf5] p-8 text-center text-[#756d65]">New stays are being added. <Link className="font-bold text-[#9b5b3d]" to="/properties">Explore all properties →</Link></p>}
                </div>
            </section>

            <section className="content-section section-wrap why-section">
                <div className="section-heading centered-heading">
                    <div>
                        <p className="eyebrow">THE FINDMYSTAY DIFFERENCE</p>
                        <h2>A better way to find your stay</h2>
                        <p>Less searching. More settling in.</p>
                    </div>
                </div>
                <div className="benefit-grid">
                    <article>
                        <span>⌕</span>
                        <h3>Easy property search</h3>
                        <p>Find the right place with filters that make sense.</p>
                    </article>
                    <article>
                        <span>₹</span>
                        <h3>Fits your budget</h3>
                        <p>Clear monthly pricing, with no surprises.</p>
                    </article>
                    <article>
                        <span>⌂</span>
                        <h3>Stays for every style</h3>
                        <p>PGs, hostels, and co-living spaces in one place.</p>
                    </article>
                    <article>
                        <span>♡</span>
                        <h3>Connect directly</h3>
                        <p>Talk with owners and get the details that matter.</p>
                    </article>
                </div>
            </section>

            <section className="owner-cta section-wrap">
                <div>
                    <p className="eyebrow">FOR PROPERTY OWNERS</p>
                    <h2>Have a PG or hostel?</h2>
                    <p>Create an owner account and submit your details for verification before listing your property.</p>
                    <Link className="light-button" to="/register?role=owner">
                        List your property <span>→</span>
                    </Link>
                </div>
                <div className="cta-art" aria-hidden="true">
                    <span>⌂</span>
                    <i />
                    <i />
                    <i />
                </div>
            </section>
        </main>
    );
}

export default Home;
