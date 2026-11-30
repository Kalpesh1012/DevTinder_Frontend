"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/commonComponent/Button";
import Input from "@/commonComponent/Input";
import Select from "@/commonComponent/Select";
import SkillsInput from "@/commonComponent/SkillsInput";
import Textarea from "@/commonComponent/Textarea";
import NavBar from "@/component/NavBar";

const GENDERS = ["Male", "Female", "Other"];

const STARTER = {
  firstName: "Alex",
  lastName: "Shah",
  age: "27",
  gender: "Male",
  role: "Product engineer",
  location: "Mumbai",
  phone: "+91 90000 00000",
  about: "I like interfaces that feel finished. Looking for a backend partner on a weekend SaaS.",
  skills: ["React", "TypeScript", "Next.js"],
  photo: "/feed/rohan.jpg",
};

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

export default function ProfileEditor() {
  const [profile, setProfile] = useState(STARTER);
  const [saved, setSaved] = useState(false);
  const objectUrl = useRef("");

  useEffect(() => {
    return () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);

  function update(field, value) {
    setSaved(false);
    setProfile((current) => ({ ...current, [field]: value }));
  }

  function pickPhoto(file) {
    const url = URL.createObjectURL(file);
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = url;
    update("photo", url);
  }

  function removePhoto() {
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = "";
    }
    update("photo", "");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSaved(true);
  }

  const name = `${profile.firstName} ${profile.lastName}`.trim() || "Your name";

  return (
    <main className="flex min-h-dvh flex-col bg-[#0e0c16] text-white">
      <NavBar />
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-8 px-4 py-6 md:grid-cols-[minmax(0,1fr)_360px] md:px-6 md:py-8">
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
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Input
                  label="Role"
                  name="role"
                  value={profile.role}
                  onChange={(event) => update("role", event.target.value)}
                  placeholder="Frontend engineer"
                />
                <Input
                  label="Location"
                  name="location"
                  value={profile.location}
                  onChange={(event) => update("location", event.target.value)}
                  placeholder="Mumbai"
                />
              </div>
              <div className="mt-4 flex flex-col gap-4">
                <Input
                  label="Phone number"
                  name="phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  autoComplete="tel"
                />
                <SkillsInput value={profile.skills} onChange={(skills) => update("skills", skills)} />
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
              <p className="mt-2 text-sm text-[#a39eb4]">This photo is the one on your card.</p>
              <div className="mt-4 flex items-center gap-4">
                <label className="inline-flex h-11 cursor-pointer items-center rounded-xl bg-[#ff4b7a] px-4 text-sm font-semibold text-white transition hover:bg-[#ff5d88]">
                  Change photo
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file) pickPhoto(file);
                    }}
                  />
                </label>
                {profile.photo ? (
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="text-sm font-semibold text-[#a39eb4] transition hover:text-white"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            </section>
          </div>

          <div className="mt-8 flex max-w-xl items-center gap-4">
            <div className="w-full max-w-xs">
              <Button type="submit">Save profile</Button>
            </div>
            {saved ? <p className="text-sm text-[#3ddc97]">Saved</p> : null}
          </div>
        </form>

        <aside className="md:sticky md:top-6">
          <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">YOUR CARD</p>
          <div className="relative mx-auto h-[min(38.75rem,calc(100dvh-8.5rem))] w-full max-w-90">
            <article className="relative h-full overflow-hidden rounded-[28px] bg-[#1b1730] shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/10">
              {profile.photo ? (
                <img
                  src={profile.photo}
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
                <p className="mt-2 flex items-center gap-1.5 text-sm text-white/90">
                  <PinIcon />
                  <span className="truncate">
                    {profile.role || "Your role"} · {profile.location || "Your city"}
                  </span>
                </p>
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
      </div>
    </main>
  );
}
