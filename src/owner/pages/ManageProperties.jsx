import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteProperty, getOwnerProperties, updateProperty } from "../../services/allAPI.js";

function ManageProperties() {
    const { ownerUser } = useOutletContext();
    const ownerApproved = ownerUser?.ownerStatus === "approved";
    const [properties, setProperties] = useState([]);
    const [editId, setEditId] = useState("");
    const [editForm, setEditForm] = useState({});
    const [editImages, setEditImages] = useState([]);
    const [editPreviews, setEditPreviews] = useState([]);
    const [removedImages, setRemovedImages] = useState([]);
    const loadProperties = () =>
        getOwnerProperties().then((result) => result?.data && setProperties(result.data.properties || []));
    useEffect(() => {
        loadProperties();
    }, []);
    useEffect(() => {
        const urls = editImages.map((image) => URL.createObjectURL(image));
        setEditPreviews(urls);
        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [editImages]);
    async function toggleAvailability(property) {
        const result = await updateProperty(property._id, { isAvailable: !property.isAvailable });
        if (!result?.data) return toast.error("Could not update availability.");
        toast.success("Property availability updated.");
        loadProperties();
    }
    function beginEdit(property) {
        setEditId(property._id);
        setEditImages([]);
        setRemovedImages([]);
        setEditForm({
            title: property.title,
            houseNumber: property.houseNumber || "",
            wardNumber: property.wardNumber || "",
            location: property.location,
            mapUrl: property.mapUrl || "",
            price: property.price,
            bhk: property.bhk || "",
            capacity: property.capacity || "",
            contactPhone: property.contactPhone || "",
            type: property.type || "PG",
            description: property.description,
            amenities: (property.amenities || []).join(", "),
            availableFrom: property.availableFrom ? new Date(property.availableFrom).toISOString().slice(0, 10) : "",
        });
    }
    async function saveEdit(event) {
        event.preventDefault();
        const data = new FormData();
        Object.entries(editForm).forEach(([key, value]) => {
            if (key !== "amenities") data.append(key, value ?? "");
        });
        data.set(
            "amenities",
            JSON.stringify(
                editForm.amenities
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
            ),
        );
        data.set("removeImages", JSON.stringify(removedImages));
        editImages.forEach((image) => data.append("images", image));
        const result = await updateProperty(editId, data);
        if (!result?.data) return toast.error(result?.response?.data?.message || "Could not save listing changes.");
        toast.success("Listing updated.");
        setEditId("");
        setEditImages([]);
        setRemovedImages([]);
        loadProperties();
    }
    function selectEditImages(event, property) {
        const selected = Array.from(event.target.files || []);
        const visibleExistingCount = (property.images || []).filter((image) => !removedImages.includes(image)).length;
        const remaining = 8 - visibleExistingCount - editImages.length;
        if (selected.length > remaining) {
            toast.error(`You can add up to ${remaining} more photo${remaining === 1 ? "" : "s"}.`);
            event.target.value = "";
            return;
        }
        setEditImages((current) => [...current, ...selected]);
        event.target.value = "";
    }
    async function remove(property) {
        if (!window.confirm(`Delete “${property.title}”?`)) return;
        const result = await deleteProperty(property._id);
        if (!result?.data) return toast.error(result?.response?.data?.message || "Could not delete this property.");
        toast.success("Property deleted.");
        loadProperties();
    }
    return (
        <section className="mx-auto max-w-5xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9a674e]">Owner portal</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-extrabold text-[#29231f]">Manage properties</h1>
                    <p className="mt-2 text-[#756d65]">Review and update your property listings.</p>
                </div>
                {ownerApproved ? (
                    <Link className="rounded-xl bg-[#302b27] px-5 py-3 text-sm font-bold text-white" to="/owner/properties/new">
                        + Add property
                    </Link>
                ) : (
                    <p className="text-sm font-semibold text-[#756d65]">You can add properties after your owner verification is approved.</p>
                )}
            </div>
            <div className="mt-7 space-y-4">
                {properties.length ? (
                    properties.map((property) => (
                        <article
                            className="rounded-2xl border border-[#e9dfd3] bg-[#fffaf5] p-5 shadow-sm"
                            key={property._id}
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="font-extrabold text-[#39312a]">{property.title}</h2>
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${property.isAvailable ? "bg-[#f1e8dc] text-[#9b5b3d]" : "bg-[#f1e8dc] text-[#9b5b3d]"}`}
                                        >
                                            {property.isAvailable ? "Available" : "Unavailable"}
                                        </span>
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${property.status === "approved" ? "bg-emerald-100 text-emerald-800" : property.status === "rejected" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>
                                            {property.status || "approved"}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm text-[#898078]">
                                        {property.location} · ₹{Number(property.price).toLocaleString("en-IN")}/month ·{" "}
                                        {property.type || "PG"}
                                    </p>
                                    {property.status === "rejected" && property.rejectionReason && (
                                        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-950" role="alert">
                                            <p className="font-extrabold">❌ Property Rejected</p>
                                            <p className="mt-1 whitespace-pre-wrap">
                                                <span className="font-bold">Reason:</span> {property.rejectionReason}
                                            </p>
                                        </div>
                                    )}
                                    <p className="mt-1 text-xs font-semibold text-[#9a674e]">
                                        {property.bhk ? `${property.bhk} BHK` : "BHK not set"} ·{" "}
                                        {property.capacity ? `Up to ${property.capacity} people` : "Capacity not set"}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        className="rounded-lg border border-[#ded1c2] px-3 py-2 text-sm font-semibold text-[#9b5b3d]"
                                        onClick={() => toggleAvailability(property)}
                                    >
                                        {property.isAvailable ? "Mark unavailable" : "Make available"}
                                    </button>
                                    <button
                                        className="rounded-lg border border-[#ded1c2] px-3 py-2 text-sm font-semibold text-[#9b5b3d]"
                                        onClick={() => beginEdit(property)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        className="rounded-lg border border-[#f5e2d5] px-3 py-2 text-sm font-semibold text-[#9b5b3d]"
                                        onClick={() => remove(property)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                            {editId === property._id && (
                                <form
                                    className="mt-5 grid gap-3 border-t border-[#ece3d9] pt-5 sm:grid-cols-2"
                                    onSubmit={saveEdit}
                                >
                                    <input
                                        className="rounded-xl border border-[#ded1c2] px-4 py-3"
                                        aria-label="Property name"
                                        value={editForm.title}
                                        onChange={(event) => setEditForm({ ...editForm, title: event.target.value })}
                                        required
                                    />
                                    <input
                                        className="rounded-xl border border-[#ded1c2] px-4 py-3"
                                        aria-label="House / Villa Number"
                                        placeholder="House / Villa Number"
                                        value={editForm.houseNumber || ""}
                                        onChange={(event) => setEditForm({ ...editForm, houseNumber: event.target.value })}
                                        maxLength={100}
                                        required
                                    />
                                    <input
                                        className="rounded-xl border border-[#ded1c2] px-4 py-3"
                                        aria-label="Ward Number"
                                        placeholder="Ward Number"
                                        value={editForm.wardNumber || ""}
                                        onChange={(event) => setEditForm({ ...editForm, wardNumber: event.target.value })}
                                        maxLength={100}
                                        required
                                    />
                                    <input
                                        className="rounded-xl border border-[#ded1c2] px-4 py-3"
                                        aria-label="Location"
                                        value={editForm.location}
                                        onChange={(event) => setEditForm({ ...editForm, location: event.target.value })}
                                        required
                                    />
                                    <input
                                        className="rounded-xl border border-[#ded1c2] px-4 py-3 sm:col-span-2"
                                        aria-label="Google Maps link"
                                        type="url"
                                        placeholder="Google Maps link (optional)"
                                        value={editForm.mapUrl || ""}
                                        onChange={(event) => setEditForm({ ...editForm, mapUrl: event.target.value })}
                                    />
                                    <input
                                        className="rounded-xl border border-[#ded1c2] px-4 py-3"
                                        aria-label="Monthly price"
                                        type="number"
                                        min="0"
                                        value={editForm.price}
                                        onChange={(event) => setEditForm({ ...editForm, price: event.target.value })}
                                        required
                                    />
                                    <select
                                        className="rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3"
                                        aria-label="Stay type"
                                        value={editForm.type}
                                        onChange={(event) => setEditForm({ ...editForm, type: event.target.value })}
                                    >
                                        <option>PG</option>
                                        <option>Hostel</option>
                                        <option>Co-living</option>
                                    </select>
                                    <label className="text-xs font-bold text-[#746a60]">
                                        Room BHK
                                        <select
                                            className="mt-2 block w-full rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3 text-sm font-normal"
                                            value={editForm.bhk || ""}
                                            onChange={(event) => setEditForm({ ...editForm, bhk: event.target.value })}
                                            required
                                        >
                                            <option value="" disabled>
                                                Select BHK
                                            </option>
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((count) => (
                                                <option value={count} key={count}>
                                                    {count} BHK
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <label className="text-xs font-bold text-[#746a60]">
                                        Maximum people
                                        <input
                                            className="mt-2 block w-full rounded-xl border border-[#ded1c2] px-4 py-3 text-sm font-normal"
                                            aria-label="Maximum people"
                                            type="number"
                                            min="1"
                                            max="50"
                                            step="1"
                                            value={editForm.capacity || ""}
                                            onChange={(event) => setEditForm({ ...editForm, capacity: event.target.value })}
                                            required
                                        />
                                    </label>
                                    <label className="text-xs font-bold text-[#746a60]">
                                        Contact phone
                                        <input
                                            className="mt-2 block w-full rounded-xl border border-[#ded1c2] px-4 py-3 text-sm font-normal"
                                            aria-label="Contact phone"
                                            type="tel"
                                            pattern="[+0-9() -]{7,24}"
                                            title="Enter a phone number with 7 to 15 digits."
                                            value={editForm.contactPhone || ""}
                                            onChange={(event) =>
                                                setEditForm({ ...editForm, contactPhone: event.target.value })
                                            }
                                            required
                                        />
                                    </label>
                                    <label className="text-xs font-bold text-[#746a60]">
                                        Available from{" "}
                                        <input
                                            className="mt-2 block w-full rounded-xl border border-[#ded1c2] px-4 py-3 text-sm font-normal"
                                            type="date"
                                            value={editForm.availableFrom || ""}
                                            onChange={(event) =>
                                                setEditForm({ ...editForm, availableFrom: event.target.value })
                                            }
                                        />
                                    </label>
                                    <textarea
                                        className="rounded-xl border border-[#ded1c2] px-4 py-3 sm:col-span-2"
                                        aria-label="Description"
                                        rows={3}
                                        value={editForm.description}
                                        onChange={(event) => setEditForm({ ...editForm, description: event.target.value })}
                                        required
                                    />
                                    <input
                                        className="rounded-xl border border-[#ded1c2] px-4 py-3 sm:col-span-2"
                                        aria-label="Amenities"
                                        value={editForm.amenities}
                                        onChange={(event) => setEditForm({ ...editForm, amenities: event.target.value })}
                                    />
                                    <div className="rounded-xl border border-[#ece3d9] bg-[#f8f3eb] p-4 sm:col-span-2">
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div>
                                                <p className="text-sm font-bold text-[#403832]">Stay photos</p>
                                                <p className="mt-1 text-xs text-[#898078]">
                                                    Add JPEG, PNG, or WebP images. Up to 8 photos total.
                                                </p>
                                            </div>
                                            <span className="rounded-full bg-[#fffaf5] px-3 py-1.5 text-xs font-bold text-[#9a674e]">
                                                {(property.images || []).length - removedImages.length + editImages.length}
                                                /8 photos
                                            </span>
                                        </div>
                                        {(property.images || []).length - removedImages.length + editImages.length < 8 && (
                                            <label className="mt-3 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-[#d9c8b8] bg-[#fffaf5] px-4 py-4 text-sm font-semibold text-[#9b5b3d] hover:border-[#a36345]">
                                                Choose multiple photos to add
                                                <input
                                                    className="sr-only"
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/webp"
                                                    multiple
                                                    onChange={(event) => selectEditImages(event, property)}
                                                />
                                            </label>
                                        )}
                                        {((property.images || []).some((image) => !removedImages.includes(image)) ||
                                            editPreviews.length > 0) && (
                                            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                                {(property.images || []).map(
                                                    (image, index) =>
                                                        !removedImages.includes(image) && (
                                                            <div className="relative" key={`${image}-${index}`}>
                                                                <img
                                                                    className="aspect-[4/3] w-full rounded-lg object-cover"
                                                                    src={`${import.meta.env.VITE_UPLOADS_URL || "https://findmystay-server.onrender.com"}${image}`}
                                                                    alt={`${property.title} photo ${index + 1}`}
                                                                />
                                                                <button
                                                                    className="absolute right-1.5 top-1.5 rounded-full bg-black/65 px-2.5 py-1 text-xs font-bold text-white hover:bg-black/80"
                                                                    type="button"
                                                                    aria-label={`Remove photo ${index + 1}`}
                                                                    onClick={() =>
                                                                        setRemovedImages((current) => [...current, image])
                                                                    }
                                                                >
                                                                    Remove
                                                                </button>
                                                            </div>
                                                        ),
                                                )}
                                                {editPreviews.map((src, index) => (
                                                    <div className="relative" key={src}>
                                                        <img
                                                            className="aspect-[4/3] w-full rounded-lg object-cover"
                                                            src={src}
                                                            alt={`New stay photo ${index + 1}`}
                                                        />
                                                        <button
                                                            className="absolute right-1.5 top-1.5 rounded-full bg-black/65 px-2.5 py-1 text-xs font-bold text-white hover:bg-black/80"
                                                            type="button"
                                                            aria-label={`Remove selected photo ${index + 1}`}
                                                            onClick={() =>
                                                                setEditImages((current) =>
                                                                    current.filter((_, photoIndex) => photoIndex !== index),
                                                                )
                                                            }
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2 sm:col-span-2">
                                        <button className="rounded-lg bg-[#302b27] px-4 py-2 text-sm font-bold text-white">
                                            Save changes
                                        </button>
                                        <button
                                            className="rounded-lg border px-4 py-2 text-sm"
                                            type="button"
                                            onClick={() => setEditId("")}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </article>
                    ))
                ) : (
                    <div className="rounded-2xl bg-[#f1e8dc] px-6 py-12 text-center text-[#766b60]">
                        Your listings will appear here after you add a property.
                    </div>
                )}
            </div>
        </section>
    );
}

export default ManageProperties;
