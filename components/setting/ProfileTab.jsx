//core
import { useState } from 'react';
//redux
import { updateUser } from '@/app/lib/Features/authSlice';
import { useAppDispatch } from '@/app/lib/hooks';
//hooks
import { useShowToast } from '@/app/hooks/showToast';
import { useProfileImageUpload } from '@/app/hooks/useProfileImageUpload';
//ui
import { Camera } from 'lucide-react';
import { InputGroup } from '@/components/ui/InputGroup';
import Loader from "@/components/ui/Loader";
import OptionSelect from '@/components/ui/OptionSelect';
import UploadProgressOverlay from '@/components/ui/UploadProgressOverlay';
import {countryOptions} from '@/app/lib/constants/countryOptions';

const DEFAULT_AVATAR = "/avatars/avatar-1.png";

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

export default function ProfileTab({ user }) {
const showToast = useShowToast();
const dispatch = useAppDispatch();

const {
    preview,
    hasPendingFile,
    isUploading,
    progress,
    selectFile,
    upload,
} = useProfileImageUpload({
    initialImage: user?.image,
    defaultImage: DEFAULT_AVATAR,
});

const [loading, setLoading] = useState(false);
const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    age: user?.age || '',
    // country: getCountryCode(user?.country) || 'US',
});

const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

const handleImage = (e) => {
    const error = selectFile(e);
    if (error) showToast({ message: error, type: "error" });
};

const saveProfile = async (data) => {
    if (!data.firstName?.trim() && !data.lastName?.trim()) {
    throw new Error("The name is required");
    }

    const age = data.age ? Number(data.age) : undefined;
    if (age !== undefined && (!Number.isInteger(age) || age < 13 || age > 120)) {
    throw new Error("The age is not valid");
    }

    const payload = {
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    age,
    country: data.country,
    email: data.email,
    };

    // Confirm the endpoint spelling ("ubdate") against your backend.
    await requestJson("/api/backend/ubdate/personal", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    });

    dispatch(updateUser(payload));
};

const onSubmit = async (event) => {
    event.preventDefault();
    if (loading) return; // prevent double submit

    setLoading(true);
    try {
    if (hasPendingFile) await upload();
    await saveProfile(formData);
    showToast({ message: "Profile updated successfully", type: "success" });
    } catch (error) {
    showToast({
        message: error?.message || "Something went wrong",
        type: "error",
    });
    } finally {
    setLoading(false);
    }
};

return (
    <div className="bg-white rounded-2xl border-gray-300/60 border p-6 lg:p-8 max-w-full">
    {isUploading && <UploadProgressOverlay progress={progress} />}

    <h2 className="text-xl font-bold text-[#111111] mb-6">Profile Information</h2>

    <form className="space-y-1" onSubmit={onSubmit}>
        {/* Photo Upload */}
        <div className="flex items-center gap-6 pb-6 border-b border-gray-100 md:justify-start justify-center">
        <div className="relative">
            <div className="size-35 rounded-full overflow-hidden">
            <img
                src={preview}
                alt="Your profile photo"
                className="w-full h-full rounded-full object-cover"
            />
            </div>
            <label
            htmlFor="profile-photo"
            className="cursor-pointer absolute bottom-0 right-0 p-2 bg-white rounded-full border border-gray-100 text-gray-600 hover:text-[#FF7A00] transition-colors"
            >
            <Camera size={16} />
            <span className="sr-only">Change profile photo</span>
            </label>
        </div>

        <div className="hidden md:block">
            <h3 className="font-semibold text-gray-900">Profile Photo</h3>
            <p className="text-sm text-gray-500 mb-3">JPG, GIF or PNG. Max size of 5MB.</p>
            <input
            type="file"
            id="profile-photo"
            accept="image/*"
            onChange={handleImage}
            className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-sm font-medium transition-colors border border-gray-200"
            />
        </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputGroup label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} />
        <InputGroup label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} />
        <InputGroup label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} />
        <InputGroup label="Age" type="number" name="age" value={formData.age} onChange={handleChange} />
        <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700">Country</label>
            <OptionSelect
            value={formData.country}
            options={countryOptions}
            placeholder="Select a country"
            onChange={(country) => setFormData((prev) => ({ ...prev, country }))}
            isSearch={true}
            />
        </div>
        </div>

        <div className="pt-4 flex items-center gap-4">
        <button
            type="submit"
            disabled={loading}
            className={`px-8 py-3 flex gap-4 items-center bg-[#FF7A00] hover:opacity-65 text-white font-semibold rounded-xl shadow-md shadow-orange-500/20 transition-all md:w-auto ${
            loading ? "opacity-80 cursor-not-allowed" : "cursor-pointer"
            }`}
        >
            <span>Save Changes</span>
            {loading && (
            <span>
                <Loader />
            </span>
            )}
        </button>
        </div>
    </form>
    </div>
);
}