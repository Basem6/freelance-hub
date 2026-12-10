"use client"; // required: error boundaries must be client components

import { useEffect } from "react";

export default function Error({ error, reset }) {
useEffect(() => {
    // Hook for error monitoring (Sentry etc.) later.
    // Avoid logging user data here.
    if (process.env.NODE_ENV !== "production") console.error(error);
}, [error]);

return (
    <div
    role="alert"
    className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 text-center"
    >
    <h1 className="text-2xl font-bold text-[#111111]">Something went wrong</h1>
    <p className="max-w-md text-gray-500">
        We couldn't load this page. Please try again, and if the problem
        continues, come back in a few minutes.
    </p>
    <div className="flex gap-3">
        <button
        onClick={() => reset()}
        className="px-6 py-2.5 rounded-xl bg-[#FF7A00] text-white font-semibold hover:opacity-80 transition"
        >
        Try again
        </button>
        <a
        href="/"
        className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition"
        >
        Go home
        </a>
    </div>
    </div>
);
}