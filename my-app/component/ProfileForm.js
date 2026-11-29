"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Button from "@/commonComponent/Button";
import Input from "@/commonComponent/Input";
import Select from "@/commonComponent/Select";
import SkillsInput from "@/commonComponent/SkillsInput";
import Textarea from "@/commonComponent/Textarea";

const GENDERS = ["Male", "Female", "Other"];

function PhotoSlot({ photo, index, onPick, onRemove }) {
  const inputId = `photo-${index}`;

  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-dashed border-white/15 bg-[#1b1830]">
      {photo ? (
        <>
          <img
            src={photo.url}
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
        <label
          htmlFor={inputId}
          className="flex h-full cursor-pointer flex-col items-center justify-center gap-3 text-[#a39eb4]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ff4b7a] text-3xl leading-none text-white">
            +
          </span>
          <span className="text-sm font-medium">Add photo</span>
          <input
            id={inputId}
            name="photos"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) onPick(file);
            }}
          />
        </label>
      )}
    </div>
  );
}

export default function ProfileForm() {
  const [photos, setPhotos] = useState([null, null]);
  const [skills, setSkills] = useState([]);
  const [skillError, setSkillError] = useState("");
  const photosRef = useRef(photos);
  photosRef.current = photos;

  useEffect(() => {
    return () => {
      photosRef.current.forEach((photo) => {
        if (photo?.url) URL.revokeObjectURL(photo.url);
      });
    };
  }, []);

  function pickPhoto(index, file) {
    const url = URL.createObjectURL(file);
    setPhotos((current) => {
      const next = [...current];
      if (next[index]?.url) URL.revokeObjectURL(next[index].url);
      next[index] = { url, name: file.name };
      return next;
    });
  }

  function removePhoto(index) {
    setPhotos((current) => {
      const next = [...current];
      if (next[index]?.url) URL.revokeObjectURL(next[index].url);
      next[index] = null;
      return next;
    });
  }

  function handleSkillsChange(nextSkills) {
    setSkills(nextSkills);
    if (nextSkills.length >= 2) setSkillError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (skills.length < 2) {
      setSkillError("Add at least 2 skills");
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
            />
            <Input
              label="Last name"
              name="lastName"
              placeholder="Last name"
              autoComplete="family-name"
            />
          </div>
          <div className="mt-4 flex flex-col gap-4">
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="you@dev.com"
              autoComplete="email"
            />
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Password"
              autoComplete="new-password"
            />
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">
            ABOUT YOU
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Select label="Gender" name="gender" options={GENDERS} />
            <Input
              label="Age"
              name="age"
              type="number"
              inputMode="numeric"
              min={18}
              max={99}
              placeholder="26"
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
            />
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold tracking-[0.16em] text-[#ff4b7a]">
            PHOTOS
          </h2>
          <p className="mt-2 text-sm text-[#a39eb4]">Add up to 2 profile photos</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {photos.map((photo, index) => (
              <PhotoSlot
                key={index}
                photo={photo}
                index={index}
                onPick={(file) => pickPhoto(index, file)}
                onRemove={() => removePhoto(index)}
              />
            ))}
          </div>
        </section>
      </div>

      <div className="mt-8">
        <Button type="submit">Create profile</Button>
      </div>
    </form>
  );
}
