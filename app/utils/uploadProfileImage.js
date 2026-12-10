import axios from "axios";
import { compressImage } from "@/app/utils/compressImage";

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

// Returns an error message string, or null if the file is valid.
export function validateImageFile(file) {
if (!file) return "No file selected";
if (!file.type.startsWith("image/")) return "Please choose an image file";
if (file.size > MAX_IMAGE_SIZE) return "Image must be 5MB or smaller";
return null;
}

// Throws an Error with a readable message on any failure.
async function requestJson(url, options) {
const res = await fetch(url, { credentials: "include", ...options });

let result;
try {
    result = await res.json();
} catch {
    throw new Error("Invalid server response");
}

if (!res.ok) {
    throw new Error(result?.message || `Backend error: ${res.status}`);
}
if (!result?.success) {
    throw new Error(result?.message || "Request failed");
}
return result;
}

/**
 * Compresses the image, uploads it to Cloudinary, then saves the URL
 * in the backend. Returns the final image URL.
 * Pure logic: no React, no Redux, no toast. Throws on failure.
 */
export async function uploadProfileImage(file, { onProgress } = {}) {
const validationError = validateImageFile(file);
if (validationError) throw new Error(validationError);

try {
    const compressed = await compressImage(file);

    const formData = new FormData();
    formData.append("file", compressed);
    formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
    );

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    const response = await axios.post(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    formData,
    {
        onUploadProgress: (e) => {
        if (!e.total) return;
        onProgress?.(Math.round((e.loaded * 100) / e.total));
        },
    }
    );

    const imageUrl = response.data.secure_url;

    await requestJson("/api/backend/api/auth/profile/image", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: imageUrl }),
    });

    return imageUrl;
} catch (err) {
    throw new Error(
    err?.response?.data?.error?.message || // Cloudinary error shape
        err?.message ||
        "Image upload failed"
    );
}
}