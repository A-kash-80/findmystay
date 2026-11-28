const apiOrigin = (import.meta.env.VITE_API_URL || "https://findmystay-server.onrender.com/api").replace(/\/api\/?$/, "");

function ProfileAvatar({ image, className, alt = "Profile" }) {
    const imageUrl = image
        ? (/^(https?:)?\/\//i.test(image) ? image : `${apiOrigin}${image}`)
        : "/default-avatar.svg";

    return (
        <img
            className={className}
            src={imageUrl}
            alt={alt}
            onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = "/default-avatar.svg";
            }}
        />
    );
}

export default ProfileAvatar;
