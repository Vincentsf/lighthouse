"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getStudentByUsername } from "@/data/students";
import DashboardClient from "./dashboard-client";

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [resolvedUsername, setResolvedUsername] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const role = window.localStorage.getItem("aias_session_role");
    const sessionStudent = (window.localStorage.getItem("aias_session_student") ?? "").trim();
    const queryStudent = (searchParams.get("student") ?? "").trim();

    if (role !== "student" || !sessionStudent) {
      router.replace("/login?role=student");
      return;
    }

    if (!getStudentByUsername(sessionStudent)) {
      window.localStorage.removeItem("aias_session_role");
      window.localStorage.removeItem("aias_session_student");
      router.replace("/login?role=student");
      return;
    }

    if (queryStudent !== sessionStudent) {
      router.replace(`/dashboard?student=${encodeURIComponent(sessionStudent)}`);
      return;
    }

    setResolvedUsername(sessionStudent);
    setReady(true);
  }, [router, searchParams]);

  if (!ready) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Checking session</h2>
        </section>
      </div>
    );
  }

  return <DashboardClient username={resolvedUsername} />;
}
