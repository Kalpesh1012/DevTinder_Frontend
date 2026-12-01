"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Button from "@/commonComponent/Button";
import Input from "@/commonComponent/Input";
import Message from "@/commonComponent/Message";
import Select from "@/commonComponent/Select";
import SkillsInput from "@/commonComponent/SkillsInput";
import Textarea from "@/commonComponent/Textarea";
import NavBar from "@/component/NavBar";
import { useAuthHydrated, useAuthStore } from "@/store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7777";

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const PHOTO_SLOTS = 2;

function isPhotoUrl(value) {
  return /^https?:\/\//i.test(String(value || "").trim());
}

function formFromUser(user) {
  const pictures = Array.isArray(user?.profilePicture)
    ? user.profilePicture.filter((photo) => typeof photo === "string")
    : [];
  const profilePicture = pictures.slice(0, PHOTO_SLOTS);
  while (profilePicture.length < PHOTO_SLOTS) profilePicture.push("");

  return {
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    gender: String(user?.gender || "").toLowerCase(),
    age: user?.age == null ? "" : String(user.age),
    skills: Array.isArray(user?.skills) ? user.skills : [],
    about: user?.about || "",
    profilePicture,
  };
}

export default function ProfileEditor() {
  const hydrated = useAuthHydrated();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const setSession = useAuthStore((state) => state.setSession);
  const [profile, setProfile] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || !user) return;
    setProfile(formFromUser(user));
  }, [hydrated, user]);

  function update(field, value) {
    setSaved(false);
    setError("");
    setProfile((current) => ({ ...current, [field]: value }));
  }

  function updatePhoto(index, value) {
    setSaved(false);
    setError("");
    setProfile((current) => {
      const profilePicture = [...current.profilePicture];
      profilePicture[index] = value;
      return { ...current, profilePicture };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved(false);

    const age = Number(profile.age);
    if (profile.age === "" || !Number.isInteger(age) || age < 18) {
      setError("Enter a valid age.");
      return;
    }

    const payload = {
      firstName: profile.firstName.trim(),
      lastName: profile.lastName.trim(),
      gender: profile.gender.toLowerCase(),
      age,
      skills: profile.skills,
      about: profile.about.trim(),
      profilePicture: profile.profilePicture.map((photo) => photo.trim()).filter(isPhotoUrl),
    };

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const raw = await response.text();
      let body = null;
      try {
        body = raw ? JSON.parse(raw) : null;
      } catch {
        body = { message: raw };
      }

      if (!response.ok) {
        setError(body?.message || "Could not save your profile.");
        return;
      }

      const nextUser = body?.user || body?.data;
      if (nextUser) setSession(token, nextUser);
      setSaved(true);
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const name = profile
    ? `${profile.firstName} ${profile.lastName}`.trim() || "Your name"
    : "";
  const photo = profile?.profilePicture.find(isPhotoUrl) || "";

  return (
    <main className="flex min-h-dvh flex-col bg-[#0e0c16] text-white">
      <NavBar />
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-8 px-4 py-6 md:grid-cols-[minmax(0,1fr)_360px] md:px-6 md:py-8">
        {!hydrated || (user && !profile) ? (
          <p className="text-sm text-[#a39eb4]">Loading your profile...</p>
        ) : !user ? (
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My Profile</h1>
            <p className="mt-2 text-sm leading-6 text-[#a39eb4]">Sign in to see your profile.</p>
            <Link href="/" className="mt-6 inline-flex text-sm font-semibold text-[#ff4b7a]">
              Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My Profile</h1>
            <p className="mt-2 text-sm leading-6 text-[#a39eb4]">
              Edit your details. The card on the right updates as you type.
            </p>

            <div className="mt-8 flex max-w-xl flex-col gap-8">
              <section>
                <h2 className="text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">ABOUT YOU</h2>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Input
                    label="First name"
                    name="firstName"
                    value={profile.firstName}
                    onChange={(event) => update("firstName", event.target.value)}
                    autoComplete="given-name"
                  />
                  <Input
                    label="Last name"
                    name="lastName"
                    value={profile.lastName}
                    onChange={(event) => update("lastName", event.target.value)}
                    autoComplete="family-name"
                  />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Select
                    label="Gender"
                    name="gender"
                    options={GENDERS}
                    value={profile.gender}
                    onChange={(event) => update("gender", event.target.value)}
                  />
                  <Input
                    label="Age"
                    name="age"
                    type="number"
                    inputMode="numeric"
                    min={18}
                    max={99}
                    value={profile.age}
                    onChange={(event) => update("age", event.target.value)}
                    className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                </div>
                <div className="mt-4 flex flex-col gap-4">
                  <SkillsInput
                    value={profile.skills}
                    onChange={(skills) => update("skills", skills)}
                  />
                  <Textarea
                    label="About"
                    name="about"
                    value={profile.about}
                    onChange={(event) => update("about", event.target.value)}
                    placeholder="What do you build?"
                  />
                </div>
              </section>

              <section>
                <h2 className="text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">PHOTO</h2>
                <p className="mt-2 text-sm text-[#a39eb4]">
                  Paste an image URL. The first photo is the one on your card.
                </p>
                <div className="mt-4 flex flex-col gap-4">
                  {profile.profilePicture.map((url, index) => (
                    <Input
                      key={index}
                      label={`Photo ${index + 1}`}
                      name={`profilePicture-${index}`}
                      type="url"
                      inputMode="url"
                      value={url}
                      placeholder="https://"
                      onChange={(event) => updatePhoto(index, event.target.value)}
                    />
                  ))}
                </div>
              </section>
            </div>

            {saved ? (
              <Message tone="success" title="Profile saved" onClose={() => setSaved(false)}>
                Your changes are live on your card.
              </Message>
            ) : null}
            {error ? (
              <Message tone="error" title="Couldn't save profile" onClose={() => setError("")}>
                {error}
              </Message>
            ) : null}

            <div className="mt-6 max-w-xs">
              <Button
                type="submit"
                disabled={loading}
                className="disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Saving..." : "Save profile"}
              </Button>
            </div>
          </form>
        )}

        {profile ? (
          <aside className="md:sticky md:top-6">
            <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">YOUR CARD</p>
            <div className="relative mx-auto h-[min(38.75rem,calc(100dvh-8.5rem))] w-full max-w-90">
              <article className="relative h-full overflow-hidden rounded-[28px] bg-[#1b1730] shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/10">
                {photo ? (
                  <img
                    src={photo}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-[center_18%]"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#241c33] text-6xl font-bold text-white/30">
                    {name.slice(0, 1)}
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] bg-linear-to-t from-black via-black/75 to-transparent" />
                <div className="absolute top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3ddc97]" />
                  Open to pairing
                </div>
                <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-6">
                  <h2 className="text-[1.7rem] leading-none font-bold tracking-tight">
                    {name}{" "}
                    <span className="ml-1 text-[1.35rem] font-medium text-white/75">
                      {profile.age}
                    </span>
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-5 text-white/80">
                    {profile.about || "Tell developers what you build."}
                  </p>
                  {profile.skills.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {profile.skills.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium backdrop-blur-sm"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </article>
            </div>
          </aside>
        ) : null}
      </div>
    </main>
  );
}
