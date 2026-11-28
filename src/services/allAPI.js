import apiService from "../api/apiService.js";
import axiosinstance from "../api/axiosinstance.js";

const getAuthHeader = () => {
    const token = sessionStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
};

// Authentication APIs
export const checkApiHealth = async () => {
    return await apiService("GET", "/health");
};

export const registerUser = async (userData) => {
    return await apiService("POST", "/users/register", userData);
};

export const loginUser = async (userData) => {
    return await apiService("POST", "/users/login", userData);
};

export const googleLoginUser = async (credentialData) => {
    return await apiService("POST", "/users/google", credentialData);
};

export const getCurrentUser = async () => {
    return await apiService("GET", "/users/me", {}, getAuthHeader());
};

export const updateCurrentUser = async (profileData) => {
    return await apiService("PATCH", "/users/me", profileData, getAuthHeader());
};

export const getMyVerificationStatus = async () => {
    return await apiService("GET", "/owner/verification", {}, getAuthHeader());
};

export const submitOwnerVerificationDocument = async (formData, onUploadProgress) => {
    try {
        return await axiosinstance({
            method: "POST",
            url: "/owner/verification/document",
            data: formData,
            headers: getAuthHeader(),
            timeout: 60000,
            onUploadProgress,
        });
    } catch (error) {
        return error;
    }
};

// Admin review APIs
export const getAdminDashboard = async () => {
    return await apiService("GET", "/admin/dashboard", {}, getAuthHeader());
};

export const getAdminOwners = async (status = "pending") => {
    return await apiService("GET", `/admin/owners?status=${encodeURIComponent(status)}`, {}, getAuthHeader());
};

export const getAdminOwner = async (userId) => {
    return await apiService("GET", `/admin/owners/${userId}`, {}, getAuthHeader());
};

export const getAdminOwnerDocument = async (userId) => {
    try {
        return await axiosinstance({
            method: "GET",
            url: `/admin/owners/${userId}/document`,
            headers: getAuthHeader(),
            responseType: "blob",
        });
    } catch (error) {
        return error;
    }
};

export const reviewAdminOwner = async (userId, status, correctionReason = "") => {
    return await apiService("PATCH", `/admin/owners/${userId}/status`, { status, correctionReason }, getAuthHeader());
};

export const getAdminProperties = async (status = "pending") => {
    return await apiService("GET", `/admin/properties?status=${encodeURIComponent(status)}`, {}, getAuthHeader());
};

export const getAdminProperty = async (propertyId) => {
    return await apiService("GET", `/admin/properties/${propertyId}`, {}, getAuthHeader());
};

export const reviewAdminProperty = async (propertyId, status, rejectionReason = "") => {
    return await apiService("PATCH", `/admin/properties/${propertyId}/status`, { status, rejectionReason }, getAuthHeader());
};

// Property APIs
export const getAllProperties = async (params = {}) => {
    const query = { ...params };

    if (query.budget !== undefined) {
        query.maxPrice = query.budget;
        delete query.budget;
    }

    const search = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            search.set(key, value);
        }
    });

    const queryString = search.toString();
    return await apiService("GET", `/properties${queryString ? `?${queryString}` : ""}`);
};

export const getProperty = async (id) => {
    return await apiService("GET", `/properties/${id}`);
};

export const createProperty = async (propertyData) => {
    return await apiService("POST", "/properties", propertyData, getAuthHeader());
};

export const updateProperty = async (id, propertyData) => {
    return await apiService("PATCH", `/properties/${id}`, propertyData, getAuthHeader());
};

export const deleteProperty = async (id) => {
    return await apiService("DELETE", `/properties/${id}`, {}, getAuthHeader());
};

export const getOwnerProperties = async () => {
    return await apiService("GET", "/owner/properties", {}, getAuthHeader());
};

// Wishlist APIs
export const getWishlist = async () => {
    return await apiService("GET", "/wishlist", {}, getAuthHeader());
};

export const addToWishlist = async (id) => {
    return await apiService("POST", `/wishlist/${id}`, {}, getAuthHeader());
};

export const removeFromWishlist = async (id) => {
    return await apiService("DELETE", `/wishlist/${id}`, {}, getAuthHeader());
};

// Enquiry APIs
export const createEnquiry = async (id, enquiryData) => {
    return await apiService("POST", `/properties/${id}/enquiries`, enquiryData, getAuthHeader());
};

export const getMyEnquiries = async () => {
    return await apiService("GET", "/enquiries/mine", {}, getAuthHeader());
};

export const getOwnerEnquiries = async () => {
    return await apiService("GET", "/owner/enquiries", {}, getAuthHeader());
};

export const updateEnquiryStatus = async (id, enquiryData) => {
    return await apiService("PATCH", `/owner/enquiries/${id}`, enquiryData, getAuthHeader());
};
