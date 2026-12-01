"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/commonComponent/Button";
import NavBar from "@/component/NavBar";
import { useAuthHydrated, useAuthStore } from "@/store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7777";
const PAGE_SIZE = 10;

const SWIPE_DISTANCE = 120;
const FLICK_DISTANCE = 64;
const EXIT_MS = 300;
const REST_GESTURE = { x: 0, y: 0, dragging: false, exiting: null };

function photoOf(user) {
  const pictures = Array.isArray(user?.profilePicture) ? user.profilePicture : [];
  return pictures.find((photo) => /^https?:\/\//i.test(String(photo || "").trim())) || "";
}

function toProfile(user) {
  const skills = Array.isArray(user?.skills) ? user.skills.filter(Boolean) : [];
  return {
    id: user?._id ? String(user._id) : "",
    name: [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Developer",
    age: user?.age,
    gender: user?.gender || "",
    about: user?.about || "",
    skills,
    photo: photoOf(user),
  };
}

async function readBody(response) {
  const raw = await response.text();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return { message: raw };
  }
}

// People already requested drop out of the feed, so the next batch is always page 1.
async function fetchFeed() {
  const response = await fetch(`${API_URL}/user/feed?page=1&limit=${PAGE_SIZE}`, {
    method: "GET",
    credentials: "include",
  });
  const body = await readBody(response);
  if (!response.ok) {
    throw new Error(body?.message || "Could not load the feed.");
  }
  const users = Array.isArray(body?.users) ? body.users : [];
  return {
    profiles: users.map(toProfile).filter((profile) => profile.id),
    hasMore: users.length === PAGE_SIZE,
  };
}

async function sendRequest(userId, status) {
  const response = await fetch(
    `${API_URL}/request/send/${status}/${encodeURIComponent(userId)}`,
    {
      method: "POST",
      credentials: "include",
    },
  );
  const body = await readBody(response);
  if (!response.ok || (body && typeof body === "object")) {
    throw new Error(body?.message || "Could not send that request.");
  }
}

function frontTransform(gesture) {
  if (gesture.exiting === "right") return "translate3d(110vw, 36px, 0) rotate(16deg)";
  if (gesture.exiting === "left") return "translate3d(-110vw, 36px, 0) rotate(-16deg)";
  const rotate = Math.max(-18, Math.min(18, gesture.x / 16));
  return `translate3d(${gesture.x}px, ${gesture.y}px, 0) rotate(${rotate}deg)`;
}

function ProfileCard({ profile, likeOpacity = 0, nopeOpacity = 0 }) {
  const ageLabel = profile.age != null ? `, ${profile.age}` : "";
  const genderLabel = profile.gender ? ` ${profile.gender}.` : "";

  return (
    <article
      data-profile={profile.id}
      aria-label={`${profile.name}${ageLabel}.${genderLabel} ${profile.about}`}
      className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#1b1730] shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/10"
    >
      <div className="absolute inset-0">
        {profile.photo ? (
          <img
            src={profile.photo}
            alt=""
            draggable={false}
            className="pointer-events-none h-full w-full object-cover object-[center_18%]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#241c38] text-7xl font-semibold text-white/25">
            {profile.name.slice(0, 1)}
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] bg-linear-to-t from-black via-black/75 to-transparent" />

      <div className="absolute top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-[#3ddc97]" />
        Open to pairing
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-16 left-5 z-10 rounded-lg border-[3px] border-[#3ddc97] px-2.5 py-1 text-[2rem] leading-none font-black tracking-[0.14em] text-[#3ddc97] drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
        style={{ opacity: likeOpacity, transform: "rotate(-18deg)" }}
      >
        LIKE
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-5 z-10 rounded-lg border-[3px] border-[#ff4b7a] px-2.5 py-1 text-[2rem] leading-none font-black tracking-[0.14em] text-[#ff4b7a] drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
        style={{ opacity: nopeOpacity, transform: "rotate(18deg)" }}
      >
        NOPE
      </span>

      <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-32">
        <h2 className="text-[1.7rem] leading-none font-bold tracking-tight text-white">
          {profile.name}{" "}
          {profile.age != null ? (
            <span className="ml-1 text-[1.35rem] font-medium text-white/75">{profile.age}</span>
          ) : null}
        </h2>
        {profile.gender ? (
          <p className="mt-2 text-sm text-white/90 capitalize">{profile.gender}</p>
        ) : null}
        {profile.about ? (
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-white/80">{profile.about}</p>
        ) : null}
        {profile.skills.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm"
              >
                {skill}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

function StatusCard({ title, body, action }) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-[28px] border border-white/10 bg-[#16131f] px-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
      <h2 className="text-2xl font-bold tracking-tight text-white">{title}</h2>
      <p className="mt-2 max-w-xs text-sm leading-6 text-[#a39eb4]">{body}</p>
      {action ? <div className="mt-6 w-full max-w-xs">{action}</div> : null}
    </div>
  );
}

function CaughtUp({ onRefresh }) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-[28px] border border-white/10 bg-[#16131f] px-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ff4b7a]/15 text-[#ff4b7a]">
        <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true">
          <path
            d="M12 20.5s-7-4.4-7-9.2C5 8.5 6.8 7 8.8 7c1.2 0 2.3.5 3.2 1.5C12.9 7.5 14 7 15.2 7 17.2 7 19 8.5 19 11.3c0 4.8-7 9.2-7 9.2Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h2 className="mt-5 text-2xl font-bold tracking-tight text-white">You're all caught up</h2>
      <p className="mt-2 max-w-xs text-sm leading-6 text-[#a39eb4]">
        No more developers in your feed. Check again when new people join.
      </p>
      {onRefresh ? (
        <div className="mt-6 w-full max-w-xs">
          <Button onClick={onRefresh}>Check again</Button>
        </div>
      ) : null}
    </div>
  );
}

export default function Feed() {
  const hydrated = useAuthHydrated();
  const token = useAuthStore((state) => state.token);
  const [profiles, setProfiles] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const [pendingSends, setPendingSends] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [gesture, setGesture] = useState(REST_GESTURE);
  const [announcement, setAnnouncement] = useState("");

  const indexRef = useRef(0);
  const profilesRef = useRef(profiles);
  const seenRef = useRef(new Set());
  const loadingMoreRef = useRef(false);
  const pageGen = useRef(0);
  const draggingRef = useRef(false);
  const exitingRef = useRef(false);
  const originRef = useRef({ x: 0, y: 0, t: 0 });
  const pointRef = useRef({ x: 0, y: 0 });
  const decisionRef = useRef(null);
  const timerRef = useRef(0);
  const leaveRef = useRef(() => {});

  indexRef.current = index;
  profilesRef.current = profiles;

  const current = profiles[index];
  const upcoming = profiles[index + 1];

  useEffect(() => {
    if (!hydrated) return;

    if (!token) {
      setProfiles([]);
      setLoading(false);
      setError("");
      setHasMore(false);
      return;
    }

    let cancelled = false;
    pageGen.current += 1;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const result = await fetchFeed();
        if (cancelled) return;
        seenRef.current = new Set(result.profiles.map((profile) => profile.id));
        setProfiles(result.profiles);
        setIndex(0);
        setHasMore(result.hasMore);
      } catch (err) {
        if (!cancelled) {
          setProfiles([]);
          setError(err instanceof Error ? err.message : "Could not reach the server. Try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [hydrated, token, reloadKey]);

  useEffect(() => {
    if (!hydrated || !token || loading) return;
    if (profiles.length === 0 || index < profiles.length) return;
    if (!hasMore || pendingSends > 0 || loadingMoreRef.current) return;

    const gen = ++pageGen.current;
    loadingMoreRef.current = true;
    setLoadingMore(true);

    fetchFeed()
      .then((result) => {
        if (gen !== pageGen.current) return;
        const fresh = result.profiles.filter((profile) => !seenRef.current.has(profile.id));
        fresh.forEach((profile) => seenRef.current.add(profile.id));
        if (fresh.length) setProfiles((existing) => [...existing, ...fresh]);
        setHasMore(result.hasMore && fresh.length > 0);
      })
      .catch((err) => {
        if (gen !== pageGen.current) return;
        setError(err instanceof Error ? err.message : "Could not reach the server. Try again.");
        setHasMore(false);
      })
      .finally(() => {
        if (gen !== pageGen.current) return;
        loadingMoreRef.current = false;
        setLoadingMore(false);
      });
  }, [hydrated, token, loading, index, profiles.length, hasMore, pendingSends]);

  function settle() {
    if (!exitingRef.current) return;
    const decision = decisionRef.current;
    exitingRef.current = false;
    window.clearTimeout(timerRef.current);
    setGesture(REST_GESTURE);
    setIndex((value) => value + 1);
    if (!decision) return;
    setAnnouncement(
      decision.direction === "right"
        ? `Liked ${decision.profile.name}`
        : `Passed on ${decision.profile.name}`,
    );
  }

  function sendDecision(profile, direction) {
    const status = direction === "right" ? "interested" : "ignored";
    setPendingSends((count) => count + 1);
    sendRequest(profile.id, status)
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not reach the server. Try again.");
      })
      .finally(() => {
        setPendingSends((count) => count - 1);
      });
  }

  function leave(direction) {
    const profile = profilesRef.current[indexRef.current];
    if (!profile || exitingRef.current) return;

    decisionRef.current = { direction, profile };
    draggingRef.current = false;
    setError("");
    sendDecision(profile, direction);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      exitingRef.current = true;
      settle();
      return;
    }

    exitingRef.current = true;
    setGesture((value) => ({
      x: value.x,
      y: value.y,
      dragging: false,
      exiting: direction,
    }));
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(settle, EXIT_MS + 40);
  }

  leaveRef.current = leave;

  useEffect(() => {
    function onKey(event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      leaveRef.current(event.key === "ArrowLeft" ? "left" : "right");
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timerRef.current);
    };
  }, []);

  function onPointerDown(event) {
    if (exitingRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    draggingRef.current = true;
    originRef.current = { x: event.clientX, y: event.clientY, t: Date.now() };
    pointRef.current = { x: 0, y: 0 };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointers have no active id. Real mouse and touch still capture.
    }
    setGesture((value) => ({ ...value, dragging: true, exiting: null }));
  }

  function onPointerMove(event) {
    if (!draggingRef.current || exitingRef.current) return;
    const x = event.clientX - originRef.current.x;
    const y = (event.clientY - originRef.current.y) * 0.28;
    pointRef.current = { x, y };
    setGesture({ x, y, dragging: true, exiting: null });
  }

  function finishDrag(commit) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (!commit) {
      setGesture(REST_GESTURE);
      return;
    }

    const x = pointRef.current.x;
    const elapsed = Date.now() - originRef.current.t;
    const speed = Math.abs(x) / Math.max(elapsed, 1);
    const flicked = speed > 0.55 && Math.abs(x) > FLICK_DISTANCE;

    if (x > SWIPE_DISTANCE || (flicked && x > 0)) leave("right");
    else if (x < -SWIPE_DISTANCE || (flicked && x < 0)) leave("left");
    else setGesture(REST_GESTURE);
  }

  function refresh() {
    window.clearTimeout(timerRef.current);
    exitingRef.current = false;
    draggingRef.current = false;
    decisionRef.current = null;
    pageGen.current += 1;
    loadingMoreRef.current = false;
    seenRef.current = new Set();
    setGesture(REST_GESTURE);
    setProfiles([]);
    setIndex(0);
    setHasMore(true);
    setError("");
    setLoading(true);
    setLoadingMore(false);
    setAnnouncement("Feed refreshed");
    setReloadKey((key) => key + 1);
  }

  const travel = gesture.exiting ? 160 : Math.abs(gesture.x);
  const progress = Math.min(1, travel / 140);
  const likeOpacity =
    gesture.exiting === "right" ? 1 : Math.max(0, Math.min(1, gesture.x / 100));
  const nopeOpacity =
    gesture.exiting === "left" ? 1 : Math.max(0, Math.min(1, -gesture.x / 100));
  const likeHot = gesture.exiting === "right" || gesture.x > 48;
  const passHot = gesture.exiting === "left" || gesture.x < -48;
  const remaining = profiles.length - index;

  const hint = !hydrated || loading
    ? "Loading developers..."
    : !token
      ? "Sign in to see developers"
      : error && !current
        ? ""
        : !current
          ? loadingMore || pendingSends > 0
            ? "Finding more developers..."
            : "That's everyone for now"
          : index === 0
            ? "Swipe right to connect · left to pass"
            : `${remaining} left in your feed`;

  let deck = null;
  if (!hydrated || loading) {
    deck = <StatusCard title="Loading developers" body="Pulling the latest people you can pair with." />;
  } else if (!token) {
    deck = (
      <StatusCard
        title="Sign in to discover"
        body="Your feed shows developers you have not already requested."
        action={<Button href="/">Sign in</Button>}
      />
    );
  } else if (error && profiles.length === 0) {
    deck = (
      <StatusCard
        title="Couldn't load the feed"
        body={error}
        action={<Button onClick={refresh}>Try again</Button>}
      />
    );
  } else if (current) {
    deck = (
      <>
        <div
          key={upcoming ? upcoming.id : "caught-up"}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            transform: `translateY(${(1 - progress) * 16}px) scale(${0.94 + progress * 0.06})`,
            transition: gesture.dragging
              ? "none"
              : "transform 300ms cubic-bezier(0.22, 0.85, 0.3, 1)",
          }}
        >
          {upcoming ? <ProfileCard profile={upcoming} /> : <CaughtUp />}
        </div>
        <div
          key={current.id}
          className={`absolute inset-0 z-20 touch-none select-none ${gesture.dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{
            transform: frontTransform(gesture),
            transition: gesture.dragging
              ? "none"
              : "transform 300ms cubic-bezier(0.22, 0.85, 0.3, 1)",
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => finishDrag(true)}
          onPointerCancel={() => finishDrag(false)}
          onDragStart={(event) => event.preventDefault()}
        >
          <ProfileCard profile={current} likeOpacity={likeOpacity} nopeOpacity={nopeOpacity} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex items-center justify-center gap-8">
          <button
            type="button"
            aria-label="Pass"
            onClick={() => leave("left")}
            className={`pointer-events-auto flex h-16 w-16 items-center justify-center rounded-full border-2 bg-[#14121c] text-[#ff4b7a] shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0c16] active:scale-95 ${passHot ? "scale-110 border-[#ff4b7a] bg-[#ff4b7a] text-white" : "border-[#ff4b7a]/70"} ${gesture.exiting ? "pointer-events-none" : ""}`}
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6 6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Like"
            onClick={() => leave("right")}
            className={`pointer-events-auto flex h-18 w-18 items-center justify-center rounded-full bg-[#ff4b7a] text-white shadow-[0_12px_32px_rgba(255,75,122,0.45)] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0c16] active:scale-95 ${likeHot ? "scale-110" : ""} ${gesture.exiting ? "pointer-events-none" : ""}`}
          >
            <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true">
              <path
                d="M12 20.6 10.6 19.3C5.4 14.6 2 11.5 2 7.8 2 4.9 4.2 2.8 7 2.8c1.6 0 3.2.8 4.2 2 1-1.2 2.6-2 4.2-2 2.8 0 5 2.1 5 5 0 3.7-3.4 6.8-8.6 11.5L12 20.6Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
      </>
    );
  } else if (loadingMore || pendingSends > 0) {
    deck = <StatusCard title="Finding more" body="Checking who else is open to pairing." />;
  } else {
    deck = <CaughtUp onRefresh={refresh} />;
  }

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-[#0e0c16] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,75,122,0.18),transparent_58%)]" />
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <NavBar />

      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-100 flex-1 flex-col px-4">
        <p className={`mb-3 h-5 shrink-0 text-center text-sm ${error && current ? "text-[#ff4b7a]" : "text-[#a39eb4]"}`}>
          {error && current ? error : hint}
        </p>

        <div className="relative min-h-0 flex-1">{deck}</div>

        <div className="h-4 shrink-0" />
      </div>
    </main>
  );
}
