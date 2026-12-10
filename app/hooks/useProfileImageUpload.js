"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { updateUser } from "@/app/lib/Features/authSlice";
import { useAppDispatch } from "@/app/lib/hooks";
import {
uploadProfileImage,
validateImageFile,
} from "@/app/utils/uploadProfileImage";

export function useProfileImageUpload({ initialImage, defaultImage }) {
const dispatch = useAppDispatch();

const [file, setFile] = useState(null); // selected, not yet uploaded
const [preview, setPreview] = useState(initialImage || defaultImage);
const [isUploading, setIsUploading] = useState(false);
const [progress, setProgress] = useState(0);

// Track the blob URL so it can be revoked (avoids a memory leak).
const blobUrlRef = useRef(null);
useEffect(() => {
    return () => {
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
}, []);

// Lock page scroll while the upload overlay is visible.
useEffect(() => {
    document.body.style.overflow = isUploading ? "hidden" : "";
    return () => {
    document.body.style.overflow = "";
    };
}, [isUploading]);

// Returns an error message if the file is invalid, otherwise null.
const selectFile = useCallback((e) => {
    const picked = e.target.files?.[0];
    if (!picked) return null; // user cancelled the picker

    const error = validateImageFile(picked);
    if (error) return error;

    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    const url = URL.createObjectURL(picked);
    blobUrlRef.current = url;
    setFile(picked);
    setPreview(url);
    return null;
}, []);

// No-op when nothing is selected. Throws on failure.
const upload = useCallback(async () => {
    if (!file) return null;

    setIsUploading(true);
    setProgress(0);
    try {
    const imageUrl = await uploadProfileImage(file, {
        onProgress: setProgress,
    });
    dispatch(updateUser({ image: imageUrl }));
    setProgress(100);
    setFile(null);
    setPreview(imageUrl);
    return imageUrl;
    } catch (err) {
    setProgress(0);
    throw err;
    } finally {
    setIsUploading(false);
    }
}, [file, dispatch]);

return {
    preview,
    hasPendingFile: Boolean(file),
    isUploading,
    progress,
    selectFile,
    upload,
};
}