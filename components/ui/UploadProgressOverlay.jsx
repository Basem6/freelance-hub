export default function UploadProgressOverlay({ progress }) {
return (
    <div
    role="dialog"
    aria-modal="true"
    aria-label="Uploading image"
    className="fixed inset-0 z-9999 flex items-center justify-center bg-black/50 backdrop-blur-sm"
    >
    <div className="w-[90%] max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <div className="mb-5 text-center">
        <p className="text-lg font-semibold text-gray-900">Uploading image</p>
        <p className="mt-1 text-sm text-gray-500">
            Please wait while your image is being uploaded...
        </p>
        </div>

        <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">Upload progress</span>
        <span className="text-sm font-bold text-orange-500">{progress}%</span>
        </div>

        <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="h-3 w-full overflow-hidden rounded-full bg-gray-100"
        >
        <div
            className="h-full rounded-full bg-orange-500 transition-all duration-200"
            style={{ width: `${progress}%` }}
        />
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">Do not close this page.</p>
    </div>
    </div>
);
}