"use client";

import { startTransition, useState, useTransition } from "react";
import type { Saved } from "./vault-rows";

/** Runs a change to the vault. `pending` lasts until the screen shows the result. */
export function useSave() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  function save(change: () => Promise<Saved>, onSaved?: (id: string) => void) {
    setError(undefined);
    start(async () => {
      const result = await change().catch(() => ({ error: "Couldn't reach FiguVault. Check your connection and try again." }));
      startTransition(() => {
        if ("error" in result) setError(result.error);
        else onSaved?.(result.id);
      });
    });
  }

  return { save, pending, error, setError };
}
