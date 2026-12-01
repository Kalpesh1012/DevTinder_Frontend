"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import NavBar from "@/component/NavBar";
import { useAuthHydrated, useAuthStore } from "@/store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7777";

function photoOf(user) {
  const pictures = Array.isArray(user?.profilePicture) ? user.profilePicture : [];
  return pictures.find((photo) => /^https?:\/\//i.test(String(photo || "").trim())) || "";
}

function toCard(request) {
  const user =
    request?.fromUserID && typeof request.fromUserID === "object" ? request.fromUserID : null;

  return {
    id: request?._id,
    userId: user?._id || "",
    name: [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Developer",
    age: user?.age,
    about: user?.about || "",
    photo: photoOf(user),
  };
}

export default function Requests() {
  const hydrated = useAuthHydrated();
  const token = useAuthStore((state) => state.token);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState("");

  useEffect(() => {
    if (!hydrated) return;

    if (!token) {
      setRequests([]);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/user/request`, {
          method: "GET",
          credentials: "include",
        });
        const raw = await response.text();
        let body = null;
        try {
          body = raw ? JSON.parse(raw) : null;
        } catch {
          body = { message: raw };
        }

        if (!response.ok) {
          if (!cancelled) setError(body?.message || "Could not load requests.");
          return;
        }

        const list = Array.isArray(body?.data) ? body.data.map(toCard).filter((person) => person.id) : [];
        if (!cancelled) setRequests(list);
      } catch {
        if (!cancelled) setError("Could not reach the server. Try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [hydrated, token]);

  async function review(person, status) {
    if (!person.userId || pendingId) return;
    setPendingId(person.id);
    setError("");

    try {
      const response = await fetch(`${API_URL}/request/review/${status}/${person.userId}`, {
        method: "POST",
        credentials: "include",
      });
      const raw = await response.text();
      let body = null;
      try {
        body = raw ? JSON.parse(raw) : null;
      } catch {
        body = { message: raw };
      }

      if (!response.ok || !body?.data) {
        setError(body?.message || "Could not update this request.");
        return;
      }

      setRequests((current) => current.filter((item) => item.id !== person.id));
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setPendingId("");
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-[#0e0c16] text-white">
      <NavBar />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        {error ? <p className="mb-6 text-sm text-[#ff4b7a]">{error}</p> : null}

        {!hydrated || loading ? (
          <p className="text-sm text-[#a39eb4]">Loading requests...</p>
        ) : !token ? (
          <div className="rounded-2xl border border-dashed border-white/10 px-4 py-12 text-center">
            <p className="text-sm text-[#a39eb4]">Sign in to see people who want to pair with you.</p>
            <Link href="/" className="mt-4 inline-flex text-sm font-semibold text-[#ff4b7a]">
              Sign in
            </Link>
          </div>
        ) : requests.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/10 px-4 py-12 text-center text-sm text-[#a39eb4]">
            No new requests.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {requests.map((person) => (
              <li
                key={person.id}
                className="overflow-hidden rounded-3xl bg-[#16131f] ring-1 ring-white/10"
              >
                <div className="relative aspect-3/4 bg-[#1b1730]">
                  {person.photo ? (
                    <img
                      src={person.photo}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover object-[center_18%]"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-4xl font-semibold text-white/30">
                      {person.name.slice(0, 1)}
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/80 to-transparent px-3 pt-16 pb-3">
                    <p className="truncate text-base font-semibold">
                      {person.name}{" "}
                      {person.age != null ? (
                        <span className="font-medium text-white/75">{person.age}</span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-white/80">
                      {person.about || "Wants to pair with you"}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={pendingId === person.id}
                        onClick={() => review(person, "rejected")}
                        className="h-9 flex-1 rounded-full border border-white/25 bg-black/30 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Ignore
                      </button>
                      <button
                        type="button"
                        disabled={pendingId === person.id}
                        onClick={() => review(person, "accepted")}
                        className="h-9 flex-1 rounded-full bg-[#ff4b7a] text-xs font-semibold text-white transition hover:bg-[#ff5d88] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Accept
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
