import { Link } from "react-router-dom";

function PNF() {
    return (
        <main className="grid min-h-[70vh] place-items-center px-5 py-16">
            <section className="w-full max-w-xl rounded-[2rem] border border-[#e9dfd3] bg-[#fffaf5] px-7 py-12 text-center shadow-[0_20px_60px_rgba(48,43,39,.08)] sm:px-12">
                <span
                    className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#f1e8dc] text-2xl font-extrabold text-[#9b5b3d]"
                    aria-hidden="true"
                >
                    404
                </span>
                <p className="mt-6 text-xs font-extrabold uppercase tracking-[.2em] text-[#9a674e]">Page not found</p>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#29231f] sm:text-4xl">
                    Looks like this stay wandered off.
                </h1>
                <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#756d65]">
                    The address may be incorrect, or the page may have moved. Let us get you back to finding your place.
                </p>
                <Link
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#302b27] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#211d1a]"
                    to="/"
                >
                    Back to home
                </Link>
            </section>
        </main>
    );
}

export default PNF;
