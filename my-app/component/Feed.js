"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Button from "@/commonComponent/Button";

const DEVELOPERS = [
  {
    id: "aanya",
    name: "Aanya Shah",
    age: 27,
    role: "Product engineer",
    location: "Bengaluru",
    skills: ["React", "TypeScript", "Next.js"],
    about:
      "I like interfaces that feel finished. Looking for a backend partner on a weekend SaaS.",
    photo: "/feed/aanya.jpg",
    mutual: true,
  },
  {
    id: "rohan",
    name: "Rohan Mehta",
    age: 29,
    role: "Backend engineer",
    location: "Pune",
    skills: ["Go", "Postgres", "Kafka"],
    about:
      "I build APIs that stay boring in production. Down to pair on system design.",
    photo: "/feed/rohan.jpg",
    mutual: false,
  },
  {
    id: "maya",
    name: "Maya Chen",
    age: 26,
    role: "Design engineer",
    location: "Singapore",
    skills: ["CSS", "React", "Figma"],
    about:
      "Design systems by day, tiny creative tools at night. Swipe if you care about the details.",
    photo: "/feed/maya.jpg",
    mutual: true,
  },
  {
    id: "kabir",
    name: "Kabir Ali",
    age: 31,
    role: "Mobile engineer",
    location: "Hyderabad",
    skills: ["Flutter", "Dart", "Firebase"],
    about:
      "Shipping a habit app and need someone who enjoys product thinking as much as code.",
    photo: "/feed/kabir.jpg",
    mutual: false,
  },
  {
    id: "sofia",
    name: "Sofia Alvarez",
    age: 28,
    role: "Full-stack engineer",
    location: "Berlin",
    skills: ["Python", "Django", "React"],
    about:
      "I turn messy ideas into something people can click. Open to a side project with a point of view.",
    photo: "/feed/sofia.jpg",
    mutual: false,
  },
  {
    id: "leo",
    name: "Leo Martins",
    age: 24,
    role: "ML engineer",
    location: "Lisbon",
    skills: ["Python", "PyTorch", "FastAPI"],
    about:
      "Models are the easy part. I want a partner who can make them useful in a real product.",
    photo: "/feed/leo.jpg",
    mutual: false,
  },
  {
    id: "lena",
    name: "Lena Vogt",
    age: 30,
    role: "Platform engineer",
    location: "Amsterdam",
    skills: ["Kubernetes", "Terraform", "Go"],
    about:
      "I make deploys uneventful. Looking for someone building something worth keeping online.",
    photo: "/feed/lena.jpg",
    mutual: false,
  },
  {
    id: "amara",
    name: "Amara Cole",
    age: 25,
    role: "Frontend engineer",
    location: "London",
    skills: ["Vue", "TypeScript", "Tailwind"],
    about:
      "Pixel-precise UI and fast pages. Let's build a tool other developers actually open.",
    photo: "/feed/amara.jpg",
    mutual: false,
  },
];

const SWIPE_DISTANCE = 120;
const FLICK_DISTANCE = 64;
const EXIT_MS = 300;
const REST_GESTURE = { x: 0, y: 0, dragging: false, exiting: null };

function frontTransform(gesture) {
  if (gesture.exiting === "right") return "translate3d(110vw, 36px, 0) rotate(16deg)";
  if (gesture.exiting === "left") return "translate3d(-110vw, 36px, 0) rotate(-16deg)";
  const rotate = Math.max(-18, Math.min(18, gesture.x / 16));
  return `translate3d(${gesture.x}px, ${gesture.y}px, 0) rotate(${rotate}deg)`;
}

function PinIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path
        d="M10 10.75a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M10 17.25s5.25-4.1 5.25-8.35a5.25 5.25 0 1 0-10.5 0c0 4.25 5.25 8.35 5.25 8.35Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProfileCard({ profile, priority = false, likeOpacity = 0, nopeOpacity = 0 }) {
  return (
    <article
      data-profile={profile.id}
      aria-label={`${profile.name}, ${profile.age}. ${profile.role} in ${profile.location}. ${profile.about}`}
      className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#1b1730] shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/10"
    >
      <div className="absolute inset-0">
        <Image
          src={profile.photo}
          alt=""
          fill
          priority={priority}
          sizes="400px"
          draggable={false}
          className="pointer-events-none object-cover object-[center_18%]"
        />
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
          <span className="ml-1 text-[1.35rem] font-medium text-white/75">{profile.age}</span>
        </h2>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-white/90">
          <PinIcon />
          <span>
            {profile.role} · {profile.location}
          </span>
        </p>
        <p className="mt-2 line-clamp-2 text-sm leading-5 text-white/80">{profile.about}</p>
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
      </div>
    </article>
  );
}

function CaughtUp({ onRestart }) {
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
        No more developers in your feed. Go through the deck again whenever you want.
      </p>
      {onRestart ? (
        <div className="mt-6 w-full max-w-xs">
          <Button onClick={onRestart}>See the deck again</Button>
        </div>
      ) : null}
    </div>
  );
}

