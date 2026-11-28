export function getStoredUser() {
    try {
        return JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

export function getUserHomePath(user, fallback = "/") {
    if (user?.role === "admin") return "/admin";
    if (user?.role === "owner") return "/owner";
    return fallback;
}

export function clearSession() {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
}
