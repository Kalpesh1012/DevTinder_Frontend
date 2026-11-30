"use client";

import Image from "next/image";
import NavBar from "@/component/NavBar";
import { useConnections } from "@/component/connections";

export default function Matches() {
  const { matches } = useConnections();

  return (
    <main className="flex min-h-dvh flex-col bg-[#0e0c16] text-white">
      <NavBar />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My Matches</h1>
            <p className="mt-2 text-sm leading-6 text-[#a39eb4]">
              People you both wanted to connect with.
            </p>
          </div>
          <span className="text-sm text-[#a39eb4]">{matches.length}</span>
        </div>

        {matches.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-white/10 px-4 py-12 text-center text-sm text-[#a39eb4]">
            Accept a request and they will show up here.
          </p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {matches.map((person) => (
              <li
                key={person.id}
                className="overflow-hidden rounded-3xl bg-[#16131f] ring-1 ring-white/10"
              >
                <div className="relative aspect-3/4">
                  <Image
                    src={person.photo}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, 280px"
                    className="object-cover object-[center_18%]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/75 to-transparent px-3 pt-16 pb-3">
                    <p className="truncate text-base font-semibold">
                      {person.name}{" "}
                      <span className="font-medium text-white/75">{person.age}</span>
                    </p>
                    <p className="truncate text-xs text-white/80">
                      {person.role} · {person.location}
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
