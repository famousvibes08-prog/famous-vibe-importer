import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";

import { checkUsernameAvailability } from "@/lib/famous.functions";

type AvailabilityStatus = "idle" | "checking" | "available" | "taken" | "invalid" | "error";

export function useUsernameAvailability(value: string, enabled: boolean) {
  const checkAvailability = useServerFn(checkUsernameAvailability);
  const username = value.trim().toLowerCase();
  const [result, setResult] = useState<{ username: string; status: AvailabilityStatus }>({
    username: "",
    status: "idle",
  });

  useEffect(() => {
    if (!enabled || !username) {
      setResult({ username, status: "idle" });
      return;
    }
    if (!/^[a-z0-9._]{3,24}$/.test(username)) {
      setResult({ username, status: "invalid" });
      return;
    }

    let active = true;
    setResult({ username, status: "checking" });
    const timer = setTimeout(() => {
      void checkAvailability({ data: { username } })
        .then(({ available }) => {
          if (active) setResult({ username, status: available ? "available" : "taken" });
        })
        .catch(() => {
          if (active) setResult({ username, status: "error" });
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [checkAvailability, enabled, username]);

  return {
    username,
    status: result.username === username ? result.status : username ? "checking" : "idle",
  };
}