function MatchDialog({ profile, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-6 backdrop-blur-md">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="match-title"
        className="relative w-full max-w-sm text-center"
        style={{ animation: "feed-rise 320ms ease-out" }}
      >
        <div className="pointer-events-none absolute top-10 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#ff4b7a]/35 blur-3xl" />
        <p className="relative text-xs font-semibold tracking-[0.22em] text-[#ff4b7a]">
          DEV TINDER
        </p>
        <h2
          id="match-title"
          className="relative mt-2 text-5xl font-bold tracking-tight text-white italic"
        >
          It's a match
        </h2>
        <p className="relative mx-auto mt-3 max-w-xs text-sm leading-6 text-[#c8c4d4]">
          You and {profile.name} both swiped right. Time to build something together.
        </p>
        <div className="relative mt-8 flex items-center justify-center">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#1b1730] ring-4 ring-[#ff4b7a]">
            <Image src="/logo.png" alt="" width={42} height={50} className="h-12 w-auto" />
          </div>
          <div className="relative -ml-4 h-28 w-28 overflow-hidden rounded-full ring-4 ring-white">
            <Image
              src={profile.photo}
              alt=""
              fill
              sizes="112px"
              className="object-cover object-[center_18%]"
            />
          </div>
        </div>
        <div className="relative mt-8">
          <Button onClick={onClose}>Keep swiping</Button>
        </div>
      </div>
    </div>
  );
}

export default function Feed() {
  const [index, setIndex] = useState(0);
  const [gesture, setGesture] = useState(REST_GESTURE);
  const [match, setMatch] = useState(null);
  const [announcement, setAnnouncement] = useState("");

  const indexRef = useRef(0);
  const matchRef = useRef(null);
  const draggingRef = useRef(false);
  const exitingRef = useRef(false);
  const originRef = useRef({ x: 0, y: 0, t: 0 });
  const pointRef = useRef({ x: 0, y: 0 });
  const decisionRef = useRef(null);
  const timerRef = useRef(0);
  const leaveRef = useRef(() => {});

  indexRef.current = index;
  matchRef.current = match;

  const current = DEVELOPERS[index];
  const upcoming = DEVELOPERS[index + 1];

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
    if (decision.direction === "right" && decision.profile.mutual) {
      setMatch(decision.profile);
    }
  }

  function leave(direction) {
    const profile = DEVELOPERS[indexRef.current];
    if (!profile || exitingRef.current || matchRef.current) return;

    decisionRef.current = { direction, profile };
    draggingRef.current = false;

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
      if (event.key === "Escape" && matchRef.current) {
        setMatch(null);
        return;
      }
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
    if (exitingRef.current || matchRef.current) return;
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

  function restart() {
    window.clearTimeout(timerRef.current);
    exitingRef.current = false;
    draggingRef.current = false;
    decisionRef.current = null;
    setIndex(0);
    setMatch(null);
    setGesture(REST_GESTURE);
    setAnnouncement("Deck restarted");
  }

  const travel = gesture.exiting ? 160 : Math.abs(gesture.x);
  const progress = Math.min(1, travel / 140);
  const likeOpacity =
    gesture.exiting === "right" ? 1 : Math.max(0, Math.min(1, gesture.x / 100));
  const nopeOpacity =
    gesture.exiting === "left" ? 1 : Math.max(0, Math.min(1, -gesture.x / 100));
  const likeHot = gesture.exiting === "right" || gesture.x > 48;
  const passHot = gesture.exiting === "left" || gesture.x < -48;
  const remaining = DEVELOPERS.length - index;

  const hint = !current
    ? "That's everyone for now"
    : index === 0
      ? "Swipe right to connect · left to pass"
      : `${remaining} left in your feed`;

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-[#0e0c16] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,75,122,0.18),transparent_58%)]" />
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <header className="relative z-20 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
        <Link href="/feed" aria-label="DevTinder" className="inline-flex items-center">
          <Image
            src="/logo-name.png"
            alt=""
            width={428}
            height={112}
            priority
            className="h-8 w-auto sm:h-9"
          />
        </Link>
        <Link
          href="/signup"
          aria-label="Your profile"
          className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#1b1730] ring-1 ring-white/15 transition hover:ring-[#ff4b7a]/70"
        >
          <Image src="/logo.png" alt="" width={22} height={26} className="h-6 w-auto" />
        </Link>
      </header>

      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-100 flex-1 flex-col px-4">
        <p className="mb-3 h-5 shrink-0 text-center text-sm text-[#a39eb4]">{hint}</p>

        <div className="relative min-h-0 flex-1">
          {current ? (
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
              {upcoming ? <ProfileCard profile={upcoming} priority /> : <CaughtUp />}
            </div>
          ) : null}

          {current ? (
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
              <ProfileCard
                profile={current}
                priority
                likeOpacity={likeOpacity}
                nopeOpacity={nopeOpacity}
              />
            </div>
          ) : (
            <CaughtUp onRestart={restart} />
          )}

          {current ? (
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
          ) : null}
        </div>

        <div className="h-4 shrink-0" />
      </div>

      {match ? <MatchDialog profile={match} onClose={() => setMatch(null)} /> : null}
    </main>
  );
}
