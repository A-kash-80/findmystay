import { useCallback, useEffect, useRef } from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { googleLoginUser, loginUser, registerUser } from "../services/allAPI.js";
import { getStoredUser, getUserHomePath } from "../services/auth.js";

const schema = (registering) =>
    Yup.object({
        name: registering ? Yup.string().trim().min(2).required("Enter your name") : Yup.string(),
        role: registering ? Yup.string().oneOf(["user", "owner"]).required() : Yup.string(),
        dateOfBirth: Yup.string().when("role", {
            is: "owner",
            then: (field) => field.test("not-future", "Date of birth cannot be in the future", (value) => !value || new Date(`${value}T00:00:00`) <= new Date()),
            otherwise: (field) => field,
        }),
        email: Yup.string().email("Enter a valid email").required("Email is required"),
        password: Yup.string()
            .min(registering ? 8 : 1, "Use at least 8 characters")
            .required("Password is required"),
    });

function Auth({ mode = "login" }) {
    const registering = mode === "register";
    const navigate = useNavigate();
    const location = useLocation();
    const googleButtonRef = useRef(null);

    useEffect(() => {
        if (sessionStorage.getItem("token") && getStoredUser()) {
            navigate(getUserHomePath(getStoredUser(), location.state?.from || "/"), { replace: true });
        }
    }, [location.state?.from, navigate]);

    const handleGoogleLogin = useCallback(
        async (credentialResponse) => {
            if (!credentialResponse?.credential) {
                toast.error("Google sign in did not return a credential.");
                return;
            }

            const result = await googleLoginUser({ credential: credentialResponse.credential });
            if (result?.response || !result?.data) {
                toast.error(
                    result?.response?.data?.message || result?.message || "Google sign in failed. Please try again.",
                );
                return;
            }

            sessionStorage.setItem("user", JSON.stringify(result.data.user));
            sessionStorage.setItem("token", result.data.token);
            toast.success(`Welcome, ${result.data.user.name}`);
            navigate(getUserHomePath(result.data.user, location.state?.from || "/"), { replace: true });
        },
        [location.state?.from, navigate],
    );

    useEffect(() => {
        if (registering) return undefined;

        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
        if (!clientId) return undefined;

        let attempts = 0;
        let timer;
        const renderGoogleButton = () => {
            if (window.google?.accounts?.id && googleButtonRef.current) {
                window.google.accounts.id.initialize({ client_id: clientId, callback: handleGoogleLogin });
                window.google.accounts.id.renderButton(googleButtonRef.current, {
                    theme: "outline",
                    size: "large",
                    shape: "pill",
                    text: "continue_with",
                    width: 320,
                });
                return;
            }
            if (attempts++ < 30) timer = window.setTimeout(renderGoogleButton, 100);
        };

        renderGoogleButton();
        return () => window.clearTimeout(timer);
    }, [registering, handleGoogleLogin]);

    return (
        <main className="relative isolate mx-auto grid min-h-[calc(100vh-5rem)] max-w-[1440px] items-center gap-10 overflow-hidden px-5 py-10 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:px-14 lg:py-14">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-32 top-12 -z-10 h-80 w-80 rounded-full bg-[#e8c6a8]/30 blur-3xl"
            />
            <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden rounded-[2rem] bg-[#282522] p-10 text-white shadow-[0_30px_80px_rgba(40,37,34,.18)] sm:flex lg:p-14">
                <div
                    aria-hidden="true"
                    className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/10"
                />
                <div
                    aria-hidden="true"
                    className="absolute -right-8 -top-4 h-48 w-48 rounded-full border border-white/10"
                />
                <div className="relative z-10 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#d99a70] text-[#282522]">
                        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                            <path
                                d="M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                    <p className="text-sm font-bold uppercase tracking-[.2em]">FindMyStay</p>
                </div>
                <div className="relative z-10 max-w-xl py-12">
                    <p className="mb-5 text-xs font-semibold uppercase tracking-[.22em] text-[#dfa783]">
                        A place to land. Room to grow.
                    </p>
                    <h1 className="font-serif text-5xl font-medium leading-[1.12] tracking-tight lg:text-6xl">
                        Your next chapter starts <em className="text-[#dfa783]">somewhere.</em>
                    </h1>
                    <p className="mt-6 max-w-md text-base leading-7 text-white/65">
                        Find a stay that feels like yours. Explore welcoming homes, meet the people behind them, and make
                        your next move with confidence.
                    </p>
                </div>
                <div className="relative z-10 flex items-end justify-between border-t border-white/15 pt-6">
                    <div>
                        <p className="text-xs uppercase tracking-[.18em] text-white/45">Find a place to call home</p>
                        <p className="mt-2 text-sm text-white/80">Good stays begin with a good feeling.</p>
                    </div>
                </div>
                <div
                    aria-hidden="true"
                    className="absolute bottom-24 right-[-3rem] h-52 w-52 rounded-full bg-[#a96243]/25 blur-3xl"
                />
            </section>
            <section className="mx-auto w-full max-w-[520px] rounded-[2rem] border border-[#eee3d7] bg-[#fffdf9] p-7 shadow-[0_24px_80px_rgba(54,43,33,.09)] sm:p-10 lg:p-12">
                <p className="text-xs font-bold uppercase tracking-[.2em] text-[#a56b4e]">
                    {registering ? "Get started" : "Welcome back"}
                </p>
                <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-[#29231f]">
                    {registering ? "Create your account" : "Sign in to FindMyStay"}
                </h2>
                <p className="mt-3 text-[15px] leading-6 text-[#756d65]">
                    {registering
                        ? "Save places and connect with property owners."
                        : "Manage your stays, listings, and enquiries."}
                </p>
                {location.state?.message && (
                    <p role="status" className="mt-5 rounded-xl bg-[#f5eee6] p-3 text-sm text-[#302b27]">
                        {location.state.message}
                    </p>
                )}
                <Formik
                    initialValues={{
                        name: "",
                        role: new URLSearchParams(location.search).get("role") === "owner" ? "owner" : "user",
                        dateOfBirth: "",
                        email: "",
                        password: "",
                    }}
                    validationSchema={schema(registering)}
                    onSubmit={async (values, helpers) => {
                        const result = registering
                            ? await registerUser(values)
                            : await loginUser({ email: values.email, password: values.password });
                        if (result?.response || !result?.data) {
                            toast.error(
                                result?.response?.data?.message ||
                                    result?.message ||
                                    "Unable to connect. Please try again.",
                            );
                            helpers.setSubmitting(false);
                            return;
                        }
                        if (registering) {
                            const message = values.role === "owner"
                                ? "Your owner account is ready. Sign in while an admin verifies your account."
                                : "Your account is ready. Please sign in.";
                            toast.success(message);
                            navigate("/login", {
                                state: {
                                    message,
                                    from: location.state?.from,
                                },
                            });
                            return;
                        }
                        sessionStorage.setItem("user", JSON.stringify(result.data.user));
                        sessionStorage.setItem("token", result.data.token);
                        toast.success(`Welcome, ${result.data.user.name}`);
                        navigate(getUserHomePath(result.data.user, location.state?.from || "/"), {
                            replace: true,
                        });
                    }}
                >
                    {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting }) => (
                        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                            {registering && (
                                <Field
                                    label="Full name"
                                    name="name"
                                    value={values.name}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={touched.name && errors.name}
                                />
                            )}
                            {registering && (
                                <label className="block text-sm font-semibold text-[#403832]">
                                    Account type
                                    <select
                                        className="mt-2.5 w-full rounded-xl border border-[#e5d9cc] bg-[#fffdf9] px-4 py-3.5 text-[#302b27] outline-none transition focus:border-[#a36345] focus:ring-4 focus:ring-[#a36345]/10"
                                        name="role"
                                        value={values.role}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                    >
                                        <option value="user">Customer</option>
                                        <option value="owner">Property owner (requires verification)</option>
                                    </select>
                                    {values.role === "owner" && (
                                        <span className="mt-1 block text-xs font-normal text-[#756d65]">
                                            You can sign in while your account waits for admin verification.
                                        </span>
                                    )}
                                </label>
                            )}
                            {registering && values.role === "owner" && (
                                <Field
                                    label="Date of birth (optional, used for identity document comparison)"
                                    name="dateOfBirth"
                                    type="date"
                                    value={values.dateOfBirth}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={touched.dateOfBirth && errors.dateOfBirth}
                                />
                            )}
                            <Field
                                label="Email"
                                name="email"
                                type="email"
                                value={values.email}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.email && errors.email}
                            />
                            <Field
                                label="Password"
                                name="password"
                                type="password"
                                value={values.password}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.password && errors.password}
                            />
                            <button
                                className="mt-1 w-full rounded-xl bg-[#302b27] px-5 py-4 font-semibold text-white shadow-[0_8px_20px_rgba(48,43,39,.16)] transition hover:-translate-y-0.5 hover:bg-[#211d1a] disabled:opacity-60"
                                type="submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? "Please wait…" : registering ? "Create account" : "Sign in"}
                            </button>
                        </form>
                    )}
                </Formik>
                {!registering && (
                    <div className="mt-6 border-t border-[#eee3d7] pt-6">
                        <p className="mb-5 flex items-center gap-4 text-xs uppercase tracking-[.15em] text-[#96877a]">
                            <span className="h-px flex-1 bg-[#e8ddd1]" />
                            or continue with
                            <span className="h-px flex-1 bg-[#e8ddd1]" />
                        </p>
                        {import.meta.env.VITE_GOOGLE_CLIENT_ID ? (
                            <div className="flex justify-center" ref={googleButtonRef} />
                        ) : (
                            <p className="text-center text-sm text-[#756d65]">Google sign in is not configured.</p>
                        )}
                    </div>
                )}
                <p className="mt-7 text-center text-sm text-[#756d65]">
                    {registering ? "Already registered?" : "New to FindMyStay?"}{" "}
                    <Link
                        className="font-bold text-[#a45f40] underline decoration-[#d9b49c] underline-offset-4"
                        to={registering ? "/login" : "/register"}
                        state={location.state?.from ? { from: location.state.from } : undefined}
                    >
                        {registering ? "Sign in" : "Create an account"}
                    </Link>
                </p>
            </section>
        </main>
    );
}

function Field({ label, error, ...props }) {
    return (
        <label className="block text-sm font-semibold text-[#403832]">
            {label}
            <input
                className="mt-2.5 w-full rounded-xl border border-[#e5d9cc] bg-[#fffdf9] px-4 py-3.5 text-[#302b27] outline-none transition placeholder:text-[#b9aea2] focus:border-[#a36345] focus:ring-4 focus:ring-[#a36345]/10"
                {...props}
            />
            {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
        </label>
    );
}

export default Auth;
