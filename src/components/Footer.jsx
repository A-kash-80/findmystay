import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="border-t border-[#e9dfd3] bg-[#f4ede4] text-[#756d65]">
            <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:px-8">
                <div>
                    <Link className="text-xl font-extrabold text-[#302b27]" to="/">
                        FindMy<span className="font-semibold text-[#766b60]">Stay</span>
                    </Link>
                    <p className="mt-4 max-w-sm text-sm leading-6">
                        Good places. Good people. A place to call home, wherever life takes you.
                    </p>
                </div>
                <div className="flex flex-col gap-3 text-sm">
                    <h2 className="font-bold text-[#39312a]">Explore</h2>
                    <Link to="/properties">All stays</Link>
                    <Link to="/properties?type=PG">PG accommodations</Link>
                    <Link to="/properties?type=Hostel">Hostels</Link>
                </div>
                <div className="flex flex-col gap-3 text-sm">
                    <h2 className="font-bold text-[#39312a]">For residents</h2>
                    <Link to="/wishlist">Your wishlist</Link>
                    <Link to="/my-enquiries">My enquiries</Link>
                    <Link to="/login">Sign in</Link>
                </div>
                <div className="flex flex-col gap-3 text-sm">
                    <h2 className="font-bold text-[#39312a]">For owners</h2>
                    <Link to="/register?role=owner">Register as a property owner</Link>
                    <Link to="/owner">Owner dashboard</Link>
                    <a href="mailto:hello@findmystay.in">Contact</a>
                </div>
            </div>
            <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 border-t border-[#e9dfd3] px-6 py-5 text-xs sm:flex-row lg:px-8">
                <span>© {new Date().getFullYear()} FindMyStay. Made for finding your place.</span>
                <a href="mailto:hello@findmystay.in">hello@findmystay.in</a>
            </div>
        </footer>
    );
}

export default Footer;
