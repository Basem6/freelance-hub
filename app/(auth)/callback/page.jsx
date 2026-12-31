"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppDispatch } from "../../lib/hooks";
import  Loading from "../../../components/ui/Loader"
import { setUser } from "../../lib/Features/authSlice";

// Lives outside the component, so a remount reuses the same request.
// The Google code and the OAuth state can only be used once.
let exchange = null;

function exchangeOnce(code, state) {
  if (exchange?.code !== code) {
    const redirectUri = `${window.location.origin}/callback`;
    const promise = fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, state, redirectUri }),
    }).then(async (res) => ({
      ok: res.ok,
      result: await res.json().catch(() => null),
    }));

    exchange = { code, promise };
  }
  return exchange.promise;
}

function ErrorView({ message, onRetry }) {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      gap: "1rem",
      padding: "1.5rem",
      textAlign: "center",
      fontFamily: "var(--font-geist-sans, Inter, sans-serif)",
    }}>
      <span style={{ fontSize: "2.5rem" }}>⚠️</span>
      <p style={{ fontSize: "1rem", color: "#ef4444", maxWidth: 360, margin: 0 }}>
        {message}
      </p>
      <button
        onClick={onRetry}
        style={{
          marginTop: "0.5rem",
          padding: "0.6rem 1.6rem",
          borderRadius: "8px",
          border: "none",
          background: "oklch(75.812% 0.15293 65.883)",
          color: "#fff",
          cursor: "pointer",
          fontSize: "0.9rem",
        }}
      >
        Try again
      </button>
    </div>
  );
}

// ─── main component ─────────────────────────────────────────────────────────
export default function CallbackPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");

    if (searchParams.get("error")) {
      setErrorMsg("Google login was cancelled or failed. Please try again.");
      return;
    }

    if (!code || !state) {
      setErrorMsg("Invalid sign-in response from Google.");
      return;
    }

    async function exchangeCode() {
      try {
        const { ok, result } = await exchangeOnce(code, state);

        if (!ok || !result?.success) {
          throw new Error(result?.message || "Authentication failed");
        }

        if (result.requiresAction) {
          setErrorMsg(result.message);
          return;
        }

        if (!result.data) {
          throw new Error("Unexpected response from server");
        }

        // ── New user — needs to choose a role ───────────────────────────────
        if (result.isNewUser) {
          // Display-only data. The server must not trust it on registration.
          sessionStorage.setItem("googleData", JSON.stringify(result.data));
          router.replace("/choose-role");
          return;
        }

        // ── Returning user — cookie already set by proxy ─────────────────────
        dispatch(setUser(result.data.user));
        window.location.replace("/");
      } catch (err) {
        setErrorMsg(err.message || "Google sign-in failed. Please try again.");
      }
    }

    exchangeCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount

  if (errorMsg) {
    return (
      <ErrorView
        message={errorMsg}
        onRetry={() => (window.location.href = "/login")}
      />
    );
  }

  return <div className="min-h-screen min-w-full flex items-center justify-center"><Loading /></div>;
}