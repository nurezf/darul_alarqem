"use client";

import { create } from "zustand"; // <-- FIXED

interface UserState {
  user: any;
  token: string | null;
  setUser: (u: any) => void;
  setToken: (t: string | null) => void;
}

const useUserStore = create<UserState>((set) => ({
  user: null,
  token: null,

  setUser: (u) => set({ user: u }),
  setToken: (t) => set({ token: t }),
}));

export default useUserStore;
