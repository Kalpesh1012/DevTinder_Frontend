"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/commonComponent/Button";
import Input from "@/commonComponent/Input";
import Message from "@/commonComponent/Message";
import Select from "@/commonComponent/Select";
import SkillsInput from "@/commonComponent/SkillsInput";
import Textarea from "@/commonComponent/Textarea";
import { useAuthStore } from "@/store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7777";

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

function isPhotoUrl(value) {
  return /^https?:\/\//i.test(value.trim());
}

function PhotoSlot({ url, index, onChange, onRemove }) {
  const preview = isPhotoUrl(url);

  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-dashed border-white/15 bg-[#1b1830]">
      {preview ? (
        <>
          <img
            src={url.trim()}
            alt={`Profile photo ${index + 1}`}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove photo ${index + 1}`}
            className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-lg text-white"
          >
            ×
          </button>
        </>
      ) : (
        <label className="flex h-full cursor-text flex-col items-center justify-center gap-3 px-3 text-[#a39eb4]">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ff4b7a] text-3xl leading-none text-white">
            +
          </span>
          <span className="text-sm font-medium">Photo URL</span>
          <input
            type="url"
            inputMode="url"
            value={url}
            placeholder="https://"
            aria-label={`Profile photo ${index + 1} URL`}
            onChange={(event) => onChange(event.target.value)}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0e0c16] px-3 text-xs text-white outline-none placeholder:text-[#8d89a0] focus:border-[#ff4b7a]"
          />
        </label>
      )}
    </div>
  );
}

export default function ProfileForm() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [photos, setPhotos] = useState(["", ""]);
  const [skills, setSkills] = useState([]);
  const [skillError, setSkillError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function setPhoto(index, value) {
    setPhotos((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  }

  function handleSkillsChange(nextSkills) {
    setSkills(nextSkills);
    if (nextSkills.length >= 2) setSkillError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const profilePicture = photos.map((photo) => photo.trim()).filter(isPhotoUrl);
    if (skills.length < 2) {
      setSkillError("Add at least 2 skills");
      return;
    }
    if (profilePicture.length < 1) {
      setError("Add at least one photo URL.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const payload = {
      firstName: String(formData.get("firstName") || "").trim(),
      lastName: String(formData.get("lastName") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      password: String(formData.get("password") || ""),
      age: Number(formData.get("age")),
      gender: String(formData.get("gender") || "").toLowerCase(),
      about: String(formData.get("about") || "").trim(),
      phoneNumber: String(formData.get("phone") || "").trim(),
      profilePicture,
      skills,
    };

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        setError(body?.message || "Could not create your account.");
        return;
      }

      if (body?.token) {
        setSession(body.token, body.data);
        router.push("/feed");
        return;
      }

      router.push("/?created=1");
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="w-full max-w-[440px]" onSubmit={handleSubmit}>
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-[#a39eb4] hover:text-white"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
          <path
            d="M12.5 4.5 7 10l5.5 5.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Sign in
      </Link>

      <div className="lg:hidden">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Create your profile
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#a39eb4]">
          Tell developers who you are and what you build.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-8 lg:mt-6">
        <section>
          <h2 className="text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">
            ACCOUNT
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Input
              label="First name"
              name="firstName"
              placeholder="First name"
              autoComplete="given-name"
              required
            />
            <Input
              label="Last name"
              name="lastName"
              placeholder="Last name"
              autoComplete="family-name"
              required
            />
          </div>
          <div className="mt-4 flex flex-col gap-4">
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
              autoComplete="new-password"
              required
            />
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">
            ABOUT YOU
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Select label="Gender" name="gender" options={GENDERS} required />
            <Input
              label="Age"
              name="age"
              type="number"
              inputMode="numeric"
              min={18}
              max={99}
              placeholder="26"
              required
              className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
          </div>
          <div className="mt-4 flex flex-col gap-4">
            <Input
              label="Phone number"
              name="phone"
              type="tel"
              placeholder="+91 00000 00000"
              autoComplete="tel"
              required
            />
            <SkillsInput
              value={skills}
              onChange={handleSkillsChange}
              error={skillError}
            />
            <Textarea
              label="About"
              name="about"
              placeholder="What do you build?"
              required
            />
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">
            PHOTOS
          </h2>
          <p className="mt-2 text-sm text-[#a39eb4]">Add up to 2 photo URLs</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {photos.map((photo, index) => (
              <PhotoSlot
                key={index}
                url={photo}
                index={index}
                onChange={(value) => setPhoto(index, value)}
                onRemove={() => setPhoto(index, "")}
              />
            ))}
          </div>
        </section>
      </div>

      {error ? (
        <Message tone="error" title="Couldn't create account" onClose={() => setError("")}>
          {error}
        </Message>
      ) : null}

      <div className="mt-8">
        <Button
          type="submit"
          disabled={loading}
          className="disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating profile..." : "Create profile"}
        </Button>
      </div>
    </form>
  );
}
