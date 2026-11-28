import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getCurrentUser, updateCurrentUser } from "../../services/allAPI.js";
import { getStoredUser } from "../../services/auth.js";
import ProfileAvatar from "../../components/ProfileAvatar.jsx";

const inputClass = "mt-2 w-full rounded-xl border border-[#ded1c2] px-4 py-3 outline-none focus:border-[#a36345]";

function Profile() {
    const [user, setUser] = useState(getStoredUser());
    const [error, setError] = useState("");
    const [name, setName] = useState(user?.name || "");
    const [email, setEmail] = useState(user?.email || "");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let active = true;
        getCurrentUser()
            .then((result) => {
                if (active && result?.data?.user) {
                    setUser(result.data.user);
                    setName(result.data.user.name || "");
                    setEmail(result.data.user.email || "");
                    sessionStorage.setItem("user", JSON.stringify(result.data.user));
                }
            })
            .catch(() => {
                if (active) setError("We could not refresh your profile. Please try signing in again.");
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!image) {
            setPreview("");
            return;
        }
        const objectUrl = URL.createObjectURL(image);
        setPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [image]);

    async function saveProfile(event) {
        event.preventDefault();
        setSaving(true);
        const data = new FormData();
        data.append("name", name);
        data.append("email", email);
        if (image) data.append("profileImage", image);
        const result = await updateCurrentUser(data);
        setSaving(false);
        if (!result?.data?.user) {
            toast.error(result?.response?.data?.message || "Could not update your profile.");
            return;
        }
        setUser(result.data.user);
        setImage(null);
        sessionStorage.setItem("user", JSON.stringify(result.data.user));
        toast.success("Profile updated.");
    }

    return (
        <main className="mx-auto min-h-[65vh] max-w-5xl px-5 py-12 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-[#9a674e]">Your account</p>
            <h1 className="mt-2 text-4xl font-extrabold text-[#29231f]">My profile</h1>
            <p className="mt-2 text-[#756d65]">Your FindMyStay account details.</p>
            {error && (
                <p role="alert" className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                    {error}
                </p>
            )}
            <section className="mt-8 rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-6 shadow-sm sm:p-8">
                <form onSubmit={saveProfile}>
                    <div className="flex flex-wrap items-center gap-5 border-b border-[#ece3d9] pb-6">
                        <ProfileAvatar
                            image={preview || user?.profileImage}
                            alt="Profile"
                            className="h-20 w-20 rounded-full object-cover"
                        />
                        <div>
                            <p className="font-bold text-[#39312a]">Profile photo</p>
                            <label className="mt-2 inline-flex cursor-pointer rounded-lg border border-[#ded1c2] px-3 py-2 text-sm font-semibold text-[#9b5b3d] hover:bg-[#f5f8f4]">
                                Choose image
                                <input
                                    className="sr-only"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={(event) => setImage(event.target.files?.[0] || null)}
                                />
                            </label>
                            <p className="mt-1 text-xs text-[#898078]">JPG, PNG, or WebP, up to 5 MB.</p>
                        </div>
                    </div>
                    <div className="grid gap-5 pt-6 sm:grid-cols-2">
                        <label className="block text-sm font-semibold text-[#403832]">
                            Full name
                            <input
                                className={inputClass}
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                required
                                maxLength={100}
                            />
                        </label>
                        <label className="block text-sm font-semibold text-[#403832]">
                            Email address
                            <input
                                className={inputClass}
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                required
                            />
                        </label>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#898078]">Account type</p>
                            <p className="mt-2 font-semibold capitalize text-[#39312a]">{user?.role || "Member"}</p>
                        </div>
                    </div>
                    <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#ece3d9] pt-6">
                        <button className="join-button border-0 disabled:opacity-60" type="submit" disabled={saving}>
                            {saving ? "Saving…" : "Save changes"}
                        </button>
                        {user?.role === "user" && (
                            <>
                                <Link className="sign-in-link" to="/wishlist">
                                    View wishlist
                                </Link>
                                <Link className="sign-in-link" to="/my-enquiries">
                                    My enquiries
                                </Link>
                            </>
                        )}
                        {user?.role === "owner" && (
                            <Link className="sign-in-link" to="/owner">
                                Owner dashboard
                            </Link>
                        )}
                    </div>
                </form>
            </section>
        </main>
    );
}

export default Profile;
