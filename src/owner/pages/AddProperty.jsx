import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createProperty } from "../../services/allAPI.js";

const inputClass =
    "mt-2 w-full rounded-xl border border-[#ded1c2] bg-[#fffaf5] px-4 py-3 text-sm text-[#302b27] outline-none transition placeholder:text-[#9c9288] focus:border-[#a36345] focus:bg-[#fffaf5] focus:ring-4 focus:ring-[#a36345]/10";
const localDate = new Date();
localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
const today = localDate.toISOString().slice(0, 10);

function AddProperty() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        title: "",
        description: "",
        houseNumber: "",
        wardNumber: "",
        location: "",
        mapUrl: "",
        price: "",
        bhk: "",
        capacity: "",
        contactPhone: "",
        type: "PG",
        amenities: "",
        availableFrom: "",
    });
    const [images, setImages] = useState([]);
    const [saving, setSaving] = useState(false);
    const [previews, setPreviews] = useState([]);

    useEffect(() => {
        const urls = images.map((image) => URL.createObjectURL(image));
        setPreviews(urls);
        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [images]);

    function update(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    function selectImages(event) {
        const selected = Array.from(event.target.files || []);
        if (images.length + selected.length > 8) {
            toast.error("Choose up to 8 photos.");
            event.target.value = "";
            return;
        }
        setImages((current) => [...current, ...selected]);
        event.target.value = "";
    }

    async function submit(event) {
        event.preventDefault();
        setSaving(true);
        try {
            const data = new FormData();
            Object.entries(form).forEach(([key, value]) => data.append(key, value));
            data.set(
                "amenities",
                JSON.stringify(
                    form.amenities
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                ),
            );
            images.forEach((image) => data.append("images", image));
            const result = await createProperty(data);
            if (!result?.data) {
                toast.error(result?.response?.data?.message || "Could not create the listing.");
                return;
            }
            toast.success("Property submitted for admin approval.");
            navigate("/owner/properties");
        } catch {
            toast.error("Something went wrong while publishing. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="mx-auto max-w-4xl pb-10">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[#9a674e]">
                        Owner portal <span className="px-1 text-[#c76b47]">/</span> New listing
                    </p>
                    <h1 className="text-3xl font-extrabold tracking-tight text-[#29231f] sm:text-4xl">Add a property</h1>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#756d65]">
                        Share the details guests need to picture their next home away from home.
                    </p>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#ece3d9] bg-[#fffaf5] px-3 py-2 text-xs font-semibold text-[#766b60]">
                    <span className="h-2 w-2 rounded-full bg-[#a36345]" /> Takes about 2 minutes
                </span>
            </div>

            <form
                onSubmit={submit}
                className="overflow-hidden rounded-3xl border border-[#e9dfd3] bg-[#fffaf5] shadow-[0_18px_55px_rgba(31,59,42,.06)]"
            >
                <div className="border-b border-[#ece3d9] bg-[#f8f3eb] px-6 py-5 sm:px-8">
                    <p className="text-sm font-bold text-[#403832]">Listing details</p>
                    <p className="mt-1 text-xs text-[#898078]">Start with the essentials. You can update these later.</p>
                </div>
                <div className="space-y-6 px-6 py-7 sm:px-8">
                    <label className="block text-sm font-bold text-[#403832]">
                        Property name <span className="text-[#c76b47]">*</span>
                        <input
                            className={inputClass}
                            name="title"
                            value={form.title}
                            onChange={update}
                            placeholder="e.g. Greenview Co-living"
                            required
                            maxLength={120}
                        />
                        <span className="mt-1 block text-right text-xs font-normal text-[#9c9288]">
                            {form.title.length}/120
                        </span>
                    </label>
                    <label className="block text-sm font-bold text-[#403832]">
                        Description <span className="text-[#c76b47]">*</span>
                        <textarea
                            className={`${inputClass} resize-y`}
                            name="description"
                            value={form.description}
                            onChange={update}
                            placeholder="What makes this place special? Mention the rooms, neighbourhood, and who it suits."
                            rows={5}
                            required
                            maxLength={5000}
                        />
                        <span className="mt-1 block text-right text-xs font-normal text-[#9c9288]">
                            {form.description.length}/5000
                        </span>
                    </label>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block text-sm font-bold text-[#403832]">
                            House / Villa Number <span className="text-[#c76b47]">*</span>
                            <input
                                className={inputClass}
                                name="houseNumber"
                                value={form.houseNumber}
                                onChange={update}
                                placeholder="e.g. 12/456"
                                required
                                maxLength={100}
                            />
                        </label>
                        <label className="block text-sm font-bold text-[#403832]">
                            Ward Number <span className="text-[#c76b47]">*</span>
                            <input
                                className={inputClass}
                                name="wardNumber"
                                value={form.wardNumber}
                                onChange={update}
                                placeholder="e.g. 18 or Ward-18"
                                required
                                maxLength={100}
                            />
                        </label>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-3">
                        <label className="block text-sm font-bold text-[#403832]">
                            City and neighbourhood <span className="text-[#c76b47]">*</span>
                            <input
                                className={inputClass}
                                name="location"
                                value={form.location}
                                onChange={update}
                                placeholder="e.g. Indiranagar, Bengaluru"
                                required
                            />
                        </label>
                        <label className="block text-sm font-bold text-[#403832]">
                            Stay type
                            <select className={inputClass} name="type" value={form.type} onChange={update}>
                                <option>PG</option>
                                <option>Hostel</option>
                                <option>Co-living</option>
                            </select>
                        </label>
                        <label className="block text-sm font-bold text-[#403832]">
                            Monthly price <span className="text-[#c76b47]">*</span>
                            <div className="relative">
                                <span className="absolute left-4 top-[22px] text-sm text-[#746a60]">₹</span>
                                <input
                                    className={`${inputClass} pl-9`}
                                    type="number"
                                    min="0"
                                    name="price"
                                    value={form.price}
                                    onChange={update}
                                    placeholder="8,500"
                                    required
                                />
                            </div>
                        </label>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block text-sm font-bold text-[#403832]">
                            Room BHK <span className="text-[#c76b47]">*</span>
                            <select className={inputClass} name="bhk" value={form.bhk} onChange={update} required>
                                <option value="" disabled>
                                    Select room size
                                </option>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((count) => (
                                    <option value={count} key={count}>
                                        {count} BHK
                                    </option>
                                ))}
                            </select>
                            <span className="mt-1 block text-xs font-normal text-[#898078]">
                                Number of bedrooms in the accommodation.
                            </span>
                        </label>
                        <label className="block text-sm font-bold text-[#403832]">
                            Maximum people <span className="text-[#c76b47]">*</span>
                            <input
                                className={inputClass}
                                type="number"
                                name="capacity"
                                min="1"
                                max="50"
                                step="1"
                                value={form.capacity}
                                onChange={update}
                                required
                            />
                            <span className="mt-1 block text-xs font-normal text-[#898078]">
                                How many residents can stay here?
                            </span>
                        </label>
                    </div>
                    <label className="block max-w-xl text-sm font-bold text-[#403832]">
                        Contact phone <span className="text-[#c76b47]">*</span>
                        <input
                            className={inputClass}
                            type="tel"
                            name="contactPhone"
                            value={form.contactPhone}
                            onChange={update}
                            placeholder="e.g. +91 98765 43210"
                            pattern="[+0-9() -]{7,24}"
                            title="Enter a phone number with 7 to 15 digits."
                            required
                        />
                        <span className="mt-1 block text-xs font-normal text-[#898078]">
                            Guests can call this number directly to ask about or arrange a room visit.
                        </span>
                    </label>
                    <label className="block text-sm font-bold text-[#403832]">
                        Map link <span className="font-normal text-[#898078]">· optional</span>
                        <input
                            className={inputClass}
                            type="url"
                            name="mapUrl"
                            value={form.mapUrl}
                            onChange={update}
                            placeholder="Paste a Google Maps link to the property"
                        />
                        <span className="mt-1 block text-xs font-normal text-[#898078]">
                            Open the property in Google Maps, choose Share, then copy the link here.
                        </span>
                    </label>
                    <label className="block max-w-sm text-sm font-bold text-[#403832]">
                        Available from <span className="font-normal text-[#898078]">· optional</span>
                        <input
                            className={inputClass}
                            type="date"
                            name="availableFrom"
                            value={form.availableFrom}
                            onChange={update}
                            min={today}
                        />
                        <span className="mt-1 block text-xs font-normal text-[#898078]">
                            Leave blank if guests can move in right away.
                        </span>
                    </label>
                    <label className="block text-sm font-bold text-[#403832]">
                        Amenities <span className="font-normal text-[#898078]">· separate each with a comma</span>
                        <input
                            className={inputClass}
                            name="amenities"
                            value={form.amenities}
                            onChange={update}
                            placeholder="Wi-Fi, Meals, Laundry"
                        />
                        <span className="mt-1 block text-xs font-normal text-[#898078]">
                            Add the features guests ask about most.
                        </span>
                    </label>
                </div>

                <div className="border-y border-[#ece3d9] bg-[#f8f3eb] px-6 py-5 sm:px-8">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-bold text-[#403832]">Property photos</p>
                            <p className="mt-1 text-xs text-[#898078]">
                                Bright, clear photos help guests get a feel for the space.
                            </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#fffaf5] px-3 py-1.5 text-xs font-bold text-[#9a674e]">
                            {images.length}/8 selected
                        </span>
                    </div>
                    <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#d9c8b8] bg-[#fffaf5] px-5 py-7 text-center transition hover:border-[#a36345] hover:bg-[#fffaf5]">
                        <span
                            className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[#f1e8dc] text-xl text-[#9b5b3d]"
                            aria-hidden="true"
                        >
                            ＋
                        </span>
                        <span className="text-sm font-bold text-[#9b5b3d]">Choose photos to upload</span>
                        <span className="mt-1 text-xs text-[#898078]">JPEG, PNG or WebP · up to 8 images</span>
                        <input
                            className="sr-only"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            onChange={selectImages}
                        />
                    </label>
                    {previews.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {previews.map((src, index) => (
                                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#f1e8dc]" key={src}>
                                    <img
                                        className="h-full w-full object-cover"
                                        src={src}
                                        alt={`Selected property photo ${index + 1}`}
                                    />
                                    <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold text-white">
                                        Photo {index + 1}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex flex-col-reverse items-stretch justify-between gap-3 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
                    <p className="text-xs text-[#898078]">
                        <span className="text-[#c76b47]">*</span> Required fields
                    </p>
                    <button
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#302b27] px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#211d1a] focus:outline-none focus:ring-4 focus:ring-[#a36345]/20 disabled:cursor-wait disabled:opacity-60"
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />{" "}
                                Publishing listing…
                            </>
                        ) : (
                            <>
                                Publish property <span aria-hidden="true">→</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </section>
    );
}

export default AddProperty;
