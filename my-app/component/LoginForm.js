"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/commonComponent/Button";
import Input from "@/commonComponent/Input";
import Message from "@/commonComponent/Message";
import { useAuthStore } from "@/store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7777";

export default function LoginForm() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("created") === "1") {
      setNotice("Account created. Sign in to continue.");
    }
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const body = await response.json().catch(() => null);

      if (!response.ok || !body?.token) {
        setError(body?.message || "Login failed. Check your email and password.");
        return;
      }

      setSession(body.token, body.data);
      router.push("/feed");
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="w-full max-w-[420px]" onSubmit={handleSubmit}>
      <h2 className="text-2xl font-semibold tracking-tight text-white">
        Welcome back
      </h2>

      <div className="mt-8 flex flex-col gap-5">
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="you@dev.com"
          autoComplete="email"
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          required
        />
      </div>

      {notice ? (
        <Message tone="success" title="Account created" onClose={() => setNotice("")}>
          {notice}
        </Message>
      ) : null}
      {error ? (
        <Message tone="error" title="Couldn't sign in" onClose={() => setError("")}>
          {error}
        </Message>
      ) : null}

      <div className="mt-6 flex flex-col gap-3">
        <Button
          type="submit"
          disabled={loading}
          className="disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </Button>
        <Button variant="outline" href="/signup">
          Create account
        </Button>
      </div>
    </form>
  );
}
