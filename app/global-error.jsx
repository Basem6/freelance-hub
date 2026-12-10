"use client";

export default function GlobalError({ reset }) {
return (
    <html lang="en">
    <body
        style={{
        fontFamily: "system-ui, sans-serif",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        textAlign: "center",
        padding: 24,
        }}
    >
        <h1>Something went wrong</h1>
        <p>An unexpected error occurred. Please try again.</p>
        <button
        onClick={() => reset()}
        style={{
            padding: "10px 24px",
            borderRadius: 12,
            border: "none",
            background: "#FF7A00",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
        }}
        >
        Try again
        </button>
    </body>
    </html>
);
}