"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function getTargetFromSessionStorage() {
  if (typeof window === "undefined") {
    return "/";
  }

  const role = window.localStorage.getItem("aias_session_role");
  if (role === "admin") {
    return "/admin/dashboard?admin=admin";
  }

  if (role === "student") {
    const username = window.localStorage.getItem("aias_session_student") ?? "";
    if (username) {
      return `/dashboard?student=${encodeURIComponent(username)}`;
    }
  }

  return "/";
}

export default function GlobalTopBar() {
  const pathname = usePathname();
  const [logoHref, setLogoHref] = useState("/");

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const admin = params.get("admin");
    const student = params.get("student");

    if (admin === "admin") {
      setLogoHref("/admin/dashboard?admin=admin");
      return;
    }

    if (student) {
      setLogoHref(`/dashboard?student=${encodeURIComponent(student)}`);
      return;
    }

    setLogoHref(getTargetFromSessionStorage());
  }, [pathname]);

  if (pathname === "/") {
    return null;
  }

  return (
    <header className="global-topbar">
      <Link className="brand global-brand" href={logoHref}>
        <span className="lighthouse-icon" aria-hidden>
          <svg viewBox="0 0 64 64" width="26" height="26" fill="none">
            <path
              d="M18 56h28l-4-30H22l-4 30Z"
              fill="rgba(15,23,42,0.7)"
              stroke="#f8fafc"
              strokeWidth="1.5"
            />
            <path
              d="M24 26 32 8l8 18"
              stroke="#f8fafc"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="27" y="32" width="10" height="14" fill="#f59e0b" opacity="0.7" />
            <path d="M32 12 8 20m24-8 24 8" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
        <span>AIAs</span>
      </Link>
    </header>
  );
}
