"use client";

import { useSyncExternalStore } from "react";

const INITIAL_REQUESTS = [
  {
    id: "kabir",
    name: "Kabir Ali",
    age: 31,
    role: "Mobile engineer",
    location: "Hyderabad",
    skills: ["Flutter", "Dart", "Firebase"],
    photo: "/feed/kabir.jpg",
  },
  {
    id: "lena",
    name: "Lena Vogt",
    age: 30,
    role: "Platform engineer",
    location: "Amsterdam",
    skills: ["Kubernetes", "Terraform", "Go"],
    photo: "/feed/lena.jpg",
  },
  {
    id: "leo",
    name: "Leo Martins",
    age: 24,
    role: "ML engineer",
    location: "Lisbon",
    skills: ["Python", "PyTorch", "FastAPI"],
    photo: "/feed/leo.jpg",
  },
];

const INITIAL_MATCHES = [
  {
    id: "aanya",
    name: "Aanya Shah",
    age: 27,
    role: "Product engineer",
    location: "Bengaluru",
    skills: ["React", "TypeScript", "Next.js"],
    photo: "/feed/aanya.jpg",
  },
  {
    id: "maya",
    name: "Maya Chen",
    age: 26,
    role: "Design engineer",
    location: "Singapore",
    skills: ["CSS", "React", "Figma"],
    photo: "/feed/maya.jpg",
  },
  {
    id: "amara",
    name: "Amara Cole",
    age: 25,
    role: "Frontend engineer",
    location: "London",
    skills: ["Vue", "TypeScript", "Tailwind"],
    photo: "/feed/amara.jpg",
  },
];

let requests = INITIAL_REQUESTS;
let matches = INITIAL_MATCHES;
let snapshot = { requests, matches };
const listeners = new Set();

function publish(nextRequests, nextMatches) {
  requests = nextRequests;
  matches = nextMatches;
  snapshot = { requests, matches };
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return snapshot;
}

export function useConnections() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  function accept(id) {
    const person = requests.find((item) => item.id === id);
    if (!person) return;
    publish(
      requests.filter((item) => item.id !== id),
      [person, ...matches],
    );
  }

  function ignore(id) {
    if (!requests.some((item) => item.id === id)) return;
    publish(
      requests.filter((item) => item.id !== id),
      matches,
    );
  }

  return {
    requests: state.requests,
    matches: state.matches,
    accept,
    ignore,
  };
}
