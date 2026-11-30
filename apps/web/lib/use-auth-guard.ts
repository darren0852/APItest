"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/api";

export type AuthStatus = "checking" | "ok" | "redirected";

/** Guard portal pages: only renders content for verified sessions. */
export function useAuthGuard(checkAdmin = false): AuthStatus {
  const router = useRouter();
  const [status, setStatus] = useState<AuthStatus>("checking");

  useEffect(() => {
    let cancelled = false;
    const go = (to: string) => {
      if (!cancelled) {
        setStatus("redirected");
        router.replace(to);
      }
    };

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      go("/login");
      return;
    }

    const headers = { Authorization: "Bearer " + token };
    (async () => {
      try {
        const me = await fetch(API + "/me/balance", { headers });
        if (cancelled) return;

        if (!me.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("email");
          go("/login");
          return;
        }

        if (checkAdmin) {
          const admin = await fetch(API + "/admin/users", { headers });
          if (cancelled) return;
          if (!admin.ok) {
            go("/dashboard");
            return;
          }
        }

        if (!cancelled) setStatus("ok");
      } catch {
        if (!cancelled) go("/login");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router, checkAdmin]);

  return status;
}
