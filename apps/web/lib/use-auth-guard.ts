"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/api";

export type AuthStatus = "checking" | "ok" | "redirected";

/**
 * Guard portal pages: only renders content for verified sessions.
 * Admin accounts are rejected by customer endpoints with 403, so 403 on a
 * customer endpoint while checking a user page means the token is valid but
 * belongs to an admin; we send them to /admin instead of /login.
 */
export function useAuthGuard(checkAdmin = false, enabled = true): AuthStatus {
  const router = useRouter();
  const [status, setStatus] = useState<AuthStatus>("checking");

  useEffect(() => {
    if (!enabled) {
      setStatus("ok");
      return;
    }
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

        if (me.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("email");
          go("/login");
          return;
        }

        if (me.status === 403) {
          // Token valid; role mismatch. Admin accounts get 403 on customer endpoints.
          if (checkAdmin) {
            const admin = await fetch(API + "/admin/users", { headers });
            if (cancelled) return;
            if (admin.ok) {
              setStatus("ok");
              return;
            }
            if (admin.status === 401) {
              localStorage.removeItem("token");
              localStorage.removeItem("email");
              go("/login");
              return;
            }
            go("/dashboard");
            return;
          }
          go("/admin");
          return;
        }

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
  }, [router, checkAdmin, enabled]);

  return status;
}
