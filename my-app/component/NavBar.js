"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthHydrated, useAuthStore } from "@/store/authStore";

const LINKS = [
  { href: "/feed", label: "Discover" },
  { href: "/requests", label: "Requests" },
  { href: "/matches", label: "My Matches" },
];

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const logoutStore = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthHydrated();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const profilePhoto = hydrated ? user?.profilePicture?.[0] : "";
  const displayName = hydrated
    ? [user?.firstName, user?.lastName].filter(Boolean).join(" ")
    : "";

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    }

    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function logout() {
    setOpen(false);
    logoutStore();
    router.push("/");
  }

  return (
    <header className="relative z-30 flex h-16 shrink-0 items-center gap-3 px-4 sm:px-6">
      <Link href="/feed" aria-label="DevTinder" className="inline-flex shrink-0 items-center">
        <Image
          src="/logo-name.png"
          alt=""
          width={428}
          height={112}
          priority
          className="h-6 w-auto sm:h-9"
        />
      </Link>

      <nav
        aria-label="Main"
        className="flex min-w-0 flex-1 items-center justify-center gap-1 md:absolute md:left-1/2 md:-translate-x-1/2 md:flex-none md:gap-2"
      >
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-2.5 py-2 text-sm font-semibold transition sm:px-3 ${
                active ? "bg-white/10 text-white" : "text-[#a39eb4] hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="relative ml-auto" ref={menuRef}>
        <button
          type="button"
          aria-label="My profile"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((value) => !value)}
          className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#1b1730] ring-1 transition ${
            open ? "ring-[#ff4b7a]" : "ring-white/15 hover:ring-[#ff4b7a]/70"
          }`}
        >
          {profilePhoto ? (
            <img src={profilePhoto} alt="" className="h-full w-full object-cover" />
          ) : (
            <Image src="/logo.png" alt="" width={22} height={26} className="h-6 w-auto" />
          )}
        </button>
        {open ? (
          <div
            role="menu"
            className="absolute top-full right-0 z-40 mt-2 min-w-36 overflow-hidden rounded-xl border border-white/10 bg-[#1b1730] p-1 shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
          >
            {displayName ? (
              <p className="px-3 py-2 text-xs font-medium text-[#a39eb4]">{displayName}</p>
            ) : null}
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-white transition hover:bg-white/10"
            >
              My Profile
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-white transition hover:bg-[#ff4b7a]"
            >
              Log out
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
