"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PageLoader from "@/commonComponent/PageLoader";
import NavBar from "@/component/NavBar";
import { useAuthHydrated, useAuthStore } from "@/store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7777";

function photoOf(user) {
  const pictures = Array.isArray(user?.profilePicture) ? user.profilePicture : [];
  return pictures.find((photo) => /^https?:\/\//i.test(String(photo || "").trim())) || "";
}

function asUser(value) {
  return value && typeof value === "object" && value._id ? value : null;
}

function otherUser(request, currentUserId) {
  const me = String(currentUserId || "");
  const people = [asUser(request?.fromUserID), asUser(request?.toUserID)].filter(Boolean);
  return people.find((person) => String(person._id) !== me) || null;
}

function toCard(request, currentUserId) {
  const user = otherUser(request, currentUserId);
  if (!user) return null;

  return {
    id: String(request?._id || user._id),
    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || "Developer",
    age: user.age,
    gender: user.gender || "",
    about: user.about || "",
    photo: photoOf(user),
  };
}

export default function Matches() {
  const hydrated = useAuthHydrated();
  const token = useAuthStore((state) => state.token);
  const currentUserId = useAuthStore((state) => state.user?._id);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hydrated) return;

    if (!token) {
      setMatches([]);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/user/mymatch`, {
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
          const message = typeof body?.message === "string" ? body.message.trim() : "";
          const safeMessage =
            message && !message.includes("<") && message.length < 180
              ? message
              : "Could not load matches.";
          if (!cancelled) setError(safeMessage);
          return;
        }

        const list = Array.isArray(body?.data)
          ? body.data.map((request) => toCard(request, currentUserId)).filter(Boolean)
          : [];
        if (!cancelled) setMatches(list);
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
  }, [hydrated, token, currentUserId]);

  return (
    <main className="flex min-h-dvh flex-col bg-[#0e0c16] text-white">
      <NavBar />
      <div
        className={`mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 sm:px-6 ${
          !hydrated || loading ? "" : "py-6 sm:py-8"
        }`}
      >
        {!hydrated || loading ? (
          <PageLoader label="Loading matches" />
        ) : error ? (
          <p className="text-sm text-[#ff4b7a]">{error}</p>
        ) : !token ? (
          <div className="rounded-2xl border border-dashed border-white/10 px-4 py-12 text-center">
            <p className="text-sm text-[#a39eb4]">Sign in to see your matches.</p>
            <Link href="/" className="mt-4 inline-flex text-sm font-semibold text-[#ff4b7a]">
              Sign in
            </Link>
          </div>
        ) : matches.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/10 px-4 py-12 text-center text-sm text-[#a39eb4]">
            Accept a request and they will show up here.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {matches.map((person) => (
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
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/75 to-transparent px-3 pt-16 pb-3">
                    <p className="truncate text-base font-semibold">
                      {person.name}{" "}
                      {person.age != null ? (
                        <span className="font-medium text-white/75">{person.age}</span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-white/80">
                      {person.about || person.gender || "You matched"}
                    </p>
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
