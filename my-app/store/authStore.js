"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

function withoutPassword(user) {
  if (!user || typeof user !== "object") return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

function writeTokenCookie(token) {
  if (typeof document === "undefined") return;
  if (!token) {
    document.cookie = "token=; Path=/; Max-Age=0; SameSite=Lax";
    return;
  }
  document.cookie = `token=${token}; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (token, user) => {
        const nextToken = token ?? null;
        writeTokenCookie(nextToken);
        set({
          token: nextToken,
          user: withoutPassword(user),
        });
      },
      logout: () => {
        writeTokenCookie(null);
        set({ token: null, user: null });
      },
    }),
    {
      name: "devtinder-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: withoutPassword(state.user),
      }),
      onRehydrateStorage: () => (state) => {
        writeTokenCookie(state?.token);
      },
    },
  ),
);

export function useAuthHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(useAuthStore.persist.hasHydrated());
    return useAuthStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);

  return hydrated;
}
