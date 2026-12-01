"use client";

import { useCallback, useSyncExternalStore } from "react";

/** E-mail de la dernière réservation, retenu dans ce navigateur pour retrouver ses billets. */
const KEY = "billetterie:email";
const listeners = new Set<() => void>();

function read() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStoredEmail() {
  const email = useSyncExternalStore(subscribe, read, () => "");
  const setEmail = useCallback((value: string) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // stockage indisponible (navigation privée) : on garde juste l'état de la page
    }
    listeners.forEach((l) => l());
  }, []);
  return [email, setEmail] as const;
}
